import { describe, expect, it } from 'vitest'
import { Profile } from '@garmin/fitsdk'
import { fixCorruptTimestamps } from './corruptTime'

describe('fixCorruptTimestamps', () => {
  it('makes record timestamps strictly increasing', () => {
    const d0 = new Date('2020-01-01T10:00:00Z')
    const d1 = new Date('2020-01-01T10:00:05Z')
    const d2 = new Date('2020-01-01T10:00:03Z')
    const ordered = [
      { mesgNum: Profile.MesgNum.RECORD, mesg: { timestamp: d0 } },
      { mesgNum: Profile.MesgNum.RECORD, mesg: { timestamp: d1 } },
      { mesgNum: Profile.MesgNum.RECORD, mesg: { timestamp: d2 } },
    ]
    const fixed = fixCorruptTimestamps(ordered, 1)
    const ts = fixed
      .filter((m) => m.mesgNum === Profile.MesgNum.RECORD)
      .map((m) => (m.mesg.timestamp as Date).getTime())
    expect(ts[1]).toBeGreaterThan(ts[0])
    expect(ts[2]).toBeGreaterThan(ts[1])
  })
})
