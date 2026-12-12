<script setup lang="ts">
import { computed, onBeforeUnmount, shallowRef } from 'vue';
import {
  createGeoPoint,
  createGeoRectBounds,
  createMarkerState,
  createPolygonState,
  type GeoPointInterface,
  type MapDesignTypeInterface,
  type MapViewStateInterface,
  type MarkerState,
  type PolygonState,
} from '@mapconductor/js-sdk-core';
import { Marker, Polygon } from '@mapconductor/js-sdk-vue';
import ControlPanel from '../../../components/ControlPanel.vue';
import MapViewContainer from '../../../MapViewContainer.vue';
import { useSampleI18n } from '../../../samples/i18n';

// android / ios の FitBounds サンプルと同一仕様:
// マーカーをドラッグすると開始点→現在点の矩形が赤いポリゴンで表示され、
// ドロップすると その範囲へ fitBounds し、1.5 秒後に矩形が消える。
const INITIAL_POSITION = { latitude: 35.68, longitude: 139.76 };
const INIT_CAMERA = { lat: INITIAL_POSITION.latitude, lng: INITIAL_POSITION.longitude, zoom: 10 };

function buildRectPolygon(a: GeoPointInterface, b: GeoPointInterface): PolygonState {
  const minLat = Math.min(a.latitude, b.latitude);
  const maxLat = Math.max(a.latitude, b.latitude);
  const minLng = Math.min(a.longitude, b.longitude);
  const maxLng = Math.max(a.longitude, b.longitude);
  return createPolygonState({
    id: 'fitbounds_polygon',
    points: [
      createGeoPoint({ latitude: minLat, longitude: minLng }),
      createGeoPoint({ latitude: minLat, longitude: maxLng }),
      createGeoPoint({ latitude: maxLat, longitude: maxLng }),
      createGeoPoint({ latitude: maxLat, longitude: minLng }),
    ],
    strokeColor: '#ff0000',
    strokeWidth: 2,
    fillColor: 'rgba(255, 0, 0, 0.3)',
  });
}

const { t } = useSampleI18n();
const mapViewState = shallowRef<MapViewStateInterface<MapDesignTypeInterface<unknown>> | null>(null);
const boundsPolygon = shallowRef<PolygonState | null>(null);
let dragStart: GeoPointInterface | null = null;
let clearTimer: ReturnType<typeof setTimeout> | null = null;
onBeforeUnmount(() => {
  if (clearTimer) clearTimeout(clearTimer);
});

function onDragStart(state: MarkerState) {
  if (clearTimer) {
    clearTimeout(clearTimer);
    clearTimer = null;
  }
  dragStart = createGeoPoint({
    latitude: state.position.latitude,
    longitude: state.position.longitude,
  });
}

function onDrag(state: MarkerState) {
  const start = dragStart;
  if (!start) return;
  boundsPolygon.value = buildRectPolygon(start, state.position);
}

function onDragEnd(state: MarkerState) {
  const start = dragStart;
  dragStart = null;
  if (!start) return;
  const bounds = createGeoRectBounds({});
  bounds.extend(start);
  bounds.extend(createGeoPoint({
    latitude: state.position.latitude,
    longitude: state.position.longitude,
  }));
  mapViewState.value?.fitBounds(bounds);
  clearTimer = setTimeout(() => {
    boundsPolygon.value = null;
    clearTimer = null;
  }, 1500);
}

// Made again for each map (React's useMemo on the mapViewState-bound callbacks).
const marker = computed(() => {
  void mapViewState.value;
  return createMarkerState({
    id: 'fitbounds_marker',
    position: createGeoPoint(INITIAL_POSITION),
    draggable: true,
    onDragStart,
    onDrag,
    onDragEnd,
  });
});
</script>

<template>
  <MapViewContainer :initial-camera="INIT_CAMERA" @state-ready="state => (mapViewState = state)">
    <template v-if="mapViewState">
      <Marker :state="marker" />
      <Polygon v-if="boundsPolygon" :state="boundsPolygon" />
      <ControlPanel :title="t({
        en: 'Fit Bounds',
        ja: '範囲にフィット',
        'es-419': 'Ajustar a límites',
        de: 'An Bereich anpassen',
        th: 'ปรับให้พอดีขอบเขต',
        hi: 'सीमा में फ़िट करें',
      })">
        <p :style="{ fontSize: '13px', margin: 0, lineHeight: 1.6 }">
          {{ t({
            en: 'Drag the marker to define a rectangle, then drop it — the map fits to that bounds.',
            ja: 'マーカーをドラッグして範囲を指定し、ドロップすると fitBounds で地図が移動します。',
            'es-419': 'Arrastra el marcador para definir un rectángulo y suéltalo: el mapa se ajusta a esos límites.',
            de: 'Ziehen Sie den Marker, um ein Rechteck aufzuspannen, und lassen Sie los — die Karte passt sich diesem Bereich an.',
            th: 'ลากมาร์กเกอร์เพื่อกำหนดสี่เหลี่ยม แล้วปล่อย แผนที่จะปรับให้พอดีกับขอบเขตนั้น',
            hi: 'मार्कर खींचकर आयत तय करें और छोड़ दें — मैप उसी सीमा में फ़िट हो जाएगा।',
          }) }}
        </p>
      </ControlPanel>
    </template>
  </MapViewContainer>
</template>
