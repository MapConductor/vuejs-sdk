<script setup lang="ts">
import { computed, provide, ref, watch } from 'vue';
import type { SupportedLanguage } from '../samples/sampleRegistry';
import SamplePageSeo from '../samples/SamplePageSeo.vue';
import SampleDocumentation from './SampleDocumentation.vue';
import SampleIntroOverlay from './SampleIntroOverlay.vue';
import { BelowMapSlot } from './belowMapSlot';
import { translate } from '../samples/i18n';

/**
 * The page frame around every sample: SEO text, the map stage (the shared maps
 * and the page go in the default slot), the below-map card slot and the code
 * documentation. Stays mounted across navigation, which is what keeps the
 * shared maps in it alive (SingletonMaps.vue).
 */
const props = defineProps<{
  page: string;
  provider: string;
  language: SupportedLanguage;
}>();

const belowMap = ref<HTMLElement | null>(null);
provide(BelowMapSlot, belowMap);

const labels = computed(() => ({
  enter: translate(props.language, { en: 'Full screen', ja: '全画面表示', 'es-419': 'Pantalla completa', de: 'Vollbild', th: 'เต็มหน้าจอ', hi: 'फ़ुल स्क्रीन' }),
  exit: translate(props.language, { en: 'Exit full screen', ja: '全画面表示を終了', 'es-419': 'Salir de pantalla completa', de: 'Vollbild beenden', th: 'ออกจากโหมดเต็มหน้าจอ', hi: 'फ़ुल स्क्रीन से बाहर निकलें' }),
}));

/*
 * Full screen for the map stage. The Fullscreen API where there is one; where
 * there is not (iPhone Safari has none for a div), the stage is fixed over the
 * whole page instead. Escape leaves either way. The maps live inside the stage
 * (SingletonMaps), so they grow with it.
 */
const stage = ref<HTMLDivElement | null>(null);
const fullscreen = ref(false);

// Maps that size themselves on window resize only (not every SDK watches its container).
const announceResize = () => requestAnimationFrame(() => window.dispatchEvent(new Event('resize')));

function toggleFullscreen() {
  if (!fullscreen.value) {
    fullscreen.value = true;
    stage.value?.requestFullscreen?.().catch(() => {});
  } else {
    fullscreen.value = false;
    if (document.fullscreenElement) document.exitFullscreen().catch(() => {});
  }
  announceResize();
}

watch(fullscreen, (isFullscreen, _previous, onCleanup) => {
  if (!isFullscreen) return;
  // Leaving native full screen (the system back gesture, Escape) ends ours too.
  const onChange = () => {
    if (!document.fullscreenElement) {
      fullscreen.value = false;
      announceResize();
    }
  };
  const onKey = (event: KeyboardEvent) => {
    if (event.key === 'Escape' && !document.fullscreenElement) {
      fullscreen.value = false;
      announceResize();
    }
  };
  // The page behind must not scroll under the fixed stage.
  const overflow = document.body.style.overflow;
  document.body.style.overflow = 'hidden';
  document.addEventListener('fullscreenchange', onChange);
  document.addEventListener('keydown', onKey);
  onCleanup(() => {
    document.body.style.overflow = overflow;
    document.removeEventListener('fullscreenchange', onChange);
    document.removeEventListener('keydown', onKey);
  });
});
</script>

<template>
  <!-- The Hello Map tutorial is a full-page article (its own live demo + steps),
       not the standard map-stage + documentation layout. -->
  <div v-if="page === 'hello-map'" class="sample-page-layout hello-map-page">
    <SamplePageSeo :page="page" :provider="provider" :language="language" />
    <slot />
  </div>
  <div v-else class="sample-page-layout">
    <SamplePageSeo :page="page" :provider="provider" :language="language" />
    <div class="sample-map-padding">
      <div ref="stage" :class="`sample-map-stage${fullscreen ? ' is-fullscreen' : ''}`">
        <!-- Camera Sync has its own full screen, for both of its maps. -->
        <button
          v-if="page !== 'camera-sync'"
          type="button"
          class="map-fullscreen-button"
          :aria-pressed="fullscreen"
          :aria-label="fullscreen ? labels.exit : labels.enter"
          :title="fullscreen ? labels.exit : labels.enter"
          @click="toggleFullscreen"
        >
          <svg viewBox="0 0 24 24" width="20" height="20" aria-hidden="true">
            <path v-if="fullscreen" d="M9 4v5H4M15 4v5h5M9 20v-5H4M15 20v-5h5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
            <path v-else d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
          </svg>
        </button>
        <slot>
          <div class="sample-map-placeholder" aria-hidden="true">
            {{ translate(language, {
              en: 'Loading map…',
              ja: '地図を読み込んでいます…',
              'es-419': 'Cargando el mapa…',
              de: 'Karte wird geladen…',
              th: 'กำลังโหลดแผนที่…',
              hi: 'मैप लोड हो रहा है…',
            }) }}
          </div>
        </slot>
        <SampleIntroOverlay :page="page" :language="language" />
      </div>
    </div>
    <div ref="belowMap" class="below-map-slot" />
    <SampleDocumentation :page="page" :provider="provider" :language="language" />
  </div>
</template>
