<script setup lang="ts">
import { shallowRef, watch } from 'vue';
import {
  createGeoPoint,
  createMapCameraPosition,
  type MapDesignTypeInterface,
  type MapViewStateInterface,
} from '@mapconductor/js-sdk-core';
import { PMTilesRasterLayer } from '@mapconductor/vue-pmtiles';
import { VectorTileLayer } from '@mapconductor/vue-vectortile';
import ControlPanel from '../../components/ControlPanel.vue';
import MapViewContainer from '../../MapViewContainer.vue';
import { showBasemap } from '../common/showBasemap';
import { useSampleI18n } from '../../samples/i18n';
import type { Phrase } from '../../samples/language';
import { RASTER_URL, VECTOR_STYLE } from './PMTilesSamples';

type Mode = 'vector' | 'raster';

const MODES: Record<Mode, { label: Phrase; caption: Phrase; camera: { lat: number; lng: number; zoom: number } }> = {
  vector: {
    label: {
      en: 'Vector (Florence)',
      ja: 'ベクター（フィレンツェ）',
      'es-419': 'Vectorial (Florencia)',
      de: 'Vektor (Florenz)',
      th: 'เวกเตอร์ (ฟลอเรนซ์)',
      hi: 'वेक्टर (फ़्लोरेंस)',
    },
    caption: {
      en: 'MVT drawn from a pmtiles:// source',
      ja: 'pmtiles:// ソースの MVT を描画',
      'es-419': 'MVT dibujado desde una fuente pmtiles://',
      de: 'MVT aus einer pmtiles://-Quelle gezeichnet',
      th: 'วาด MVT จากซอร์ส pmtiles://',
      hi: 'pmtiles:// स्रोत से MVT बनाया गया',
    },
    camera: { lat: 43.7696, lng: 11.2558, zoom: 14 },
  },
  raster: {
    label: {
      en: 'Raster (Mt. Whitney)',
      ja: 'ラスター（ホイットニー山）',
      'es-419': 'Ráster (monte Whitney)',
      de: 'Raster (Mount Whitney)',
      th: 'แรสเตอร์ (ภูเขาวิทนีย์)',
      hi: 'रास्टर (माउंट व्हिटनी)',
    },
    caption: {
      en: 'WebP tiles served as they are stored',
      ja: 'WebP タイルを格納されたまま配信',
      'es-419': 'Teselas WebP servidas tal como están guardadas',
      de: 'WebP-Kacheln so ausgeliefert, wie sie gespeichert sind',
      th: 'ส่งไทล์ WebP ตามที่จัดเก็บไว้',
      hi: 'WebP टाइलें जैसी संग्रहीत हैं वैसी ही परोसी जाती हैं',
    },
    camera: { lat: 36.5785, lng: -118.2923, zoom: 13 },
  },
};

const MODE_ORDER: Mode[] = ['vector', 'raster'];

/**
 * Reads PMTiles archives straight from a server, on whichever map is chosen.
 *
 * "Vector" draws a Protomaps basemap of Florence through `VectorTileLayer`,
 * whose style names the archive with a `pmtiles://` URL. "Raster" shows USGS
 * imagery of Mount Whitney through `PMTilesRasterLayer`. Both read only the
 * ranges of the archive that the visible tiles need.
 *
 * android-sdk の `PMTilesPage` と同じ。
 */
const { t } = useSampleI18n();
const mode = shallowRef<Mode>('vector');
const message = shallowRef<string | null>(null);
const mapViewState = shallowRef<MapViewStateInterface<MapDesignTypeInterface<unknown>> | null>(null);

// The archives cover a city and a mountain; going to each is part of
// switching to it.
watch([mapViewState, mode], ([state, current]) => {
  message.value = null;
  if (!state) return;
  const { lat, lng, zoom } = MODES[current].camera;
  state.moveCameraTo(
    createMapCameraPosition({ position: createGeoPoint({ latitude: lat, longitude: lng }), zoom }),
    0,
  );
  // The Florence archive is a whole basemap, so the map's own is put
  // away for it -- on the maps that draw a style themselves the archive
  // becomes their basemap; elsewhere it is drawn on top of a blank map.
  // The imagery covers one mountain, and sits on the map's basemap.
  showBasemap(state, current === 'raster');
}, { immediate: true });

// The page's own choice must not follow the singleton map onto other pages.
watch(mapViewState, (state, _previous, onCleanup) => {
  if (!state) return;
  onCleanup(() => showBasemap(state, true));
}, { immediate: true });

function onDiagnostics(messages: string[]) {
  const failure = messages.find(text => text.includes('PMTiles'));
  if (failure) message.value = failure;
}

function onError(error: unknown) {
  message.value = `the archive could not be opened: ${String(error)}`;
}

const { camera } = MODES.vector;
</script>

<template>
  <MapViewContainer :initial-camera="camera" @state-ready="state => (mapViewState = state)">
    <VectorTileLayer v-if="mode === 'vector'" :style="VECTOR_STYLE" as-basemap @diagnostics="onDiagnostics" />
    <PMTilesRasterLayer v-else :url="RASTER_URL" attribution="USGS" @error="onError" />
    <ControlPanel title="PMTiles">
      <label v-for="key in MODE_ORDER" :key="key" class="checkbox-control">
        <input
          type="radio"
          name="pmtiles-mode"
          :data-testid="`pmtiles-${key}`"
          :checked="mode === key"
          @change="mode = key"
        />
        <span>{{ t(MODES[key].label) }}</span>
      </label>
      <p class="control-panel-note">{{ t(MODES[mode].caption) }}</p>
      <p v-if="message" class="control-panel-note" style="color: #b91c1c">{{ message }}</p>
    </ControlPanel>
  </MapViewContainer>
</template>
