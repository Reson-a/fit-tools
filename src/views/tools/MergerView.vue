<script setup lang="ts">
import { ref } from 'vue'
import { decodeFit, encodeFit, mergeFieldsFromDonor } from '@/fit'
import { downloadBlob } from '@/lib/download'

const err = ref('')
const maxOff = ref(5)
const hr = ref(true)
const power = ref(false)
const gps = ref(true)
let primaryName = 'merged'

async function run(primary: File, donor: File) {
  err.value = ''
  primaryName = primary.name.replace(/\.fit$/i, '')
  try {
    const pBuf = await primary.arrayBuffer()
    const dBuf = await donor.arrayBuffer()
    const p = decodeFit(pBuf, { repairCrc: true })
    const d = decodeFit(dBuf, { repairCrc: true })
    if (p.errors.length) err.value = String(p.errors[0])
    const fields: string[] = []
    if (hr.value) fields.push('heartRate')
    if (power.value) fields.push('power')
    if (gps.value) {
      fields.push('positionLat', 'positionLong')
      fields.push('altitude')
    }
    if (!fields.length) {
      err.value = 'Select at least one field group.'
      return
    }
    const merged = mergeFieldsFromDonor(p.ordered, d.ordered, fields, maxOff.value)
    const fd = { ...p.fieldDescriptions, ...d.fieldDescriptions }
    const out = encodeFit(merged, fd)
    downloadBlob(out, `${primaryName}-merged.fit`, 'application/octet-stream')
  } catch (e) {
    err.value = e instanceof Error ? e.message : String(e)
  }
}

function onFiles(e: Event) {
  const input = e.target as HTMLInputElement
  const list = input.files
  if (!list || list.length < 2) {
    err.value = 'Choose primary FIT then donor FIT (multi-select two files: primary first).'
    return
  }
  void run(list[0]!, list[1]!)
  input.value = ''
}
</script>

<template>
  <div>
    <h2>Field Merger</h2>
    <p class="muted">
      Primary file keeps its structure; selected fields are copied from the donor using nearest timestamps (within max offset).
    </p>
    <div class="row">
      <label for="mo">Max time offset (seconds)</label>
      <input
        id="mo"
        v-model.number="maxOff"
        type="number"
        min="1"
        class="input"
      >
    </div>
    <div class="checks">
      <label><input v-model="gps" type="checkbox"> GPS (lat, lon, altitude)</label>
      <label><input v-model="hr" type="checkbox"> Heart rate</label>
      <label><input v-model="power" type="checkbox"> Power</label>
    </div>
    <div class="row">
      <label>Two FIT files (first = primary, second = donor)</label>
      <input
        type="file"
        accept=".fit"
        multiple
        @change="onFiles"
      >
    </div>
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
  margin: 0.75rem 0;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}
.input {
  max-width: 100px;
  padding: 0.4rem;
  border-radius: 6px;
  border: 1px solid var(--border);
}
.checks {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  margin: 0.5rem 0;
}
.err {
  color: #c0392b;
  margin-top: 0.75rem;
}
</style>
