import { useQuery, useQueryClient } from '@tanstack/react-query'
import { BlurTargetView, BlurView } from 'expo-blur'
import { router, useFocusEffect } from 'expo-router'
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type ComponentRef, type ReactNode } from 'react'
import { AppState, Pressable, StyleSheet, TextInput, Vibration, View, type StyleProp, type ViewStyle } from 'react-native'
import { t } from '../../i18n'
import { ApiError } from '../../lib/api'
import { applyServerErrors } from '../../lib/forms'
import { Button, Card, ErrorText, Field, H2, Input, LinkText, Loading, Muted, Notice, PasswordInput, Sheet, SheetActions, Txt } from '../../ui/components'
import { useColors, useIsDark } from '../../ui/theme'
import { authApi } from '../auth/api'
import { useAuth } from '../auth/AuthContext'

/*
 * Finance PIN lock (in memory only: restarting the app asks again). Mirrors the web version.
 * - Leaving every finance screen for more than IDLE_MS locks it (tabs stay mounted, so this tracks focus).
 * - The app going to background / inactive (switching app) for more than IDLE_MS locks it on return.
 */
const IDLE_MS = 5 * 60_000
let unlockedFor: string | null = null // user id, so another account never inherits the unlock
let focused = 0
let leftAt = 0
let awayAt = 0
const listeners = new Set<() => void>()
const emit = () => listeners.forEach((f) => f())
const subscribe = (f: () => void) => (listeners.add(f), () => listeners.delete(f))

function lockFinance() {
  if (unlockedFor === null) return
  unlockedFor = null
  emit()
}
AppState.addEventListener('change', (s) => {
  if (s !== 'active') {
    awayAt ||= Date.now()
    return
  }
  if (awayAt && Date.now() - awayAt > IDLE_MS) lockFinance()
  awayAt = 0
})

/** True while the current user has unlocked finance. Each focused caller counts as a "finance screen" for the idle timer. */
export function useFinanceUnlocked() {
  const userId = useAuth().user?.id ?? null
  useFocusEffect(
    useCallback(() => {
      if (focused === 0 && leftAt && Date.now() - leftAt > IDLE_MS) lockFinance()
      focused++
      return () => {
        if (--focused === 0) leftAt = Date.now()
      }
    }, []),
  )
  return useSyncExternalStore(subscribe, () => userId !== null && unlockedFor === userId)
}

const pinKey = ['finance-pin'] as const
const usePinStatus = () => useQuery({ queryKey: pinKey, queryFn: authApi.financePinStatus, staleTime: 0 })

/** Blurs `children` (still mounted, hidden from touch and screen readers) and shows `overlay` on top. */
function Blurred({ children, overlay, style }: { children: ReactNode; overlay: ReactNode; style?: StyleProp<ViewStyle> }) {
  const target = useRef<ComponentRef<typeof View>>(null)
  const dark = useIsDark()
  return (
    <View style={style}>
      <BlurTargetView ref={target} style={style} importantForAccessibility="no-hide-descendants" accessibilityElementsHidden>
        {children}
      </BlurTargetView>
      <BlurView blurTarget={target} intensity={40} tint={dark ? 'dark' : 'light'} blurMethod="dimezisBlurViewSdk31Plus" style={StyleSheet.absoluteFill} />
      <View style={[StyleSheet.absoluteFill, { alignItems: 'center', justifyContent: 'center', padding: 16 }]}>{overlay}</View>
    </View>
  )
}

/** Full-screen gate: the Finance tab stays visible but blurred under the PIN pad. */
export function FinanceGate({ children }: { children: ReactNode }) {
  if (useFinanceUnlocked()) return children
  return (
    <Blurred style={{ flex: 1 }} overlay={<Card style={{ width: '100%', maxWidth: 360 }}><PinPanel /></Card>}>
      {children}
    </Blurred>
  )
}

/** Dashboard widget wrapper: blurred until unlocked; unlocking here unlocks every finance screen. */
export function FinanceBlur({ children }: { children: ReactNode }) {
  const unlocked = useFinanceUnlocked()
  const [open, setOpen] = useState(false)
  if (unlocked) return children
  return (
    <Blurred overlay={<Button title={`🔒 ${t('Mở khóa')}`} onPress={() => setOpen(true)} />}>
      {children}
      <Sheet open={open} title={t('Mã PIN tài chính')} onClose={() => setOpen(false)}>
        {open && <PinPanel />}
      </Sheet>
    </Blurred>
  )
}

function PinPanel() {
  const { data, isPending, isError } = usePinStatus()
  if (isPending) return <Loading />
  if (isError) return <ErrorText>{t('Đã có lỗi xảy ra, vui lòng thử lại.')}</ErrorText>
  if (!data.hasPin) return <SettingsTip title={t('Bạn chưa tạo mã PIN.')} text={t('Vào Cài đặt › Tài khoản để tạo mã PIN tài chính.')} />
  if (data.locked)
    return <SettingsTip title={t('Mã PIN đã bị khóa')} text={t('Bạn đã nhập sai mã PIN quá nhiều lần. Vào Cài đặt › Tài khoản để đặt mã PIN mới.')} />
  return <PinPad />
}

const goToSettings = () => router.push('/settings?tab=account')

/** Creating / changing the PIN only happens in Settings (it needs the account password). */
function SettingsTip({ title, text }: { title: string; text: string }) {
  return (
    <View style={{ alignItems: 'center', gap: 10 }}>
      <Txt style={{ fontSize: 32 }}>🔒</Txt>
      <H2 style={{ textAlign: 'center' }}>{title}</H2>
      <Muted style={{ textAlign: 'center' }}>{text}</Muted>
      <Button title={t('Đi đến Cài đặt')} onPress={goToSettings} />
    </View>
  )
}

