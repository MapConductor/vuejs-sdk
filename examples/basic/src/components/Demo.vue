<script setup lang="ts">
import { ref, shallowRef, type Component } from 'vue';
import {
  createGeoPoint,
  createGeoRectBounds,
  createMarkerState,
  DefaultMarkerIcon,
  MarkerAnimation,
  RasterLayerSource,
  type GeoPoint,
  type MapCameraPosition,
  type MarkerState,
} from '@mapconductor/js-sdk-core';
import {
  Circle,
  InfoBubble,
  Marker,
  Markers,
  Polygon,
  Polyline,
  RasterLayer,
  Rectangle,
} from '@mapconductor/js-sdk-vue';
import type { MapDesignTypeInterface, MapViewStateInterface } from '@mapconductor/js-sdk-core';

/**
 * The same sample on every provider: a provider page passes its map view
 * component, a view state, and the designs it offers. Everything below the
 * map view is provider-independent, which is the point of the SDK.
 */
const props = defineProps<{
  title: string;
  mapView: Component;
  state: MapViewStateInterface<MapDesignTypeInterface<unknown>>;
  designs: Record<string, MapDesignTypeInterface<unknown>>;
  /** Extra props for the map view (projection, API key, ...). */
  viewProps?: Record<string, unknown>;
}>();

const tokyo = createGeoPoint({ latitude: 35.681, longitude: 139.767 });
const p = (latitude: number, longitude: number) => createGeoPoint({ latitude, longitude });

const state = props.state;
const designName = ref(Object.keys(props.designs)[0]);
function changeDesign() {
  state.mapDesignType = props.designs[designName.value];
}

const log = ref<string[]>([]);
function say(line: string) {
  log.value = [line, ...log.value].slice(0, 8);
}

// A marker the app owns: draggable, with a bubble that follows it.
const owned = shallowRef<MarkerState>(createMarkerState({
  id: 'owned',
  position: p(35.69, 139.70),
  draggable: true,
  icon: new DefaultMarkerIcon({ fillColor: '#2e7d32', label: 'D' }),
  onDragEnd: (m) => say(`drag end ${m.position.latitude.toFixed(4)}, ${m.position.longitude.toFixed(4)}`),
}));
const bubbleOpen = ref(true);
const bubbleCount = ref(0);

// Many markers in one collection; a plain array, replaced on change.
const many = shallowRef<MarkerState[]>([]);
function addMany() {
  const next = [...many.value];
  const icon = new DefaultMarkerIcon({ fillColor: '#1565c0', scale: 0.6 });
  for (let i = 0; i < 100; i++) {
    next.push(createMarkerState({
      id: `many-${next.length}`,
      position: p(35.62 + Math.random() * 0.12, 139.64 + Math.random() * 0.2),
      icon,
    }));
  }
  many.value = next;
}
function clearMany() {
  many.value = [];
}

// Dropped markers (screen-space animation overlay).
const dropped = shallowRef<MarkerState[]>([]);
function drop() {
  const camera = state.cameraPosition.position;
  dropped.value = [...dropped.value, createMarkerState({
    id: `drop-${dropped.value.length}`,
    position: p(camera.latitude + (Math.random() - 0.5) * 0.04, camera.longitude + (Math.random() - 0.5) * 0.06),
    animation: MarkerAnimation.Drop,
    icon: new DefaultMarkerIcon({ fillColor: '#ef6c00' }),
  })];
}

const rectBounds = createGeoRectBounds({ southWest: p(35.64, 139.72), northEast: p(35.655, 139.75) });
const radius = ref(1500);
const showRaster = ref(false);
const gsi = RasterLayerSource.UrlTemplate({
  template: 'https://cyberjapandata.gsi.go.jp/xyz/pale/{z}/{x}/{y}.png',
  tileSize: 256,
  attributionRules: [{ attribution: '<a href="https://maps.gsi.go.jp/development/ichiran.html">地理院タイル</a>' }],
});

function onLoaded() {
  say('map loaded');
}
function onCameraMoveEnd(camera: MapCameraPosition) {
  say(`camera z${camera.zoom.toFixed(2)} ${camera.position.latitude.toFixed(3)}, ${camera.position.longitude.toFixed(3)}`);
}
</script>

<template>
  <div class="layout">
    <div class="panel">
      <h1>MapConductor Vue / {{ title }}</h1>
      <select v-model="designName" data-testid="design" @change="changeDesign">
        <option v-for="(_, name) in designs" :key="name" :value="name">{{ name }}</option>
      </select>
      <button data-testid="add-many" @click="addMany">Add 100 markers ({{ many.length }})</button>
      <button data-testid="clear-many" @click="clearMany">Clear markers</button>
      <button data-testid="drop" @click="drop">Drop a marker</button>
      <button data-testid="bubble" @click="bubbleOpen = !bubbleOpen">Toggle bubble</button>
      <button data-testid="bubble-count" @click="bubbleCount++">Bubble count +1</button>
      <label>Circle radius {{ radius }} m
        <input v-model.number="radius" data-testid="radius" type="range" min="200" max="5000" step="100" />
      </label>
      <label><input v-model="showRaster" data-testid="raster" type="checkbox" /> GSI raster layer</label>
      <div class="log" data-testid="log">{{ log.join('\n') }}</div>
    </div>
    <div class="map">
      <component
        :is="mapView"
        v-bind="viewProps"
        :state="state"
        @map-loaded="onLoaded"
        @map-click="(pt: GeoPoint) => say(`click ${pt.latitude.toFixed(4)}, ${pt.longitude.toFixed(4)}`)"
        @camera-move-end="onCameraMoveEnd"
      >
        <RasterLayer v-if="showRaster" :source="gsi" :opacity="0.7" />

        <Circle :center="tokyo" :radius-meters="radius" fill-color="rgba(229,57,53,0.2)" stroke-color="#e53935" :stroke-width="2" />
        <Polygon
          :points="[p(35.70, 139.78), p(35.70, 139.82), p(35.67, 139.82), p(35.67, 139.78)]"
          :holes="[[p(35.69, 139.79), p(35.69, 139.81), p(35.68, 139.81), p(35.68, 139.79)]]"
          fill-color="rgba(123,31,162,0.3)"
          stroke-color="#7b1fa2"
          @click="() => say('polygon click')"
        />
        <Polyline :points="[p(35.66, 139.70), p(35.68, 139.74), p(35.66, 139.78)]" stroke-color="#00897b" :stroke-width="5" />
        <Rectangle
          :bounds="rectBounds"
          fill-color="rgba(255,193,7,0.3)"
          stroke-color="#ffa000"
        />

        <Marker :position="tokyo" :icon="new DefaultMarkerIcon({ label: 'T' })" @click="() => say('marker T click')" />
        <Marker :state="owned" />
        <InfoBubble v-if="bubbleOpen" :marker="owned" class="my-bubble" :border-width="1">
          <strong>Draggable</strong><br />
          count: <span data-testid="bubble-text">{{ bubbleCount }}</span>
        </InfoBubble>

        <Markers :states="many" @add-end="(n) => say(`${n} markers on the map`)" />
        <Markers :states="dropped" />
      </component>
    </div>
  </div>
</template>
