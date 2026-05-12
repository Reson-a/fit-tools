import { Profile } from '@garmin/fitsdk'
import type { FitMesg, OrderedMesg } from '../types'
import { cloneMesg, cloneOrdered } from '../garmin'

export type LatLng = { lat: number; lng: number }

/**
 * Prepend synthetic `record` points ending just before the first existing record time.
 * `points` should be in chronological order along the missing segment.
 */
export function prependSyntheticRoute(
  ordered: OrderedMesg[],
  points: LatLng[],
  stepSec: number,
): OrderedMesg[] {
  if (points.length === 0) return cloneOrdered(ordered)
  let firstIdx = -1
  for (let i = 0; i < ordered.length; i++) {
    const m = ordered[i]!
    if (m.mesgNum === Profile.MesgNum.RECORD && m.mesg.timestamp instanceof Date) {
      firstIdx = i
      break
    }
  }
  if (firstIdx < 0) return cloneOrdered(ordered)
  const first = ordered[firstIdx]!
  const firstTs = (first.mesg.timestamp as Date).getTime()
  const spanMs = Math.max(0, (points.length - 1) * stepSec * 1000)
  let t = firstTs - spanMs
  const synth: OrderedMesg[] = []
  for (const p of points) {
    const mesg: FitMesg = {
      timestamp: new Date(t),
      positionLat: p.lat,
      positionLong: p.lng,
    }
    if (typeof first.mesg.altitude === 'number') mesg.altitude = first.mesg.altitude
    synth.push({ mesgNum: Profile.MesgNum.RECORD, mesg })
    t += stepSec * 1000
  }
  const head = ordered.slice(0, firstIdx).map((o) => ({ mesgNum: o.mesgNum, mesg: cloneMesg(o.mesg) }))
  const tail = ordered.slice(firstIdx).map((o) => ({ mesgNum: o.mesgNum, mesg: cloneMesg(o.mesg) }))
  return [...head, ...synth, ...tail]
}
