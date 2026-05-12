<script setup lang="ts">
import { ref } from 'vue'
import FitDropZone from '@/components/FitDropZone.vue'
import { decodeFit, encodeFit, stripFieldFromRecords } from '@/fit'
import { downloadBlob } from '@/lib/download'

const err = ref('')
const field = ref('power')
let base = 'activity'

async function onFile(f: File) {
  err.value = ''
  base = f.name.replace(/\.fit$/i, '')
  try {
    const buf = await f.arrayBuffer()
    const { ordered, fieldDescriptions, errors } = decodeFit(buf, { repairCrc: true })
    if (errors.length) err.value = String(errors[0])
    const next = stripFieldFromRecords(ordered, field.value)
    const out = encodeFit(next, fieldDescriptions)
    downloadBlob(out, `${base}-stripped.fit`, 'application/octet-stream')
  } catch (e) {
    err.value = e instanceof Error ? e.message : String(e)
  }
}
</script>

<template>
  <div>
    <h2>Field Stripper</h2>
    <p class="muted">Removes a field from every <code>record</code> message.</p>
    <div class="row">
      <label for="f">Field name</label>
      <select
        id="f"
        v-model="field"
        class="input"
      >
        <option value="power">power</option>
        <option value="heartRate">heartRate</option>
        <option value="cadence">cadence</option>
        <option value="distance">distance</option>
        <option value="altitude">altitude</option>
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
