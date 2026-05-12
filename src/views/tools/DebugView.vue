<script setup lang="ts">
import { computed, ref } from 'vue'
import FitDropZone from '@/components/FitDropZone.vue'
import { decodeFit, type OrderedMesg } from '@/fit'
import { mesgName } from '@/lib/fitProfile'

const err = ref('')
const rows = ref<OrderedMesg[]>([])
const limit = 500

const preview = computed(() => rows.value.slice(0, limit))

function previewJson(m: object) {
  return JSON.stringify(m, (_, v) => (v instanceof Date ? v.toISOString() : v)).slice(0, 200)
}

async function onFile(f: File) {
  err.value = ''
  try {
    const buf = await f.arrayBuffer()
    const { ordered, errors } = decodeFit(buf, { repairCrc: true })
    if (errors.length) err.value = String(errors[0])
    rows.value = ordered
  } catch (e) {
    err.value = e instanceof Error ? e.message : String(e)
  }
}
</script>

<template>
  <div>
    <h2>FIT Inspector</h2>
    <p class="muted">First {{ limit }} messages in file order.</p>
    <FitDropZone @file="onFile" />
    <p v-if="rows.length">
      Total messages: {{ rows.length }}
    </p>
    <div
      v-if="preview.length"
      class="table-wrap"
    >
      <table>
        <thead>
          <tr>
            <th>#</th>
            <th>Mesg</th>
            <th>Name</th>
            <th>Preview</th>
          </tr>
        </thead>
        <tbody>
          <tr
            v-for="(r, i) in preview"
            :key="i"
          >
            <td>{{ i }}</td>
            <td>{{ r.mesgNum }}</td>
            <td>{{ mesgName(r.mesgNum) }}</td>
            <td class="mono">
              {{ previewJson(r.mesg) }}…
            </td>
          </tr>
        </tbody>
      </table>
    </div>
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
.table-wrap {
  overflow: auto;
  max-height: 70vh;
  margin-top: 1rem;
  border: 1px solid var(--border);
  border-radius: 8px;
}
table {
  width: 100%;
  border-collapse: collapse;
  font-size: 0.85rem;
}
th,
td {
  padding: 0.35rem 0.5rem;
  border-bottom: 1px solid var(--border);
  text-align: left;
  vertical-align: top;
}
.mono {
  font-family: ui-monospace, monospace;
  word-break: break-all;
}
.err {
  color: #c0392b;
  margin-top: 0.75rem;
}
</style>
