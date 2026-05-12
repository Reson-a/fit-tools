import { Profile } from '@garmin/fitsdk'
import type { OrderedMesg } from '../types'
import { cloneOrdered } from '../garmin'

/** Force `record.timestamp` to strictly increase (common corrupt-FIT repair). */
export function fixCorruptTimestamps(ordered: OrderedMesg[], minStepSec = 1): OrderedMesg[] {
  const next = cloneOrdered(ordered)
  let lastMs = 0
  const step = Math.max(0.001, minStepSec) * 1000
  for (const o of next) {
    if (o.mesgNum !== Profile.MesgNum.RECORD) continue
    const ts = o.mesg.timestamp
    if (!(ts instanceof Date)) continue
    let ms = ts.getTime()
    if (ms <= lastMs) ms = lastMs + step
    o.mesg.timestamp = new Date(ms)
    lastMs = ms
  }
  return next
}
