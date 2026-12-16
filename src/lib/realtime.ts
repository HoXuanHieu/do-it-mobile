import { useEffect } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { HubConnectionBuilder, LogLevel } from '@microsoft/signalr'
import { Platform } from 'react-native'
import * as Notifications from 'expo-notifications'
import Constants from 'expo-constants'
import { api, API_BASE, getAccessToken, refreshSession } from './api'
import type { NotificationDto } from '../features/notifications/api'
import { openLink } from '../features/notifications/openLink'

// Show pushed notifications as banners even while the app is open.
if (Platform.OS !== 'web')
  Notifications.setNotificationHandler({
    handleNotification: async () => ({ shouldShowBanner: true, shouldShowList: true, shouldPlaySound: true, shouldSetBadge: false }),
  })

// Server pushes "changed" with a module name after any write (other tabs/devices); we just refetch that module.
const MODULE_KEYS: Record<string, readonly (readonly string[])[]> = {
  finance: [['finance'], ['notifications']], // finance writes can raise budget notifications
  events: [['events']],
  goals: [['goals']],
  health: [['health']],
  training: [['training'], ['health', 'workouts']], // done sessions feed Health's burned calories
}

export function useRealtime(enabled: boolean) {
  const qc = useQueryClient()

  useEffect(() => {
    if (!enabled) return
    const conn = new HubConnectionBuilder()
      .withUrl(`${API_BASE}/hub`, {
        accessTokenFactory: async () => getAccessToken() ?? (await refreshSession())?.accessToken ?? '',
      })
      .withAutomaticReconnect()
      .configureLogging(LogLevel.Warning)
      .build()

    conn.on('changed', (module: string) => {
      MODULE_KEYS[module]?.forEach((queryKey) => void qc.invalidateQueries({ queryKey }))
    })
    conn.on('notification', (n: NotificationDto) => {
      void qc.invalidateQueries({ queryKey: ['notifications'] })
      void showDeviceNotification(n)
    })
    // Missed pushes while disconnected: refetch everything this hook covers.
    conn.onreconnected(() => Object.values(MODULE_KEYS).flat().forEach((queryKey) => void qc.invalidateQueries({ queryKey })))

    const started = conn.start().catch(() => {
      /* realtime is best-effort; the app still works via normal fetches */
    })
    return () => {
      void started.then(() => conn.stop())
    }
  }, [enabled, qc])
}

/** Asks once for OS notification permission (Android 13+ needs a channel first). Returns whether it is granted. */
export async function requestDeviceNotifications() {
  if (Platform.OS === 'web') return false
  if (Platform.OS === 'android')
    await Notifications.setNotificationChannelAsync('default', { name: 'DO-IT', importance: Notifications.AndroidImportance.HIGH })
  const current = await Notifications.getPermissionsAsync()
  const granted = current.granted || (current.canAskAgain && (await Notifications.requestPermissionsAsync()).granted)
  if (granted) await registerExpoPush()
  return granted
}

/** Expo push token of this phone once registered with the server: notifications then arrive as real push, even with the app closed. */
let expoPushToken: string | null = null

async function registerExpoPush() {
  // Set by `eas init`; without it there is no push token and the app only notifies while open.
  const projectId = Constants.easConfig?.projectId ?? Constants.expoConfig?.extra?.eas?.projectId
  if (!projectId) return
  try {
    const token = (await Notifications.getExpoPushTokenAsync({ projectId })).data
    await api('/push/subscriptions', { method: 'POST', json: { endpoint: token } })
    expoPushToken = token
  } catch {
    /* best-effort: falls back to notifications while the app is open */
  }
}

/** On sign-out: stop pushing this user's notifications to this phone. */
export async function unregisterExpoPush() {
  const token = expoPushToken
  expoPushToken = null
  if (token) await api('/push/subscriptions/remove', { method: 'POST', json: { endpoint: token } }).catch(() => {})
}

/** Local notification from the open app; only when real push is not registered (else Expo delivers it). */
async function showDeviceNotification(n: NotificationDto) {
  if (Platform.OS === 'web' || expoPushToken || !(await Notifications.getPermissionsAsync()).granted) return
  await Notifications.scheduleNotificationAsync({
    identifier: n.id,
    content: { title: n.title, body: n.message, data: { link: n.link } },
    trigger: null,
  })
}

/** Ask for permission after sign-in and open the notification's link when the user taps it. */
export function useDeviceNotifications(enabled: boolean) {
  useEffect(() => {
    if (!enabled || Platform.OS === 'web') return
    void requestDeviceNotifications()
    const open = (r: Notifications.NotificationResponse | null) => {
      Notifications.clearLastNotificationResponse() // handled: don't reopen it on the next sign-in
      const link = r?.notification.request.content.data?.link
      if (typeof link === 'string' && link) openLink(link)
    }
    // A tap that launched the app from closed (push) arrives before this listener exists.
    void Notifications.getLastNotificationResponseAsync().then(open)
    const sub = Notifications.addNotificationResponseReceivedListener(open)
    return () => sub.remove()
  }, [enabled])
}
