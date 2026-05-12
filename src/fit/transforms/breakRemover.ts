import { Profile } from '@garmin/fitsdk'
import type { OrderedMesg } from '../types'
import { cloneMesg } from '../garmin'

/** Insert synthetic `record` rows into long gaps (e.g. auto-pause). */
export function fillRecordGaps(
  ordered: OrderedMesg[],
  gapThresholdSec: number,
  stepSec: number,
): OrderedMesg[] {
  const out: OrderedMesg[] = []
  let prev: OrderedMesg | null = null
  for (const o of ordered) {
    if (o.mesgNum !== Profile.MesgNum.RECORD) {
      out.push({ mesgNum: o.mesgNum, mesg: cloneMesg(o.mesg) })
      continue
    }
    const cur: OrderedMesg = { mesgNum: o.mesgNum, mesg: cloneMesg(o.mesg) }
    if (
      prev &&
      prev.mesg.timestamp instanceof Date &&
      cur.mesg.timestamp instanceof Date
    ) {
      const dtSec =
        (cur.mesg.timestamp.getTime() - prev.mesg.timestamp.getTime()) / 1000
      if (dtSec > gapThresholdSec && stepSec > 0) {
        let t = prev.mesg.timestamp.getTime() + stepSec * 1000
        const end = cur.mesg.timestamp.getTime()
        while (t < end - stepSec * 1000) {
          const syn = cloneMesg(prev.mesg)
          syn.timestamp = new Date(t)
          out.push({ mesgNum: Profile.MesgNum.RECORD, mesg: syn })
          t += stepSec * 1000
        }
      }
    }
    out.push(cur)
    prev = cur
  }
  return out
}
