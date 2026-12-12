<script setup lang="ts">
import { computed, onBeforeUnmount, shallowRef, watch } from 'vue';
import { useRoute } from 'vue-router';
import {
  CircleTilingOptions,
  createCircleState,
  createGeoPoint,
  type CircleState,
  type GeoPoint,
} from '@mapconductor/js-sdk-core';
import { Circles, InfoBubble } from '@mapconductor/js-sdk-vue';
import ControlPanel from '../../../components/ControlPanel.vue';
import MapViewContainer from '../../../MapViewContainer.vue';
import { useSampleI18n } from '../../../samples/i18n';
import LoadingOverlay from '../../polygon/boston/LoadingOverlay.vue';
import type { OverlayPhase } from '../../polygon/boston/BostonOverlays';
import StackCheck from './StackCheck.vue';
import TreeInfo from './TreeInfo.vue';
import TreeLegend from './TreeLegend.vue';
import { loadTrees, nextPaint, TREE_GROUPS, type Tree, type TreeGroup, type TreesDoc } from './bostonTreesData';
import { formatRadius, TREE_STYLES, withAlpha } from './treeStyles';

/**
 * Every street and park tree of Boston (about 52,000 circles) drawn with one
 * <Circles> on top of the real map: the City of Boston's tree inventory (see
 * treesFile.ts for the file). Each circle is the tree's estimated crown, so it
 * keeps its size on the ground as the map zooms.
 *
 * Past CircleTilingOptions the SDK draws them as raster tiles; "Native" hands
 * every one to the map SDK instead, and the time from handing the list over to
 * every circle's onAdded is shown for both. Tapping a tree opens an InfoBubble
 * at its centre; tapping elsewhere closes it.
 *
 * The trees and their states are in shallowRef / computed: about 52,000 of
 * them must not be wrapped in deep proxies.
 */
const DEFAULT_CAMERA = { lat: 42.3555, lng: -71.0605, zoom: 15 };
const TILED = CircleTilingOptions.Default;
const NATIVE = CircleTilingOptions.Disabled;

/** What the last tap hit: a tree, or nothing (`tree` null). */
interface Tap {
  seq: number;
  tree: Tree | null;
  point: GeoPoint | null;
}

/**
 * `?camera=lat,lng,zoom` and `?tiling=native` set where the page opens and how
 * it starts drawing, so a measurement sees the same view on every provider.
 * `?stack=1` adds tiled polygons, tiled roads and a marker round the trees
 * (StackCheck); `?trees=0` leaves the trees out, for the picture to compare with.
 */
function initialParams(): { camera: typeof DEFAULT_CAMERA; tiled: boolean; stack: boolean; trees: boolean } {
  if (typeof window === 'undefined') return { camera: DEFAULT_CAMERA, tiled: true, stack: false, trees: true };
  const params = new URLSearchParams(window.location.search);
  const [lat, lng, zoom] = (params.get('camera') ?? '').split(',').map(Number);
  const camera = [lat, lng, zoom].some(n => !Number.isFinite(n)) ? DEFAULT_CAMERA : { lat, lng, zoom };
  return {
    camera,
    tiled: params.get('tiling') !== 'native',
    stack: params.get('stack') === '1',
    trees: params.get('trees') !== '0',
  };
}

const { t } = useSampleI18n();
const initial = initialParams();
// The page stays mounted when the provider changes; the trees then go onto the other map.
const route = useRoute();
const provider = computed(() => route.path.split('/').filter(Boolean)[0] ?? '');
const doc = shallowRef<TreesDoc | null>(null);
const tiled = shallowRef(initial.tiled);
// False while a switch of tiling takes the trees off the map before handing them back.
const mounted = shallowRef(initial.trees);
const loadError = shallowRef<string | null>(null);
const tap = shallowRef<Tap | null>(null);
const loadMs = shallowRef(0);
// Time from handing the list to <Circles> until every tree's onAdded ran, and until the frame after.
const addedMs = shallowRef<number | null>(null);
const frameMs = shallowRef<number | null>(null);
const progress = shallowRef<OverlayPhase | null>(null);
// How many times the list has gone onto the map; a measurement waits for the next one.
const round = shallowRef(0);

// Loaded once, when the page opens (React: an effect on the constant `initial.trees`).
{
  let cancelled = false;
  onBeforeUnmount(() => { cancelled = true; });
  const start = performance.now();
  progress.value = { phase: 'download', loaded: 0, total: null };
  loadTrees(p => { if (!cancelled) progress.value = p; })
    .then(async loaded => {
      if (cancelled) return;
      loadMs.value = performance.now() - start;
      // Building the states blocks the main thread; show that phase first.
      progress.value = { phase: 'build' };
      await nextPaint();
      if (cancelled) return;
      doc.value = loaded;
      // Without the trees (`?trees=0`) nothing goes onto the map to wait for.
      if (!initial.trees) progress.value = null;
    })
    .catch(error => {
      if (cancelled) return;
      progress.value = null;
      loadError.value = String(error);
    });
}

function onTap(tree: Tree | null, point: GeoPoint | null) {
  tap.value = { seq: (tap.value?.seq ?? 0) + 1, tree, point };
}
// A tap on the map that hits no tree closes the bubble.
const onMapClick = (point: GeoPoint) => onTap(null, point);

// The overlay stays up until every tree of the list handed over has called
// onAdded. Each hand-over (the first load, and each switch of tiling, which
// takes the trees off the map first) is a new round; calls from an older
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

