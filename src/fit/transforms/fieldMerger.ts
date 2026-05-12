import { Profile } from '@garmin/fitsdk'
import type { FitMesg, OrderedMesg } from '../types'
import { cloneOrdered } from '../garmin'

function recordTimes(records: OrderedMesg[]): number[] {
  return records
    .filter((m) => m.mesgNum === Profile.MesgNum.RECORD)
    .map((m) => (m.mesg.timestamp instanceof Date ? m.mesg.timestamp.getTime() : NaN))
    .filter((t) => Number.isFinite(t))
}

function nearestDonorIndex(t: number, donorTimes: number[]): number {
  if (donorTimes.length === 0) return -1
  let best = 0
  let bestD = Infinity
  for (let i = 0; i < donorTimes.length; i++) {
    const d = Math.abs(donorTimes[i]! - t)
    if (d < bestD) {
      bestD = d
      best = i
    }
  }
  return best
}

/** Copy selected fields from donor `record` messages onto primary when timestamps align within `maxOffsetSec`. */
export function mergeFieldsFromDonor(
  primary: OrderedMesg[],
  donor: OrderedMesg[],
  fields: string[],
  maxOffsetSec = 5,
): OrderedMesg[] {
  const donorRecs = donor.filter((m) => m.mesgNum === Profile.MesgNum.RECORD)
  const donorTimes = recordTimes(donorRecs)
  const maxOffMs = maxOffsetSec * 1000
  const next = cloneOrdered(primary)
  for (const o of next) {
    if (o.mesgNum !== Profile.MesgNum.RECORD) continue
    const ts = o.mesg.timestamp
    if (!(ts instanceof Date)) continue
    const j = nearestDonorIndex(ts.getTime(), donorTimes)
    if (j < 0) continue
    if (Math.abs(donorTimes[j]! - ts.getTime()) > maxOffMs) continue
    const src = donorRecs[j]!.mesg as FitMesg
    for (const f of fields) {
      if (!(f in src)) continue
      const val = src[f]
      if (val instanceof Date) o.mesg[f] = new Date(val.getTime())
      else o.mesg[f] = val
    }
  }
  return next
}
