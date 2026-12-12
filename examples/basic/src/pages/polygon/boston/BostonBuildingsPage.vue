<script setup lang="ts">
import { computed, shallowRef, watch } from 'vue';
import { createGeoPoint, createPolygonState, type GeoPoint, type PolygonState } from '@mapconductor/js-sdk-core';
import { InfoBubble, Polygons } from '@mapconductor/js-sdk-vue';
import ControlPanel from '../../../components/ControlPanel.vue';
import MapViewContainer from '../../../MapViewContainer.vue';
import { useSampleI18n } from '../../../samples/i18n';
import { loadDataset, nextPaint, type Building, type BuildingsDoc, type Dataset } from './bostonData';
import { areaSquareMetres, formatArea, LAND_USE_STYLES, type OverlayPhase } from './BostonOverlays';
import LandUseLegend from './LandUseLegend.vue';
import LoadingOverlay from './LoadingOverlay.vue';
import PolygonInfo from './PolygonInfo.vue';

/**
 * Polygons of Boston drawn with one <Polygons> on top of the real map.
 *
 * - Downtown: Overture building footprints in three nested areas around
 *   Downtown Crossing — 0.8 x 1.1 km, 1.6 x 2.2 km and 3.2 x 4.4 km — each
 *   building tagged with the smallest one that holds it.
 * - City buildings / city parcels: the whole city (about 100,000 polygons
 *   each), a load test. See bostonData.ts for where those files come from.
 *
 * Tapping a polygon highlights it and names it; tapping elsewhere says nothing
 * was hit, which is what makes the page usable for checking hit testing.
 *
 * The dataset, the states and the tap are in shallowRef / computed: about
 * 100,000 buildings and states must not be wrapped in deep proxies.
 */
const DATASETS: { key: Dataset; label: string }[] = [
  { key: 'downtown', label: 'Downtown' },
  { key: 'buildings', label: 'City buildings' },
  { key: 'parcels', label: 'City parcels' },
];

const DEFAULT_CAMERA = { lat: 42.35545, lng: -71.0605, zoom: 16 };
const AREAS = [
  { level: 0, label: '0.8 × 1.1 km' },
  { level: 1, label: '1.6 × 2.2 km' },
  { level: 2, label: '3.2 × 4.4 km' },
] as const;
const TAPPED = 'rgba(37, 99, 235, 0.85)';

/** What the last tap hit: a building, or nothing (`building` null). */
interface Tap {
  seq: number;
  building: Building | null;
  /** Where the tap landed: the polygon event's point, or the map click's. */
  point: GeoPoint | null;
}

/**
 * `?camera=lat,lng,zoom`, `?data=downtown|buildings|parcels` and `?area=0|1|2`
 * set where the page opens and what it starts with, so a measurement sees the
 * same view on every provider.
 */
function initialParams(): { camera: typeof DEFAULT_CAMERA; area: number; dataset: Dataset } {
  if (typeof window === 'undefined') return { camera: DEFAULT_CAMERA, area: 0, dataset: 'downtown' };
  const params = new URLSearchParams(window.location.search);
  const [lat, lng, zoom] = (params.get('camera') ?? '').split(',').map(Number);
  const camera = [lat, lng, zoom].some(n => !Number.isFinite(n)) ? DEFAULT_CAMERA : { lat, lng, zoom };
  const area = AREAS.find(a => String(a.level) === params.get('area'))?.level ?? 0;
  const dataset = DATASETS.find(d => d.key === params.get('data'))?.key ?? 'downtown';
  return { camera, area, dataset };
}

// Parcels: by land use (Property Assessment). Buildings: darker for taller,
// grey when the height is unknown.
function fillFor(dataset: Dataset, building: Building): string {
  if (dataset === 'parcels') return LAND_USE_STYLES[building.use ?? 'unknown'].fill;
  const height = building.h;
  if (height == null) return 'rgba(148, 163, 184, 0.6)';
  if (height < 15) return 'rgba(254, 240, 138, 0.7)';
  if (height < 30) return 'rgba(253, 186, 116, 0.7)';
  if (height < 60) return 'rgba(249, 115, 22, 0.7)';
  if (height < 120) return 'rgba(220, 38, 38, 0.7)';
  return 'rgba(127, 29, 29, 0.75)';
}

function toPoints(ring: number[]): GeoPoint[] {
  const points: GeoPoint[] = [];
  for (let i = 0; i < ring.length; i += 2) {
    points.push(createGeoPoint({ longitude: ring[i], latitude: ring[i + 1] }));
  }
  return points;
}

const { t } = useSampleI18n();
const doc = shallowRef<BuildingsDoc | null>(null);
const initial = initialParams();
const area = shallowRef(initial.area);
const dataset = shallowRef<Dataset>(initial.dataset);
const loadError = shallowRef<string | null>(null);
const tap = shallowRef<Tap | null>(null);
const timing = shallowRef<{ build: number; frame: number } | null>(null);
let highlighted: { state: PolygonState; fill: string } | null = null;
// Time from handing the list to <Polygons> until every polygon's onAdded ran.
const addedMs = shallowRef<number | null>(null);