// Every tree's state, built once.
const built = computed(() => {
  const current = doc.value;
  if (!current) return null;
  const start = performance.now();
  const onAdded = (state: CircleState) => {
    const r = roundState;
    if (!r.waiting || r.ids.has(state.id)) return;
    r.ids.add(state.id);
    if (r.ids.size === r.total) {
      r.waiting = false;
      onAllAdded();
    }
  };
  const fills = Object.fromEntries(TREE_GROUPS.map(g => [g, withAlpha(TREE_STYLES[g].color, 0.5)])) as Record<TreeGroup, string>;
  const list = current.trees.map(tree => createCircleState({
    id: tree.id,
    center: createGeoPoint({ latitude: tree.latitude, longitude: tree.longitude }),
    radiusMeters: tree.radiusMeters,
    fillColor: fills[tree.group],
    strokeColor: TREE_STYLES[tree.group].color,
    strokeWidth: 1,
    zIndex: 0,
    onClick: () => onTap(tree, createGeoPoint({ latitude: tree.latitude, longitude: tree.longitude })),
    onAdded,
  }));
  return { list, buildMs: performance.now() - start };
});
const states = computed(() => built.value?.list ?? null);
const buildMs = computed(() => built.value?.buildMs ?? 0);

// A new round each time the list goes onto a map (also another provider's).
// A 'pre' watcher runs before <Circles> sees the list (React: useLayoutEffect).
watch([states, mounted, provider], ([current, isMounted]) => {
  if (!current || !isMounted) return;
  commitTime = performance.now();
  roundState = { round: roundState.round + 1, ids: new Set(), total: current.length, waiting: true };
  round.value = roundState.round;
  addedMs.value = null;
  frameMs.value = null;
  progress.value = { phase: 'draw' };
}, { immediate: true });

// Switching: take the trees off the map, let that reach it, then hand them back
// with the new tiling, so every tree is added again and calls onAdded again.
function switchTiling(next: boolean) {
  if (next === tiled.value || !states.value || !initial.trees) return;
  tap.value = null;
  mounted.value = false;
  tiled.value = next;
  progress.value = { phase: 'draw' };
  void nextPaint().then(() => nextPaint()).then(() => { mounted.value = true; });
}

const counts = computed(() => {
  const byGroup = Object.fromEntries(TREE_GROUPS.map(g => [g, 0])) as Record<TreeGroup, number>;
  for (const tree of doc.value?.trees ?? []) byGroup[tree.group]++;
  return byGroup;
});

const stackCenter = createGeoPoint({ latitude: initial.camera.lat, longitude: initial.camera.lng });

const statsText = computed(() => {
  if (!doc.value) return '';
  const trees = doc.value.trees.length.toLocaleString();
  return t({
    en: `${trees} trees`,
    ja: `木 ${trees} 本`,
    'es-419': `${trees} árboles`,
    de: `${trees} Bäume`,
    th: `ต้นไม้ ${trees} ต้น`,
    hi: `${trees} पेड़`,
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
  const tree = tap.value?.tree;
  if (!tree) {
    return t({ en: 'No tree here', ja: 'ここに木はありません', 'es-419': 'Aquí no hay árbol', de: 'Hier ist kein Baum', th: 'ไม่มีต้นไม้ตรงนี้', hi: 'यहाँ कोई पेड़ नहीं' });
  }
  return `${t(TREE_STYLES[tree.group].label)} · ${formatRadius(tree.radiusMeters)}`;
});
</script>

<template>
  <MapViewContainer
    :initial-camera="initial.camera"
    :circle-tiling-options="tiled ? TILED : NATIVE"
    @map-click="onMapClick"
  >
    <Circles v-if="states && mounted" :states="states" />
    <StackCheck v-if="initial.stack" :center="stackCenter" />
    <LoadingOverlay v-if="progress" :progress="progress" shapes="trees" />
    <InfoBubble v-if="tap?.tree && tap.point" :position="tap.point" :content-padding="8">
      <TreeInfo :tree="tap.tree" />
    </InfoBubble>
    <ControlPanel
      :title="t({
        en: 'Boston trees',
        ja: 'ボストンの木',
        'es-419': 'Árboles de Boston',
        de: 'Bäume in Boston',
        th: 'ต้นไม้ในบอสตัน',
        hi: 'बोस्टन के पेड़',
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
      <TreeLegend :counts="counts" />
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
        :data-id="tap.tree?.id ?? ''"
        :data-lat="tap.point?.latitude ?? ''"
        :data-lng="tap.point?.longitude ?? ''"
      >
        {{ tapText }}
      </p>
      <p class="control-panel-note" :style="{ fontSize: '11px' }">
        {{ doc ? doc.attribution : null }}
        <br>
        {{ t({
          en: 'A circle is the crown estimated from the trunk diameter (×22), not a measurement.',
          ja: '円は幹の直径（×22）から見積もった樹冠で、実測ではありません。',
          'es-419': 'Cada círculo es la copa estimada a partir del diámetro del tronco (×22), no una medición.',
          de: 'Ein Kreis ist die aus dem Stammdurchmesser (×22) geschätzte Krone, keine Messung.',
          th: 'วงกลมคือทรงพุ่มที่ประมาณจากเส้นผ่านศูนย์กลางลำต้น (×22) ไม่ใช่ค่าที่วัดจริง',
          hi: 'वृत्त तने के व्यास (×22) से अनुमानित छत्र है, मापा हुआ नहीं।',
        }) }}
      </p>
    </ControlPanel>
  </MapViewContainer>
</template>
