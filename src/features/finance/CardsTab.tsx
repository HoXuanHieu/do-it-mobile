import { useState } from 'react'
import { View } from 'react-native'
import { t } from '../../i18n'
import { ApiError } from '../../lib/api'
import { toDateKey } from '../../lib/dates'
import { applyServerErrors } from '../../lib/forms'
import { formatAmountInput, formatMoney, parseAmount } from '../../lib/money'
import { Button, Card, ConfirmDialog, ErrorText, Field, H2, Input, LinkText, Muted, Row, RowBetween, Select, Sheet, SheetActions, Txt } from '../../ui/components'
import { DateInput } from '../../ui/DatePicker'
import { useColors } from '../../ui/theme'
import { usePreferences } from '../account/queries'
import type { CardDto, TransactionDto } from './api'
import { AmountInput } from './components'
import { useCards, useDeleteCard, usePayCard, useSaveCard, useTransactions } from './queries'
import { TransactionDialog } from './TransactionDialog'
import { PAGE_SIZE, Pager, TransactionGroups } from './TransactionsTab'

/** Credit cards (name only): expenses paid by card add up here until they are paid off. */
export function CardsTab({ jarMode }: { jarMode: boolean }) {
  const col = useColors()
  const currency = usePreferences().data?.currency ?? 'VND'
  const { data = [], isPending, isError } = useCards()
  const [editing, setEditing] = useState<CardDto | 'new' | null>(null)
  const [paying, setPaying] = useState<CardDto | null>(null)
  const [deleting, setDeleting] = useState<CardDto | null>(null)
  const [historyId, setHistoryId] = useState<string | null>(null)
  const remove = useDeleteCard()
  // A deleted card comes back into view if undoing a payment leaves it with a balance again.
  const cards = data.filter((c) => !c.isArchived || c.outstanding > 0)
  const history = cards.find((c) => c.id === historyId)

  return (
    <>
      <Card>
        <RowBetween>
          <H2>{t('Thẻ tín dụng')}</H2>
          <Button small variant="ghost" title={t('+ Thêm thẻ')} onPress={() => setEditing('new')} />
        </RowBetween>
        <Muted>{t('Khoản chi bằng thẻ đã được tính vào tổng chi lúc mua, nên thanh toán thẻ không bị trừ thêm lần nữa.')}</Muted>
        {isPending && <Muted>{t('Đang tải…')}</Muted>}
        {isError && <ErrorText>{t('Không tải được thẻ.')}</ErrorText>}
        {!isPending && !isError && cards.length === 0 && (
          <Muted>{t('Chưa có thẻ nào. Thêm thẻ để chọn làm nguồn tiền khi ghi khoản chi.')}</Muted>
        )}
        {cards.map((c) => (
          <Row key={c.id}>
            <View style={{ flex: 1 }}>
              <Txt style={{ fontWeight: '600' }}>
                {c.name}
                {c.isArchived && <Muted style={{ fontSize: 12 }}> · {t('đã lưu trữ')}</Muted>}
              </Txt>
              <Muted style={{ fontSize: 12 }}>{[t('Dư nợ: {amount}', { amount: formatMoney(c.outstanding, currency) }), c.statementDay && t('Sao kê ngày {day}', { day: c.statementDay })].filter(Boolean).join(' · ')}</Muted>
            </View>
            {c.outstanding > 0 && <Button small title={t('Thanh toán')} onPress={() => setPaying(c)} />}
            <LinkText onPress={() => setHistoryId(c.id === historyId ? null : c.id)}>{t('Lịch sử')}</LinkText>
            {!c.isArchived && <LinkText onPress={() => setEditing(c)}>{t('Sửa')}</LinkText>}
            {!c.isArchived && c.outstanding <= 0 && <LinkText style={{ color: col.danger }} onPress={() => setDeleting(c)}>{t('Xóa')}</LinkText>}
          </Row>
        ))}
      </Card>

      {history && <CardHistory key={history.id} card={history} jarMode={jarMode} />}

      <Sheet open={!!editing} title={editing === 'new' ? t('Thêm thẻ') : t('Sửa thẻ')} onClose={() => setEditing(null)}>
        {editing && <CardForm card={editing === 'new' ? null : editing} currency={editing === 'new' ? currency : editing.currencyCode} onDone={() => setEditing(null)} />}
      </Sheet>
      <Sheet open={!!paying} title={t('Thanh toán thẻ {name}', { name: paying?.name ?? '' })} onClose={() => setPaying(null)}>
        {paying && <PayForm card={paying} currency={currency} onDone={() => setPaying(null)} />}
      </Sheet>
      <ConfirmDialog
        open={!!deleting}
        title={t('Xóa thẻ?')}
        message={remove.error
          ? <ErrorText>{remove.error instanceof ApiError && remove.error.status === 409 ? t('Thẻ vẫn còn dư nợ (có thể ở loại tiền tệ khác). Hãy thanh toán hết trước khi xóa.') : applyServerErrors(remove.error)}</ErrorText>
          : t('“{name}” sẽ không còn chọn được cho khoản chi mới. Lịch sử giao dịch vẫn được giữ.', { name: deleting?.name ?? '' })}
        busy={remove.isPending}
        onCancel={() => { remove.reset(); setDeleting(null) }}
        onConfirm={() => remove.mutate(deleting!.id, { onSuccess: () => setDeleting(null) })}
      />
    </>
  )
}

