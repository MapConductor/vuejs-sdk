<script setup lang="ts">
import { shallowRef } from 'vue';
import {
  ColorDefaultIcon,
  MarkerAnimation,
  createGeoPoint,
  createMarkerState,
  createPolylineState,
  type GeoPoint,
  type MarkerState,
} from '@mapconductor/js-sdk-core';
import { Markers, Polyline } from '@mapconductor/js-sdk-vue';
import ControlPanel from '../../../components/ControlPanel.vue';
import MapViewContainer from '../../../MapViewContainer.vue';
import { useSampleI18n } from '../../../samples/i18n';
import LoadingOverlay from '../../../components/LoadingOverlay.vue';
import { useLoadingOverlay } from '../../../components/useLoadingOverlay';

const INIT_CAMERA = { lat: 35.548852, lng: 139.784086, zoom: 4 };

const loading = useLoadingOverlay();
const { t } = useSampleI18n();
const clickMarkers = shallowRef<MarkerState[]>([]);
// The Android polyline-click sample draws no waypoint markers, so neither do
// we: the points only feed the polylines below.
const points: GeoPoint[] = [
  createGeoPoint({ latitude: 35.548852, longitude: 139.784086 }), // HND
  createGeoPoint({ latitude: 37.615223, longitude: -122.389979 }), // SFO
  createGeoPoint({ latitude: 21.324513, longitude: -157.925074 }), // HNL
];

// Created once (React: useMemo on the constant points). Plain constants, kept out of ref().
const polyline = createPolylineState({
  id: 'example_polyline',
  points,
  strokeColor: '#ff0000',
  strokeWidth: 4,
  geodesic: true,
  onClick: event => {
    const prev = clickMarkers.value;
    clickMarkers.value = [...prev, createMarkerState({
      id: `polyline-click-${prev.length}`,
      position: event.clicked,
      animation: MarkerAnimation.Drop,
      icon: new ColorDefaultIcon({ fillColor: event.state.strokeColor }),
      clickable: false,
    })];
  },
});
const straightPolyline = polyline.copy({
  id: `${polyline.id}-straight`,
  geodesic: false,
  strokeColor: '#0000ff',
});
</script>

<template>
  <MapViewContainer :initial-camera="INIT_CAMERA">
    <Polyline :state="polyline" />
    <Polyline :state="straightPolyline" />
    <Markers :states="clickMarkers" v-bind="loading.bind('markers')" />
    <LoadingOverlay :visible="loading.active" />
    <ControlPanel :title="t({ en: 'Description', ja: '説明', 'es-419': 'Descripción', de: 'Beschreibung', th: 'คำอธิบาย', hi: 'विवरण' })">
      <p class="control-panel-note">
        {{ t({
          en: 'Tap the curved polyline. A marker is placed at the tapped position.',
          ja: '曲線のポリラインをタップすると、タップした位置にマーカーが追加されます。',
          'es-419': 'Toca la polilínea curva: se coloca un marcador en el punto tocado.',
          de: 'Tippen Sie auf die gebogene Polylinie — an der getippten Stelle erscheint ein Marker.',
          th: 'แตะโพลีไลน์โค้ง แล้วจะมีมาร์กเกอร์วางที่ตำแหน่งที่แตะ',
          hi: 'घुमावदार पॉलीलाइन पर टैप करें — टैप की गई जगह पर मार्कर लग जाता है।',
        }) }}
      </p>
    </ControlPanel>
  </MapViewContainer>
</template>
