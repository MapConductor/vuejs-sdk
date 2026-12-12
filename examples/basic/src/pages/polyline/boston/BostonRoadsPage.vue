<script setup lang="ts">
import { computed, onBeforeUnmount, shallowRef, watch } from 'vue';
import { useRoute } from 'vue-router';
import {
  createGeoPoint,
  createPolylineState,
  PolylineTilingOptions,
  type GeoPoint,
  type PolylineState,
} from '@mapconductor/js-sdk-core';
import { InfoBubble, Polylines } from '@mapconductor/js-sdk-vue';
import ControlPanel from '../../../components/ControlPanel.vue';
import MapViewContainer from '../../../MapViewContainer.vue';
import { useSampleI18n } from '../../../samples/i18n';
import LoadingOverlay from '../../polygon/boston/LoadingOverlay.vue';
import type { OverlayPhase } from '../../polygon/boston/BostonOverlays';
import StackCheck from './StackCheck.vue';
import RoadInfo from './RoadInfo.vue';
import RoadLegend from './RoadLegend.vue';
import { loadRoads, nextPaint, ROAD_CLASSES, type Road, type RoadClass, type RoadsDoc } from './bostonRoadsData';
import { formatLength, ROAD_STYLES, roadLength } from './roadStyles';

/**
 * Every road of Boston (about 55,000 polylines) drawn with one <Polylines> on
 * top of the real map: Overture `transportation/segment`, cut at the city
 * boundary (see bostonRoadsData.ts for the file).
 *
 * Bigger roads are drawn wider and on top. Past PolylineTilingOptions the SDK
 * draws them as raster tiles; "Native" hands every one to the map SDK instead,
 * and the time from handing the list over to every polyline's onAdded is shown
 * for both. Tapping a road opens an InfoBubble at the nearest point on it;
 * tapping elsewhere closes it.
 *
 * The roads and their states are in shallowRef / computed: about 55,000 of
 * them must not be wrapped in deep proxies.
 */
const DEFAULT_CAMERA = { lat: 42.3555, lng: -71.0605, zoom: 15 };
const TILED = PolylineTilingOptions.Default;
const NATIVE = PolylineTilingOptions.Disabled;

/** What the last tap hit: a road, or nothing (`road` null). */
interface Tap {
  seq: number;
  road: Road | null;
  /** Where the bubble goes: the nearest point on the road, or the map click's point. */
  point: GeoPoint | null;
}

/**
 * `?camera=lat,lng,zoom` and `?tiling=native` set where the page opens and how
 * it starts drawing, so a measurement sees the same view on every provider.
 * `?stack=1` adds tiled polygons, a circle and a marker over the roads (StackCheck).
 */
function initialParams(): { camera: typeof DEFAULT_CAMERA; tiled: boolean; stack: boolean } {
  if (typeof window === 'undefined') return { camera: DEFAULT_CAMERA, tiled: true, stack: false };
  const params = new URLSearchParams(window.location.search);
  const [lat, lng, zoom] = (params.get('camera') ?? '').split(',').map(Number);
  const camera = [lat, lng, zoom].some(n => !Number.isFinite(n)) ? DEFAULT_CAMERA : { lat, lng, zoom };
  return { camera, tiled: params.get('tiling') !== 'native', stack: params.get('stack') === '1' };
}

function toPoints(path: number[]): GeoPoint[] {
  const points: GeoPoint[] = [];
  for (let i = 0; i < path.length; i += 2) points.push(createGeoPoint({ longitude: path[i], latitude: path[i + 1] }));
  return points;
}

const { t } = useSampleI18n();
const initial = initialParams();
const stackCenter = createGeoPoint({ latitude: initial.camera.lat, longitude: initial.camera.lng });
// The page stays mounted when the provider changes; the roads then go onto the other map.
const route = useRoute();
const provider = computed(() => route.path.split('/').filter(Boolean)[0] ?? '');
const doc = shallowRef<RoadsDoc | null>(null);
const tiled = shallowRef(initial.tiled);
// False while a switch of tiling takes the roads off the map before handing them back.
const mounted = shallowRef(true);
const loadError = shallowRef<string | null>(null);
const tap = shallowRef<Tap | null>(null);
const loadMs = shallowRef(0);
// Time from handing the list to <Polylines> until every road's onAdded ran, and until the frame after.
const addedMs = shallowRef<number | null>(null);
const frameMs = shallowRef<number | null>(null);
const progress = shallowRef<OverlayPhase | null>(null);
// How many times the list has gone onto the map; a measurement waits for the next one.
const round = shallowRef(0);

