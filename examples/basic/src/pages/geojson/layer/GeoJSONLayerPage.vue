<script setup lang="ts">
import { shallowRef, watch, type PropType } from 'vue';
import { createGeoPoint, type GeoPoint, type MapDesignTypeInterface, type MapViewStateInterface } from '@mapconductor/js-sdk-core';
import { InfoBubble } from '@mapconductor/js-sdk-vue';
import { GeoJSONLayer, GeoJSONLayerState, colorArgb, type GeoJSONFeatureData } from '@mapconductor/vue-geojson';
import ControlPanel from '../../../components/ControlPanel.vue';
import MapViewContainer from '../../../MapViewContainer.vue';
import { useSampleI18n } from '../../../samples/i18n';
import PropertyTable from './PropertyTable.vue';
import { railroadGeoJSONSource, type RailroadGeoJSONSource } from './railroadGeoJSON';

interface SelectedFeature { position: GeoPoint; properties: Record<string, unknown> }

const props = defineProps({
  source: { type: Object as PropType<RailroadGeoJSONSource>, default: () => railroadGeoJSONSource },
});

const { t } = useSampleI18n();
const mapState = shallowRef<MapViewStateInterface<MapDesignTypeInterface<unknown>> | null>(null);
const features = shallowRef<GeoJSONFeatureData[]>([]);
const isLoading = shallowRef(true);
const error = shallowRef<string | null>(null);
const selected = shallowRef<SelectedFeature | null>(null);
// Created once (React: useMemo with no deps). A plain const, kept out of ref().
const layerState = new GeoJSONLayerState({
  strokeColor: colorArgb(200, 250, 36, 29),
  strokeWidth: 6,
  onClick: (feature, position) => {
    selected.value = {
      position: createGeoPoint({ latitude: position.latitude, longitude: position.longitude }),
      properties: feature.properties ?? {},
    };
  },
});

watch(() => props.source, (source, _previous, onCleanup) => {
  const controller = new AbortController();
  isLoading.value = true;
  source.load(controller.signal)
    .then(loaded => { features.value = loaded; })
    .catch(reason => { if (!controller.signal.aborted) error.value = String(reason); })
    .finally(() => { if (!controller.signal.aborted) isLoading.value = false; });
  onCleanup(() => controller.abort());
}, { immediate: true });

function handleMapClick(point: GeoPoint) {
  if (mapState.value && !layerState.processClick(point, 10, mapState.value.cameraPosition.zoom)) selected.value = null;
}
</script>

<template>
  <div v-if="error" :style="{ padding: '2rem', textAlign: 'center' }"><p>データの読み込みに失敗しました: {{ error }}</p></div>
  <MapViewContainer
    v-else
    :initial-camera="{ lat: 35.68, lng: 139.77, zoom: 13 }"
    @state-ready="state => (mapState = state)"
    @map-click="handleMapClick"
  >
    <GeoJSONLayer :state="layerState" :features="features" />
    <InfoBubble v-if="selected" :position="selected.position"><PropertyTable :properties="selected.properties" /></InfoBubble>
    <ControlPanel :title="t(
      {
        en: 'GeoJSON Layer',
        ja: 'GeoJSON レイヤー',
        'es-419': 'Capa GeoJSON',
        de: 'GeoJSON-Ebene',
        th: 'เลเยอร์ GeoJSON',
        hi: 'GeoJSON लेयर',
      },
    )">
      <p class="control-panel-note">{{ isLoading
        ? t(
          {
            en: 'Loading GeoJSON…',
            ja: 'GeoJSONを読み込んでいます…',
            'es-419': 'Cargando GeoJSON…',
            de: 'GeoJSON wird geladen…',
            th: 'กำลังโหลด GeoJSON…',
            hi: 'GeoJSON लोड हो रहा है…',
          },
        )
        : t(
          {
            en: 'Tap a railway line to display its properties.',
            ja: '路線をタップするとプロパティが表示されます。',
            'es-419': 'Toca una línea de ferrocarril para ver sus propiedades.',
            de: 'Tippen Sie auf eine Bahnlinie, um ihre Eigenschaften anzuzeigen.',
            th: 'แตะเส้นทางรถไฟเพื่อดูคุณสมบัติของเส้นนั้น',
            hi: 'किसी रेल लाइन पर टैप करने से उसकी प्रॉपर्टी दिखती हैं।',
          },
        ) }}
      </p>
    </ControlPanel>
  </MapViewContainer>
</template>
