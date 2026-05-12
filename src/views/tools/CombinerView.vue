<script setup lang="ts">
import { ref } from 'vue'
import { combineActivities, collectFieldDescriptions, encodeFit } from '@/fit'
import { downloadBlob } from '@/lib/download'

const err = ref('')
const gap = ref(2)
const files = ref<File[]>([])

function onMulti(e: Event) {
  const input = e.target as HTMLInputElement
  files.value = input.files ? [...input.files] : []
}

async function run() {
  err.value = ''
  if (files.value.length < 2) {
    err.value = 'Select at least two FIT files.'
    return
  }
  try {
    const buffers = await Promise.all(files.value.map((f) => f.arrayBuffer()))
    const ordered = combineActivities(buffers, gap.value)
    const fd = collectFieldDescriptions(buffers)
    const out = encodeFit(ordered, fd)
    downloadBlob(out, 'combined.fit', 'application/octet-stream')
  } catch (e) {
    err.value = e instanceof Error ? e.message : String(e)
  }
}
</script>

<template>
  <div>
    <h2>File Combiner</h2>
    <p class="muted">Select multiple files in chronological order. Headers from the first file are kept; later files are time-shifted and appended.</p>
    <div class="row">
      <label>FIT files</label>
      <input
        type="file"
        accept=".fit"
        multiple
        @change="onMulti"
      >
    </div>
    <div class="row">
      <label for="gap">Gap between files (seconds)</label>
      <input
        id="gap"
        v-model.number="gap"
        type="number"
        min="0"
        step="1"
        class="input"
      >
    </div>
    <button
      type="button"
      class="primary"
      @click="run"
    >
      Combine and download
    </button>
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
  max-width: 120px;
  padding: 0.4rem;
  border-radius: 6px;
  border: 1px solid var(--border);
}
.primary {
  margin-top: 0.75rem;
  padding: 0.5rem 1rem;
  border-radius: 6px;
  border: none;
  background: var(--accent);
  color: #fff;
  cursor: pointer;
}
.err {
  color: #c0392b;
  margin-top: 0.75rem;
}
</style>
