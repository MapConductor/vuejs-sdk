<script setup lang="ts">
import { ref } from 'vue';
import {
  MapLibreDesign,
  MapLibreMapView,
  useMapLibreViewState,
} from '@mapconductor/vue-for-maplibre';
import '@mapconductor/vue-for-maplibre/style.css';
import {
  createGeoPoint,
  createMapCameraPosition,
  createMarkerState,
} from '@mapconductor/js-sdk-core';
import { InfoBubble, Marker } from '@mapconductor/js-sdk-vue';

// 東京駅。
const TOKYO = createGeoPoint({ latitude: 35.6812, longitude: 139.7671 });
const INITIAL_CAMERA = createMapCameraPosition({ position: TOKYO, zoom: 14 });

/** 動く Hello Map 本体：地図＋マーカー＋クリックで InfoBubble。 */
const mapViewState = useMapLibreViewState({
  mapDesignType: MapLibreDesign.OsmBright,
  cameraPosition: INITIAL_CAMERA,
});

const selected = ref(false);

// A plain const: created once per component, and kept out of ref() (VUE_PORT.md).
const marker = createMarkerState({
  id: 'hello',
  position: TOKYO,
  onClick: () => { selected.value = true; },
});
</script>

<template>
  <div class="hello-map-frame">
    <MapLibreMapView :state="mapViewState" @map-click="selected = false">
      <Marker :state="marker" />
      <InfoBubble v-if="selected" :marker="marker">
        <div class="hello-map-bubble">Hello, MapConductor</div>
      </InfoBubble>
    </MapLibreMapView>
  </div>
</template>
