declare module '@garmin/fitsdk' {
  export const Profile: {
    version: { major: number; minor: number; patch: number; type: string }
    messages: Record<number, { name?: string; messagesKey?: string; fields?: unknown }>
    MesgNum: Record<string, number>
  }

  export class Stream {
    static fromByteArray(bytes: Uint8Array): Stream
    length: number
    position: number
    seek(pos: number): void
    crcCalculator?: unknown
  }

  export class Decoder {
    constructor(stream: Stream)
    static isFIT(stream: Stream): boolean
    read(options?: {
      mesgListener?: (mesgNum: number, mesg: Record<string, unknown>) => void
      fieldDescriptionListener?: (
        key: number,
        developerDataIdMesg: Record<string, unknown>,
        fieldDescriptionMesg: Record<string, unknown>,
      ) => void
      mergeHeartRates?: boolean
      decodeMemoGlobs?: boolean
    }): {
      messages: Record<string, Record<string, unknown>[]>
      errors: unknown[]
      profileVersion: unknown
    }
  }

  export class Encoder {
    constructor(options?: {
      fieldDescriptions?: Record<
        string,
        { developerDataIdMesg: Record<string, unknown>; fieldDescriptionMesg: Record<string, unknown> }
      >
    })
    onMesg(mesgNum: number, mesg: Record<string, unknown>): Encoder
    writeMesg(mesg: { mesgNum: number } & Record<string, unknown>): Encoder
    close(): Uint8Array
  }

  export class CrcCalculator {
    static calculateCRC(data: Uint8Array, start: number, end: number): number
  }

  export const Utils: {
    FIT_EPOCH_MS: number
    convertDateToDateTime(date: Date): number
    convertDateTimeToDate(datetime: number): Date
  }
}