/** Everything behind the outstanding balance: card expenses, payments and the opening balance. */
function CardHistory({ card, jarMode }: { card: CardDto; jarMode: boolean }) {
  const [page, setPage] = useState(1)
  const [opened, setOpened] = useState<TransactionDto | null>(null)
  const list = useTransactions({ cardId: card.id, page, pageSize: PAGE_SIZE })
  const opening = t('Dư nợ khi thêm thẻ: {amount}', { amount: formatMoney(card.openingBalance, card.currencyCode) })

  return (
    <>
      <Card style={{ padding: 0, gap: 0, overflow: 'hidden' }}>
        <H2 style={{ padding: 16 }}>{t('Lịch sử thẻ {name}', { name: card.name })}</H2>
        {list.isPending && <Muted style={{ padding: 16 }}>{t('Đang tải…')}</Muted>}
        {list.isError && <View style={{ padding: 16 }}><ErrorText>{t('Không tải được giao dịch.')}</ErrorText></View>}
        {list.data?.totalCount === 0 && <Muted style={{ padding: 16 }}>{t('Chưa có khoản chi hay lần thanh toán nào bằng thẻ này.')}</Muted>}
        <TransactionGroups items={list.data?.items ?? []} jarMode={jarMode} onOpen={setOpened} />
        {card.openingBalance > 0 && <Muted style={{ padding: 16 }}>{opening}</Muted>}
      </Card>
      <Pager page={page} total={list.data?.totalCount ?? 0} onChange={setPage} />
      <TransactionDialog mode={opened && { kind: 'edit', tx: opened }} currency={card.currencyCode} jarMode={jarMode} onClose={() => setOpened(null)} />
    </>
  )
}

function CardForm({ card, currency, onDone }: { card: CardDto | null; currency: string; onDone: () => void }) {
  const save = useSaveCard()
  const [name, setName] = useState(card?.name ?? '')
  const [opening, setOpening] = useState(() => (card?.openingBalance ? formatAmountInput(card.openingBalance, currency) : ''))
  const [day, setDay] = useState(String(card?.statementDay ?? ''))
  const [error, setError] = useState('')

  async function submit() {
    if (!name.trim()) return setError(t('Vui lòng nhập tên thẻ'))
    setError('')
    try {
      await save.mutateAsync({
        id: card?.id,
        body: { name: name.trim(), openingBalance: parseAmount(opening, currency) ?? 0, statementDay: day ? Number(day) : null },
      })
      onDone()
    } catch (err) {
      setError(applyServerErrors(err))
    }
  }

  return (
    <>
      <Field label={t('Tên thẻ')} hint={t('Chỉ đặt tên để phân biệt, không nhập số thẻ.')}>
        <Input autoFocus maxLength={50} placeholder={t('VD: Thẻ Visa chính')} value={name} onChangeText={setName} onSubmitEditing={submit} />
      </Field>
      <Field label={t('Dư nợ khi thêm thẻ')} hint={t('Số tiền thẻ đang nợ sẵn, không tính vào tổng chi.')}>
        <AmountInput currency={currency} placeholder="0" value={opening} onChangeText={setOpening} />
      </Field>
      <Field label={t('Ngày sao kê hằng tháng')} hint={t('Nhắc thanh toán trước 3 ngày nếu thẻ còn dư nợ.')}>
        <Select
          label={t('Ngày sao kê hằng tháng')}
          value={day}
          onChange={setDay}
          options={[
            { value: '', label: t('Không nhắc') },
            ...Array.from({ length: 31 }, (_, i) => ({ value: String(i + 1), label: t('Ngày {day}', { day: i + 1 }) })),
          ]}
        />
      </Field>
      <ErrorText>{error}</ErrorText>
      <SheetActions>
        <Button variant="ghost" title={t('Hủy bỏ')} onPress={onDone} />
        <Button title={save.isPending ? t('Đang lưu…') : t('Lưu')} busy={save.isPending} onPress={submit} />
      </SheetActions>
    </>
  )
}

function PayForm({ card, currency, onDone }: { card: CardDto; currency: string; onDone: () => void }) {
  const dateFormat = usePreferences().data?.dateFormat
  const pay = usePayCard()
  const [amount, setAmount] = useState(() => formatAmountInput(card.outstanding, currency))
  const [date, setDate] = useState(() => toDateKey(new Date()))
  const [error, setError] = useState('')

  async function submit() {
    const n = parseAmount(amount, currency)
    if (n == null || n <= 0) return setError(t('Số tiền phải lớn hơn 0.'))
    setError('')
    try {
      await pay.mutateAsync({ id: card.id, amount: n, date })
      onDone()
    } catch (err) {
      setError(applyServerErrors(err))
    }
  }

  return (
    <>
      <Muted>{t('Dư nợ: {amount}', { amount: formatMoney(card.outstanding, currency) })}</Muted>
      <Field label={t('Số tiền')} error={error}>
        <AmountInput currency={currency} autoFocus value={amount} onChangeText={setAmount} invalid={!!error} />
      </Field>
      <Field label={t('Ngày')}>
        <DateInput value={date} onChange={setDate} pattern={dateFormat} />
      </Field>
      <SheetActions>
        <Button variant="ghost" title={t('Hủy bỏ')} onPress={onDone} />
        <Button title={pay.isPending ? t('Đang lưu…') : t('Thanh toán')} busy={pay.isPending} disabled={!date} onPress={submit} />
      </SheetActions>
    </>
  )
}
