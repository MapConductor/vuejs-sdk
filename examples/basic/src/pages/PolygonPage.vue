<script setup lang="ts">
import { computed, shallowRef } from 'vue';
import {
  createMarkerState,
  createPolygonState,
  type GeoPoint,
  type MarkerState,
} from '@mapconductor/js-sdk-core';
import { Markers, Polygon } from '@mapconductor/js-sdk-vue';
import ControlPanel from '../components/ControlPanel.vue';
import SliderControl from '../components/SliderControl.vue';
import Toast from '../components/Toast.vue';
import { useToast } from '../components/useToast';
import { POLYGON_VERTICES } from '../data/storeData';
import MapViewContainer from '../MapViewContainer.vue';
import { useSampleI18n } from '../samples/i18n';
import LoadingOverlay from '../components/LoadingOverlay.vue';
import { useLoadingOverlay } from '../components/useLoadingOverlay';

const INIT_CAMERA = { lat: 41.7969, lng: 140.7569, zoom: 16 };

const loading = useLoadingOverlay();
const { t } = useSampleI18n();
const vertices = shallowRef<GeoPoint[]>(POLYGON_VERTICES);
const fillOpacity = shallowRef(0.3);
const strokeWidth = shallowRef(3);
const { messages, showToast, dismissToast } = useToast();

const polygonState = computed(() =>
  createPolygonState({
    id: 'demo-polygon',
    points: vertices.value,
    holes: [],
    strokeColor: '#e74c3c',
    strokeWidth: strokeWidth.value,
    fillColor: `rgba(0, 100, 230, ${fillOpacity.value})`,
    geodesic: false,
    onClick: () => showToast('Polygon clicked'),
  }),
);

function moveVertex(index: number, state: MarkerState) {
  const next = [...vertices.value];
  next[index] = state.position;
  vertices.value = next;
}

const vertexMarkers = computed(() =>
  vertices.value.map((point, index) =>
    createMarkerState({
      id: `vertex-${index}`,
      position: point,
      draggable: true,
      clickable: false,
      onDrag: (state: MarkerState) => moveVertex(index, state),
      onDragEnd: (state: MarkerState) => moveVertex(index, state),
    }),
  ),
);
</script>

<template>
  <MapViewContainer :initial-camera="INIT_CAMERA">
    <Polygon :state="polygonState" />
    <Markers :states="vertexMarkers" v-bind="loading.bind('markers')" />
    <LoadingOverlay :visible="loading.active" />
    <ControlPanel :title="t({
      en: 'Polygon Example',
      ja: 'ポリゴンのサンプル',
      'es-419': 'Ejemplo de polígono',
      de: 'Polygon-Beispiel',
      th: 'ตัวอย่างโพลีกอน',
      hi: 'पॉलीगॉन का उदाहरण',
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
        :debounce="150"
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
        :step="0.5"
        :format="(value: number) => `${value.toFixed(1)}px`"
        @change="(value: number) => (strokeWidth = value)"
      />
      <p class="control-panel-note">
        {{ t({
          en: 'Drag vertex markers to reshape the polygon.',
          ja: '頂点マーカーをドラッグしてポリゴンの形を変更できます。',
          'es-419': 'Arrastra los marcadores de vértice para cambiar la forma del polígono.',
          de: 'Ziehen Sie die Eckpunkt-Marker, um das Polygon umzuformen.',
          th: 'ลากมาร์กเกอร์ที่จุดยอดเพื่อเปลี่ยนรูปทรงของโพลีกอน',
          hi: 'शीर्ष के मार्कर खींचकर पॉलीगॉन का आकार बदलें।',
        }) }}
      </p>
    </ControlPanel>
    <Toast :messages="messages" @dismiss="dismissToast" />
  </MapViewContainer>
</template>
