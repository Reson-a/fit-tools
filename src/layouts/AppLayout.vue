<script setup lang="ts">
import { RouterLink, RouterView } from 'vue-router'
</script>

<template>
  <div class="layout">
    <header class="header">
      <RouterLink
        to="/"
        class="brand"
      >
        FIT File Tools
      </RouterLink>
      <nav class="nav">
        <RouterLink to="/convert">Convert</RouterLink>
        <RouterLink to="/debug">Inspector</RouterLink>
      </nav>
    </header>
    <main class="main">
      <RouterView />
    </main>
    <footer class="footer">
      <p>
        Local-only processing in your browser. Not affiliated with
        <a
          href="https://www.fitfiletools.com/"
          target="_blank"
          rel="noopener noreferrer"
        >fitfiletools.com</a>.
        Map tiles ©
        <a
          href="https://www.openstreetmap.org/copyright"
          target="_blank"
          rel="noopener noreferrer"
        >OpenStreetMap</a>
        contributors.
      </p>
    </footer>
  </div>
</template>

<style scoped>
.layout {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
}
.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.75rem 1.25rem;
  border-bottom: 1px solid var(--border);
  background: var(--surface);
}
.brand {
  font-weight: 700;
  font-size: 1.1rem;
  color: var(--text);
  text-decoration: none;
}
.nav {
  display: flex;
  gap: 1rem;
}
.nav a {
  color: var(--accent);
  text-decoration: none;
}
.nav a.router-link-active {
  text-decoration: underline;
}
.main {
  flex: 1;
  padding: 1.25rem;
  max-width: 960px;
  margin: 0 auto;
  width: 100%;
}
.footer {
  font-size: 0.8rem;
  color: var(--muted);
  padding: 1rem 1.25rem;
  border-top: 1px solid var(--border);
}
.footer a {
  color: var(--accent);
}
</style>
