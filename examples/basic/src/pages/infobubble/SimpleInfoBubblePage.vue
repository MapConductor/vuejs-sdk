<script setup lang="ts">
import { shallowRef } from 'vue';
import { ColorDefaultIcon, createGeoPoint, createMarkerState } from '@mapconductor/js-sdk-core';
import { InfoBubble, Marker } from '@mapconductor/js-sdk-vue';
import MapViewContainer from '../../MapViewContainer.vue';

const SAN_FRANCISCO = createGeoPoint({ latitude: 37.7749, longitude: -122.4194 });
const INIT_CAMERA = { lat: 37.7749, lng: -122.4194, zoom: 10 };

const selectedMarkerId = shallowRef<string | null>('simple-text-bubble');
// Created once (React: useMemo with no deps). A plain const, kept out of ref().
const marker = createMarkerState({
  id: 'simple-text-bubble',
  position: SAN_FRANCISCO,
  icon: new ColorDefaultIcon({ fillColor: '#2563eb', label: 'SF', labelTextColor: '#ffffff' }),
  extra: 'San Francisco - The Golden Gate City',
  onClick: state => { selectedMarkerId.value = state.id; },
});
</script>

<template>
  <MapViewContainer :initial-camera="INIT_CAMERA" @map-click="selectedMarkerId = null">
    <Marker :state="marker" />
    <InfoBubble v-if="selectedMarkerId === marker.id" :marker="marker">
      <div class="bubble-content simple-text-bubble">
        {{ marker.extra as string }}
      </div>
    </InfoBubble>
  </MapViewContainer>
</template>
