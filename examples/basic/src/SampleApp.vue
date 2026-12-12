<script setup lang="ts">
import { computed, defineAsyncComponent, onMounted, ref, watch } from 'vue';
import { useRoute, useRouter, RouterView } from 'vue-router';
import { getLanguageFromPath } from './samples/i18n';
import { DEFAULT_SAMPLE_PAGE, getSamplePageDefinition, isKnownSamplePage, type SupportedLanguage } from './samples/sampleRegistry';
import { getVueSamplePageMetadata } from './samples/vueMetadata';
import AppHeader from './app/AppHeader.vue';
import AppNavigation from './app/AppNavigation.vue';
import SamplePageLayout from './components/SamplePageLayout.vue';
import { parseSamplePath, providerPath, samplePath, type MapProvider } from './app/appRouting';

// The React example's App.tsx + ClientMapRoutes.tsx.
//
// Pre-rendering (entry-server.ts) renders the crawlable frame only: header,
// sidebar and SamplePageLayout (SEO text, the "Loading map…" placeholder,
// documentation). The maps and the route's page (SingletonMaps + RouterView)
// are added once mounted — React's `mapsEnabled` / CrawlableRoutes — so the
// first client render matches the server HTML and hydrates cleanly. The maps
// are an async component, left out of the server bundle altogether: provider
// packages touch browser globals when evaluated.
const SingletonMaps = import.meta.env.SSR
  ? null
  : defineAsyncComponent(() => import('./SingletonMaps.vue'));

function updatePageMetadata(page: string, provider: string, language: SupportedLanguage) {
  const metadata = getVueSamplePageMetadata(page, provider, language);
  document.title = metadata.title;
  document.documentElement.lang = language;
  let description = document.querySelector('meta[name="description"]');
  if (!description) {
    description = document.createElement('meta');
    description.setAttribute('name', 'description');
    document.head.appendChild(description);
  }
  description.setAttribute('content', metadata.description);
}

const router = useRouter();
const route = useRoute();
const isMenuOpen = ref(false);
const isSidebarOpen = ref(true);
const language = computed(() => getLanguageFromPath(route.path));
const parsed = computed(() => parseSamplePath(route.path));
const showProviderSelector = computed(() => getSamplePageDefinition(parsed.value.page)?.showProviderSelector ?? true);
// ClientMapRoutes: the page the layout frames.
const layoutPage = computed(() => (isKnownSamplePage(parsed.value.page) ? parsed.value.page : DEFAULT_SAMPLE_PAGE));

const mapsEnabled = ref(false);
onMounted(() => { mapsEnabled.value = true; });

watch([() => parsed.value.providerPath, language, () => parsed.value.page], ([currentProviderPath, currentLanguage, page]) => {
  // The server writes these into the document itself (generate-static.mjs).
  if (!import.meta.env.SSR) updatePageMetadata(page, currentProviderPath, currentLanguage);
  isMenuOpen.value = false;
}, { immediate: true });

function switchProvider(nextProvider: MapProvider) {
  void router.push(samplePath(providerPath(nextProvider, parsed.value.page), parsed.value.page, language.value));
}
function switchLanguage(nextLanguage: SupportedLanguage) {
  void router.replace(samplePath(parsed.value.providerPath, parsed.value.page, nextLanguage));
}
</script>

<template>
  <div class="app">
    <AppHeader
      :language="language"
      :provider="parsed.provider"
      :show-provider-selector="showProviderSelector"
      @open-menu="isMenuOpen = true"
      @provider-change="switchProvider"
      @language-change="switchLanguage"
    />
    <div class="app-body">
      <AppNavigation
        :menu-open="isMenuOpen"
        :sidebar-open="isSidebarOpen"
        @close-menu="isMenuOpen = false"
        @toggle-sidebar="isSidebarOpen = !isSidebarOpen"
      />
      <main class="map-container">
        <SamplePageLayout :page="layoutPage" :provider="parsed.providerPath" :language="language">
          <template v-if="mapsEnabled && SingletonMaps" #default>
            <SingletonMaps>
              <RouterView />
            </SingletonMaps>
          </template>
        </SamplePageLayout>
      </main>
    </div>
  </div>
</template>
