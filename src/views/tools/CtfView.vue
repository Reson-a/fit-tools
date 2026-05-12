<script setup lang="ts">
import { ref } from 'vue'
import FitDropZone from '@/components/FitDropZone.vue'
import { decodeFit, encodeFit, fixCorruptTimestamps } from '@/fit'
import { downloadBlob } from '@/lib/download'

const err = ref('')
const step = ref(1)
let base = 'activity'

async function onFile(f: File) {
  err.value = ''
  base = f.name.replace(/\.fit$/i, '')
  try {
    const buf = await f.arrayBuffer()
    const { ordered, fieldDescriptions, errors } = decodeFit(buf, { repairCrc: true })
    if (errors.length) err.value = String(errors[0])
    const next = fixCorruptTimestamps(ordered, step.value)
    const out = encodeFit(next, fieldDescriptions)
    downloadBlob(out, `${base}-timefix.fit`, 'application/octet-stream')
  } catch (e) {
    err.value = e instanceof Error ? e.message : String(e)
  }
}
</script>

<template>
  <div>
    <h2>Corrupt Time Fixer</h2>
    <p class="muted">Ensures each <code>record</code> timestamp is strictly after the previous by at least the given step.</p>
    <div class="row">
      <label for="s">Minimum step (seconds)</label>
      <input
        id="s"
        v-model.number="step"
        type="number"
        min="0.1"
        step="0.1"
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
  max-width: 100px;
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
