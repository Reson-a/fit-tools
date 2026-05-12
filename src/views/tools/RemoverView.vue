<script setup lang="ts">
import { ref } from 'vue'
import FitDropZone from '@/components/FitDropZone.vue'
import { decodeFit, encodeFit, removeRecordsInTimeRange } from '@/fit'
import { downloadBlob } from '@/lib/download'

const err = ref('')
let base = 'activity'

async function onFile(f: File) {
  err.value = ''
  base = f.name.replace(/\.fit$/i, '')
  try {
    const buf = await f.arrayBuffer()
    const { ordered, fieldDescriptions, errors } = decodeFit(buf, { repairCrc: true })
    if (errors.length) err.value = String(errors[0])
    const a = (document.getElementById('t0') as HTMLInputElement)?.value
    const b = (document.getElementById('t1') as HTMLInputElement)?.value
    if (!a || !b) {
      err.value = 'Select start and end of section to remove.'
      return
    }
    const r0 = new Date(a)
    const r1 = new Date(b)
    const lo = r0 < r1 ? r0 : r1
    const hi = r0 < r1 ? r1 : r0
    const next = removeRecordsInTimeRange(ordered, lo, hi)
    const out = encodeFit(next, fieldDescriptions)
    downloadBlob(out, `${base}-trimmed.fit`, 'application/octet-stream')
  } catch (e) {
    err.value = e instanceof Error ? e.message : String(e)
  }
}
</script>

<template>
  <div>
    <h2>Section Remover</h2>
    <p class="muted">Removes all <code>record</code> points whose timestamp falls inside the range (inclusive).</p>
    <div class="row">
      <label for="t0">From</label>
      <input
        id="t0"
        type="datetime-local"
        class="input"
      >
    </div>
    <div class="row">
      <label for="t1">To</label>
      <input
        id="t1"
        type="datetime-local"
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
  max-width: 280px;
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