// Loaded once, when the page opens (React: an effect with no deps).
{
  let cancelled = false;
  onBeforeUnmount(() => { cancelled = true; });
  const start = performance.now();
  progress.value = { phase: 'download', loaded: 0, total: null };
  loadRoads(p => { if (!cancelled) progress.value = p; })
    .then(async loaded => {
      if (cancelled) return;
      loadMs.value = performance.now() - start;
      // Building the states blocks the main thread; show that phase first.
      progress.value = { phase: 'build' };
      await nextPaint();
      if (!cancelled) doc.value = loaded;
    })
    .catch(error => {
      if (cancelled) return;
      progress.value = null;
      loadError.value = String(error);
    });
}

function onTap(road: Road | null, point: GeoPoint | null) {
  tap.value = { seq: (tap.value?.seq ?? 0) + 1, road, point };
}
// A tap on the map that hits no road closes the bubble.
const onMapClick = (point: GeoPoint) => onTap(null, point);

// The overlay stays up until every road of the list handed over has called
// onAdded. Each hand-over (the first load, and each switch of tiling, which
// takes the roads off the map first) is a new round; calls from an older
// round are ignored.
let commitTime = 0;
let roundState: { round: number; ids: Set<string>; total: number; waiting: boolean } = {
  round: 0, ids: new Set(), total: 0, waiting: false,
};
function onAllAdded() {
  addedMs.value = performance.now() - commitTime;
  progress.value = null;
  requestAnimationFrame(() => requestAnimationFrame(() => { frameMs.value = performance.now() - commitTime; }));
}

// Every road's state, built once.
const built = computed(() => {
  const current = doc.value;
  if (!current) return null;
  const start = performance.now();
  const onAdded = (state: PolylineState) => {
    const r = roundState;
    if (!r.waiting || r.ids.has(state.id)) return;
    r.ids.add(state.id);
    if (r.ids.size === r.total) {
      r.waiting = false;
      onAllAdded();
    }
  };
  const list = current.roads.map(road => {
    const style = ROAD_STYLES[road.cls];
    return createPolylineState({
      id: road.id,
      points: toPoints(road.path),
      strokeColor: style.color,
      strokeWidth: style.width,
      zIndex: style.zIndex,
      onClick: event => onTap(road, event.clicked),
      onAdded,
    });
  });
  return { list, buildMs: performance.now() - start };
});
const states = computed(() => built.value?.list ?? null);
const buildMs = computed(() => built.value?.buildMs ?? 0);

// A new round each time the list goes onto a map (also another provider's).
// A 'pre' watcher runs before <Polylines> sees the list (React: useLayoutEffect).
watch([states, mounted, provider], ([current, isMounted]) => {
  if (!current || !isMounted) return;
  commitTime = performance.now();
  roundState = { round: roundState.round + 1, ids: new Set(), total: current.length, waiting: true };
  round.value = roundState.round;
  addedMs.value = null;
  frameMs.value = null;
  progress.value = { phase: 'draw' };
}, { immediate: true });

// Switching: take the roads off the map, let that reach it, then hand them back
// with the new tiling, so every road is added again and calls onAdded again.
function switchTiling(next: boolean) {
  if (next === tiled.value || !states.value) return;
  tap.value = null;
  mounted.value = false;
  tiled.value = next;
  progress.value = { phase: 'draw' };
  void nextPaint().then(() => nextPaint()).then(() => { mounted.value = true; });
}

const counts = computed(() => {
  const byClass = Object.fromEntries(ROAD_CLASSES.map(c => [c, 0])) as Record<RoadClass, number>;
  let vertices = 0;
  for (const road of doc.value?.roads ?? []) {
    byClass[road.cls]++;
    vertices += road.path.length / 2;
  }
  return { byClass, vertices };
});

const tapLength = computed(() => (tap.value?.road ? roadLength(toPoints(tap.value.road.path)) : null));

const statsText = computed(() => {
  if (!doc.value) return '';
  const roads = doc.value.roads.length.toLocaleString();
  const vertices = counts.value.vertices.toLocaleString();
  return t({
    en: `${roads} roads, ${vertices} vertices`,
    ja: `道路 ${roads} 本・頂点 ${vertices} 個`,
    'es-419': `${roads} calles, ${vertices} vértices`,
    de: `${roads} Straßen, ${vertices} Eckpunkte`,
    th: `ถนน ${roads} เส้น จุดยอด ${vertices} จุด`,
    hi: `${roads} सड़कें, ${vertices} शीर्ष`,
  });
});

const timingText = computed(() => {
  const load = loadMs.value.toFixed(0);
  const build = buildMs.value.toFixed(0);
  return t({
    en: `load ${load} ms, states ${build} ms`,
    ja: `読み込み ${load} ms・state 作成 ${build} ms`,
    'es-419': `carga ${load} ms, estados ${build} ms`,
    de: `Laden ${load} ms, States ${build} ms`,
    th: `โหลด ${load} ms สร้าง state ${build} ms`,
    hi: `लोड ${load} ms, state ${build} ms`,
  });
});

