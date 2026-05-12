<script setup lang="ts">
import { ref } from 'vue'
import FitDropZone from '@/components/FitDropZone.vue'
import { changeDevice, decodeFit, encodeFit } from '@/fit'
import { downloadBlob } from '@/lib/download'

const err = ref('')
const manufacturer = ref<number | ''>('')
const product = ref<number | ''>('')
const productName = ref('')
let base = 'activity'

async function onFile(f: File) {
  err.value = ''
  base = f.name.replace(/\.fit$/i, '')
  try {
    const buf = await f.arrayBuffer()
    const { ordered, fieldDescriptions, errors } = decodeFit(buf, { repairCrc: true })
    if (errors.length) err.value = String(errors[0])
    const next = changeDevice(ordered, {
      manufacturer: manufacturer.value === '' ? undefined : Number(manufacturer.value),
      product: product.value === '' ? undefined : Number(product.value),
      productName: productName.value || undefined,
    })
    const out = encodeFit(next, fieldDescriptions)
    downloadBlob(out, `${base}-device.fit`, 'application/octet-stream')
  } catch (e) {
    err.value = e instanceof Error ? e.message : String(e)
  }
}
</script>

<template>
  <div>
    <h2>Device Changer</h2>
    <p class="muted">Updates <code>file_id</code> and <code>device_info</code> messages. Leave a field blank to leave it unchanged.</p>
    <div class="row">
      <label for="m">Manufacturer (uint16)</label>
      <input
        id="m"
        v-model="manufacturer"
        type="number"
        class="input"
        placeholder="e.g. 1 Garmin"
      >
    </div>
    <div class="row">
      <label for="p">Product (uint16)</label>
      <input
        id="p"
        v-model="product"
        type="number"
        class="input"
        placeholder="product id"
      >
    </div>
    <div class="row">
      <label for="n">Product name</label>
      <input
        id="n"
        v-model="productName"
        type="text"
        class="input wide"
        placeholder="display name"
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
code {
  font-size: 0.9em;
}
.row {
  margin: 0.5rem 0;
  display: flex;
  flex-direction: column;
  gap: 0.25rem;
}
.input {
  max-width: 240px;
  padding: 0.4rem;
  border-radius: 6px;
  border: 1px solid var(--border);
}
.wide {
  max-width: 400px;
}
.err {
  color: #c0392b;
  margin-top: 0.75rem;
}
</style>
