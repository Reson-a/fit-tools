/** One decoded FIT message (Garmin SDK shape). */
export type FitMesg = Record<string, unknown>

export type OrderedMesg = { mesgNum: number; mesg: FitMesg }

export type FieldDescriptionMap = Record<
  number,
  { developerDataIdMesg: FitMesg; fieldDescriptionMesg: FitMesg }
>
