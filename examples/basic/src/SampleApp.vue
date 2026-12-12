<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import { useRoute, useRouter, RouterView } from 'vue-router';
import { getLanguageFromPath } from './samples/i18n';
import { DEFAULT_SAMPLE_PAGE, getSamplePageDefinition, isKnownSamplePage, type SupportedLanguage } from './samples/sampleRegistry';
import { getVueSamplePageMetadata } from './samples/vueMetadata';
import AppHeader from './app/AppHeader.vue';
import AppNavigation from './app/AppNavigation.vue';
import SamplePageLayout from './components/SamplePageLayout.vue';
import SingletonMaps from './SingletonMaps.vue';
import { parseSamplePath, providerPath, samplePath, type MapProvider } from './app/appRouting';

// The React example's App.tsx + ClientMapRoutes.tsx (no SSR: no crawlable
// fallback, the routes render directly).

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

watch([() => parsed.value.providerPath, language, () => parsed.value.page], ([currentProviderPath, currentLanguage, page]) => {
  updatePageMetadata(page, currentProviderPath, currentLanguage);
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
          <SingletonMaps>
            <RouterView />
          </SingletonMaps>
        </SamplePageLayout>
      </main>
    </div>
  </div>
</template>
