<script setup lang="ts">
import { shallowRef } from 'vue';
import {
  MarkerTilingOptions,
  type MapDesignTypeInterface,
  type MapViewStateInterface,
  type MarkerState,
} from '@mapconductor/js-sdk-core';
import { Markers } from '@mapconductor/js-sdk-vue';
import { MapLibreDesign } from '@mapconductor/vue-for-maplibre';
import MapViewContainer from '../../../MapViewContainer.vue';
import ControlPanel from '../../../components/ControlPanel.vue';
import { useSampleI18n } from '../../../samples/i18n';
import StreetTreeInfoBubble from './StreetTreeInfoBubble.vue';
import { browserStreetTreeDataSource } from './streetTreeData';
import { useStreetTreeMarkers } from './useStreetTreeMarkers';
import LoadingOverlay from '../../../components/LoadingOverlay.vue';
import { useLoadingOverlay } from '../../../components/useLoadingOverlay';

const DEFAULT_CAMERA = { lat: 35.6812, lng: 139.7671, zoom: 11 };

/**
 * `?camera=lat,lng,zoom` で開く場所を変えられる。ラベルの付き方を同じ場所で見比べるためのもの
 * （android-sdk のサンプルの `camera` extra と同じ）。
 */
function initialCamera(): { lat: number; lng: number; zoom: number } {
  if (typeof window === 'undefined') return DEFAULT_CAMERA;
  const value = new URLSearchParams(window.location.search).get('camera');
  const [lat, lng, zoom] = (value ?? '').split(',').map(Number);
  if ([lat, lng, zoom].some(n => !Number.isFinite(n))) return DEFAULT_CAMERA;
  return { lat, lng, zoom };
}

const MARKER_TILING_OPTIONS: MarkerTilingOptions = {
  ...MarkerTilingOptions.Default,
  // Trees are planted a few metres apart along a road, so below street level
  // most of them sit on top of one another. Thinning them to one per icon
  // width halves the tile bytes and shows the same map.
  declutterPx: 14,
  iconScaleCallback: (_state, zoom) =>
    zoom > 15 ? 1.4 : zoom > 13 ? 1.0 : zoom > 11 ? 0.7 : 0.5,
};

const loading = useLoadingOverlay();
const { t } = useSampleI18n();
const selected = shallowRef<MarkerState | null>(null);
const selectMarker = (marker: MarkerState) => { selected.value = marker; };
let mapState: MapViewStateInterface<MapDesignTypeInterface<unknown>> | null = null;
const currentCamera = () => mapState?.cameraPosition ?? null;
const { error, markerStates, trees, species, isLoading, relabel } =
  useStreetTreeMarkers(browserStreetTreeDataSource, selectMarker, currentCamera);
const startCamera = initialCamera();

/**
 * Swaps in a basemap stripped down to what a tree map needs: land, water,
 * the major roads and the place names, with the finer streets appearing from
 * zoom 13. The default style draws 51 transportation line layers, and at this
 * density they compete with the trees for every pixel.
 *
 * MapLibre only, by construction: the design type is provider-specific, and
 * this one carries a style URL. On any other provider the page runs on
 * whatever that provider's default is.
 */
function applyTreeStyle(state: MapViewStateInterface<MapDesignTypeInterface<unknown>>) {
  mapState = state;
  const maplibre = state as unknown as { mapDesignType?: unknown };
  if (!('mapDesignType' in maplibre)) return;
  const design = state.mapDesignType as { styleJsonURL?: string } | undefined;
  if (design && !('styleJsonURL' in design)) return;
  maplibre.mapDesignType = new MapLibreDesign(
    'street-tree',
    `${import.meta.env.BASE_URL}streettree/street-tree-style.json`,
  );
}
</script>

<template>
  <div v-if="error" :style="{ padding: '2rem', textAlign: 'center' }">
    <p>データの読み込みに失敗しました: {{ error }}</p>
  </div>
  <MapViewContainer
    v-else
    :initial-camera="startCamera"
    :marker-tiling-options="MARKER_TILING_OPTIONS"
    @map-click="selected = null"
    @camera-move-end="relabel"
    @state-ready="applyTreeStyle"
  >
    <Markers :states="markerStates" v-bind="loading.bind('markers')" />
    <LoadingOverlay :visible="loading.active" />
    <StreetTreeInfoBubble v-if="selected" :marker="selected" />
    <ControlPanel
      :title="t({
        en: 'Street Trees (144,183 markers)',
        ja: '街路樹（144,183件）',
        'es-419': 'Árboles urbanos (144,183 marcadores)',
        de: 'Straßenbäume (144.183 Marker)',
        th: 'ต้นไม้ริมถนน (144,183 มาร์กเกอร์)',
        hi: 'सड़क के पेड़ (144,183 मार्कर)',
      })"
    >
      <p class="control-panel-note">
        {{ isLoading
          ? t({
            en: 'Loading…',
            ja: '読み込み中…',
            'es-419': 'Cargando…',
            de: 'Wird geladen…',
            th: 'กำลังโหลด…',
            hi: 'लोड हो रहा है…',
          })
          : t({
            en: `${trees?.length ?? 0} trees, ${species?.length ?? 0} species, one colour each. Tap a tree for its record.`,
            ja: `${trees?.length ?? 0} 本・${species?.length ?? 0} 種、樹種ごとに色分け。タップで詳細が出ます。`,
            'es-419': `${trees?.length ?? 0} árboles, ${species?.length ?? 0} especies, un color cada una. Toca un árbol para ver su registro.`,
            de: `${trees?.length ?? 0} Bäume, ${species?.length ?? 0} Arten, je eine Farbe. Für Details antippen.`,
            th: `${trees?.length ?? 0} ต้น ${species?.length ?? 0} ชนิด สีละชนิด แตะเพื่อดูรายละเอียด`,
            hi: `${trees?.length ?? 0} पेड़, ${species?.length ?? 0} प्रजातियाँ, हर एक का एक रंग। विवरण के लिए टैप करें।`,
          }) }}
      </p>
    </ControlPanel>
  </MapViewContainer>
</template>
