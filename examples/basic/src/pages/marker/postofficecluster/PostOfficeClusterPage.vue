<script setup lang="ts">
import { computed, shallowRef } from 'vue';
import { createGeoPoint, createMapCameraPosition, type MarkerState } from '@mapconductor/js-sdk-core';
import { MarkerClusterGroup, type MarkerCluster } from '@mapconductor/vue-marker-clustering';
import ControlPanel from '../../../components/ControlPanel.vue';
import { useSampleI18n } from '../../../samples/i18n';
import PostOfficeInfoBubble from '../postoffice/PostOfficeInfoBubble.vue';
import PostOfficeMapProvider, { type PostOfficeMapState } from '../postoffice/PostOfficeMapProvider.vue';
import { browserPostOfficeDataSource, type PostOfficeDataSource } from '../postoffice/postOfficeData';
import { usePostOfficeMarkers } from '../postoffice/usePostOfficeMarkers';
import { createClusterIconProvider } from './clusterIcons';

const INITIAL_CAMERA = createMapCameraPosition({
  position: createGeoPoint({ latitude: 35.68049, longitude: 139.76669 }),
  zoom: 10,
});

const props = withDefaults(defineProps<{ dataSource?: PostOfficeDataSource }>(), {
  dataSource: () => browserPostOfficeDataSource,
});

// React's ClusterContent, inlined: in Vue the provider's slot is the content.
const { t } = useSampleI18n();
const selected = shallowRef<MarkerState | null>(null);
const debugHullPolygons = shallowRef(false);
const selectMarker = (marker: MarkerState) => { selected.value = marker; };
const { error, markerStates, records, clusterImage } = usePostOfficeMarkers(() => props.dataSource, true, selectMarker, 0.5);
const clusterIconProvider = computed(() =>
  clusterImage.value ? createClusterIconProvider(clusterImage.value) : undefined);

// React's useClusterClick. The map state comes from the provider's slot, so the
// handler is made once per state: a new function on every slot render would
// re-create the clustering strategy, as a changed `onClusterClick` does in React.
const markerMap = computed(() => new Map(markerStates.value.map(marker => [marker.id, marker])));
const clusterClickHandlers = new WeakMap<PostOfficeMapState, (cluster: MarkerCluster) => void>();
function clusterClickFor(mapViewState: PostOfficeMapState): (cluster: MarkerCluster) => void {
  let handler = clusterClickHandlers.get(mapViewState);
  if (!handler) {
    handler = (cluster: MarkerCluster) => {
      const markers = cluster.markerIds.flatMap(id => {
        const marker = markerMap.value.get(id);
        return marker ? [marker] : [];
      });
      if (markers.length === 0) return;
      const latitude = markers.reduce((sum, marker) => sum + marker.position.latitude, 0) / markers.length;
      const longitude = markers.reduce((sum, marker) => sum + marker.position.longitude, 0) / markers.length;
      mapViewState.moveCameraTo(createMapCameraPosition({
        position: createGeoPoint({ latitude, longitude }),
        zoom: Math.min((mapViewState.cameraPosition?.zoom ?? 10) + 2, 18),
      }), 600);
    };
    clusterClickHandlers.set(mapViewState, handler);
  }
  return handler;
}
</script>

<template>
  <div v-if="error" :style="{ padding: '2rem', textAlign: 'center' }">
    <p>データの読み込みに失敗しました: {{ error }}</p>
  </div>
  <PostOfficeMapProvider
    v-else
    v-slot="{ mapViewState }"
    :camera-position="INITIAL_CAMERA"
    @map-click="selected = null"
  >
    <MarkerClusterGroup
      :markers="markerStates"
      :cluster-icon-provider="clusterIconProvider"
      :on-cluster-click="clusterClickFor(mapViewState)"
      :min-cluster-size="3"
      :cluster-radius-px="80"
      enable-zoom-animation
      enable-pan-animation
      :debug-hull-polygons="debugHullPolygons"
    />
    <PostOfficeInfoBubble v-if="selected" :marker="selected" :map-view-state="mapViewState" />
    <ControlPanel :title="t({
      en: 'Post Office Clusters (24,526 markers)',
      ja: '郵便局クラスタリング（24,526件）',
      'es-419': 'Grupos de oficinas postales (24,526 marcadores)',
      de: 'Postfilialen-Cluster (24.526 Marker)',
      th: 'กลุ่มที่ทำการไปรษณีย์ (24,526 มาร์กเกอร์)',
      hi: 'डाकघरों के क्लस्टर (24,526 मार्कर)',
    })">
      <label :style="{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', fontSize: '13px' }">
        <input v-model="debugHullPolygons" type="checkbox">
        {{ t({
          en: 'Show debug hull polygons',
          ja: 'デバッグ用の外周ポリゴンを表示',
          'es-419': 'Mostrar polígonos de envolvente para depuración',
          de: 'Debug-Hüllpolygone anzeigen',
          th: 'แสดงโพลีกอนขอบเขตสำหรับดีบัก',
          hi: 'डीबग के लिए बाहरी पॉलीगॉन दिखाएँ',
        }) }}
      </label>
      <p class="control-panel-note">
        {{ records
          ? t({
            en: 'Click a cluster to zoom in. Click an individual marker for details.',
            ja: 'クラスターをクリックするとズームインし、個別マーカーで郵便局情報を表示します。',
            'es-419': 'Haz clic en un grupo para acercarte. Haz clic en un marcador individual para ver los detalles.',
            de: 'Klicken Sie auf einen Cluster, um hineinzuzoomen. Für Details klicken Sie einen einzelnen Marker an.',
            th: 'คลิกกลุ่มเพื่อซูมเข้า และคลิกมาร์กเกอร์เดี่ยวเพื่อดูรายละเอียด',
            hi: 'क्लस्टर पर क्लिक करने से ज़ूम होता है; अलग मार्कर पर क्लिक करने से ब्योरा दिखता है।',
          })
          : t({
            en: 'Loading data…',
            ja: 'データを読み込んでいます…',
            'es-419': 'Cargando datos…',
            de: 'Daten werden geladen…',
            th: 'กำลังโหลดข้อมูล…',
            hi: 'डेटा लोड हो रहा है…',
          }) }}
      </p>
    </ControlPanel>
  </PostOfficeMapProvider>
</template>
