<script setup lang="ts">
import { computed, shallowRef, watch } from 'vue';
import { useRoute } from 'vue-router';
import type { MapDesignTypeInterface, MapViewStateInterface } from '@mapconductor/js-sdk-core';
import MapViewContainer from '../../../MapViewContainer.vue';
import type { MapDesignOption } from '../../../providers/designOptions/types';

const INIT_CAMERA = { lat: 21.382314, lng: -157.933097, zoom: 12 };

// Each loader dynamically imports only the design-option metadata for one
// provider. Design metadata (tile URLs, style ids, etc.) lives in the same
// bundled package as that provider's heavy runtime SDK, and these packages
// aren't marked "sideEffects": false, so importing anything from e.g.
// @mapconductor/vue-for-maplibre at module scope would pull maplibre-gl
// itself into whatever chunk this page ends up in. Loading them on demand
// keeps each provider's SDK isolated in its own chunk (see singletonMaps.ts).
const DESIGN_OPTIONS_LOADERS: Record<string, () => Promise<MapDesignOption[]>> = {
  'google-maps': () => import('../../../providers/designOptions/googleDesignOptions').then(m => m.GOOGLE_MAP_2D_DESIGNS),
  'google-maps-3d': () => import('../../../providers/designOptions/googleDesignOptions').then(m => m.GOOGLE_MAP_DESIGNS),
  maplibre: () => import('../../../providers/designOptions/maplibreDesignOptions').then(m => m.MAPLIBRE_DESIGNS),
  'maplibre-3d': () => import('../../../providers/designOptions/maplibreDesignOptions').then(m => m.MAPLIBRE_DESIGNS),
  mapbox: () => import('../../../providers/designOptions/mapboxDesignOptions').then(m => m.MAPBOX_DESIGNS),
  leaflet: () => import('../../../providers/designOptions/leafletDesignOptions').then(m => m.LEAFLET_DESIGNS),
  openlayers: () => import('../../../providers/designOptions/openLayersDesignOptions').then(m => m.OPENLAYERS_DESIGNS),
  arcgis: () => import('../../../providers/designOptions/arcgisDesignOptions').then(m => m.ARCGIS_DESIGNS),
  'arcgis-3d': () => import('../../../providers/designOptions/arcgisDesignOptions').then(m => m.ARCGIS_DESIGNS),
  mapkit: () => import('../../../providers/designOptions/mapkitDesignOptions').then(m => m.MAPKIT_DESIGNS),
  azuremaps: () => import('../../../providers/designOptions/azuremapsDesignOptions').then(m => m.AZUREMAPS_DESIGNS),
  cesium: () => import('../../../providers/designOptions/cesiumDesignOptions').then(m => m.CESIUM_DESIGNS),
  here: () => import('../../../providers/designOptions/hereDesignOptions').then(m => m.HERE_DESIGNS),
  maptiler: () => import('../../../providers/designOptions/maptilerDesignOptions').then(m => m.MAPTILER_DESIGNS),
  tomtom: () => import('../../../providers/designOptions/tomtomDesignOptions').then(m => m.TOMTOM_DESIGNS),
  longdo: () => import('../../../providers/designOptions/longdoDesignOptions').then(m => m.LONGDO_DESIGNS),
  mappls: () => import('../../../providers/designOptions/mapplsDesignOptions').then(m => m.MAPPLS_DESIGNS),
  deckgl: () => import('../../../providers/designOptions/deckglDesignOptions').then(m => m.DECKGL_DESIGNS),
};

const route = useRoute();
const mapViewState = shallowRef<MapViewStateInterface<MapDesignTypeInterface<unknown>> | null>(null);
const mapProviderName = computed(() => {
  const paths = route.path.split('/');
  if (!Array.isArray(paths) || paths.length < 2) return null;
  return paths[1];
});
const mapDesignOptions = shallowRef<MapDesignOption[]>([]);
const selectedDesignId = shallowRef('');

watch(mapProviderName, (providerName, _previous, onCleanup) => {
  const loader = providerName ? DESIGN_OPTIONS_LOADERS[providerName] : undefined;
  if (!loader) {
    throw new Error(`[debug] Not defined MapTypeDesign for ${providerName}`);
  }
  let active = true;
  mapDesignOptions.value = [];
  loader().then(options => {
    if (active) mapDesignOptions.value = options;
  });
  onCleanup(() => {
    active = false;
  });
}, { immediate: true });

watch([mapViewState, mapDesignOptions], ([state, options]) => {
  if (state && options.length > 0) {
    selectedDesignId.value = String(state.mapDesignType.id);
  }
}, { immediate: true });

function handleDesignChange(designId: string) {
  const state = mapViewState.value;
  if (!state) return;
  const option = mapDesignOptions.value.find(item => item.design.id === designId);
  if (!option) return;

  state.mapDesignType = option.design;
  selectedDesignId.value = String(state.mapDesignType.id);
}
</script>

<template>
  <MapViewContainer :initial-camera="INIT_CAMERA" @state-ready="state => (mapViewState = state)">
    <div v-if="mapViewState && mapDesignOptions.length > 0" class="map-design-selector">
      <label>
        <span>Map design</span>
        <select
          :value="selectedDesignId"
          @change="event => handleDesignChange((event.target as HTMLSelectElement).value)"
        >
          <option
            v-for="option in mapDesignOptions"
            :key="String(option.design.id)"
            :value="String(option.design.id)"
          >
            {{ option.label }}
          </option>
        </select>
      </label>
    </div>
  </MapViewContainer>
</template>
