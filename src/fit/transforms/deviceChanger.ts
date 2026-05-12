import { Profile } from '@garmin/fitsdk'
import type { OrderedMesg } from '../types'
import { cloneOrdered } from '../garmin'

export type DeviceChangeOptions = {
  manufacturer?: number
  product?: number
  productName?: string
}

export function changeDevice(ordered: OrderedMesg[], opts: DeviceChangeOptions): OrderedMesg[] {
  const next = cloneOrdered(ordered)
  for (const o of next) {
    if (o.mesgNum === Profile.MesgNum.FILE_ID || o.mesgNum === Profile.MesgNum.DEVICE_INFO) {
      if (opts.manufacturer != null) o.mesg.manufacturer = opts.manufacturer
      if (opts.product != null) o.mesg.product = opts.product
      if (opts.productName != null) o.mesg.productName = opts.productName
    }
  }
  return next
}
