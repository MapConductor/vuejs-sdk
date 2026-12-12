<script setup lang="ts">
import { computed } from 'vue';
import { createMapCameraPosition, type MarkerState } from '@mapconductor/js-sdk-core';
import { InfoBubble } from '@mapconductor/js-sdk-vue';
import type { PostOfficeMapState } from './PostOfficeMapProvider.vue';
import type { PostOfficeExtra } from './usePostOfficeMarkers';

const props = defineProps<{
  marker: MarkerState;
  mapViewState: PostOfficeMapState;
}>();

const extra = computed(() => props.marker.extra as unknown as PostOfficeExtra);
const zoomIn = () => props.mapViewState.moveCameraTo(
  createMapCameraPosition({ position: props.marker.position, zoom: 18, tilt: 30 }),
  2000,
);
</script>

<template>
  <InfoBubble :marker="marker" bubble-color="#ffffff" border-color="#ef4444">
    <div class="bubble-content" :style="{ cursor: 'pointer' }" @click="zoomIn">
      <strong>{{ extra.name }}</strong>
      <span>{{ extra.address }}</span>
    </div>
  </InfoBubble>
</template>
