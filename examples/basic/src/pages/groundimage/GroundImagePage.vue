<script setup lang="ts">
import { computed, shallowRef, watch } from 'vue';
import {
  ColorDefaultIcon,
  createGeoPoint,
  createGeoRectBounds,
  createGroundImageState,
  createMarkerState,
  createPolylineState,
  type GeoPoint,
  type MarkerState,
} from '@mapconductor/js-sdk-core';
import { GroundImage, Markers, Polyline } from '@mapconductor/js-sdk-vue';
import ControlPanel from '../../components/ControlPanel.vue';
import SliderControl from '../../components/SliderControl.vue';
import Toast from '../../components/Toast.vue';
import { useToast } from '../../components/useToast';
import MapViewContainer from '../../MapViewContainer.vue';
import { useSampleI18n } from '../../samples/i18n';
import LoadingOverlay from '../../components/LoadingOverlay.vue';
import { useLoadingOverlay } from '../../components/useLoadingOverlay';

const INIT_CAMERA = { lat: -26.479235, lng: 31.306239, zoom: 15 };
const GROUND_IMAGE_URL = `${import.meta.env.BASE_URL}university_of_eswatini.png`;

const loading = useLoadingOverlay();
const { t } = useSampleI18n();
const { messages, showToast, dismissToast } = useToast();
const southWest = shallowRef(createGeoPoint({ latitude: -26.484901389754125, longitude: 31.2995982170105 }));
const northEast = shallowRef(createGeoPoint({ latitude: -26.473569450536356, longitude: 31.31288051605225 }));
const opacity = shallowRef(1.0);

// Created once (React: useState initializer). Plain consts, kept out of ref().
const image = createGroundImageState({
  id: 'ground-image',
  bounds: createGeoRectBounds({ southWest: southWest.value, northEast: northEast.value }),
  imageUrl: GROUND_IMAGE_URL,
  opacity: opacity.value,
  onClick: () => {
    showToast('Ground image clicked.');
  },
});

// The rectangular frame around the ground image: NE → NW → SW → SE → NE.
function framePoints(sw: GeoPoint, ne: GeoPoint): GeoPoint[] {
  return [
    ne,
    createGeoPoint({ latitude: ne.latitude, longitude: sw.longitude }),
    sw,
    createGeoPoint({ latitude: sw.latitude, longitude: ne.longitude }),
    ne,
  ];
}

const polylineState = createPolylineState({ id: 'groundimage-frame', points: framePoints(southWest.value, northEast.value) });

// Track the live corner positions so a drag handler can rebuild the geometry
// from the dragged corner plus the *current* opposite corner without waiting
// for the reactive state (which would recreate the markers mid-drag).
let southWestLive = southWest.value;
let northEastLive = northEast.value;

watch(opacity, value => {
  image.opacity = value;
}, { immediate: true });

// Update the ground image bounds and frame polyline from the given corners.
function applyGeometry(sw: GeoPoint, ne: GeoPoint) {
  image.bounds = createGeoRectBounds({ southWest: sw, northEast: ne });
  polylineState.points = framePoints(sw, ne);
}

// During the drag we only rebuild the geometry (via the live corners), not the
// reactive state, so the marker array isn't recreated mid-drag (which would
// fight the native drag).
function dragSouthWest(state: MarkerState) {
  southWestLive = state.position;
  applyGeometry(state.position, northEastLive);
}

function dragNorthEast(state: MarkerState) {
  northEastLive = state.position;
  applyGeometry(southWestLive, state.position);
}

// On drag end, also sync the reactive state so the marker's controlled position
// keeps its new spot on the next render.
function commitSouthWest(state: MarkerState) {
  dragSouthWest(state);
  southWest.value = state.position;
}

function commitNorthEast(state: MarkerState) {
  dragNorthEast(state);
  northEast.value = state.position;
}

const markers = computed(() => [
  createMarkerState({
    id: 'south_west',
    position: southWest.value,
    icon: new ColorDefaultIcon({ fillColor: '#2563eb', label: 'SW', labelTextColor: '#ffffff' }),
    draggable: true,
    onDrag: dragSouthWest,
    onDragEnd: commitSouthWest,
  }),
  createMarkerState({
    id: 'north_east',
    position: northEast.value,
    icon: new ColorDefaultIcon({ fillColor: '#ef4444', label: 'NE', labelTextColor: '#ffffff' }),
    draggable: true,
    onDrag: dragNorthEast,
    onDragEnd: commitNorthEast,
  }),
]);
</script>

<template>
  <MapViewContainer :initial-camera="INIT_CAMERA">
    <GroundImage :state="image" />
    <Markers :states="markers" v-bind="loading.bind('markers')" />
    <LoadingOverlay :visible="loading.active" />
    <Polyline :state="polylineState" />
    <ControlPanel :title="t({
      en: 'Ground Image',
      ja: '地表画像',
      'es-419': 'Imagen sobre el terreno',
      de: 'Bodenbild',
      th: 'ภาพบนพื้นผิว',
      hi: 'ग्राउंड इमेज',
    })">
      <SliderControl
        :label="t({
          en: 'Opacity',
          ja: '透明度',
          'es-419': 'Opacidad',
          de: 'Deckkraft',
          th: 'ความทึบ',
          hi: 'अपारदर्शिता',
        })"
        :value="opacity"
        :min="0"
        :max="1"
        @change="(value: number) => (opacity = value)"
      />
      <p class="control-panel-note">
        {{ t({
          en: 'Drag the SW/NE markers to change image bounds.',
          ja: '南西／北東マーカーをドラッグして画像範囲を変更できます。',
          'es-419': 'Arrastra los marcadores SO/NE para cambiar los límites de la imagen.',
          de: 'Ziehen Sie die SW-/NO-Marker, um die Bildgrenzen zu ändern.',
          th: 'ลากมาร์กเกอร์ SW/NE เพื่อเปลี่ยนขอบเขตของภาพ',
          hi: 'SW/NE मार्कर खींचकर इमेज की सीमा बदलें।',
        }) }}
      </p>
      <p class="control-panel-note">
        Aerial imagery © Open Imagery Network contributors, accessed via OpenAerialMap, licensed under CC BY 4.0.
        Source: <a href="https://map.openaerialmap.org/#/31.306132078170773,-26.47930278304649,16/square/300301322/5ca678b9b21ec90007944d55" target="_blank">link</a>
      </p>
    </ControlPanel>
    <Toast :messages="messages" @dismiss="dismissToast" />
  </MapViewContainer>
</template>
