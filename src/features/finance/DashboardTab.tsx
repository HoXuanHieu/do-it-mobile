import { useState } from 'react'
import { View, type GestureResponderEvent } from 'react-native'
import Svg, { Circle, G, Line, Path, Rect, Text as SvgText } from 'react-native-svg'
import { t, tx } from '../../i18n'
import { formatMoney } from '../../lib/money'
import { Card, ErrorText, H2, Muted, Row, Txt } from '../../ui/components'
import { useColors, type Colors } from '../../ui/theme'
import { MonthSwitcher, Stat } from './components'
import { buildAdvice, buildDashboard, elapsedDays, useMonthExpenses, type Advice, type BudgetStatus, type CategorySpend } from './dashboard'
import { monthRange, useBudget, useSummary } from './queries'

/** Spending dashboard (same as web DashboardTab): daily line chart, category vs budget bars, advice. Hand-made SVG charts. */
export function DashboardTab({ month, onMonthChange }: { month: string; onMonthChange: (m: string) => void }) {
  const c = useColors()
  const { from, to } = monthRange(month)
  const expenses = useMonthExpenses(month)
  const budget = useBudget(month).data
  const summary = useSummary(from, to).data
  const currency = summary?.currencyCode ?? budget?.currencyCode ?? 'VND'

  const { daily, categories, total } = buildDashboard(month, expenses.data ?? [], budget)
  const elapsed = elapsedDays(month)
  const advice = expenses.data ? buildAdvice({ month, daily, categories, total, budget, summary, currency }) : []
  const peak = daily.indexOf(Math.max(...daily))
  const adviceColor: Record<Advice['level'], string> = { danger: c.expense, warn: c.warn, tip: c.primary, ok: c.income }

  return (
    <>
      <MonthSwitcher value={month} onChange={onMonthChange} />
      {expenses.isPending && <Muted>{t('Đang tải…')}</Muted>}
      {expenses.isError && <ErrorText>{t('Không tải được dữ liệu.')}</ErrorText>}

      {expenses.data && (
        <>
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            <Stat label={t('Tổng chi')} value={formatMoney(total, currency)} tone="expense" />
            <Stat label={t('Trung bình mỗi ngày')} value={formatMoney(total / (elapsed || daily.length), currency)} />
            <Stat label={t('Ngày chi nhiều nhất')} value={total ? formatMoney(daily[peak], currency) : '—'} hint={total ? t('Ngày {day}', { day: peak + 1 }) : undefined} />
            <Stat
              label={t('Ngân sách còn lại')}
              value={budget?.total ? formatMoney(budget.total.limit - total, currency) : '—'}
              tone={budget?.total ? (total > budget.total.limit ? 'expense' : 'income') : undefined}
            />
          </View>

          <Card>
            <H2>{t('Chi tiêu hàng ngày')}</H2>
            <LineChart data={daily} upTo={elapsed || daily.length} currency={currency} />
          </Card>

          <Card>
            <H2>{t('Chi tiêu theo danh mục')}</H2>
            {categories.length === 0 ? <Muted>{t('Chưa có khoản chi nào trong tháng này.')}</Muted> : <CategoryBars items={categories} currency={currency} />}
            <Legend />
          </Card>

          <Card style={{ gap: 8 }}>
            <H2>{t('Lời khuyên chi tiêu')}</H2>
            {advice.map((a, i) => (
              <View key={i} style={{ borderLeftWidth: 4, borderLeftColor: adviceColor[a.level], backgroundColor: c.bg, borderRadius: 8, padding: 10 }}>
                <Txt style={{ fontSize: 14 }}>{`${ADVICE_ICON[a.level]} ${a.text}`}</Txt>
              </View>
            ))}
          </Card>
        </>
      )}
    </>
  )
}

const ADVICE_ICON: Record<Advice['level'], string> = { danger: '⛔', warn: '⚠️', tip: '💡', ok: '✅' }

const statusColor = (c: Colors, s: BudgetStatus) => ({ over: c.expense, match: c.warn, under: c.income, none: c.muted })[s]

function Legend() {
  const c = useColors()
  const items: [BudgetStatus, string][] = [
    ['under', t('Trong ngân sách')],
    ['match', t('Khớp ngân sách')],
    ['over', t('Vượt ngân sách')],
    ['none', t('Chưa đặt hạn mức')],
  ]
  return (
    <Row style={{ flexWrap: 'wrap', columnGap: 14, rowGap: 4 }}>
      {items.map(([s, label]) => (
        <Row key={s} style={{ gap: 4 }}>
          <View style={{ width: 10, height: 10, borderRadius: 2, backgroundColor: statusColor(c, s) }} />
          <Muted style={{ fontSize: 12 }}>{label}</Muted>
        </Row>
      ))}
      <Row style={{ gap: 4 }}>
        <View style={{ width: 0, height: 12, borderLeftWidth: 2, borderStyle: 'dashed', borderColor: c.text }} />
        <Muted style={{ fontSize: 12 }}>{t('Hạn mức')}</Muted>
      </Row>
    </Row>
  )
}

/** Axis tick values on round numbers: max 2×10^k → 4 steps, else 5. */
const ticks = (max: number, n = String(max)[0] === '2' ? 4 : 5) => [...Array(n + 1).keys()].map((k) => (max * k) / n)

/** Round up to 1/2/5 × 10^k so axis ticks are readable. */
function niceMax(v: number) {
  if (v <= 0) return 1
  const p = 10 ** Math.floor(Math.log10(v))
  return ([1, 2, 5, 10].find((m) => m * p >= v) ?? 10) * p
}

const H = 200
const M = { l: 44, r: 8, t: 10, b: 22 }

