import { describe, expect, it } from 'vitest'
import { Profile } from '@garmin/fitsdk'
import { mesgName } from './fitProfile'

describe('mesgName', () => {
  it('returns profile name for record message', () => {
    expect(mesgName(Profile.MesgNum.RECORD)).toBe('record')
  })
})
