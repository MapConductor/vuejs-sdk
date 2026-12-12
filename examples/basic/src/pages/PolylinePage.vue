<script setup lang="ts">
import { computed, shallowRef } from 'vue';
import {
  ColorDefaultIcon,
  createGeoPoint,
  createMarkerState,
  createPolylineState,
  type GeoPoint,
  type MarkerState,
} from '@mapconductor/js-sdk-core';
import { Markers, Polyline } from '@mapconductor/js-sdk-vue';
import ControlPanel from '../components/ControlPanel.vue';
import MapViewContainer from '../MapViewContainer.vue';
import { useSampleI18n } from '../samples/i18n';
import LoadingOverlay from '../components/LoadingOverlay.vue';
import { useLoadingOverlay } from '../components/useLoadingOverlay';

const INIT_CAMERA = { lat: 21.382314, lng: -157.933097, zoom: 15 };

// Colors mirror the Android polyline/basic sample (Color.Green / Color.Yellow /
// Color.Black / Color.Red).
const GREEN = '#00ff00';
const YELLOW = '#ffff00';
const BLACK = '#000000';
const RED = '#ff0000';

// The Android sample lays out a closed loop around Honolulu (last point equals
// the first).
const INITIAL_POINTS: GeoPoint[] = [
  createGeoPoint({ latitude: 21.382314, longitude: -157.933097 }), // Honolulu center
  createGeoPoint({ latitude: 21.385314, longitude: -157.930097 }), // Northeast
  createGeoPoint({ latitude: 21.387314, longitude: -157.935097 }), // Northwest
  createGeoPoint({ latitude: 21.380314, longitude: -157.937097 }), // Southwest
  createGeoPoint({ latitude: 21.378314, longitude: -157.930097 }), // Southeast
  createGeoPoint({ latitude: 21.382314, longitude: -157.933097 }), // Back to center
];

const loading = useLoadingOverlay();
const { t } = useSampleI18n();
const points = shallowRef<GeoPoint[]>(INITIAL_POINTS);

const polylineState = computed(() =>
  createPolylineState({
    id: 'example_polyline',
    points: points.value,
    strokeColor: RED,
    strokeWidth: 4,
    geodesic: true,
  }),
);

const wayPointMarkers = computed(() =>
  points.value.map((point, index) => {
    const isEndpoint = index === 0 || index === points.value.length - 1;
    const fillColor = isEndpoint ? GREEN : YELLOW;
    const label = index === 0 ? 'S' : index === points.value.length - 1 ? 'E' : String(index);
    const onDrag = (state: MarkerState) => {
      const next = [...points.value];
      next[index] = state.position;
      points.value = next;
    };
    return createMarkerState({
      id: `waypoint_${index}`,
      position: point,
      icon: new ColorDefaultIcon({ fillColor, strokeColor: BLACK, label }),
      draggable: true,
      clickable: false,
      onDragStart: onDrag,
      onDrag,
      onDragEnd: onDrag,
    });
  }),
);
</script>

<template>
  <MapViewContainer :initial-camera="INIT_CAMERA">
    <Polyline :state="polylineState" />
    <Markers :states="wayPointMarkers" v-bind="loading.bind('markers')" />
    <LoadingOverlay :visible="loading.active" />
    <ControlPanel :title="t({ en: 'Description', ja: '説明', 'es-419': 'Descripción', de: 'Beschreibung', th: 'คำอธิบาย', hi: 'विवरण' })">
      <p class="control-panel-note">
        {{ t({
          en: 'Drag the waypoint markers to reshape the polyline.',
          ja: 'ウェイポイントのマーカーをドラッグすると、ポリラインの形を変更できます。',
          'es-419': 'Arrastra los marcadores de punto de paso para cambiar la forma de la polilínea.',
          de: 'Ziehen Sie die Wegpunkt-Marker, um die Polylinie umzuformen.',
          th: 'ลากมาร์กเกอร์จุดผ่านเพื่อเปลี่ยนรูปทรงของโพลีไลน์',
          hi: 'वेपॉइंट के मार्कर खींचकर पॉलीलाइन का आकार बदलें।',
        }) }}
      </p>
    </ControlPanel>
  </MapViewContainer>
</template>