function LineChart({ data, upTo, currency }: { data: number[]; upTo: number; currency: string }) {
  const c = useColors()
  const [w, setW] = useState(0)
  const [sel, setSel] = useState<number | null>(null)
  const n = data.length
  const iw = Math.max(w - M.l - M.r, 1)
  const ih = H - M.t - M.b
  const max = niceMax(Math.max(...data))
  const x = (i: number) => M.l + (i * iw) / (n - 1)
  const y = (v: number) => M.t + ih - (v / max) * ih
  const shown = data.slice(0, upTo)
  const line = shown.map((v, i) => `${i ? 'L' : 'M'}${x(i)},${y(v)}`).join('')
  const area = `${line}L${x(shown.length - 1)},${M.t + ih}L${x(0)},${M.t + ih}Z`
  const avg = shown.reduce((s, v) => s + v, 0) / (shown.length || 1)
  const step = Math.ceil(n / Math.max(Math.floor(iw / 32), 1))

  const pick = (e: GestureResponderEvent) => {
    const i = Math.round(((e.nativeEvent.locationX - M.l) / iw) * (n - 1))
    setSel(i >= 0 && i < shown.length ? i : null)
  }

  return (
    <View style={{ gap: 4 }}>
      <Muted style={{ fontSize: 13 }}>
        {sel == null ? t('Chi tiêu hàng ngày') : `${t('Ngày {day}', { day: sel + 1 })}: ${formatMoney(data[sel], currency)}`}
      </Muted>
      <View
        onLayout={(e) => setW(e.nativeEvent.layout.width)}
        onStartShouldSetResponder={() => true}
        onResponderGrant={pick}
        onResponderMove={pick}
      >
        {w > 0 && (
          <Svg width={w} height={H} accessibilityRole="image" accessibilityLabel={t('Chi tiêu hàng ngày')}>
            {ticks(max).map((v) => (
              <G key={v}>
                <Line x1={M.l} x2={M.l + iw} y1={y(v)} y2={y(v)} stroke={c.border} />
                <SvgText x={M.l - 4} y={y(v) + 3} fontSize={10} fill={c.muted} textAnchor="end">
                  {formatMoney(v, currency, { compact: true }).replace(` ${currency}`, '')}
                </SvgText>
              </G>
            ))}
            {data.map((_, i) => i % step === 0 && (
              <SvgText key={i} x={x(i)} y={H - 6} fontSize={10} fill={c.muted} textAnchor="middle">{`${i + 1}`}</SvgText>
            ))}
            {shown.length > 0 && (
              <>
                <Path d={area} fill={c.primary} fillOpacity={0.15} />
                <Path d={line} fill="none" stroke={c.primary} strokeWidth={2} strokeLinejoin="round" />
                <Line x1={M.l} x2={M.l + iw} y1={y(avg)} y2={y(avg)} stroke={c.muted} strokeDasharray="4 4" />
              </>
            )}
            {sel != null && (
              <>
                <Line x1={x(sel)} x2={x(sel)} y1={M.t} y2={M.t + ih} stroke={c.muted} />
                <Circle cx={x(sel)} cy={y(data[sel])} r={4} fill={c.sheet} stroke={c.primary} strokeWidth={2} />
              </>
            )}
          </Svg>
        )}
      </View>
    </View>
  )
}

const ROW = 30
const LABEL_W = 96

function CategoryBars({ items, currency }: { items: CategorySpend[]; currency: string }) {
  const c = useColors()
  const [w, setW] = useState(0)
  const [sel, setSel] = useState<number | null>(null)
  const iw = Math.max(w - LABEL_W - 8, 1)
  const max = niceMax(Math.max(...items.map((x) => Math.max(x.spent, x.limit ?? 0))))
  const sx = (v: number) => LABEL_W + (v / max) * iw
  const h = items.length * ROW
  const s = sel == null ? null : items[sel]

  return (
    <View style={{ gap: 4 }}>
      {s && (
        <Muted style={{ fontSize: 13 }}>
          {`${tx(s.name)}: ${t('Đã chi {spent} / {limit}', { spent: formatMoney(s.spent, currency), limit: s.limit == null ? '—' : formatMoney(s.limit, currency) })}`}
          {s.limit != null ? ` (${Math.round((s.spent / s.limit) * 100)}%)` : ''}
        </Muted>
      )}
      <View onLayout={(e) => setW(e.nativeEvent.layout.width)}>
        {w > 0 && (
          <Svg width={w} height={h} accessibilityRole="image" accessibilityLabel={t('Chi tiêu theo danh mục')}>
            {ticks(max).map((v) => (
              <Line key={v} x1={sx(v)} x2={sx(v)} y1={0} y2={h} stroke={c.border} />
            ))}
            {items.map((it, i) => (
              <G key={it.id} y={i * ROW} onPress={() => setSel(sel === i ? null : i)}>
                <Rect x={0} y={0} width={w} height={ROW} fill="transparent" />
                <SvgText x={LABEL_W - 6} y={ROW / 2 + 4} fontSize={12} fill={c.text} textAnchor="end">
                  {truncate(tx(it.name), 13)}
                </SvgText>
                <Rect x={LABEL_W} y={7} width={Math.max(sx(it.spent) - LABEL_W, 1)} height={ROW - 14} rx={3}
                  fill={statusColor(c, it.status)} opacity={sel == null || sel === i ? 1 : 0.55} />
                {it.limit != null && <Line x1={sx(it.limit)} x2={sx(it.limit)} y1={3} y2={ROW - 3} stroke={c.text} strokeWidth={2} strokeDasharray="3 2" />}
              </G>
            ))}
          </Svg>
        )}
      </View>
    </View>
  )
}

const truncate = (str: string, n: number) => (str.length > n ? `${str.slice(0, n - 1)}…` : str)
