<script setup lang="ts">
import { ref } from 'vue'
import FitDropZone from '@/components/FitDropZone.vue'
import { decodeFit, encodeFit, removePeaks } from '@/fit'
import { downloadBlob } from '@/lib/download'

const err = ref('')
const field = ref<'power' | 'heartRate'>('power')
const maxv = ref(400)
let base = 'activity'

async function onFile(f: File) {
  err.value = ''
  base = f.name.replace(/\.fit$/i, '')
  try {
    const buf = await f.arrayBuffer()
    const { ordered, fieldDescriptions, errors } = decodeFit(buf, { repairCrc: true })
    if (errors.length) err.value = String(errors[0])
    const next = removePeaks(ordered, field.value, maxv.value)
    const out = encodeFit(next, fieldDescriptions)
    downloadBlob(out, `${base}-peaks.fit`, 'application/octet-stream')
  } catch (e) {
    err.value = e instanceof Error ? e.message : String(e)
  }
}
</script>

<template>
  <div>
    <h2>Peak Remover</h2>
    <p class="muted">Any record value above the cap is reduced to the cap.</p>
    <div class="row">
      <label for="fld">Field</label>
      <select
        id="fld"
        v-model="field"
        class="input"
      >
        <option value="power">power</option>
        <option value="heartRate">heartRate</option>
      </select>
    </div>
    <div class="row">
      <label for="mx">Maximum value</label>
      <input
        id="mx"
        v-model.number="maxv"
        type="number"
        min="1"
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
  margin: 0.5rem 0;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}
.input {
  max-width: 160px;
  padding: 0.4rem;
  border-radius: 6px;
  border: 1px solid var(--border);
}
.err {
  color: #c0392b;
  margin-top: 0.75rem;
}
</style>
