<script setup lang="ts">
import { shallowRef } from 'vue';
import { ColorDefaultIcon, createGeoPoint, createMarkerState } from '@mapconductor/js-sdk-core';
import { InfoBubble, Marker } from '@mapconductor/js-sdk-vue';
import MapViewContainer from '../../MapViewContainer.vue';

interface LocationInfo extends Record<string, unknown> {
  name: string;
  description: string;
  rating: number;
}

const INIT_CAMERA = { lat: 37.7749, lng: -122.4194, zoom: 10 };

const selectedMarkerId = shallowRef<string | null>('golden-gate-park');
// Created once (React: useMemo with no deps). A plain const, kept out of ref().
const locationInfo: LocationInfo = {
  name: 'Golden Gate Park',
  description: 'A large urban park with gardens, museums, and recreational areas.',
  rating: 4.5,
};
const marker = createMarkerState({
  id: 'golden-gate-park',
  position: createGeoPoint({ latitude: 37.7694, longitude: -122.4862 }),
  icon: new ColorDefaultIcon({ fillColor: '#22c55e', label: '🌳' }),
  extra: locationInfo,
  onClick: state => { selectedMarkerId.value = state.id; },
});
const info = marker.extra as LocationInfo;
</script>

<template>
  <MapViewContainer :initial-camera="INIT_CAMERA" @map-click="selectedMarkerId = null">
    <Marker :state="marker" />
    <InfoBubble
      v-if="selectedMarkerId === marker.id"
      :marker="marker"
      bubble-color="#ffffff"
      border-color="#000000"
      :content-padding="16"
      :corner-radius="12"
    >
      <div class="rich-location-bubble">
        <strong>{{ info.name }}</strong>
        <p>{{ info.description }}</p>
        <div class="rating-row" :aria-label="`${info.rating} out of 5`">
          <span class="rating-stars">
            <span v-for="index in 5" :key="index" :class="index - 1 < Math.floor(info.rating) ? 'filled' : ''">★</span>
          </span>
          <span>{{ info.rating }}/5</span>
        </div>
      </div>
    </InfoBubble>
  </MapViewContainer>
</template>
