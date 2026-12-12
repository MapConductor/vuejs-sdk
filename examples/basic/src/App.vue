<script setup lang="ts">
import { defineAsyncComponent, type Component } from 'vue';

// One page per provider: src/providers/<id>.vue. Adding a provider is adding
// a file; nothing here has to change. Pick one with ?provider=<id>.
const pages = import.meta.glob<{ default: Component }>('./providers/*.vue');
const ids = Object.keys(pages).map((path) => path.replace(/^\.\/providers\/|\.vue$/g, '')).sort();
const requested = new URLSearchParams(location.search).get('provider') ?? 'maplibre';
const id = ids.includes(requested) ? requested : 'maplibre';
const Page = defineAsyncComponent(pages[`./providers/${id}.vue`] as () => Promise<{ default: Component }>);
</script>

<template>
  <nav class="providers">
    <a v-for="p in ids" :key="p" :href="`?provider=${p}`" :class="{ current: p === id }">{{ p }}</a>
  </nav>
  <Page />
</template>
