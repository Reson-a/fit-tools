import { Profile } from '@garmin/fitsdk'
import type { FitMesg, OrderedMesg } from './types'

function escapeXml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

function num(v: unknown): number | null {
  if (typeof v === 'number' && Number.isFinite(v)) return v
  return null
}

export function orderedToRecordRows(ordered: OrderedMesg[]): FitMesg[] {
  return ordered.filter((m) => m.mesgNum === Profile.MesgNum.RECORD).map((m) => m.mesg)
}

export function exportJson(ordered: OrderedMesg[], pretty = true): string {
  return JSON.stringify(
    ordered,
    (_, v) => {
      if (v instanceof Date) return { __type: 'Date', iso: v.toISOString() }
      return v
    },
    pretty ? 2 : 0,
  )
}

export function exportCsv(ordered: OrderedMesg[]): string {
  const rows = orderedToRecordRows(ordered)
  if (rows.length === 0) return 'timestamp\n'
  const keys = new Set<string>()
  for (const r of rows) {
    Object.keys(r).forEach((k) => keys.add(k))
  }
  const cols = [...keys].sort()
  const esc = (v: unknown) => {
    if (v instanceof Date) return v.toISOString()
    if (v === null || v === undefined) return ''
    const s = String(v)
    if (/[",\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`
    return s
  }
  const lines = [cols.join(',')]
  for (const r of rows) {
    lines.push(cols.map((c) => esc(r[c])).join(','))
  }
  return lines.join('\n')
}

export function exportGpx(ordered: OrderedMesg[], name = 'activity'): string {
  const records = orderedToRecordRows(ordered)
  const pts: string[] = []
  for (const r of records) {
    const lat = num(r.positionLat)
    const lon = num(r.positionLong)
    const ts = r.timestamp instanceof Date ? r.timestamp.toISOString() : ''
    if (lat == null || lon == null) continue
    const ele = num(r.altitude)
    const hr = num(r.heartRate)
    const parts = [`<time>${escapeXml(ts)}</time>`]
    if (ele != null) parts.push(`<ele>${ele.toFixed(1)}</ele>`)
    if (hr != null) parts.push(`<extensions><gpxtpx:TrackPointExtension xmlns:gpxtpx="http://www.garmin.com/xmlschemas/TrackPointExtension/v1"><gpxtpx:hr>${hr}</gpxtpx:hr></gpxtpx:TrackPointExtension></extensions>`)
    pts.push(
      `<trkpt lat="${lat.toFixed(6)}" lon="${lon.toFixed(6)}">${parts.join('')}</trkpt>`,
    )
  }
  return `<?xml version="1.0" encoding="UTF-8"?>
<gpx creator="fit-tools" version="1.1" xmlns="http://www.topografix.com/GPX/1/1" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:schemaLocation="http://www.topografix.com/GPX/1/1 http://www.topografix.com/GPX/1/1/gpx.xsd">
  <metadata><name>${escapeXml(name)}</name></metadata>
  <trk><name>${escapeXml(name)}</name><trkseg>${pts.join('')}</trkseg></trk>
</gpx>`
}

export function exportTcx(ordered: OrderedMesg[], name = 'activity'): string {
  const records = orderedToRecordRows(ordered)
  const startIso =
    records[0]?.timestamp instanceof Date
      ? (records[0].timestamp as Date).toISOString()
      : new Date().toISOString()
  const pts: string[] = []
  for (const r of records) {
    const lat = num(r.positionLat)
    const lon = num(r.positionLong)
    if (lat == null || lon == null) continue
    const ts = r.timestamp instanceof Date ? r.timestamp.toISOString() : ''
    const hr = num(r.heartRate)
    const alt = num(r.altitude)
    pts.push(
      `<Trackpoint><Time>${escapeXml(ts)}</Time><Position><LatitudeDegrees>${lat}</LatitudeDegrees><LongitudeDegrees>${lon}</LongitudeDegrees></Position>${alt != null ? `<AltitudeMeters>${alt}</AltitudeMeters>` : ''}${hr != null ? `<HeartRateBpm><Value>${hr}</Value></HeartRateBpm>` : ''}</Trackpoint>`,
    )
  }
  return `<?xml version="1.0" encoding="UTF-8"?>
<TrainingCenterDatabase xmlns="http://www.garmin.com/xmlschemas/TrainingCenterDatabase/v2" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xsi:schemaLocation="http://www.garmin.com/xmlschemas/TrainingCenterDatabase/v2 http://www.garmin.com/xmlschemas/TrainingCenterDatabasev2.xsd">
  <Activities>
    <Activity Sport="Other">
      <Id>${escapeXml(startIso)}</Id>
      <Lap StartTime="${escapeXml(startIso)}">
        <TotalTimeSeconds>0</TotalTimeSeconds>
        <DistanceMeters>0</DistanceMeters>
        <Intensity>Active</Intensity>
        <TriggerMethod>Manual</TriggerMethod>
        <Track>${pts.join('')}</Track>
      </Lap>
      <Creator><Name>${escapeXml(name)}</Name></Creator>
    </Activity>
  </Activities>
</TrainingCenterDatabase>`
}
