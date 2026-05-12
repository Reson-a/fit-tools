import { Profile } from '@garmin/fitsdk'
import type { FitMesg, OrderedMesg } from './types'
import { cloneOrdered } from './garmin'

export function shiftAllDatesInMesg(mesg: FitMesg, deltaMs: number): void {
  for (const [k, v] of Object.entries(mesg)) {
    if (v instanceof Date) {
      mesg[k] = new Date(v.getTime() + deltaMs)
    } else if (k === 'developerFields' && v && typeof v === 'object' && !Array.isArray(v)) {
      shiftAllDatesInMesg(v as FitMesg, deltaMs)
    }
  }
}

export function shiftAllDates(ordered: OrderedMesg[], deltaMs: number): OrderedMesg[] {
  const next = cloneOrdered(ordered)
  for (const { mesg } of next) {
    shiftAllDatesInMesg(mesg, deltaMs)
  }
  return next
}

export function getRecordTimeBounds(ordered: OrderedMesg[]): { start: Date | null; end: Date | null } {
  let start: Date | null = null
  let end: Date | null = null
  for (const { mesgNum, mesg } of ordered) {
    if (mesgNum !== Profile.MesgNum.RECORD) continue
    const ts = mesg.timestamp
    if (!(ts instanceof Date)) continue
    if (!start || ts < start) start = ts
    if (!end || ts > end) end = ts
  }
  return { start, end }
}

export function filterOrdered(
  ordered: OrderedMesg[],
  predicate: (o: OrderedMesg, index: number) => boolean,
): OrderedMesg[] {
  return ordered.filter(predicate)
}

export function removeRecordsInTimeRange(
  ordered: OrderedMesg[],
  rangeStart: Date,
  rangeEnd: Date,
): OrderedMesg[] {
  return ordered.filter(({ mesgNum, mesg }) => {
    if (mesgNum !== Profile.MesgNum.RECORD) return true
    const ts = mesg.timestamp
    if (!(ts instanceof Date)) return true
    return ts < rangeStart || ts > rangeEnd
  })
}

export function stripFieldFromRecords(ordered: OrderedMesg[], field: string): OrderedMesg[] {
  const next = cloneOrdered(ordered)
  for (const o of next) {
    if (o.mesgNum !== Profile.MesgNum.RECORD) continue
    if (field in o.mesg) delete o.mesg[field]
  }
  return next
}
