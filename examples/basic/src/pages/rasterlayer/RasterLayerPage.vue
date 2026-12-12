<script setup lang="ts">
import { computed, shallowRef } from 'vue';
import { RasterLayerSource, createRasterLayerState } from '@mapconductor/js-sdk-core';
import { RasterLayer } from '@mapconductor/js-sdk-vue';
import ControlPanel from '../../components/ControlPanel.vue';
import SliderControl from '../../components/SliderControl.vue';
import {
  GSI_RELIEF_ATTRIBUTION_RULES,
  GSI_STANDARD_ATTRIBUTION_RULES,
} from '../../gsiAttributions';
import MapViewContainer from '../../MapViewContainer.vue';
import { useSampleI18n } from '../../samples/i18n';

const INIT_CAMERA = { lat: 35.6812, lng: 139.7671, zoom: 7 };
const TILE_SIZE = 256;

type GsiLayer = 'relief' | 'standard';

/**
 * ヘッダ計測モード（`?probeHeaders=1`）で使うタイルの宛先と指定値。
 *
 * **同一オリジンの相対パス**にしてあるのが重要。`extraHeaders` を付けた fetch を
 * 別オリジンへ飛ばすと CORS のプリフライトが挟まり、計測したいのはヘッダなのに
 * プリフライトの成否を測ることになる。テスト側（raster-headers.spec.ts）は
 * このパスを横取りしてヘッダを記録する。
 *
 * 値は android-sdk / ios-sdk の計測ページと同じものを使う。
 */
const PROBE_TEMPLATE = '/__mc-header-probe/{z}/{x}/{y}.png';
const PROBE_USER_AGENT = 'MapConductorRasterHeaderProbe/1.0';
const PROBE_HEADER_NAME = 'X-MapConductor-Test';
const PROBE_HEADER_VALUE = 'mapconductor-probe';

function createHeaderProbeState() {
  const enabled =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('probeHeaders') === '1';
  if (!enabled) return null;
  return createRasterLayerState({
    id: 'mc-header-probe',
    source: RasterLayerSource.UrlTemplate({ template: PROBE_TEMPLATE, tileSize: TILE_SIZE }),
    opacity: 1,
    userAgent: PROBE_USER_AGENT,
    extraHeaders: { [PROBE_HEADER_NAME]: PROBE_HEADER_VALUE },
  });
}

const { t } = useSampleI18n();
const selectedLayer = shallowRef<GsiLayer>('relief');
const opacity = shallowRef(0.75);
// Created once (React: useMemo with no deps). A plain const, kept out of ref().
const probeState = createHeaderProbeState();
const state = computed(() => createRasterLayerState({
  id: 'gsi-raster',
  source: selectedLayer.value === 'relief'
    ? RasterLayerSource.UrlTemplate({
        template: 'https://cyberjapandata.gsi.go.jp/xyz/relief/{z}/{x}/{y}.png',
        tileSize: TILE_SIZE,
        minZoom: 5,
        maxZoom: 15,
        attributionRules: [...GSI_RELIEF_ATTRIBUTION_RULES],
      })
    : RasterLayerSource.UrlTemplate({
        template: 'https://cyberjapandata.gsi.go.jp/xyz/std/{z}/{x}/{y}.png',
        tileSize: TILE_SIZE,
        minZoom: 5,
        maxZoom: 18,
        attributionRules: [...GSI_STANDARD_ATTRIBUTION_RULES],
      }),
  opacity: opacity.value,
}));
</script>

<template>
  <!--
    計測モードでは GSI のタイルを出さない。実在のサーバへの要求が混ざると、
    記録したヘッダがどのレイヤのものか区別できなくなる。
  -->
  <MapViewContainer v-if="probeState" :initial-camera="INIT_CAMERA">
    <RasterLayer :state="probeState" />
  </MapViewContainer>
  <MapViewContainer v-else :initial-camera="INIT_CAMERA">
    <RasterLayer :state="state" />
    <ControlPanel :title="t({
      en: 'Raster Layer',
      ja: 'ラスターレイヤー',
      'es-419': 'Capa ráster',
      de: 'Rasterebene',
      th: 'เลเยอร์ราสเตอร์',
      hi: 'रास्टर लेयर',
    })">
      <label class="slider-control">
        <span class="slider-label">{{ t({
          en: 'GSI layer',
          ja: '国土地理院レイヤー',
          'es-419': 'Capa del GSI',
          de: 'GSI-Ebene',
          th: 'เลเยอร์ GSI',
          hi: 'GSI लेयर',
        }) }}</span>
        <select
          :value="selectedLayer"
          @change="event => (selectedLayer = (event.target as HTMLSelectElement).value as GsiLayer)"
        >
          <option value="relief">{{ t({
            en: 'Relief map',
            ja: '色別標高図',
            'es-419': 'Mapa de relieve',
            de: 'Reliefkarte',
            th: 'แผนที่ความสูงแบบแยกสี',
            hi: 'उच्चावच मानचित्र',
          }) }}</option>
          <option value="standard">{{ t({
            en: 'Standard map',
            ja: '標準地図（電子国土基本図）',
            'es-419': 'Mapa estándar',
            de: 'Standardkarte',
            th: 'แผนที่มาตรฐาน',
            hi: 'मानक मानचित्र',
          }) }}</option>
        </select>
      </label>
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
    </ControlPanel>
  </MapViewContainer>
</template>
