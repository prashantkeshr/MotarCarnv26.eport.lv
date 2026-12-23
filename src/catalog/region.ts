import { useAppStore } from '../store'

// Time zone and browser language only: no IP lookup, nothing leaves the device.
const ZONES: [string, string[]][] = [
  ['India', ['Asia/Kolkata', 'Asia/Calcutta']],
  ['United Kingdom', ['Europe/London']],
  ['Germany', ['Europe/Berlin']], ['France', ['Europe/Paris']], ['Italy', ['Europe/Rome']],
  ['Spain', ['Europe/Madrid', 'Atlantic/Canary']], ['Sweden', ['Europe/Stockholm']], ['Poland', ['Europe/Warsaw']],
  ['Czech Republic', ['Europe/Prague']], ['Austria', ['Europe/Vienna']], ['Netherlands', ['Europe/Amsterdam']],
  ['Belgium', ['Europe/Brussels']], ['Switzerland', ['Europe/Zurich']], ['Turkey', ['Europe/Istanbul']],
  ['Ukraine', ['Europe/Kyiv', 'Europe/Kiev']], ['Romania', ['Europe/Bucharest']], ['Hungary', ['Europe/Budapest']],
  ['Japan', ['Asia/Tokyo']], ['China', ['Asia/Shanghai', 'Asia/Urumqi']], ['South Korea', ['Asia/Seoul']],
  ['Taiwan', ['Asia/Taipei']], ['Iran', ['Asia/Tehran']], ['Israel', ['Asia/Jerusalem']], ['Pakistan', ['Asia/Karachi']],
  ['Indonesia', ['Asia/Jakarta']], ['Malaysia', ['Asia/Kuala_Lumpur']], ['South Africa', ['Africa/Johannesburg']],
  ['Brazil', ['America/Sao_Paulo', 'America/Bahia', 'America/Fortaleza', 'America/Manaus', 'America/Recife', 'America/Belem']],
  ['Mexico', ['America/Mexico_City', 'America/Monterrey', 'America/Tijuana', 'America/Cancun']],
  ['Canada', ['America/Toronto', 'America/Vancouver', 'America/Edmonton', 'America/Winnipeg', 'America/Halifax']],
  ['United States', ['America/New_York', 'America/Chicago', 'America/Denver', 'America/Los_Angeles', 'America/Phoenix', 'America/Anchorage', 'Pacific/Honolulu', 'America/Detroit']],
  ['Soviet Union / Russia', ['Europe/Moscow', 'Asia/Yekaterinburg', 'Asia/Novosibirsk', 'Asia/Krasnoyarsk', 'Asia/Vladivostok', 'Europe/Samara']],
]

const REGION_CODES: Record<string, string> = {
  IN: 'India', US: 'United States', GB: 'United Kingdom', DE: 'Germany', FR: 'France', IT: 'Italy', ES: 'Spain',
  JP: 'Japan', CN: 'China', KR: 'South Korea', BR: 'Brazil', AR: 'Argentina', AU: 'Australia', CA: 'Canada',
  MX: 'Mexico', RU: 'Soviet Union / Russia', SE: 'Sweden', PL: 'Poland',
}

export const COUNTRIES = [...new Set([...ZONES.map(z => z[0]), 'Argentina', 'Australia'])].sort()

const LANGUAGE: Record<string, string> = {
  India: 'hi', Germany: 'de', Austria: 'de', Switzerland: 'de', France: 'fr', Belgium: 'fr', Spain: 'es',
  Mexico: 'es', Argentina: 'es', Brazil: 'pt', Italy: 'it', Japan: 'ja', China: 'zh', Taiwan: 'zh',
  'Soviet Union / Russia': 'ru',
}

export function detectCountry(): string | null {
  const zone = Intl.DateTimeFormat().resolvedOptions().timeZone ?? ''
  const hit = ZONES.find(([, zones]) => zones.includes(zone))
  if (hit) return hit[0]
  if (zone.startsWith('Australia/')) return 'Australia'
  if (zone.startsWith('America/Argentina/')) return 'Argentina'
  for (const tag of navigator.languages ?? []) {
    const country = REGION_CODES[tag.split('-')[1]?.toUpperCase()]
    if (country) return country
  }
  return null
}

/** The visitor's country (null means show everything alike) and the Wikipedia language used for interest. */
export function useRegion() {
  const choice = useAppStore(s => s.region)
  const country = choice === 'global' ? null : choice ?? detectCountry()
  return { country, lang: country ? LANGUAGE[country] ?? null : null, auto: !choice }
}
