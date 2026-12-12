<script setup lang="ts">
import { computed, shallowRef } from 'vue';
import {
  ColorDefaultIcon,
  createGeoPoint,
  createMarkerState,
  type MarkerLabelPosition,
} from '@mapconductor/js-sdk-core';
import { InfoBubble, Markers } from '@mapconductor/js-sdk-vue';
import MapViewContainer from '../../../MapViewContainer.vue';
import LoadingOverlay from '../../../components/LoadingOverlay.vue';
import { useLoadingOverlay } from '../../../components/useLoadingOverlay';

// 信州大学（松本キャンパス）周辺に 3 × 3 で並べ、それぞれ違う labelPosition を付ける。
const CENTER = { latitude: 36.2526, longitude: 137.9828 };
const INIT_CAMERA = { lat: CENTER.latitude, lng: CENTER.longitude, zoom: 15 };
const STEP = { latitude: 0.004, longitude: 0.007 };

const POSITIONS: MarkerLabelPosition[][] = [
  ['left top', 'center top', 'right top'],
  ['left center', 'center center', 'right center'],
  ['left bottom', 'center bottom', 'right bottom'],
];

const loading = useLoadingOverlay();
const selectedId = shallowRef<string | null>(null);
// Created once (React: useMemo with no deps). A plain const, kept out of ref().
const markers = POSITIONS.flatMap((row, rowIndex) =>
  row.map((labelPosition, columnIndex) =>
    createMarkerState({
      id: labelPosition,
      position: createGeoPoint({
        latitude: CENTER.latitude + (1 - rowIndex) * STEP.latitude,
        longitude: CENTER.longitude + (columnIndex - 1) * STEP.longitude,
      }),
      icon: new ColorDefaultIcon({
        label: labelPosition === 'center center' ? '信' : '信州大学',
        labelPosition,
        debug: true,
      }),
      extra: labelPosition,
      onClick: state => { selectedId.value = state.id; },
    }),
  ),
);
const selected = computed(() => markers.find(marker => marker.id === selectedId.value));
</script>

<template>
  <MapViewContainer :initial-camera="INIT_CAMERA" @map-click="selectedId = null">
    <Markers :states="markers" v-bind="loading.bind('markers')" />
    <LoadingOverlay :visible="loading.active" />
    <InfoBubble v-if="selected" :key="selected.id" :marker="selected" bubble-color="#ffffff" border-color="#000000">
      <code>labelPosition: "{{ selected.extra as string }}"</code>
    </InfoBubble>
  </MapViewContainer>
</template>
