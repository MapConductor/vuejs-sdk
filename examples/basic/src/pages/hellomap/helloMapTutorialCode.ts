// The Hello Map tutorial's code samples, kept out of the .vue file: Vite's
// dependency scan reads `.vue` script blocks loosely and takes the import lines
// inside these template literals for real imports, which made it skip
// dependency pre-bundling. A .ts file is parsed properly.
//
// The finished app (STEP5_CODE) is the same code as HelloMapDemo.vue, the live
// map on the tutorial page.

import type { Phrase } from '../../samples/sampleRegistry';

type Translate = (phrase: Phrase) => string;

export const STEP1_CODE = `npm create vite@latest hello-map -- --template vue-ts
cd hello-map
npm install
npm run dev`;

export const STEP2_CODE = `npm install @mapconductor/vue-for-maplibre`;

export const STEP3_CODE = `<!-- src/App.vue -->
<script setup lang="ts">
import {
  MapLibreDesign,
  MapLibreMapView,
  useMapLibreViewState,
} from '@mapconductor/vue-for-maplibre';
import '@mapconductor/vue-for-maplibre/style.css';
import { createGeoPoint, createMapCameraPosition } from '@mapconductor/js-sdk-core';

const TOKYO = createGeoPoint({ latitude: 35.6812, longitude: 139.7671 });
const INITIAL_CAMERA = createMapCameraPosition({ position: TOKYO, zoom: 14 });

const mapViewState = useMapLibreViewState({
  mapDesignType: MapLibreDesign.OsmBright,
  cameraPosition: INITIAL_CAMERA,
});
</script>

<template>
  <div style="width: 100vw; height: 100vh">
    <MapLibreMapView :state="mapViewState" />
  </div>
</template>`;

export const step4Code = (t: Translate) => `<!-- ${t({
  en: '...inside <script setup>...',
  ja: '...<script setup> の中...',
  'es-419': '...dentro de <script setup>...',
  de: '...innerhalb von <script setup>...',
  th: '...ภายใน <script setup>...',
  hi: '...<script setup> के अंदर...',
})} -->
import { createMarkerState } from '@mapconductor/js-sdk-core';
import { Marker } from '@mapconductor/js-sdk-vue';

// ${t({
  en: 'A plain const: state objects stay out of ref() / reactive().',
  ja: '普通の const で持つ。state オブジェクトは ref() / reactive() に入れない。',
  'es-419': 'Una const normal: los objetos de estado no van en ref() / reactive().',
  de: 'Eine einfache const: Zustandsobjekte gehören nicht in ref() / reactive().',
  th: 'ใช้ const ธรรมดา: ไม่ใส่ออบเจกต์ state ไว้ใน ref() / reactive()',
  hi: 'साधारण const: state ऑब्जेक्ट को ref() / reactive() में न रखें।',
})}
const marker = createMarkerState({ id: 'hello', position: TOKYO });

<!-- ${t({
  en: '...inside <template>...',
  ja: '...<template> の中...',
  'es-419': '...dentro de <template>...',
  de: '...innerhalb von <template>...',
  th: '...ภายใน <template>...',
  hi: '...<template> के अंदर...',
})} -->
<MapLibreMapView :state="mapViewState">
  <Marker :state="marker" />
</MapLibreMapView>`;

export const STEP5_CODE = `<!-- src/App.vue -->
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

const TOKYO = createGeoPoint({ latitude: 35.6812, longitude: 139.7671 });
const INITIAL_CAMERA = createMapCameraPosition({ position: TOKYO, zoom: 14 });

const mapViewState = useMapLibreViewState({
  mapDesignType: MapLibreDesign.OsmBright,
  cameraPosition: INITIAL_CAMERA,
});

const selected = ref(false);

const marker = createMarkerState({
  id: 'hello',
  position: TOKYO,
  onClick: () => { selected.value = true; },
});
</script>

<template>
  <div style="width: 100vw; height: 100vh">
    <MapLibreMapView :state="mapViewState" @map-click="selected = false">
      <Marker :state="marker" />
      <InfoBubble v-if="selected" :marker="marker">
        <div style="padding: 8px 12px; font-weight: 600">
          Hello, MapConductor
        </div>
      </InfoBubble>
    </MapLibreMapView>
  </div>
</template>`;
