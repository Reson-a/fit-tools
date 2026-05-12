<script setup lang="ts">
import { ref } from 'vue'
import FitDropZone from '@/components/FitDropZone.vue'
import { adjustActivityTime, decodeFit, encodeFit } from '@/fit'
import { downloadBlob } from '@/lib/download'

const err = ref('')
const newStart = ref('')
const baseName = ref('activity')

async function onFile(f: File) {
  err.value = ''
  baseName.value = f.name.replace(/\.fit$/i, '')
  try {
    const buf = await f.arrayBuffer()
    const { ordered, fieldDescriptions, errors } = decodeFit(buf, { repairCrc: true })
    if (errors.length) err.value = String(errors[0])
    if (!newStart.value) {
      err.value = 'Pick a new start date and time.'
      return
    }
    const start = new Date(newStart.value)
    const next = adjustActivityTime(ordered, start)
    const out = encodeFit(next, fieldDescriptions)
    downloadBlob(out, `${baseName.value}-adjusted.fit`, 'application/octet-stream')
  } catch (e) {
    err.value = e instanceof Error ? e.message : String(e)
  }
}
</script>

<template>
  <div>
    <h2>Time Adjuster</h2>
    <p class="muted">Set a new start time; all timestamps in the file are shifted by the same offset.</p>
    <div class="row">
      <label for="newStart">New activity start (local)</label>
      <input
        id="newStart"
        v-model="newStart"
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
  margin-top: 1rem;
  margin-bottom: 1rem;
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
}
.input {
  max-width: 280px;
  padding: 0.4rem 0.5rem;
  border-radius: 6px;
  border: 1px solid var(--border);
  background: var(--bg);
  color: var(--text);
}
.err {
  color: #c0392b;
  margin-top: 0.75rem;
}
</style>
