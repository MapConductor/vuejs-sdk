<script lang="ts">
import { defineComponent, watch, type PropType } from 'vue';
import type { MapCameraPosition, MapDesignTypeInterface, MapViewStateInterface } from '@mapconductor/js-sdk-core';
import { useMapLoaded } from '@mapconductor/js-sdk-vue';

/**
 * Asks for the first cells once the map has loaded. Only then does the map's
 * camera carry the visible region: a page can see its state before the
 * engine has laid out the view, and no camera event fires until something
 * moves. useMapLoaded is a value, so a map reused across pages counts too.
 */
const FirstView = defineComponent({
  name: 'FirstView',
  props: {
    state: { type: Object as PropType<MapViewStateInterface<MapDesignTypeInterface<unknown>>>, required: true },
    onView: { type: Function as PropType<(camera: MapCameraPosition) => void>, required: true },
  },
  setup(props) {
    const loaded = useMapLoaded();
    watch([loaded, () => props.state, () => props.onView], ([isLoaded, state, onView]) => {
      if (isLoaded) onView(state.cameraPosition);
    }, { immediate: true });
    return () => null;
  },
});
</script>

<script setup lang="ts">
// `watch`, `MapCameraPosition`, `MapDesignTypeInterface` and `MapViewStateInterface`
// come from the imports of the script block above.
import { computed, shallowRef } from 'vue';
import { createGeoPoint, type GeoPoint } from '@mapconductor/js-sdk-core';
import { InfoBubble } from '@mapconductor/js-sdk-vue';
import { GeoJSONLayer, GeoJSONLayerState, GeoJSONParser, colorArgb, type GeoJSONFeatureData } from '@mapconductor/vue-geojson';
import ControlPanel from '../../components/ControlPanel.vue';
import SliderControl from '../../components/SliderControl.vue';
import LoadingOverlay from '../../components/LoadingOverlay.vue';
import MapViewContainer from '../../MapViewContainer.vue';
import { useSampleI18n } from '../../samples/i18n';
import type { Phrase } from '../../samples/language';
import { describeTaxon, type Taxon as SpeciesInfo } from './taxa';
import { CLOUD_ENDPOINT, geohashBounds, geohashPrecisionForZoom, queryCloud, QueryError, type BBox, type QueryResult } from './gbifQuery';

/** All of Japan, from Hokkaido to Okinawa. */
const INIT_CAMERA = { lat: 36.5, lng: 137.5, zoom: 5 };

/** The proxy's policy allows geohash precision 2–7 for this source. */
const MIN_PRECISION = 2;
const MAX_PRECISION = 7;

type Taxon = 'Aves' | 'Insecta' | 'Mammalia';
type Measure = 'records' | 'species';
type Period = 'year' | 'month';

const TAXA: Record<Taxon, Phrase> = {
  Aves: { en: 'Birds', ja: '鳥類' },
  Insecta: { en: 'Insects', ja: '昆虫' },
  Mammalia: { en: 'Mammals', ja: '哺乳類' },
};

const MEASURES: Record<Measure, Phrase> = {
  records: { en: 'Records', ja: '観測記録の数' },
  species: { en: 'Species', ja: '種の数' },
};

const PERIODS: Record<Period, Phrase> = {
  year: { en: 'One year', ja: '年ごと' },
  month: { en: 'One month, 2010 onwards', ja: '月ごと（2010年以降）' },
};

const MONTHS: Phrase[] = [
  { en: 'January', ja: '1月' }, { en: 'February', ja: '2月' }, { en: 'March', ja: '3月' },
  { en: 'April', ja: '4月' }, { en: 'May', ja: '5月' }, { en: 'June', ja: '6月' },
  { en: 'July', ja: '7月' }, { en: 'August', ja: '8月' }, { en: 'September', ja: '9月' },
  { en: 'October', ja: '10月' }, { en: 'November', ja: '11月' }, { en: 'December', ja: '12月' },
];

/** Low to high; the count is spread on a log scale, since a few cells hold most records. */
const RAMP: [number, number, number][] = [
  [255, 255, 204], [199, 233, 180], [127, 205, 187], [65, 182, 196], [29, 145, 192], [34, 94, 168], [12, 44, 132],
];

