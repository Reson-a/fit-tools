<script setup lang="ts">
const emit = defineEmits<{
  file: [file: File]
}>()

function onChange(e: Event) {
  const input = e.target as HTMLInputElement
  const f = input.files?.[0]
  if (f) emit('file', f)
  input.value = ''
}

function onDrop(e: DragEvent) {
  e.preventDefault()
  const f = e.dataTransfer?.files?.[0]
  if (f && f.name.toLowerCase().endsWith('.fit')) emit('file', f)
}
</script>

<template>
  <div
    class="drop"
    @dragover.prevent
    @drop="onDrop"
  >
    <label class="btn">
      <input
        type="file"
        accept=".fit"
        class="sr"
        @change="onChange"
      />
      Choose .FIT file
    </label>
    <span class="hint">or drag and drop here</span>
  </div>
</template>

<style scoped>
.drop {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 0.75rem;
  padding: 1rem;
  border: 1px dashed var(--border);
  border-radius: 8px;
  background: var(--surface);
}
.sr {
  position: absolute;
  width: 1px;
  height: 1px;
  opacity: 0;
}
.btn {
  display: inline-block;
  padding: 0.45rem 0.9rem;
  border-radius: 6px;
  background: var(--accent);
  color: #fff;
  cursor: pointer;
  font-weight: 500;
}
.hint {
  color: var(--muted);
  font-size: 0.9rem;
}
</style>