const addedText = computed(() => {
  if (addedMs.value == null) return '';
  const added = addedMs.value.toFixed(0);
  const frame = frameMs.value;
  const isTiled = tiled.value;
  return t({
    en: `${isTiled ? 'Tiles' : 'Native'}: every onAdded ${added} ms${frame != null ? `, next frame ${frame.toFixed(0)} ms` : ''}`,
    ja: `${isTiled ? 'タイル' : 'ネイティブ'}: 全 onAdded まで ${added} ms${frame != null ? `・次のフレームまで ${frame.toFixed(0)} ms` : ''}`,
    'es-419': `${isTiled ? 'Teselas' : 'Nativo'}: todos los onAdded ${added} ms${frame != null ? `, siguiente cuadro ${frame.toFixed(0)} ms` : ''}`,
    de: `${isTiled ? 'Kacheln' : 'Nativ'}: alle onAdded ${added} ms${frame != null ? `, nächster Frame ${frame.toFixed(0)} ms` : ''}`,
    th: `${isTiled ? 'ไทล์' : 'เนทีฟ'}: onAdded ครบ ${added} ms${frame != null ? ` เฟรมถัดไป ${frame.toFixed(0)} ms` : ''}`,
    hi: `${isTiled ? 'टाइलें' : 'नेटिव'}: सभी onAdded ${added} ms${frame != null ? `, अगला फ़्रेम ${frame.toFixed(0)} ms` : ''}`,
  });
});

const tapText = computed(() => {
  const road = tap.value?.road;
  if (!road) {
    return t({ en: 'No road here', ja: 'ここに道路はありません', 'es-419': 'Aquí no hay calle', de: 'Hier ist keine Straße', th: 'ไม่มีถนนตรงนี้', hi: 'यहाँ कोई सड़क नहीं' });
  }
  return `${t(ROAD_STYLES[road.cls].label)}${road.name ? ` · ${road.name}` : ''}${tapLength.value != null ? ` · ${formatLength(tapLength.value)}` : ''}`;
});
</script>

<template>
  <MapViewContainer
    :initial-camera="initial.camera"
    :polyline-tiling-options="tiled ? TILED : NATIVE"
    @map-click="onMapClick"
  >
    <Polylines v-if="states && mounted" :states="states" />
    <StackCheck v-if="initial.stack" :center="stackCenter" />
    <LoadingOverlay v-if="progress" :progress="progress" shapes="roads" />
    <InfoBubble v-if="tap?.road && tap.point && tapLength != null" :position="tap.point" :content-padding="8">
      <RoadInfo :road="tap.road" :length="tapLength" />
    </InfoBubble>
    <ControlPanel
      :title="t({
        en: 'Boston roads',
        ja: 'ボストンの道路',
        'es-419': 'Calles de Boston',
        de: 'Straßen in Boston',
        th: 'ถนนในบอสตัน',
        hi: 'बोस्टन की सड़कें',
      })"
    >
      <div class="button-grid" :style="{ marginBottom: '8px' }">
        <button type="button" data-testid="tiling-tiles" :class="tiled ? 'active' : undefined" @click="switchTiling(true)">
          {{ t({ en: 'Tiles', ja: 'タイル', 'es-419': 'Teselas', de: 'Kacheln', th: 'ไทล์', hi: 'टाइलें' }) }}
        </button>
        <button type="button" data-testid="tiling-native" :class="!tiled ? 'active' : undefined" @click="switchTiling(false)">
          {{ t({ en: 'Native', ja: 'ネイティブ', 'es-419': 'Nativo', de: 'Nativ', th: 'เนทีฟ', hi: 'नेटिव' }) }}
        </button>
      </div>
      <p v-if="loadError" class="control-panel-note" data-testid="load-error">{{ loadError }}</p>
      <RoadLegend :counts="counts.byClass" />
      <p
        v-if="doc"
        class="control-panel-note"
        data-testid="stats"
        :data-tiling="tiled ? 'tiles' : 'native'"
        :data-round="round"
        :data-added-ms="addedMs?.toFixed(0) ?? ''"
        :data-frame-ms="frameMs?.toFixed(0) ?? ''"
      >
        {{ statsText }}
        <br>
        <span data-testid="timing">
          {{ timingText }}
          <template v-if="addedMs != null">
            <br>
            {{ addedText }}
          </template>
        </span>
      </p>
      <p v-else class="control-panel-note">…</p>
      <p
        v-if="tap"
        class="control-panel-note"
        data-testid="tap"
        :data-seq="tap.seq"
        :data-id="tap.road?.id ?? ''"
        :data-lat="tap.point?.latitude ?? ''"
        :data-lng="tap.point?.longitude ?? ''"
      >
        {{ tapText }}
      </p>
      <p class="control-panel-note" :style="{ fontSize: '11px' }">
        {{ doc ? `${doc.attribution} (${doc.license})` : null }}
      </p>
    </ControlPanel>
  </MapViewContainer>
</template>