function colourFor(value: number, max: number): number {
  const t = max <= 1 ? 1 : Math.log(value) / Math.log(max);
  const [r, g, b] = RAMP[Math.min(RAMP.length - 1, Math.max(0, Math.round(t * (RAMP.length - 1))))];
  return colorArgb(190, r, g, b);
}

function whereOf(taxon: Taxon, period: Period, year: number, month: number): unknown[] {
  const filters: unknown[] = [['==', ['get', 'class'], taxon]];
  if (period === 'year') filters.push(['==', ['get', 'year'], year]);
  else filters.push(['>=', ['get', 'year'], 2010], ['==', ['get', 'month'], month]);
  return ['all', ...filters];
}

function boundsOf(camera: MapCameraPosition | null | undefined): BBox | null {
  const bounds = camera?.visibleRegion?.bounds;
  const sw = bounds?.southWest;
  const ne = bounds?.northEast;
  if (!sw || !ne) return null;
  return [sw.longitude, sw.latitude, ne.longitude, ne.latitude];
}

interface View { bbox: BBox; zoom: number }

interface SpeciesRow { name: string; n: number; info?: SpeciesInfo }

interface Selected { position: GeoPoint; cell: string; value: number; species: SpeciesRow[] | null }

/*
 * Where plants and animals have been recorded in Japan, from GBIF's
 * occurrence records in BigQuery, counted per geohash cell.
 *
 * The page never sees BigQuery: it asks a MapConductor query proxy for
 * "birds, 2024, counted per cell in this view", and the proxy answers from a
 * pre-aggregated table where it can. Moving the slider asks again; answers
 * already seen come from memory.
 */
const { t, language } = useSampleI18n();
const view = shallowRef<View | null>(null);
const taxon = shallowRef<Taxon>('Aves');
const measure = shallowRef<Measure>('records');
const period = shallowRef<Period>('year');
const year = shallowRef(2024);
const month = shallowRef(5);
const result = shallowRef<QueryResult | null>(null);
const error = shallowRef<string | null>(null);
const loading = shallowRef(false);
const selected = shallowRef<Selected | null>(null);
const cache = new Map<string, QueryResult>();

const precision = computed(() =>
  view.value ? geohashPrecisionForZoom(view.value.zoom, MIN_PRECISION, MAX_PRECISION) : MIN_PRECISION);
const where = computed(() => whereOf(taxon.value, period.value, year.value, month.value));

// One request per view and setting; repeats come from the cache.
watch([view, where, precision], ([currentView, currentWhere, currentPrecision], _previous, onCleanup) => {
  if (!currentView) return;
  const body = {
    source: 'occurrences',
    bbox: currentView.bbox,
    where: currentWhere,
    aggregate: {
      groupBy: [['geohash', currentPrecision]],
      metrics: { records: ['count'], species: ['countDistinct', 'species'] },
    },
  };
  const key = JSON.stringify(body);
  const hit = cache.get(key);
  if (hit) {
    result.value = hit;
    error.value = null;
    return;
  }
  const controller = new AbortController();
  const timer = setTimeout(() => {
    loading.value = true;
    queryCloud(body, controller.signal)
      .then(r => {
        cache.set(key, r);
        result.value = r;
        error.value = null;
      })
      .catch(e => {
        if (controller.signal.aborted) return;
        error.value = e instanceof QueryError ? `${e.code}: ${e.message}` : String(e);
      })
      .finally(() => {
        if (!controller.signal.aborted) loading.value = false;
      });
  }, 250);
  onCleanup(() => {
    clearTimeout(timer);
    controller.abort();
  });
}, { immediate: true });

const max = computed(
  () => Math.max(1, ...(result.value?.features ?? []).map(f => Number(f.properties[measure.value] ?? 0))),
);

const features = computed<GeoJSONFeatureData[]>(() => {
  const current = result.value;
  if (!current) return [];
  return GeoJSONParser.parseFeatures(JSON.stringify({ type: 'FeatureCollection', features: current.features })).map(f => {
    const value = Number(f.properties[measure.value] ?? 0);
    return { ...f, fillColor: colourFor(Math.max(1, value), max.value), strokeColor: colorArgb(60, 0, 0, 0), strokeWidth: 0.5 };
  });
});