const loadMs = shallowRef(0);
// Non-null while a dataset is on its way; drives the loading overlay.
const progress = shallowRef<OverlayPhase | null>(null);
watch(dataset, (current, _previous, onCleanup) => {
  let cancelled = false;
  onCleanup(() => { cancelled = true; });
  const start = performance.now();
  doc.value = null;
  timing.value = null;
  addedMs.value = null;
  loadError.value = null;
  progress.value = { phase: 'download', loaded: 0, total: null };
  highlighted = null;
  loadDataset(current, p => { if (!cancelled) progress.value = p; })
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
}, { immediate: true });

// Moves the highlight to `state` (or clears it) and records the tap.
function onTap(state: PolygonState | null, building: Building | null, point: GeoPoint | null = null) {
  const previous = highlighted;
  if (previous) previous.state.fillColor = previous.fill;
  highlighted = state ? { state, fill: state.fillColor } : null;
  if (state) state.fillColor = TAPPED;
  tap.value = { seq: (tap.value?.seq ?? 0) + 1, building, point };
}
const onMapClick = (point: GeoPoint) => onTap(null, null, point);

// The loading overlay stays up until the map has every polygon of the list
// now handed to it: each state's onAdded records its id, and `count` is how
// many ids of that list are recorded. `doc` tells this load's calls from
// those of a dataset switched away from.
//
// An id stays recorded when the area shrinks and drops it. The SDK only
// calls onAdded again for a polygon it saw leave, and a list replaced before
// the SDK got to it is never seen; a list's polygons that never came would
// leave the overlay up for good. So the count is redone against each new
// list, and an id already on the map counts for it.
let commitTime = 0;
const added: {
  doc: BuildingsDoc | null;
  ids: Set<string>;
  list: Set<string>;
  count: number;
  waiting: boolean;
} = { doc: null, ids: new Set(), list: new Set(), count: 0, waiting: false };
function onAllAdded() {
  addedMs.value = performance.now() - commitTime;
  progress.value = null;
}

// Every building's state, built once; the area only filters them.
const allStates = computed(() => {
  const current = doc.value;
  if (!current) return null;
  // `dataset` changes only together with `doc`.
  const currentDataset = dataset.value;
  const start = performance.now();
  const onAdded = (state: PolygonState) => {
    if (added.doc !== current || added.ids.has(state.id)) return;
    added.ids.add(state.id);
    if (!added.list.has(state.id)) return; // from a list since replaced
    if (++added.count === added.list.size && added.waiting) {
      added.waiting = false;
      onAllAdded();
    }
  };
  const states = current.buildings.map(building => {
    const [outer, ...holes] = building.rings;
    return createPolygonState({
      id: building.id,
      points: toPoints(outer),
      holes: holes.map(toPoints),
      strokeColor: currentDataset === 'parcels' ? 'rgba(71, 85, 105, 0.7)' : 'rgba(68, 64, 60, 0.8)',
      strokeWidth: 1,
      fillColor: fillFor(currentDataset, building),
      extra: building.id,
      onClick: event => onTap(event.state, building, event.clicked),
      onAdded,
    });
  });
  return { states, build: performance.now() - start };
});

const shown = computed(() => {
  const current = doc.value;
  const all = allStates.value;
  if (!current || !all) return null;
  const states = all.states.filter((_, i) => current.buildings[i].l <= area.value);
  const vertices = states.reduce((n, s) => n + s.points.length + s.holes.reduce((m, h) => m + h.length, 0), 0);
  return { states, vertices };
});

// Time from handing the list to <Polygons> until the frame after it. A 'pre'
// watcher runs before <Polygons> sees the new list (React: useLayoutEffect).
// That is not when they are on the map; the overlay waits for onAdded.
watch(shown, current => {
  commitTime = performance.now();
  if (!current || !doc.value) return;
  if (added.doc !== doc.value) {
    // A new dataset. Runs before <Polygons> registers it, so no onAdded has come yet.
    added.doc = doc.value;
    added.ids = new Set();
    added.waiting = true;
    if (progress.value) progress.value = { phase: 'draw' };
  }
  // One per id: the map keeps one polygon per id.
  added.list = new Set(current.states.map(s => s.id));
  added.count = 0;
  for (const id of added.list) if (added.ids.has(id)) added.count++;
  if (added.waiting && added.count === added.list.size) {
    added.waiting = false;
    onAllAdded();
  }
}, { immediate: true });
watch([shown, allStates], ([current, all], _previous, onCleanup) => {
  if (!current || !all) return;
  let raf = requestAnimationFrame(() => {
    raf = requestAnimationFrame(() => {
      timing.value = { build: all.build, frame: performance.now() - commitTime };
    });
  });
  onCleanup(() => cancelAnimationFrame(raf));
});

