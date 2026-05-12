import { CrcCalculator, Decoder, Encoder, Stream } from '@garmin/fitsdk'
import type { FieldDescriptionMap, FitMesg, OrderedMesg } from './types'

export function cloneMesg(mesg: FitMesg): FitMesg {
  const out: FitMesg = {}
  for (const [k, v] of Object.entries(mesg)) {
    if (v === undefined) continue
    if (k === 'developerFields' && v && typeof v === 'object' && !Array.isArray(v)) {
      out[k] = { ...(v as Record<string, unknown>) }
    } else if (v instanceof Date) {
      out[k] = new Date(v.getTime())
    } else if (Array.isArray(v)) {
      out[k] = v.map((x) => (x instanceof Date ? new Date(x.getTime()) : x))
    } else {
      out[k] = v
    }
  }
  return out
}

export function cloneOrdered(ordered: OrderedMesg[]): OrderedMesg[] {
  return ordered.map(({ mesgNum, mesg }) => ({ mesgNum, mesg: cloneMesg(mesg) }))
}

/** Rewrite trailing file CRC so `Decoder.read` accepts slightly corrupted downloads. */
export function repairFitFileCrc(buffer: ArrayBuffer): Uint8Array {
  const copy = new Uint8Array(buffer.slice(0))
  const headerSize = copy[0]
  if (headerSize !== 12 && headerSize !== 14) {
    throw new Error('Invalid FIT header size')
  }
  const dv = new DataView(copy.buffer)
  const dataSize = dv.getUint32(4, true)
  const crcPos = headerSize + dataSize
  if (crcPos + 2 > copy.length) {
    throw new Error('Invalid FIT data size for CRC repair')
  }
  const crc = CrcCalculator.calculateCRC(copy, 0, crcPos)
  dv.setUint16(crcPos, crc, true)
  return copy
}

export type DecodeFitResult = {
  ordered: OrderedMesg[]
  fieldDescriptions: FieldDescriptionMap
  errors: unknown[]
  messages: Record<string, FitMesg[]>
  profileVersion: unknown
}

export function decodeFit(
  buffer: ArrayBuffer,
  options?: { repairCrc?: boolean; mergeHeartRates?: boolean },
): DecodeFitResult {
  let bytes = new Uint8Array(buffer)
  if (options?.repairCrc) {
    bytes = new Uint8Array(repairFitFileCrc(buffer))
  }
  const stream = Stream.fromByteArray(bytes)
  if (!Decoder.isFIT(stream)) {
    throw new Error('Not a valid FIT file')
  }
  stream.seek(0)
  const decoder = new Decoder(stream)
  const ordered: OrderedMesg[] = []
  const fieldDescriptions: FieldDescriptionMap = {}

  const result = decoder.read({
    mergeHeartRates: options?.mergeHeartRates ?? false,
    decodeMemoGlobs: false,
    mesgListener(mesgNum, mesg) {
      ordered.push({ mesgNum, mesg: cloneMesg(mesg as FitMesg) })
    },
    fieldDescriptionListener(key, developerDataIdMesg, fieldDescriptionMesg) {
      fieldDescriptions[key] = {
        developerDataIdMesg: cloneMesg(developerDataIdMesg as FitMesg),
        fieldDescriptionMesg: cloneMesg(fieldDescriptionMesg as FitMesg),
      }
    },
  })

  return {
    ordered,
    fieldDescriptions,
    errors: result.errors,
    messages: result.messages as Record<string, FitMesg[]>,
    profileVersion: result.profileVersion,
  }
}

export function encodeFit(
  ordered: OrderedMesg[],
  fieldDescriptions: FieldDescriptionMap = {},
): Uint8Array {
  const fdEntries = Object.entries(fieldDescriptions).map(([key, v]) => [
    key,
    { developerDataIdMesg: v.developerDataIdMesg, fieldDescriptionMesg: v.fieldDescriptionMesg },
  ])
  const encoder = new Encoder({
    fieldDescriptions: Object.fromEntries(fdEntries),
  })
  for (const { mesgNum, mesg } of ordered) {
    encoder.onMesg(mesgNum, mesg as never)
  }
  return new Uint8Array(encoder.close())
}
