import { router } from 'expo-router'

/** Web route link (e.g. "/finance?tab=budget&month=2026-11") → expo-router push with the same path/params. */
export function openLink(link: string) {
  const [pathname, query = ''] = link.split('?')
  const params: Record<string, string> = {}
  for (const pair of query.split('&').filter(Boolean)) {
    const [k, v = ''] = pair.split('=')
    params[decodeURIComponent(k)] = decodeURIComponent(v.replace(/\+/g, ' '))
  }
  router.push({ pathname, params } as never)
}
