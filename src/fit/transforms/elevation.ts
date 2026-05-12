import { Profile } from '@garmin/fitsdk'
import type { FitMesg, OrderedMesg } from '../types'
import { cloneOrdered } from '../garmin'

function sumPositiveAscent(alts: number[]): number {
  let s = 0
  for (let i = 1; i < alts.length; i++) {
    const d = alts[i]! - alts[i - 1]!
    if (d > 0) s += d
  }
  return s
}

/**
 * Scale altitude relative to the minimum sample so positive ascent approximates `targetAscentM`.
 * Also sets `session.totalAscent` when present.
 */
export function setTotalElevationGain(ordered: OrderedMesg[], targetAscentM: number): OrderedMesg[] {
  const next = cloneOrdered(ordered)
  const idxs: number[] = []
  const alts: number[] = []
  for (let i = 0; i < next.length; i++) {
    if (next[i]!.mesgNum !== Profile.MesgNum.RECORD) continue
    const a = next[i]!.mesg.altitude
    if (typeof a !== 'number' || !Number.isFinite(a)) continue
    idxs.push(i)
    alts.push(a)
  }
  if (alts.length < 2 || targetAscentM < 0) return next
  const current = sumPositiveAscent(alts)
  if (current <= 0) return next
  const factor = targetAscentM / current
  const minA = Math.min(...alts)
  for (let j = 0; j < idxs.length; j++) {
    const i = idxs[j]!
    const a = alts[j]!
    ;(next[i]!.mesg as FitMesg).altitude = minA + (a - minA) * factor
  }
  for (const o of next) {
    if (o.mesgNum === Profile.MesgNum.SESSION && typeof o.mesg.totalAscent === 'number') {
      o.mesg.totalAscent = targetAscentM
    }
  }
  return next
}
