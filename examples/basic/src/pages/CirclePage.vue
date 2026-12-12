<script setup lang="ts">
import { computed, shallowRef, watch } from 'vue';
import {
  ColorDefaultIcon,
  Planar,
  Spherical,
  createCircleState,
  createGeoPoint,
  type GeoPoint,
  type MapDesignTypeInterface,
  type MapViewStateInterface,
  type MarkerState,
  type Offset,
} from '@mapconductor/js-sdk-core';
import { Circle, Marker, Polyline } from '@mapconductor/js-sdk-vue';
import ControlPanel from '../components/ControlPanel.vue';
import SliderControl from '../components/SliderControl.vue';
import Toast from '../components/Toast.vue';
import { useToast } from '../components/useToast';
import MapViewContainer from '../MapViewContainer.vue';
import { useSampleI18n } from '../samples/i18n';

const CIRCLE_CENTER = createGeoPoint({ latitude: 21.382314, longitude: -157.933097 });
const INIT_CAMERA = { lat: CIRCLE_CENTER.latitude, lng: CIRCLE_CENTER.longitude, zoom: 3 };
const INITIAL_RADIUS_METERS = 5000000.0;
const CIRCLE_COLORS = ['#0000ff', '#ff0000', '#008000', '#00ffff', '#d3d3d3', '#ff00ff'];

function rgba(hex: string, alpha: number): string {
  const value = hex.replace('#', '');
  const r = parseInt(value.slice(0, 2), 16);
  const g = parseInt(value.slice(2, 4), 16);
  const b = parseInt(value.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function radiusLabelPosition(
  center: GeoPoint,
  edge: GeoPoint,
  mapViewState: MapViewStateInterface<MapDesignTypeInterface<unknown>>,
): Offset | null | Promise<Offset | null> {
  const holder = mapViewState.getMapViewHolder();
  if (!holder) return null;
  const midpoint = Planar.interpolate({ from: center, to: edge, fraction: 0.5 });
  return holder.toScreenOffset(midpoint);
}

const { t } = useSampleI18n();
const mapViewState = shallowRef<MapViewStateInterface<MapDesignTypeInterface<unknown>> | null>(null);
const edgePosition = shallowRef(
  Spherical.computeOffset({
    origin: CIRCLE_CENTER,
    distance: INITIAL_RADIUS_METERS,
    heading: 90,
  }),
);
const colorIndex = shallowRef(0);
const fillOpacity = shallowRef(0.3);
const strokeWidth = shallowRef(3);
const labelOffset = shallowRef<Offset | null>(null);
const cameraTick = shallowRef(0);
const { messages, showToast, dismissToast } = useToast();
const radius = computed(() => Spherical.computeDistanceBetween(CIRCLE_CENTER, edgePosition.value));

function updateLabelPosition() {
  if (!mapViewState.value) {
    labelOffset.value = null;
    return;
  }
  const next = radiusLabelPosition(CIRCLE_CENTER, edgePosition.value, mapViewState.value);
  if (next instanceof Promise) {
    next.then(offset => { labelOffset.value = offset; }).catch(() => { labelOffset.value = null; });
  } else {
    labelOffset.value = next;
  }
}

watch([cameraTick, edgePosition, mapViewState], (_values, _previous, onCleanup) => {
  updateLabelPosition();
  const raf = requestAnimationFrame(updateLabelPosition);
  onCleanup(() => cancelAnimationFrame(raf));
}, { immediate: true });

function handleMarkerMove(dragged: MarkerState) {
  edgePosition.value = dragged.position;
}

const circleState = computed(() =>
  createCircleState({
    id: 'circle',
    center: CIRCLE_CENTER,
    radiusMeters: radius.value,
    fillColor: rgba(CIRCLE_COLORS[colorIndex.value], fillOpacity.value),
    strokeColor: 'rgba(0, 0, 255, 0.5)',
    strokeWidth: strokeWidth.value,
    zIndex: 0,
    geodesic: true,
    clickable: true,
    onClick: () => {
      colorIndex.value = (colorIndex.value + 1) % CIRCLE_COLORS.length;
      showToast(`Circle clicked - Radius: ${radius.value.toFixed(0)}m`);
    },
  }),
);

const centerIcon = new ColorDefaultIcon({ fillColor: '#ff0000', strokeColor: '#ffffff', label: 'C' });
const edgeIcon = new ColorDefaultIcon({ fillColor: '#008000', strokeColor: '#ffffff', label: 'E' });
</script>

<template>
  <MapViewContainer
    :initial-camera="INIT_CAMERA"
    @state-ready="state => (mapViewState = state)"
    @camera-move="cameraTick++"
    @camera-move-end="cameraTick++"
  >
    <Circle :state="circleState" />
    <Polyline
      id="circle-radius-line"
      :points="[CIRCLE_CENTER, edgePosition]"
      stroke-color="#ffffff"
      :stroke-width="3"
      :z-index="1"
    />
    <Marker
      id="center_marker"
      :position="CIRCLE_CENTER"
      :icon="centerIcon"
      :clickable="false"
      :draggable="false"
    />
    <Marker
      id="edge_marker"
      :position="edgePosition"
      :icon="edgeIcon"
      draggable
      @drag-start="handleMarkerMove"
      @drag="handleMarkerMove"
      @drag-end="handleMarkerMove"
    />
    <div
      v-if="labelOffset"
      class="circle-radius-label"
      :style="{
        left: `${labelOffset.x}px`,
        top: `${labelOffset.y}px`,
      }"
    >
      {{ radius.toFixed(0) }} m
    </div>
    <ControlPanel :title="t({
      en: 'Circle Example',
      ja: '円のサンプル',
      'es-419': 'Ejemplo de círculo',
      de: 'Kreis-Beispiel',
      th: 'ตัวอย่างวงกลม',
      hi: 'वृत्त का उदाहरण',
    })">
      <SliderControl
        :label="t({
          en: 'Fill Opacity',
          ja: '塗りの透明度',
          'es-419': 'Opacidad del relleno',
          de: 'Fülldeckkraft',
          th: 'ความทึบของสีเติม',
          hi: 'भराव की अपारदर्शिता',
        })"
        :value="fillOpacity"
        :min="0"
        :max="1"
        @change="(value: number) => (fillOpacity = value)"
      />
      <SliderControl
        :label="t({
          en: 'Stroke Width',
          ja: '線の太さ',
          'es-419': 'Grosor del trazo',
          de: 'Linienbreite',
          th: 'ความหนาเส้น',
          hi: 'रेखा की मोटाई',
        })"
        :value="strokeWidth"
        :min="1"
        :max="10"
        :step="0.1"
        :format="(value: number) => `${value.toFixed(1)}px`"
        @change="(value: number) => (strokeWidth = value)"
      />
    </ControlPanel>
    <Toast :messages="messages" @dismiss="dismissToast" />
  </MapViewContainer>
</template>
