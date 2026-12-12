<script setup lang="ts">
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { getSamplePageLabel, resolveProviderForPage, SAMPLE_PAGES } from '../samples/sampleRegistry';
import { parseSamplePath, samplePath } from '../app/appRouting';
import { getLanguageFromPath } from '../samples/i18n';

const props = defineProps<{ onNavigate?: () => void }>();
const route = useRoute();
const router = useRouter();
const parsed = computed(() => parseSamplePath(route.path));
const activePage = computed(() => parsed.value.page);
// camera-sync and hello-map are provider-less pages; fall back to a real
// provider so links to other pages keep a valid provider segment.
const provider = computed(() => (parsed.value.providerPath === 'camera-sync' || parsed.value.providerPath === 'hello-map'
  ? 'maplibre'
  : parsed.value.providerPath));
const language = computed(() => getLanguageFromPath(route.path));
const groups = Array.from(new Set(SAMPLE_PAGES.map(page => page.group)));

function open(pageId: string) {
  const targetProvider = resolveProviderForPage(provider.value, pageId);
  void router.push(samplePath(targetProvider, pageId, language.value));
  props.onNavigate?.();
}
</script>

<template>
  <aside class="sidebar">
    <div class="sidebar-title">Samples</div>
    <section v-for="group in groups" :key="group" class="sidebar-group">
      <div class="sidebar-group-title">{{ group }}</div>
      <button
        v-for="page in SAMPLE_PAGES.filter(item => item.group === group)"
        :key="page.id"
        :class="[
          'sidebar-item',
          activePage === page.id ? 'active' : '',
          page.status === 'unsupported' ? 'unsupported' : '',
        ].filter(Boolean).join(' ')"
        @click="open(page.id)"
      >
        <span>{{ getSamplePageLabel(page, language) }}</span>
        <span v-if="page.status === 'unsupported'" class="sidebar-badge">TODO</span>
      </button>
    </section>
  </aside>
</template>
