<script setup lang="ts">
import { shallowRef } from 'vue';
import {
  createGeoPoint,
  type MapDesignTypeInterface,
  type MapViewStateInterface,
} from '@mapconductor/js-sdk-core';
import ControlPanel from '../../components/ControlPanel.vue';
import ThreeMapObject from '../../components/ThreeMapObject.vue';
import MapViewContainer from '../../MapViewContainer.vue';
import { useSampleI18n } from '../../samples/i18n';

const TOKYO_STATION_CAMERA = {
  lat: 35.6812,
  lng: 139.7671,
  zoom: 16,
  tilt: 45,
};

const { language } = useSampleI18n();
const mapViewState = shallowRef<MapViewStateInterface<MapDesignTypeInterface<unknown>> | null>(null);
const position = createGeoPoint({
  latitude: TOKYO_STATION_CAMERA.lat,
  longitude: TOKYO_STATION_CAMERA.lng,
});
</script>

<template>
  <MapViewContainer :initial-camera="TOKYO_STATION_CAMERA" @state-ready="state => (mapViewState = state)">
    <ThreeMapObject v-if="mapViewState" :map-view-state="mapViewState" :position="position" />
    <ControlPanel title="Three.js">
      <p>
        {{ language === 'ja'
          ? '回転する立体オブジェクトは東京駅の座標に固定されています。地図を移動・ズームして追従を確認してください。'
          : 'The rotating 3D object is anchored at Tokyo Station. Move and zoom the map to see it follow the coordinate.' }}
      </p>
    </ControlPanel>
  </MapViewContainer>
</template>
