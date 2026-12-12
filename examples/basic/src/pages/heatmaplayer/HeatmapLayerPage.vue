<script setup lang="ts">
import { shallowRef } from 'vue';
import { createGeoPoint, createMapCameraPosition } from '@mapconductor/js-sdk-core';
import { HeatmapOverlay, HeatmapPoints, HeatmapPointState } from '@mapconductor/vue-heatmap';
import ControlPanel from '../../components/ControlPanel.vue';
import { useSampleI18n } from '../../samples/i18n';
import HeatmapLayerMapProvider from './HeatmapLayerMapProvider.vue';

const INIT_CAMERA_POSITION = createMapCameraPosition({
  position: createGeoPoint({ latitude: 35.68049, longitude: 139.76669 }),
  zoom: 10,
});

// React's HeatmapLayerPageContent; the map is HeatmapLayerMapProvider (React's renderMapView).
const { t } = useSampleI18n();
const heatmapPoints = shallowRef<HeatmapPointState[]>([]);
const isLoading = shallowRef(true);
const error = shallowRef<string | null>(null);

fetch(`${import.meta.env.BASE_URL}postoffice/postoffices.json`)
  .then(r => {
    if (!r.ok) throw new Error(`HTTP ${r.status}`);
    return r.json() as Promise<[number, number, string, string][]>;
  })
  .then(data => {
    const points = data.map(([lat, lng], i) =>
      new HeatmapPointState({
        id: `po-${i}`,
        position: createGeoPoint({ latitude: lat, longitude: lng }),
      }),
    );
    heatmapPoints.value = points;
    isLoading.value = false;
  })
  .catch(err => {
    error.value = String(err);
    isLoading.value = false;
  });
</script>

<template>
  <div v-if="error" :style="{ padding: '2rem', textAlign: 'center' }">
    <p>データの読み込みに失敗しました: {{ error }}</p>
  </div>
  <HeatmapLayerMapProvider v-else :camera-position="INIT_CAMERA_POSITION">
    <HeatmapOverlay>
      <HeatmapPoints :states="heatmapPoints" />
    </HeatmapOverlay>

    <ControlPanel :title="t({
      en: 'Heatmap Layer (24,526 points)',
      ja: 'ヒートマップレイヤー（24,526件）',
      'es-419': 'Capa de mapa de calor (24,526 puntos)',
      de: 'Heatmap-Ebene (24.526 Punkte)',
      th: 'เลเยอร์ฮีตแมป (24,526 จุด)',
      hi: 'हीटमैप लेयर (24,526 बिंदु)',
    })">
      <p v-if="isLoading" class="control-panel-note">
        {{ t({
          en: 'Loading data…',
          ja: 'データを読み込んでいます…',
          'es-419': 'Cargando datos…',
          de: 'Daten werden geladen…',
          th: 'กำลังโหลดข้อมูล…',
          hi: 'डेटा लोड हो रहा है…',
        }) }}
      </p>
      <p v-else class="control-panel-note">
        {{ t({
          en: 'Postal-office data is displayed as a heatmap.',
          ja: '郵便局データをヒートマップで表示しています。',
          'es-419': 'Los datos de oficinas postales se muestran como un mapa de calor.',
          de: 'Die Postfilialdaten werden als Heatmap dargestellt.',
          th: 'แสดงข้อมูลที่ทำการไปรษณีย์เป็นฮีตแมป',
          hi: 'डाकघरों का डेटा हीटमैप के रूप में दिखाया गया है।',
        }) }}
      </p>
    </ControlPanel>
  </HeatmapLayerMapProvider>
</template>
