// Shared by web and mobile (keep frontend/ and mobile/ copies identical): dashboard data + spending advice.
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { t, tx } from '../../i18n'
import { formatMoney } from '../../lib/money'
import { financeApi, type BudgetOverviewDto, type FinanceSummaryDto, type TransactionDto } from './api'
import { financeKeys, monthKeyOf, monthRange, parseMonthKey } from './queries'

/** All expense transactions of a month; the API caps a page at 100 so walk the pages. */
async function fetchMonthExpenses(month: string) {
  const { from, to } = monthRange(month)
  const items: TransactionDto[] = []
  for (let page = 1; ; page++) {
    const r = await financeApi.transactions({ from, to, type: 'Expense', page, pageSize: 100 })
    items.push(...r.items)
    if (r.items.length === 0 || items.length >= r.totalCount) return items
  }
}

export const useMonthExpenses = (month: string) =>
  useQuery({ queryKey: financeKeys.expenses(month), queryFn: () => fetchMonthExpenses(month), placeholderData: keepPreviousData })

/** over: > limit, match: 95–100% of limit, under: < 95%, none: no limit set. */
export type BudgetStatus = 'over' | 'match' | 'under' | 'none'

export interface CategorySpend {
  id: string
  name: string
  color: string
  spent: number
  limit: number | null
  status: BudgetStatus
}

export function budgetStatus(spent: number, limit: number | null): BudgetStatus {
  if (limit == null || limit <= 0) return 'none'
  if (spent > limit) return 'over'
  return spent >= limit * 0.95 ? 'match' : 'under'
}

/** How many days of the month have passed (0 for a future month, all for a past one). */
export function elapsedDays(month: string, today = new Date()) {
  const d = parseMonthKey(month)!
  const days = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()
  const cur = monthKeyOf(today)
  return month < cur ? days : month > cur ? 0 : today.getDate()
}

export function buildDashboard(month: string, expenses: TransactionDto[], budget: BudgetOverviewDto | undefined) {
  const d = parseMonthKey(month)!
  const daily: number[] = Array(new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate()).fill(0)
  const byCat = new Map<string, CategorySpend>()
  for (const x of expenses) {
    daily[Number(x.date.slice(8, 10)) - 1] += x.amount
    const id = x.categoryId! // only card payments have none, and these are expenses
    const c = byCat.get(id) ?? { id, name: x.categoryName, color: x.categoryColor, spent: 0, limit: null, status: 'none' }
    c.spent += x.amount
    byCat.set(id, c)
  }
  if (budget?.exists) {
    for (const l of budget.categories) {
      if (!l.categoryId) continue
      const c = byCat.get(l.categoryId) ?? { id: l.categoryId, name: l.name, color: l.color, spent: 0, limit: null, status: 'none' }
      c.limit = l.limit
      byCat.set(l.categoryId, c)
    }
  }
  const categories = [...byCat.values()]
    .map((c) => ({ ...c, status: budgetStatus(c.spent, c.limit) }))
    .sort((a, b) => b.spent - a.spent || (b.limit ?? 0) - (a.limit ?? 0))
  const total = daily.reduce((s, v) => s + v, 0)
  return { daily, categories, total }
}

export interface Advice {
  level: 'danger' | 'warn' | 'tip' | 'ok'
  text: string
}

const pct = (v: number) => Math.round(v).toLocaleString('en-US')

