<script setup lang="ts">
import { onMounted, onUnmounted, ref, shallowRef, watch } from 'vue'
import FitDropZone from '@/components/FitDropZone.vue'
import { decodeFit, encodeFit, prependSyntheticRoute, type FieldDescriptionMap, type LatLng, type OrderedMesg } from '@/fit'
import { downloadBlob } from '@/lib/download'
import L from 'leaflet'
import 'leaflet/dist/leaflet.css'

const err = ref('')
const stepSec = ref(5)
const points = ref<LatLng[]>([])
const ordered = shallowRef<OrderedMesg[] | null>(null)
const fieldDescriptions = shallowRef<FieldDescriptionMap>({})
let base = 'activity'
const mapEl = ref<HTMLElement | null>(null)
let map: L.Map | null = null
let poly: L.Polyline | null = null

function redraw() {
  if (!map) return
  const latlngs = points.value.map((p) => L.latLng(p.lat, p.lng))
  if (latlngs.length === 0) {
    if (poly) {
      map.removeLayer(poly)
      poly = null
    }
    return
  }
  if (poly) {
    poly.setLatLngs(latlngs)
  } else {
    poly = L.polyline(latlngs, { color: '#2563eb', weight: 4 }).addTo(map)
  }
}

onMounted(() => {
  if (!mapEl.value) return
  map = L.map(mapEl.value).setView([45.92, 9.3], 13)
  L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '&copy; OpenStreetMap contributors',
  }).addTo(map)
  map.on('click', (e) => {
    points.value = [...points.value, { lat: e.latlng.lat, lng: e.latlng.lng }]
    redraw()
  })
})

onUnmounted(() => {
  map?.remove()
  map = null
})

watch(points, redraw, { deep: true })

async function onFile(f: File) {
  err.value = ''
  base = f.name.replace(/\.fit$/i, '')
  try {
    const buf = await f.arrayBuffer()
    const dec = decodeFit(buf, { repairCrc: true })
    if (dec.errors.length) err.value = String(dec.errors[0])
    ordered.value = dec.ordered
    fieldDescriptions.value = dec.fieldDescriptions
    points.value = []
    redraw()
  } catch (e) {
    err.value = e instanceof Error ? e.message : String(e)
  }
}

function clearPoints() {
  points.value = []
  redraw()
}

function download() {
  err.value = ''
  if (!ordered.value) {
    err.value = 'Load a FIT file first.'
    return
  }
  if (points.value.length < 2) {
    err.value = 'Click the map at least twice to define the synthetic start path.'
    return
  }
  try {
    const next = prependSyntheticRoute(ordered.value, points.value, stepSec.value)
    const out = encodeFit(next, fieldDescriptions.value)
    downloadBlob(out, `${base}-extended.fit`, 'application/octet-stream')
  } catch (e) {
    err.value = e instanceof Error ? e.message : String(e)
  }
}
</script>

<template>
  <div>
    <h2>Start Extender</h2>
    <p class="muted">
      Load your activity, then click the map in order along the missing segment. Synthetic <code>record</code> points are
      prepended ending just before your first real timestamp.
    </p>
    <FitDropZone @file="onFile" />
    <div class="row">
      <label for="st">Seconds between synthetic points</label>
      <input
        id="st"
        v-model.number="stepSec"
        type="number"
        min="1"
        class="input"
      >
    </div>
    <p>Points: {{ points.length }}</p>
    <button
      type="button"
      class="btn"
      @click="clearPoints"
    >
      Clear points
    </button>
    <button
      type="button"
      class="btn primary"
      @click="download"
    >
      Download FIT
    </button>
    <div
      ref="mapEl"
      class="map"
    />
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
}
.input {
  margin-left: 0.5rem;
  width: 80px;
  padding: 0.35rem;
  border-radius: 6px;
  border: 1px solid var(--border);
}
.map {
  height: 420px;
  margin-top: 1rem;
  border-radius: 8px;
  border: 1px solid var(--border);
}
.btn {
  margin-right: 0.5rem;
  margin-top: 0.5rem;
  padding: 0.45rem 0.75rem;
  border-radius: 6px;
  border: 1px solid var(--border);
  background: var(--surface);
  cursor: pointer;
}
.primary {
  background: var(--accent);
  color: #fff;
  border-color: var(--accent);
}
.err {
  color: #c0392b;
  margin-top: 0.75rem;
}
code {
  font-size: 0.9em;
}
</style>
