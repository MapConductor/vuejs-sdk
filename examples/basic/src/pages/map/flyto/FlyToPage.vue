<script setup lang="ts">
import { computed, onBeforeUnmount, shallowRef } from 'vue';
import {
  ImageIcon,
  createGeoPoint,
  createMapCameraPosition,
  createMarkerState,
  createPolylineState,
  type GeoPoint,
  type MapDesignTypeInterface,
  type MapViewStateInterface,
} from '@mapconductor/js-sdk-core';
import { Markers, Polyline } from '@mapconductor/js-sdk-vue';
import ControlPanel from '../../../components/ControlPanel.vue';
import MapViewContainer from '../../../MapViewContainer.vue';
import { useSampleI18n } from '../../../samples/i18n';
import LoadingOverlay from '../../../components/LoadingOverlay.vue';
import { useLoadingOverlay } from '../../../components/useLoadingOverlay';

const INIT_CAMERA = { lat: 35.0, lng: 0.0, zoom: 3 };

const CITIES = [
  { id: 'tokyo', label: 'Tokyo', latitude: 35.6762, longitude: 139.6503, icon: 'tokyo.png' },
  { id: 'honolulu', label: 'Honolulu', latitude: 21.3099, longitude: -157.8581, icon: 'honolulu.png' },
  { id: 'new-york', label: 'New York', latitude: 40.7128, longitude: -74.006, icon: 'newyork.png' },
  { id: 'london', label: 'London', latitude: 51.5074, longitude: -0.1278, icon: 'london.png' },
  { id: 'sydney', label: 'Sydney', latitude: -33.9506, longitude: 151.1815, icon: 'sydney.png' },
] as const;

const CONNECTIONS = [
  { id: 'honolulu-to-new-york', from: 'honolulu', to: 'new-york', color: 'rgba(0, 255, 0, 0.7)' },
  { id: 'honolulu-to-sydney', from: 'honolulu', to: 'sydney', color: 'rgba(179, 0, 0, 0.7)' },
  { id: 'tokyo-to-london', from: 'tokyo', to: 'london', color: 'rgba(255, 0, 255, 0.7)' },
  { id: 'tokyo-to-new-york', from: 'tokyo', to: 'new-york', color: 'rgba(0, 0, 255, 0.7)' },
  { id: 'tokyo-to-honolulu', from: 'tokyo', to: 'honolulu', color: 'rgba(255, 89, 31, 0.7)' },
  { id: 'london-to-new-york', from: 'london', to: 'new-york', color: 'rgba(191, 0, 0, 0.7)' },
  { id: 'london-to-sydney', from: 'london', to: 'sydney', color: 'rgba(255, 0, 255, 0.7)' },
] as const;

function loadImage(url: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error(`Failed to load icon: ${url}`));
    image.src = url;
  });
}

const mapViewState = shallowRef<MapViewStateInterface<MapDesignTypeInterface<unknown>> | null>(null);
const loading = useLoadingOverlay();
const { t } = useSampleI18n();
const icons = shallowRef<Map<string, ImageIcon> | null>(null);
const geodesic = shallowRef(false);

let active = true;
Promise.all(CITIES.map(async city => {
  const image = await loadImage(`${import.meta.env.BASE_URL}city-icons/${city.icon}`);
  return [city.id, new ImageIcon(image)] as const;
}))
  .then(entries => {
    if (active) icons.value = new Map(entries);
  })
  .catch(() => {
    if (active) icons.value = new Map();
  });
onBeforeUnmount(() => {
  active = false;
});

const markers = computed(() => CITIES.map(city => createMarkerState({
  id: city.id,
  position: createGeoPoint({ latitude: city.latitude, longitude: city.longitude }),
  extra: city.label,
  icon: icons.value?.get(city.id),
})));

const polylines = computed(() => {
  const positions = new Map(markers.value.map(marker => [marker.id, marker.position]));

  return CONNECTIONS.map(connection => createPolylineState({
    id: connection.id,
    points: [positions.get(connection.from)!, positions.get(connection.to)!],
    strokeColor: connection.color,
    strokeWidth: 3,
    geodesic: geodesic.value,
  }));
});

function flyTo(position: GeoPoint) {
  mapViewState.value?.moveCameraTo(
    createMapCameraPosition({ position, zoom: 13 }),
    1600,
  );
}
</script>

<template>
  <MapViewContainer :initial-camera="INIT_CAMERA" @state-ready="state => (mapViewState = state)">
    <template v-if="mapViewState">
      <Polyline v-for="polyline in polylines" :key="polyline.id" :state="polyline" />
      <Markers :states="markers" v-bind="loading.bind('markers')" />
      <LoadingOverlay :visible="loading.active" />
      <ControlPanel :title="t({
        en: 'Fly To',
        ja: 'カメラ移動',
        'es-419': 'Volar a un lugar',
        de: 'Kamerafahrt',
        th: 'การเคลื่อนกล้อง',
        hi: 'किसी बिंदु तक उड़ान',
      })">
        <label class="toggle-control">
          <input
            class="toggle-control-input"
            type="checkbox"
            role="switch"
            :checked="geodesic"
            @change="event => (geodesic = (event.target as HTMLInputElement).checked)"
          >
          <span class="toggle-control-track" aria-hidden="true">
            <span class="toggle-control-thumb" />
          </span>
          <span>geodesic</span>
        </label>
        <div class="button-grid">
          <button
            v-for="marker in markers"
            :key="marker.id"
            @click="flyTo(marker.position)"
          >
            {{ marker.extra as string }}
          </button>
        </div>
      </ControlPanel>
    </template>
  </MapViewContainer>
</template>