// Tapping a cell asks for its most-recorded species: a second query, on the raw table.
function selectCell(feature: GeoJSONFeatureData, position: { latitude: number; longitude: number }) {
  const cell = String(feature.properties.cell ?? '');
  if (!cell) return;
  const currentTaxon = taxon.value;
  const currentLanguage = language.value;
  const point = createGeoPoint({ latitude: position.latitude, longitude: position.longitude });
  selected.value = { position: point, cell, value: Number(feature.properties[measure.value] ?? 0), species: null };
  const updateSelected = (next: (s: Selected) => Selected) => {
    const s = selected.value;
    if (s && s.cell === cell) selected.value = next(s);
  };
  queryCloud({
    source: 'occurrences',
    bbox: geohashBounds(cell),
    where: ['all', where.value, ['!=', ['get', 'species'], null]],
    aggregate: { groupBy: [['get', 'species']], metrics: { n: ['count'] }, orderBy: [['n', 'desc']], limit: 5 },
  }, new AbortController().signal)
    .then(r => {
      const rows = r.features.map(f => ({ name: String(f.properties.species), n: Number(f.properties.n) }));
      const update = (species: SpeciesRow[]) => updateSelected(s => ({ ...s, species }));
      update(rows);
      // Plain names and pictures arrive a moment later from GBIF's species API.
      return Promise.all(rows.map(async row => ({ ...row, info: await describeTaxon(row.name, currentTaxon, currentLanguage) })))
        .then(update);
    })
    .catch(() => updateSelected(s => ({ ...s, species: s.species ?? [] })));
}

// The layer state lives for the page; its click handler calls the current selectCell.
const layerState = new GeoJSONLayerState({ onClick: (f, p) => selectCell(f, p) });

function handleCamera(camera: MapCameraPosition) {
  const bbox = boundsOf(camera);
  if (bbox) view.value = { bbox, zoom: camera.zoom };
}

const mapState = shallowRef<MapViewStateInterface<MapDesignTypeInterface<unknown>> | null>(null);

function handleMapClick(point: GeoPoint) {
  if (!layerState.processClick(point, 4, mapState.value?.cameraPosition.zoom)) selected.value = null;
}

const billedMb = computed(() => (result.value?.stats?.bytesBilled ?? 0) / 1e6);

const status = computed(() => {
  if (error.value) return error.value;
  if (loading.value) return t({ en: 'Querying…', ja: '問い合わせ中…' });
  const current = result.value;
  if (!current) return '';
  const approximate = current.aggregate?.approximate.includes(measure.value)
    ? ` · ${t({ en: 'species counts are estimates', ja: '種の数は推定値' })}`
    : '';
  return `${current.features.length.toLocaleString()} ${t({ en: 'cells', ja: 'セル' })} · geohash ${precision.value} · ${t({ en: 'max', ja: '最大' })} ${max.value.toLocaleString()} · ${billedMb.value.toFixed(1)} MB${approximate}`;
});

const taxonKeys = Object.keys(TAXA) as Taxon[];
const measureKeys = Object.keys(MEASURES) as Measure[];
const periodKeys = Object.keys(PERIODS) as Period[];
</script>

