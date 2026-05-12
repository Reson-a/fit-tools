<script setup lang="ts">
import { ref } from 'vue'
import FitDropZone from '@/components/FitDropZone.vue'
import { decodeFit, encodeFit, scalePower } from '@/fit'
import { downloadBlob } from '@/lib/download'

const err = ref('')
const scale = ref(1)
const offset = ref(0)
let base = 'activity'

async function onFile(f: File) {
  err.value = ''
  base = f.name.replace(/\.fit$/i, '')
  try {
    const buf = await f.arrayBuffer()
    const { ordered, fieldDescriptions, errors } = decodeFit(buf, { repairCrc: true })
    if (errors.length) err.value = String(errors[0])
    const next = scalePower(ordered, scale.value, offset.value)
    const out = encodeFit(next, fieldDescriptions)
    downloadBlob(out, `${base}-power.fit`, 'application/octet-stream')
  } catch (e) {
    err.value = e instanceof Error ? e.message : String(e)
  }
}
</script>

<template>
  <div>
    <h2>Power Booster</h2>
    <p class="muted">Applies <code>newPower = round(oldPower × scale + offset)</code> on each record (floored at 0).</p>
    <div class="row">
      <label for="sc">Scale</label>
      <input
        id="sc"
        v-model.number="scale"
        type="number"
        step="0.01"
        class="input"
      >
    </div>
    <div class="row">
      <label for="of">Offset (watts)</label>
      <input
        id="of"
        v-model.number="offset"
        type="number"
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
  margin: 0.5rem 0;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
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
