import { Profile } from '@garmin/fitsdk'

export function mesgName(mesgNum: number): string {
  const m = Profile.messages[mesgNum as keyof typeof Profile.messages] as { name?: string } | undefined
  return m?.name ?? `#${mesgNum}`
}