/** Rule-based advice: over-budget lines first, then pace, savings and spending-pattern tips. Call at render time (uses t). */
export function buildAdvice(args: {
  month: string
  daily: number[]
  categories: CategorySpend[]
  total: number
  budget: BudgetOverviewDto | undefined
  summary: FinanceSummaryDto | undefined
  currency: string
  today?: Date
}): Advice[] {
  const { month, daily, categories, total, budget, summary, currency } = args
  const money = (v: number) => formatMoney(v, currency)
  const out: Advice[] = []
  const elapsed = elapsedDays(month, args.today)
  const daysLeft = daily.length - elapsed
  const ongoing = elapsed > 0 && daysLeft > 0

  // 1. Category lines over / at / near their limit.
  for (const c of categories) {
    if (c.limit == null) continue
    const name = tx(c.name)
    const p = (c.spent / c.limit) * 100
    if (c.status === 'over')
      out.push({ level: 'danger', text: t('“{name}” đã vượt ngân sách {amount} ({percent}%). Tạm dừng chi cho mục này hoặc điều chỉnh hạn mức.', { name, amount: money(c.spent - c.limit), percent: pct(p) }) })
    else if (c.status === 'match')
      out.push({ level: 'warn', text: t('“{name}” đã chạm ngân sách ({percent}%). Hạn chế chi thêm cho mục này.', { name, percent: pct(p) }) })
    else if (ongoing && p >= 80)
      out.push({ level: 'warn', text: t('“{name}” đã dùng {percent}% ngân sách, chỉ còn {amount}.', { name, percent: pct(p), amount: money(c.limit - c.spent) }) })
  }

  // 2. Total budget: over, or on pace to go over; daily allowance for the rest of the month.
  const limit = budget?.exists ? budget.total?.limit ?? null : null
  if (limit != null) {
    if (total > limit) out.push({ level: 'danger', text: t('Tổng chi tiêu đã vượt ngân sách tháng {amount}.', { amount: money(total - limit) }) })
    else if (ongoing) {
      const projected = (total / elapsed) * daily.length
      if (projected > limit)
        out.push({ level: 'warn', text: t('Với tốc độ hiện tại, cuối tháng bạn sẽ chi khoảng {projected}, vượt ngân sách {amount}.', { projected: money(projected), amount: money(projected - limit) }) })
      out.push({ level: 'tip', text: t('Để giữ ngân sách, chỉ nên chi tối đa {amount}/ngày trong {days} ngày còn lại.', { amount: money((limit - total) / daysLeft), days: daysLeft }) })
    }
  } else if (budget && !budget.exists) {
    out.push({ level: 'tip', text: t('Bạn chưa đặt ngân sách cho tháng này. Đặt hạn mức để nhận cảnh báo trước khi chi quá tay.') })
  }

  // 3. Income vs expense.
  if (summary && summary.income > 0) {
    if (summary.expense > summary.income)
      out.push({ level: 'danger', text: t('Chi tiêu đang vượt thu nhập {amount}. Ưu tiên cắt giảm các khoản không thiết yếu.', { amount: money(summary.expense - summary.income) }) })
    else if (summary.savingsRate != null && summary.savingsRate < 20)
      out.push({ level: 'tip', text: t('Tỷ lệ tiết kiệm đang là {rate}%. Hãy hướng tới tiết kiệm ít nhất 20% thu nhập (quy tắc 50/30/20).', { rate: pct(summary.savingsRate) }) })
    else if (summary.savingsRate != null)
      out.push({ level: 'ok', text: t('Tỷ lệ tiết kiệm {rate}%, rất tốt. Hãy duy trì!', { rate: pct(summary.savingsRate) }) })
  }

  // 4. Spending patterns.
  const top = categories[0]
  if (top && total > 0 && categories.filter((c) => c.spent > 0).length > 1 && top.spent / total > 0.4)
    out.push({ level: 'tip', text: t('“{name}” chiếm {percent}% tổng chi tiêu. Xem lại có khoản nào cắt giảm được không.', { name: tx(top.name), percent: pct((top.spent / total) * 100) }) })

  const seen = daily.slice(0, elapsed || daily.length)
  const avg = seen.reduce((s, v) => s + v, 0) / (seen.length || 1)
  const max = Math.max(0, ...seen)
  if (seen.filter((v) => v > 0).length >= 3 && max > avg * 3)
    out.push({ level: 'tip', text: t('Ngày {day} chi {amount}, gấp {times} lần mức trung bình. Hãy kiểm tra các khoản chi lớn.', { day: seen.indexOf(max) + 1, amount: money(max), times: (max / avg).toFixed(1) }) })

  const unbudgeted = categories.filter((c) => c.limit == null && c.spent > 0)
  if (budget?.exists && unbudgeted.length > 0)
    out.push({ level: 'tip', text: t('{count} danh mục chưa có hạn mức nhưng đã chi {amount}. Cân nhắc đặt hạn mức cho chúng.', { count: unbudgeted.length, amount: money(unbudgeted.reduce((s, c) => s + c.spent, 0)) }) })

  if (total === 0) out.push({ level: 'tip', text: t('Chưa có khoản chi nào trong tháng này.') })
  else if (!out.some((a) => a.level === 'danger' || a.level === 'warn'))
    out.push({ level: 'ok', text: t('Chi tiêu đang trong tầm kiểm soát. Tiếp tục duy trì!') })
  return out
}
