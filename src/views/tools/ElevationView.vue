<script setup lang="ts">
import { ref } from 'vue'
import FitDropZone from '@/components/FitDropZone.vue'
import { decodeFit, encodeFit, setTotalElevationGain } from '@/fit'
import { downloadBlob } from '@/lib/download'

const err = ref('')
const target = ref(500)
let base = 'activity'

async function onFile(f: File) {
  err.value = ''
  base = f.name.replace(/\.fit$/i, '')
  try {
    const buf = await f.arrayBuffer()
    const { ordered, fieldDescriptions, errors } = decodeFit(buf, { repairCrc: true })
    if (errors.length) err.value = String(errors[0])
    const next = setTotalElevationGain(ordered, target.value)
    const out = encodeFit(next, fieldDescriptions)
    downloadBlob(out, `${base}-elevation.fit`, 'application/octet-stream')
  } catch (e) {
    err.value = e instanceof Error ? e.message : String(e)
  }
}
</script>

<template>
  <div>
    <h2>Elevation Setter</h2>
    <p class="muted">
      Scales recorded altitude (relative to the minimum sample) so summed positive gain approaches the target, and updates
      <code>session.totalAscent</code> when present.
    </p>
    <div class="row">
      <label for="t">Target total ascent (meters)</label>
      <input
        id="t"
        v-model.number="target"
        type="number"
        min="0"
        step="1"
        class="input"
      >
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
  max-width: 140px;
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