<template>
  <MapViewContainer
    :initial-camera="INIT_CAMERA"
    @state-ready="state => (mapState = state)"
    @camera-move-end="handleCamera"
    @map-click="handleMapClick"
  >
    <FirstView v-if="mapState" :state="mapState" :on-view="handleCamera" />
    <GeoJSONLayer :state="layerState" :features="features" />
    <InfoBubble v-if="selected" :position="selected.position">
      <div :style="{ minWidth: '220px', fontSize: '13px' }">
        <strong>{{ t(TAXA[taxon]) }} · {{ t(MEASURES[measure]) }}: {{ selected.value.toLocaleString() }}</strong>
        <div :style="{ color: '#666', fontSize: '11px', margin: '2px 0 6px' }">
          {{ t({ en: 'Most recorded here', ja: 'ここでよく記録された種' }) }}
        </div>
        <p v-if="selected.species === null">{{ t({ en: 'Looking up species…', ja: '種を調べています…' }) }}</p>
        <template v-else>
          <div
            v-for="s in selected.species"
            :key="s.name"
            :style="{ display: 'flex', alignItems: 'center', gap: '8px', padding: '3px 0' }"
          >
            <img v-if="s.info" :src="s.info.iconUrl" alt="" width="40" height="40" :style="{ flex: 'none' }">
            <span v-else :style="{ width: '40px', height: '40px', flex: 'none' }" />
            <div :style="{ flex: 1, minWidth: 0, lineHeight: 1.25 }">
              <div :style="{ fontWeight: 600 }">
                <template v-if="s.info?.commonName">{{ s.info.commonName }}</template>
                <i v-else>{{ s.name }}</i>
              </div>
              <div v-if="s.info?.commonName" :style="{ color: '#777', fontSize: '11px' }"><i>{{ s.name }}</i></div>
            </div>
            <span :style="{ color: '#555', fontVariantNumeric: 'tabular-nums' }">{{ s.n.toLocaleString() }}</span>
          </div>
        </template>
        <div :style="{ color: '#999', fontSize: '10px', marginTop: '4px' }">
          {{ t({ en: 'Names: GBIF species API', ja: '和名: GBIF の種 API' }) }}
        </div>
      </div>
    </InfoBubble>
    <LoadingOverlay :visible="loading" :text="t({ en: 'Querying BigQuery…', ja: 'BigQuery に問い合わせ中…' })" />
    <ControlPanel :title="t({ en: 'Biodiversity in Japan (GBIF)', ja: '日本の生物の観測記録（GBIF）' })">
      <p v-if="!CLOUD_ENDPOINT" class="control-panel-note">
        {{ t({
          en: 'This page needs a MapConductor query proxy. Set VITE_MC_CLOUD_ENDPOINT.',
          ja: 'このページには MapConductor のクエリプロキシが必要です。VITE_MC_CLOUD_ENDPOINT を設定してください。',
        }) }}
      </p>
      <label v-for="key in taxonKeys" :key="key" class="checkbox-control">
        <input type="radio" name="gbif-taxon" :data-testid="`gbif-taxon-${key}`" :checked="taxon === key" @change="taxon = key">
        <span>{{ t(TAXA[key]) }}</span>
      </label>
      <hr>
      <label v-for="key in measureKeys" :key="key" class="checkbox-control">
        <input type="radio" name="gbif-measure" :checked="measure === key" @change="measure = key">
        <span>{{ t(MEASURES[key]) }}</span>
      </label>
      <hr>
      <label v-for="key in periodKeys" :key="key" class="checkbox-control">
        <input type="radio" name="gbif-period" :checked="period === key" @change="period = key">
        <span>{{ t(PERIODS[key]) }}</span>
      </label>
      <SliderControl
        v-if="period === 'year'"
        :label="t({ en: 'Year', ja: '年' })"
        :value="year"
        :min="1980"
        :max="2025"
        :step="1"
        :debounce="150"
        :format="v => v.toFixed(0)"
        @change="v => (year = v)"
      />
      <SliderControl
        v-else
        :label="t({ en: 'Month', ja: '月' })"
        :value="month"
        :min="1"
        :max="12"
        :step="1"
        :debounce="150"
        :format="v => t(MONTHS[v - 1] ?? MONTHS[0])"
        @change="v => (month = v)"
      />
      <p class="control-panel-note">{{ status }}</p>
      <p class="control-panel-note">
        {{ t({ en: 'Occurrence data:', ja: '観測データ：' }) }} <a href="https://www.gbif.org" target="_blank" rel="noreferrer">GBIF.org</a>
        {{ ' ' }}{{ t({
          en: 'Counts follow where people look as much as where species live.',
          ja: '記録の多さは、生物の多さだけでなく観察する人の多さも表します。',
        }) }}
      </p>
    </ControlPanel>
  </MapViewContainer>
</template>
