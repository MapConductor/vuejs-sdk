<script setup lang="ts">
import { onMounted, shallowRef } from 'vue';
import {
  GeoJSONLayer,
  GeoJSONLayerState,
  GeoJSONParser,
  colorArgb,
} from '@mapconductor/vue-geojson';
import type { GeoJSONFeatureData } from '@mapconductor/vue-geojson';
import ControlPanel from '../../../components/ControlPanel.vue';
import MapViewContainer from '../../../MapViewContainer.vue';
import { useSampleI18n } from '../../../samples/i18n';

const INIT_CAMERA = { lat: 25.255377, lng: 55.3089185, zoom: 13 };

const BASIC_GEOJSON = `{
  "type": "FeatureCollection",
  "features": [
    {
      "type": "Feature",
      "geometry": {
        "type": "Polygon",
        "coordinates": [
          [
            [55.30122473231012, 25.26476622289597],
            [55.29743486255916, 25.25827212207261],
            [55.28978863411328, 25.251356725509737],
            [55.300027931336984, 25.246425506635504],
            [55.307474692951274, 25.244200378933655],
            [55.31212891895635, 25.256408010450187],
            [55.30774064871093, 25.26266169122738],
            [55.301357710197806, 25.264946609615492],
            [55.30122473231012, 25.26476622289597]
          ],
          [
            [55.30084858315658, 25.256531695820797],
            [55.298280197635705, 25.252243254705405],
            [55.30163885563897, 25.250501032248863],
            [55.304059065092645, 25.254700192612702],
            [55.30084858315658, 25.256531695820797]
          ],
          [
            [55.30173763969924, 25.262517391695198],
            [55.301095543307355, 25.26122200491396],
            [55.30396028103232, 25.259479911263526],
            [55.30489872958182, 25.261132667394975],
            [55.30173763969924, 25.262517391695198]
          ]
        ]
      },
      "properties": {}
    }
  ]
}`;

const { t } = useSampleI18n();

// Created once (React: useMemo with no deps). A plain const, kept out of ref().
const layerState = new GeoJSONLayerState({
  fillColor: colorArgb(127, 0x3b, 0xb2, 0xd0),
  strokeColor: colorArgb(255, 0x1d, 0x70, 0x82),
  strokeWidth: 2,
});

const features = shallowRef<GeoJSONFeatureData[]>([]);

onMounted(() => {
  features.value = GeoJSONParser.parseFeatures(BASIC_GEOJSON);
});
</script>

<template>
  <MapViewContainer :initial-camera="INIT_CAMERA">
    <GeoJSONLayer :state="layerState" :features="features" />
    <ControlPanel :title="t(
      {
        en: 'GeoJSON Basic',
        ja: 'GeoJSON 基本',
        'es-419': 'GeoJSON básico',
        de: 'GeoJSON-Grundlagen',
        th: 'GeoJSON เบื้องต้น',
        hi: 'GeoJSON बुनियादी',
      },
    )">
      <p class="control-panel-note">
        {{ t(
          {
            en: 'A GeoJSON polygon with a hole is displayed.',
            ja: 'GeoJSONポリゴン（穴付き）を表示しています。',
            'es-419': 'Se muestra un polígono GeoJSON con un hueco.',
            de: 'Ein GeoJSON-Polygon mit einem Loch wird angezeigt.',
            th: 'แสดงโพลีกอน GeoJSON ที่มีรู',
            hi: 'छेद वाला एक GeoJSON पॉलीगॉन दिखाया गया है।',
          },
        ) }}
      </p>
    </ControlPanel>
  </MapViewContainer>
</template>
