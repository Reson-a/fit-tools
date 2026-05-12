<script setup lang="ts">
import { ref } from 'vue'
import FitDropZone from '@/components/FitDropZone.vue'
import { decodeFit, encodeFit, fillRecordGaps } from '@/fit'
import { downloadBlob } from '@/lib/download'

const err = ref('')
const gap = ref(120)
const step = ref(5)
let base = 'activity'

async function onFile(f: File) {
  err.value = ''
  base = f.name.replace(/\.fit$/i, '')
  try {
    const buf = await f.arrayBuffer()
    const { ordered, fieldDescriptions, errors } = decodeFit(buf, { repairCrc: true })
    if (errors.length) err.value = String(errors[0])
    const next = fillRecordGaps(ordered, gap.value, step.value)
    const out = encodeFit(next, fieldDescriptions)
    downloadBlob(out, `${base}-breaks.fit`, 'application/octet-stream')
  } catch (e) {
    err.value = e instanceof Error ? e.message : String(e)
  }
}
</script>

<template>
  <div>
    <h2>Break Remover</h2>
    <p class="muted">When the gap between two <code>record</code> points exceeds the threshold, synthetic points are inserted every <code>step</code> seconds (cloned from the point before the gap).</p>
    <div class="row">
      <label for="g">Gap threshold (seconds)</label>
      <input
        id="g"
        v-model.number="gap"
        type="number"
        min="1"
        class="input"
      >
    </div>
    <div class="row">
      <label for="s">Fill step (seconds)</label>
      <input
        id="s"
        v-model.number="step"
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
  max-width: 120px;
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
