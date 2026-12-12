<script setup lang="ts">
import { computed, shallowRef } from 'vue';
import {
  ColorDefaultIcon,
  MarkerAnimation,
  PolygonManager,
  createMarkerState,
  createPolygonEntity,
  createPolygonState,
  type GeoPoint,
} from '@mapconductor/js-sdk-core';
import { InfoBubble, Marker, Polygon } from '@mapconductor/js-sdk-vue';
import ControlPanel from '../../../components/ControlPanel.vue';
import MapViewContainer from '../../../MapViewContainer.vue';
import { california } from './California';
import { useSampleI18n } from '../../../samples/i18n';

const INIT_CAMERA = { lat: 37.2, lng: -119.6, zoom: 5 };

interface ClickedMarker {
  position: GeoPoint;
  message: string;
  sequence: number;
}

const { t } = useSampleI18n();
// Created once (React: useMemo with no deps). Plain constants, kept out of ref().
const polygons = california.map((points, index) =>
  createPolygonState({
    id: `california-${index}`,
    points,
    fillColor: 'rgba(37, 99, 235, 0.28)',
    strokeColor: '#2563eb',
    strokeWidth: 2,
    geodesic: true,
  }),
);
const polygonManager = new PolygonManager<null>();
polygons.forEach((polygon) => {
  polygonManager.registerEntity(createPolygonEntity({ polygon: null, state: polygon }));
});
const clickedMarker = shallowRef<ClickedMarker | null>(null);
const markerIcon = new ColorDefaultIcon({ fillColor: '#ef4444', label: 'P', labelTextColor: '#ffffff' });
const marker = computed(() =>
  clickedMarker.value
    ? createMarkerState({
        id: `polygon-click-${clickedMarker.value.sequence}`,
        position: clickedMarker.value.position,
        icon: markerIcon,
        animation: MarkerAnimation.Drop,
        clickable: false,
      })
    : null,
);
let lastPolygonClick: { point: GeoPoint; time: number } | null = null;

function showClickedMarker(clicked: GeoPoint) {
  const isInside = polygonManager.find(clicked) != null;
  clickedMarker.value = {
    position: clicked,
    message: isInside ? `Inside\n${clicked.toUrlValue(5)}` : 'Outside',
    sequence: (clickedMarker.value?.sequence ?? 0) + 1,
  };
}
function handleMapClick(clicked: GeoPoint) {
  if (
    lastPolygonClick &&
    Date.now() - lastPolygonClick.time < 250 &&
    lastPolygonClick.point.equals(clicked)
  ) {
    return;
  }
  showClickedMarker(clicked);
}
function handlePolygonClick(clicked: GeoPoint) {
  lastPolygonClick = { point: clicked, time: Date.now() };
  showClickedMarker(clicked);
}
// React passes `polygon.copy({ onClick })` on every render; the copies are made
// once here (same ids, the handler never changes).
const clickablePolygons = polygons.map(polygon =>
  polygon.copy({ id: polygon.id, onClick: event => handlePolygonClick(event.clicked) }),
);
</script>

<template>
  <MapViewContainer :initial-camera="INIT_CAMERA" @map-click="handleMapClick">
    <Polygon v-for="polygon in clickablePolygons" :key="polygon.id" :state="polygon" />
    <template v-if="marker">
      <Marker :state="marker" />
      <InfoBubble :marker="marker">
        <div class="bubble-content">{{ clickedMarker?.message }}</div>
      </InfoBubble>
    </template>
    <ControlPanel :title="t({
      en: 'Polygon Click',
      ja: 'ポリゴンのクリック',
      'es-419': 'Clic en polígono',
      de: 'Polygon-Klick',
      th: 'การคลิกโพลีกอน',
      hi: 'पॉलीगॉन क्लिक',
    })">
      <p class="control-panel-note">
        {{ t({
          en: 'Tap inside or outside California.',
          ja: 'カリフォルニア州の内側または外側をタップしてください。',
          'es-419': 'Toca dentro o fuera de California.',
          de: 'Tippen Sie innerhalb oder außerhalb von Kalifornien.',
          th: 'แตะด้านในหรือด้านนอกรัฐแคลิฟอร์เนีย',
          hi: 'कैलिफ़ोर्निया के अंदर या बाहर टैप करें।',
        }) }}
      </p>
    </ControlPanel>
  </MapViewContainer>
</template>
