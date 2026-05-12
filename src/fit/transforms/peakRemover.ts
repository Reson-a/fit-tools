import { Profile } from '@garmin/fitsdk'
import type { OrderedMesg } from '../types'
import { cloneOrdered } from '../garmin'

export function removePeaks(
  ordered: OrderedMesg[],
  field: 'power' | 'heartRate',
  maxValue: number,
): OrderedMesg[] {
  const next = cloneOrdered(ordered)
  for (const o of next) {
    if (o.mesgNum !== Profile.MesgNum.RECORD) continue
    const v = o.mesg[field]
    if (typeof v === 'number' && v > maxValue) o.mesg[field] = maxValue
  }
  return next
}
