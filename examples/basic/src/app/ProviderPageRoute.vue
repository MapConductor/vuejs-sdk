<script setup lang="ts">
import { computed, defineAsyncComponent, type Component } from 'vue';
import { useRoute } from 'vue-router';
import { getSamplePageDefinition } from '../samples/sampleRegistry';
import { FALLBACK_PAGE, PAGE_COMPONENTS } from '../pages';
import NotPortedPage from '../pages/NotPortedPage.vue';
import SamplePageLoadingPlaceholder from '../components/SamplePageLoadingPlaceholder.vue';

// The React example's ProviderPageRoute (ClientMapRoutes.tsx). The redirects are
// in router.ts; this picks the page component.

// One async component per page, made once: the same page keeps the same
// component (and its instance and state) when only the provider changes.
const asyncPages = new Map<string, Component>();
function pageComponent(page: string): Component {
  let component = asyncPages.get(page);
  if (!component) {
    const loader = PAGE_COMPONENTS[page];
    component = loader
      ? defineAsyncComponent({ loader, loadingComponent: SamplePageLoadingPlaceholder })
      : NotPortedPage;
    asyncPages.set(page, component);
  }
  return component;
}

const route = useRoute();
const page = computed(() => String(route.params.page));
const isUnavailable = computed(() =>
  getSamplePageDefinition(page.value)?.unavailableProviders?.includes(String(route.params.provider)) ?? false,
);
const current = computed(() => pageComponent(isUnavailable.value ? FALLBACK_PAGE : page.value));
</script>

<template>
  <component :is="current" />
  <div v-if="isUnavailable" class="provider-unavailable-overlay" role="status" aria-live="polite">
    <div class="provider-unavailable-box">
      This feature is not available on this provider
    </div>
  </div>
</template>