const statsText = computed(() => {
  if (!shown.value) return '';
  const count = shown.value.states.length.toLocaleString();
  const vertices = shown.value.vertices.toLocaleString();
  return t({
    en: `${count} polygons, ${vertices} vertices`,
    ja: `ポリゴン ${count} 個・頂点 ${vertices} 個`,
    'es-419': `${count} polígonos, ${vertices} vértices`,
    de: `${count} Polygone, ${vertices} Eckpunkte`,
    th: `โพลีกอน ${count} รูป จุดยอด ${vertices} จุด`,
    hi: `${count} पॉलीगॉन, ${vertices} शीर्ष`,
  });
});

const timingText = computed(() => {
  if (!timing.value) return '';
  const load = loadMs.value.toFixed(0);
  const build = timing.value.build.toFixed(0);
  const frame = timing.value.frame.toFixed(0);
  return t({
    en: `load ${load} ms, states ${build} ms, next frame ${frame} ms`,
    ja: `読み込み ${load} ms・state 作成 ${build} ms・次のフレームまで ${frame} ms`,
    'es-419': `carga ${load} ms, estados ${build} ms, siguiente cuadro ${frame} ms`,
    de: `Laden ${load} ms, States ${build} ms, nächster Frame ${frame} ms`,
    th: `โหลด ${load} ms สร้าง state ${build} ms เฟรมถัดไป ${frame} ms`,
    hi: `लोड ${load} ms, state ${build} ms, अगला फ़्रेम ${frame} ms`,
  });
});

const tapText = computed(() => {
  const building = tap.value?.building;
  if (building?.use) {
    return `${t({ en: 'Parcel', ja: '区画', 'es-419': 'Parcela', de: 'Flurstück', th: 'แปลงที่ดิน', hi: 'भूखंड' })} · ${t(LAND_USE_STYLES[building.use].label)} · ${formatArea(areaSquareMetres(building))}`;
  }
  if (building) {
    return `${building.n ?? t({ en: 'Building', ja: '建物', 'es-419': 'Edificio', de: 'Gebäude', th: 'อาคาร', hi: 'इमारत' })} · ${
      building.h == null
        ? t({ en: 'height unknown', ja: '高さ不明', 'es-419': 'altura desconocida', de: 'Höhe unbekannt', th: 'ไม่ทราบความสูง', hi: 'ऊँचाई अज्ञात' })
        : `${building.h} m`
    } · ${formatArea(areaSquareMetres(building))}`;
  }
  return t({ en: 'No building here', ja: 'ここに建物はありません', 'es-419': 'Aquí no hay edificio', de: 'Hier ist kein Gebäude', th: 'ไม่มีอาคารตรงนี้', hi: 'यहाँ कोई इमारत नहीं' });
});
</script>

<template>
  <MapViewContainer :initial-camera="initial.camera" @map-click="onMapClick">
    <Polygons v-if="shown" :states="shown.states" />
    <LoadingOverlay v-if="progress" :progress="progress" />
    <InfoBubble v-if="tap?.building && tap.point" :position="tap.point" :content-padding="8">
      <PolygonInfo :building="tap.building" />
    </InfoBubble>
    <ControlPanel
      :title="t({
        en: 'Boston buildings',
        ja: 'ボストンの建物',
        'es-419': 'Edificios de Boston',
        de: 'Gebäude in Boston',
        th: 'อาคารในบอสตัน',
        hi: 'बोस्टन की इमारतें',
      })"
    >
      <div class="button-grid" :style="{ marginBottom: '8px' }">
        <button
          v-for="d in DATASETS"
          :key="d.key"
          type="button"
          :data-testid="`data-${d.key}`"
          :class="d.key === dataset ? 'active' : undefined"
          @click="dataset = d.key"
        >
          {{ d.label }}
        </button>
      </div>
      <div v-if="dataset === 'downtown'" class="button-grid" :style="{ marginBottom: '8px' }">
        <button
          v-for="a in AREAS"
          :key="a.level"
          type="button"
          :data-testid="`area-${a.level}`"
          :class="a.level === area ? 'active' : undefined"
          @click="area = a.level"
        >
          {{ a.label }}
        </button>
      </div>
      <p v-if="loadError" class="control-panel-note" data-testid="load-error">{{ loadError }}</p>
      <LandUseLegend v-if="dataset === 'parcels'" />
      <p v-if="shown" class="control-panel-note" data-testid="stats" :data-added-ms="addedMs?.toFixed(0) ?? ''">
        {{ statsText }}
        <template v-if="timing">
          <br>
          <span data-testid="timing">{{ timingText }}</span>
        </template>
      </p>
      <p v-else class="control-panel-note">…</p>
      <p
        v-if="tap"
        class="control-panel-note"
        data-testid="tap"
        :data-seq="tap.seq"
        :data-id="tap.building?.id ?? ''"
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
