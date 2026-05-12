<script setup lang="ts">
import { RouterLink } from 'vue-router'

const tools = [
  { path: '/adjuster', title: 'Time Adjuster', desc: 'Shift activity start time.' },
  { path: '/combiner', title: 'File Combiner', desc: 'Join multiple FIT files in time order.' },
  { path: '/changer', title: 'Device Changer', desc: 'Edit manufacturer / product / name.' },
  { path: '/convert', title: 'Convert', desc: 'FIT to GPX, TCX, JSON, CSV.' },
  { path: '/remover', title: 'Section Remover', desc: 'Delete record points in a time range.' },
  { path: '/merger', title: 'Field Merger', desc: 'Copy HR / GPS / power from another FIT.' },
  { path: '/debug', title: 'FIT Inspector', desc: 'Browse messages in order.' },
  { path: '/ctf', title: 'Corrupt Time Fixer', desc: 'Force monotonic record timestamps.' },
  { path: '/stripper', title: 'Field Stripper', desc: 'Remove a field from all records.' },
  { path: '/booster', title: 'Power Booster', desc: 'Scale and offset power values.' },
  { path: '/breakremover', title: 'Break Remover', desc: 'Fill long gaps with synthetic points.' },
  { path: '/peak', title: 'Peak Remover', desc: 'Cap power or heart rate spikes.' },
  { path: '/extender', title: 'Start Extender', desc: 'Draw missing start on a map.' },
  { path: '/elevation', title: 'Elevation Setter', desc: 'Rescale altitude toward a target ascent.' },
] as const
</script>

<template>
  <div>
    <h1>Tools for FIT files</h1>
    <p class="lead">
      Manipulate, convert, and fix Garmin <code>.FIT</code> activity files locally in your browser.
    </p>
    <ul class="grid">
      <li
        v-for="t in tools"
        :key="t.path"
      >
        <RouterLink :to="t.path">
          <strong>{{ t.title }}</strong>
          <span>{{ t.desc }}</span>
        </RouterLink>
      </li>
    </ul>
  </div>
</template>

<style scoped>
h1 {
  margin: 0 0 0.5rem;
  font-size: 1.75rem;
}
.lead {
  color: var(--muted);
  margin-bottom: 1.5rem;
}
.grid {
  list-style: none;
  padding: 0;
  margin: 0;
  display: grid;
  gap: 0.75rem;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
}
.grid a {
  display: flex;
  flex-direction: column;
  gap: 0.35rem;
  padding: 1rem;
  border: 1px solid var(--border);
  border-radius: 8px;
  text-decoration: none;
  color: var(--text);
  background: var(--surface);
}
.grid a:hover {
  border-color: var(--accent);
}
.grid strong {
  font-size: 1rem;
}
.grid span {
  font-size: 0.85rem;
  color: var(--muted);
}
code {
  font-size: 0.9em;
}
</style>
