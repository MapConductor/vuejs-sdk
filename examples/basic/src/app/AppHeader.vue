<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import type { SupportedLanguage } from '../samples/sampleRegistry';
import { translate } from '../samples/i18n';
import type { MapProvider } from './appRouting';

const PROVIDERS: Array<{ value: MapProvider; label: string }> = [
  { value: 'maplibre', label: 'MapLibre' },
  { value: 'mapbox', label: 'Mapbox' },
  { value: 'leaflet', label: 'Leaflet' },
  { value: 'openlayers', label: 'OpenLayers' },
  { value: 'arcgis', label: 'ArcGIS 2D' },
  { value: 'arcgis-3d', label: 'ArcGIS 3D' },
  { value: 'mapkit', label: 'MapKit' },
  { value: 'azuremaps', label: 'Azure Maps' },
  { value: 'cesium', label: 'Cesium' },
  { value: 'here', label: 'HERE' },
  { value: 'tomtom', label: 'TomTom' },
  { value: 'maptiler', label: 'MapTiler' },
  { value: 'longdo', label: 'Longdo' },
  { value: 'mappls', label: 'Mappls' },
  { value: 'deckgl', label: 'deck.gl' },
  { value: 'google', label: 'Google Maps' },
  { value: 'google-3d', label: 'Google Maps 3D' },
];

const LANGUAGES: Array<{ value: SupportedLanguage; label: string; short: string }> = [
  { value: 'en', label: 'English', short: 'EN' },
  { value: 'ja', label: '日本語', short: 'JA' },
  { value: 'es-419', label: 'Español (Latinoamérica)', short: 'ES' },
  { value: 'de', label: 'Deutsch', short: 'DE' },
  { value: 'th', label: 'ไทย', short: 'TH' },
  { value: 'hi', label: 'हिन्दी', short: 'HI' },
];

type IconMenu = 'provider' | 'language' | null;

const props = defineProps<{
  language: SupportedLanguage;
  provider: MapProvider | null;
  showProviderSelector: boolean;
  onOpenMenu: () => void;
  onProviderChange: (provider: MapProvider) => void;
  onLanguageChange: (language: SupportedLanguage) => void;
}>();

const openMenu = ref<IconMenu>(null);
const controls = ref<HTMLDivElement | null>(null);

watch(openMenu, (menu, _previous, onCleanup) => {
  if (!menu) return;
  const handlePointer = (event: MouseEvent) => {
    if (controls.value && !controls.value.contains(event.target as Node)) {
      openMenu.value = null;
    }
  };
  const handleEscape = (event: KeyboardEvent) => {
    if (event.key === 'Escape') openMenu.value = null;
  };
  document.addEventListener('mousedown', handlePointer);
  document.addEventListener('keydown', handleEscape);
  onCleanup(() => {
    document.removeEventListener('mousedown', handlePointer);
    document.removeEventListener('keydown', handleEscape);
  });
});

const activeLanguageShort = computed(() => LANGUAGES.find(l => l.value === props.language)?.short ?? 'EN');
const activeProviderLabel = computed(() => PROVIDERS.find(p => p.value === props.provider)?.label ?? 'Provider');

function toggle(menu: Exclude<IconMenu, null>) {
  openMenu.value = openMenu.value === menu ? null : menu;
}
function selectProvider(provider: MapProvider) {
  props.onProviderChange(provider);
  openMenu.value = null;
}
function selectLanguage(language: SupportedLanguage) {
  props.onLanguageChange(language);
  openMenu.value = null;
}
</script>

<template>
  <header class="header">
    <h1>MapConductor Vue SDK Samples</h1>
    <div ref="controls" class="header-controls">
      <button type="button" class="menu-button" aria-label="Open samples menu" @click="onOpenMenu">
        <span /><span /><span />
      </button>
      <label v-if="showProviderSelector" class="provider-control"><span>Provider</span>
        <select
          :value="provider ?? 'maplibre'"
          data-testid="provider-select"
          @change="event => onProviderChange((event.target as HTMLSelectElement).value as MapProvider)"
        >
          <!-- `selected` too: a pre-rendered page shows its choice before hydration. -->
          <option v-for="p in PROVIDERS" :key="p.value" :value="p.value" :selected="p.value === (provider ?? 'maplibre')">{{ p.label }}</option>
        </select>
      </label>
      <div v-if="showProviderSelector" class="header-icon-control">
        <button
          type="button"
          class="header-icon-button"
          :aria-label="`Provider: ${activeProviderLabel}`"
          :aria-expanded="openMenu === 'provider'"
          @click="toggle('provider')"
        >
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <polygon points="12 2 2 7 12 12 22 7 12 2" />
            <polyline points="2 17 12 22 22 17" />
            <polyline points="2 12 12 17 22 12" />
          </svg>
        </button>
        <div v-if="openMenu === 'provider'" class="header-icon-menu" role="menu">
          <button
            v-for="p in PROVIDERS"
            :key="p.value"
            type="button"
            role="menuitemradio"
            :aria-checked="provider === p.value"
            :class="`header-icon-menu-item${provider === p.value ? ' active' : ''}`"
            @click="selectProvider(p.value)"
          >
            {{ p.label }}
          </button>
        </div>
      </div>
      <label class="language-control"><span>{{ translate(language, {
        en: 'Language',
        ja: '言語',
        'es-419': 'Idioma',
        de: 'Sprache',
        th: 'ภาษา',
        hi: 'भाषा',
      }) }}</span>
        <select
          :value="language"
          data-testid="language-select"
          @change="event => onLanguageChange((event.target as HTMLSelectElement).value as SupportedLanguage)"
        >
          <option v-for="l in LANGUAGES" :key="l.value" :value="l.value" :selected="l.value === language">{{ l.label }}</option>
        </select>
      </label>
      <div class="header-icon-control">
        <button
          type="button"
          class="header-icon-button header-language-icon-button"
          :aria-label="`Language: ${activeLanguageShort}`"
          :aria-expanded="openMenu === 'language'"
          @click="toggle('language')"
        >
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <circle cx="12" cy="12" r="10" />
            <line x1="2" y1="12" x2="22" y2="12" />
            <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
          </svg>
          <span class="header-language-short">{{ activeLanguageShort }}</span>
        </button>
        <div v-if="openMenu === 'language'" class="header-icon-menu" role="menu">
          <button
            v-for="l in LANGUAGES"
            :key="l.value"
            type="button"
            role="menuitemradio"
            :aria-checked="language === l.value"
            :class="`header-icon-menu-item${language === l.value ? ' active' : ''}`"
            @click="selectLanguage(l.value)"
          >
            {{ l.label }}
          </button>
        </div>
      </div>
    </div>
  </header>
</template>
