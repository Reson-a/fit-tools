import { Profile } from '@garmin/fitsdk'
import type { OrderedMesg } from '../types'
import { cloneOrdered } from '../garmin'

export function scalePower(ordered: OrderedMesg[], scale: number, offsetWatts = 0): OrderedMesg[] {
  const next = cloneOrdered(ordered)
  for (const o of next) {
    if (o.mesgNum !== Profile.MesgNum.RECORD) continue
    const p = o.mesg.power
    if (typeof p === 'number' && Number.isFinite(p)) {
      o.mesg.power = Math.max(0, Math.round(p * scale + offsetWatts))
    }
  }
  return next
}