function useUnlock() {
  const userId = useAuth().user?.id ?? null
  return () => {
    unlockedFor = userId
    emit()
  }
}

function PinInput({ value, onChange, autoFocus }: { value: string; onChange: (v: string) => void; autoFocus?: boolean }) {
  return (
    <Input
      value={value}
      onChangeText={(v) => onChange(v.replace(/\D/g, '').slice(0, 6))}
      keyboardType="number-pad"
      secureTextEntry
      maxLength={6}
      autoFocus={autoFocus}
      style={{ fontSize: 22, letterSpacing: 8, textAlign: 'center' }}
    />
  )
}

/** Phone-style lock screen: 6 boxes over an invisible TextInput (number pad). Tap the boxes to bring the keyboard back. */
function PinPad() {
  const c = useColors()
  const unlock = useUnlock()
  const queryClient = useQueryClient()
  const input = useRef<ComponentRef<typeof TextInput>>(null)
  const [pin, setPin] = useState('')
  const [error, setError] = useState('')
  const busy = pin.length === 6 // verifying; reset to '' on failure

  useEffect(() => {
    if (pin.length !== 6) return
    setError('')
    authApi.verifyFinancePin(pin).then(unlock, async (e) => {
      setPin('')
      Vibration.vibrate(200)
      if (e instanceof ApiError && e.problem.code === 'pin_locked') await queryClient.invalidateQueries({ queryKey: pinKey })
      else setError(applyServerErrors(e))
    })
  }, [pin]) // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <View style={{ alignItems: 'center', gap: 12 }}>
      <Txt style={{ fontSize: 32 }}>🔒</Txt>
      <H2>{t('Nhập mã PIN tài chính')}</H2>
      <Pressable onPress={() => input.current?.focus()} accessibilityLabel={t('Đã nhập {n}/6 số', { n: pin.length })} hitSlop={12}>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {Array.from({ length: 6 }, (_, i) => (
            <View
              key={i}
              style={{
                width: 42, height: 50, borderRadius: 10, alignItems: 'center', justifyContent: 'center', backgroundColor: c.bg,
                borderWidth: i === pin.length ? 2 : 1, borderColor: i === pin.length ? c.primary : c.border,
              }}
            >
              {i < pin.length && <View style={{ width: 12, height: 12, borderRadius: 6, backgroundColor: c.text }} />}
            </View>
          ))}
        </View>
        <TextInput
          ref={input}
          value={pin}
          onChangeText={(v) => setPin(v.replace(/\D/g, '').slice(0, 6))}
          editable={!busy}
          keyboardType="number-pad"
          secureTextEntry
          maxLength={6}
          autoFocus
          caretHidden
          style={{ position: 'absolute', width: 1, height: 1, opacity: 0 }}
        />
      </Pressable>
      <ErrorText>{error}</ErrorText>
      <Muted style={{ textAlign: 'center', fontSize: 13 }}>{t('Quên mã PIN? Đổi mã PIN trong Cài đặt › Tài khoản.')}</Muted>
      <LinkText onPress={goToSettings}>{t('Đi đến Cài đặt')}</LinkText>
    </View>
  )
}

/** Create / change the PIN; always requires the account password. Also used by Settings. */
export function SetPinForm({ onDone, onCancel }: { onDone?: () => void; onCancel?: () => void }) {
  const queryClient = useQueryClient()
  const [password, setPassword] = useState('')
  const [pin, setPin] = useState('')
  const [confirmPin, setConfirmPin] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  const submit = async () => {
    if (pin.length !== 6) return setError(t('Mã PIN gồm đúng 6 chữ số.'))
    if (pin !== confirmPin) return setError(t('Mã PIN xác nhận không khớp.'))
    setBusy(true)
    setError('')
    try {
      await authApi.setFinancePin({ password, pin, confirmPin })
      await queryClient.invalidateQueries({ queryKey: pinKey })
      onDone?.()
    } catch (err) {
      setError(applyServerErrors(err))
    } finally {
      setBusy(false)
    }
  }

  return (
    <>
      <Field label={t('Mật khẩu tài khoản')}>
        <PasswordInput autoComplete="current-password" autoFocus value={password} onChangeText={setPassword} />
      </Field>
      <Field label={t('Mã PIN mới (6 chữ số)')}>
        <PinInput value={pin} onChange={setPin} />
      </Field>
      <Field label={t('Xác nhận mã PIN')}>
        <PinInput value={confirmPin} onChange={setConfirmPin} />
      </Field>
      <ErrorText>{error}</ErrorText>
      <SheetActions>
        {onCancel && <Button variant="ghost" title={t('Hủy bỏ')} onPress={onCancel} />}
        <Button title={busy ? t('Đang lưu…') : t('Lưu mã PIN')} disabled={busy || !password} onPress={() => void submit()} />
      </SheetActions>
    </>
  )
}

/** Settings › Tài khoản card. */
export function FinancePinCard() {
  const { data } = usePinStatus()
  const [open, setOpen] = useState(false)
  const [done, setDone] = useState(false)
  const label = data?.hasPin ? t('Đổi mã PIN') : t('Tạo mã PIN')
  return (
    <Card>
      <H2>{t('Mã PIN tài chính')}</H2>
      {done ? <Notice>{t('Đã lưu mã PIN mới.')}</Notice> : <Muted>{t('Cần nhập mã PIN để mở phần Tài chính. Đổi mã PIN cần mật khẩu tài khoản.')}</Muted>}
      <Button variant="outline" title={label} onPress={() => setOpen(true)} />
      <Sheet open={open} title={label} onClose={() => setOpen(false)}>
        {open && <SetPinForm onCancel={() => setOpen(false)} onDone={() => (setOpen(false), setDone(true))} />}
      </Sheet>
    </Card>
  )
}
