import type { FieldDescriptionMap, OrderedMesg } from '../types'
import { cloneOrdered, decodeFit } from '../garmin'
import { getRecordTimeBounds, shiftAllDatesInMesg } from '../mesgHelpers'
import { Profile } from '@garmin/fitsdk'

const SKIP_IN_COMBINE = new Set<number>([
  Profile.MesgNum.FILE_ID,
  Profile.MesgNum.FILE_CREATOR,
  Profile.MesgNum.ACTIVITY,
  Profile.MesgNum.SESSION,
  Profile.MesgNum.LAP,
])

export function combineActivities(buffers: ArrayBuffer[], gapSec = 2): OrderedMesg[] {
  if (buffers.length === 0) return []
  const first = decodeFit(buffers[0], { repairCrc: true })
  let combined = cloneOrdered(first.ordered)
  let lastEnd = getRecordTimeBounds(combined).end

  for (let i = 1; i < buffers.length; i++) {
    const part = decodeFit(buffers[i], { repairCrc: true })
    const bounds = getRecordTimeBounds(part.ordered)
    if (!bounds.start || !bounds.end || !lastEnd) {
      const extra = cloneOrdered(part.ordered).filter(
        ({ mesgNum }) => !SKIP_IN_COMBINE.has(mesgNum) || mesgNum === Profile.MesgNum.RECORD,
      )
      combined = combined.concat(extra)
      lastEnd = getRecordTimeBounds(combined).end
      continue
    }
    const delta = lastEnd.getTime() + gapSec * 1000 - bounds.start.getTime()
    const partOrdered = cloneOrdered(part.ordered)
    for (const { mesg } of partOrdered) {
      shiftAllDatesInMesg(mesg, delta)
    }
    const filtered = partOrdered.filter(({ mesgNum }) => !SKIP_IN_COMBINE.has(mesgNum))
    combined = combined.concat(filtered)
    lastEnd = getRecordTimeBounds(combined).end
  }
  return combined
}

/** Merge developer field descriptions from multiple files (for encode after combine). */
export function collectFieldDescriptions(buffers: ArrayBuffer[]): FieldDescriptionMap {
  const out: FieldDescriptionMap = {}
  for (const buf of buffers) {
    const { fieldDescriptions } = decodeFit(buf, { repairCrc: true })
    Object.assign(out, fieldDescriptions)
  }
  return out
}
