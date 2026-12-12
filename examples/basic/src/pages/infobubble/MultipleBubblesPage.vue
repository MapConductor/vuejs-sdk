<script setup lang="ts">
import { shallowRef } from 'vue';
import { ColorDefaultIcon, createGeoPoint, createMarkerState } from '@mapconductor/js-sdk-core';
import { InfoBubble, Markers } from '@mapconductor/js-sdk-vue';
import MapViewContainer from '../../MapViewContainer.vue';
import LoadingOverlay from '../../components/LoadingOverlay.vue';
import { useLoadingOverlay } from '../../components/useLoadingOverlay';

const INIT_CAMERA = { lat: 37.7749, lng: -122.4194, zoom: 15, tilt: 45 };

const loading = useLoadingOverlay();
const selectedMarkerIds = shallowRef<Set<string>>(new Set(['marker_0', 'marker_1', 'marker_2']));

function closeBubble(id: string) {
  const next = new Set(selectedMarkerIds.value);
  next.delete(id);
  selectedMarkerIds.value = next;
}

// Created once (React: useMemo with no deps). A plain const, kept out of ref().
const markers = [
  {
    position: createGeoPoint({ latitude: 37.7749, longitude: -122.4194 }),
    name: 'Restaurant A',
    color: '#ef4444',
  },
  {
    position: createGeoPoint({ latitude: 37.7849, longitude: -122.4094 }),
    name: 'Hotel B',
    color: '#2563eb',
  },
  {
    position: createGeoPoint({ latitude: 37.7649, longitude: -122.4294 }),
    name: 'Shop C',
    color: '#22c55e',
  },
].map((data, index) =>
  createMarkerState({
    id: `marker_${index}`,
    position: data.position,
    icon: new ColorDefaultIcon({ fillColor: data.color, label: `${index + 1}`, labelTextColor: '#ffffff' }),
    extra: data.name,
    onClick: state => {
      const next = new Set(selectedMarkerIds.value);
      if (next.has(state.id)) next.delete(state.id);
      else next.add(state.id);
      selectedMarkerIds.value = next;
    },
  }),
);
</script>

<template>
  <MapViewContainer :initial-camera="INIT_CAMERA" @map-click="selectedMarkerIds = new Set()">
    <Markers :states="markers" v-bind="loading.bind('markers')" />
    <LoadingOverlay :visible="loading.active" />
    <template v-for="marker in markers" :key="marker.id">
      <InfoBubble v-if="selectedMarkerIds.has(marker.id)" :marker="marker" bubble-color="#ffffff" border-color="#000000">
        <button type="button" class="multi-bubble-content" @click="closeBubble(marker.id)">
          <strong>{{ marker.extra as string }}</strong>
          <span>Tap to close</span>
        </button>
      </InfoBubble>
    </template>
  </MapViewContainer>
</template>
