<script setup lang="ts">
import { ref } from 'vue'
import FitDropZone from '@/components/FitDropZone.vue'
import { decodeFit, exportCsv, exportGpx, exportJson, exportTcx } from '@/fit'
import { downloadBlob } from '@/lib/download'

const err = ref('')
const format = ref<'gpx' | 'tcx' | 'json' | 'csv'>('gpx')
let base = 'activity'

async function onFile(f: File) {
  err.value = ''
  base = f.name.replace(/\.fit$/i, '')
  try {
    const buf = await f.arrayBuffer()
    const { ordered, errors } = decodeFit(buf, { repairCrc: true })
    if (errors.length) err.value = String(errors[0])
    if (format.value === 'json') {
      downloadBlob(exportJson(ordered), `${base}.json`, 'application/json')
    } else if (format.value === 'csv') {
      downloadBlob(exportCsv(ordered), `${base}.csv`, 'text/csv')
    } else if (format.value === 'gpx') {
      downloadBlob(exportGpx(ordered, base), `${base}.gpx`, 'application/gpx+xml')
    } else {
      downloadBlob(exportTcx(ordered, base), `${base}.tcx`, 'application/vnd.garmin.tcx+xml')
    }
  } catch (e) {
    err.value = e instanceof Error ? e.message : String(e)
  }
}
</script>

<template>
  <div>
    <h2>Convert FIT</h2>
    <p class="muted">Export track data only (from <code>record</code> messages). GPX/TCX need latitude and longitude.</p>
    <div class="row">
      <label for="fmt">Format</label>
      <select
        id="fmt"
        v-model="format"
        class="input"
      >
        <option value="gpx">GPX</option>
        <option value="tcx">TCX</option>
        <option value="json">JSON</option>
        <option value="csv">CSV</option>
      </select>
    </div>
    <FitDropZone @file="onFile" />
    <p
      v-if="err"
      class="err"
    >
      {{ err }}
    </p>
  </div>
</template>

<style scoped>
.muted {
  color: var(--muted);
  margin-bottom: 1rem;
}
.row {
  margin-bottom: 1rem;
}
.input {
  padding: 0.4rem;
  border-radius: 6px;
  border: 1px solid var(--border);
}
.err {
  color: #c0392b;
  margin-top: 0.75rem;
}
code {
  font-size: 0.9em;
}
</style>
