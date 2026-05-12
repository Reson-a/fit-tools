import type { OrderedMesg } from '../types'
import { cloneOrdered } from '../garmin'
import { getRecordTimeBounds, shiftAllDatesInMesg } from '../mesgHelpers'

export function adjustActivityTime(ordered: OrderedMesg[], newStart: Date): OrderedMesg[] {
  const { start } = getRecordTimeBounds(ordered)
  if (!start) return cloneOrdered(ordered)
  const delta = newStart.getTime() - start.getTime()
  const next = cloneOrdered(ordered)
  for (const { mesg } of next) {
    shiftAllDatesInMesg(mesg, delta)
  }
  return next
}
