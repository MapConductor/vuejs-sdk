<script setup lang="ts">
import { computed, onBeforeUnmount, shallowRef, watch } from 'vue';
import { createCircleState, createGeoPoint, type CircleEvent, type CircleState } from '@mapconductor/js-sdk-core';
import { Circles, InfoBubble } from '@mapconductor/js-sdk-vue';
import MapViewContainer from '../../../MapViewContainer.vue';
import BelowMapCard from '../../../components/BelowMapCard.vue';
import LoadingOverlay from '../../../components/LoadingOverlay.vue';
import { useLoadingOverlay } from '../../../components/useLoadingOverlay';

import { decodeAntennas, type Antenna } from './antennaData';
const CARRIERS = ['AT&T', 'T-Mobile / Sprint', 'Verizon', 'Others'];
const COLORS = ['37,99,235', '219,39,119', '217,119,6', '100,116,139'];
const STROKE_COLORS = COLORS.map(color => `rgba(${color},0.35)`);
const FILL_COLORS = COLORS.map(color => `rgba(${color},0.65)`);
// Drawn for this sample in the carrier's circle colour (not the carriers' logos); the
// Android and iOS samples ship the same drawing.
const CARRIER_ICONS = ['att', 'tmobile', 'verizon', 'others'].map(name => `/antennas/carrier-${name}.svg`);

// The population (723,800 antennas and as many states) lives in shallowRef /
// computed only: a deep ref over it would proxy every state.
// React wraps the list to keep it out of its development performance-entry
// payload; kept here so <Circles> gets the same kind of value.
class CircleSelection implements Iterable<CircleState> {
  readonly #states: readonly CircleState[];

  constructor(states: readonly CircleState[]) { this.#states = states; }
  [Symbol.iterator]() { return this.#states[Symbol.iterator](); }
}

const data = shallowRef<Antenna[] | null>(null);
const error = shallowRef('');
const carriers = shallowRef([0, 1, 2, 3]);
const alaska = shallowRef(false);
const tap = shallowRef<Antenna | null>(null);
const loading = useLoadingOverlay();
{
  const abort = new AbortController();
  onBeforeUnmount(() => abort.abort());
  fetch('/antennas/us-antennas.bin', { signal: abort.signal }).then(r => {
    if (!r.ok) throw new Error(`Data download: ${r.status}`);
    return r.arrayBuffer();
  }).then(b => { data.value = decodeAntennas(b); }).catch(e => { if (!abort.signal.aborted) error.value = String(e); });
}
// 723,800 states take seconds to make on a phone (each carries its own accessors), so
// they are made in slices that leave the page free to draw between them.
const allStates = shallowRef<CircleState[]>([]);
watch(data, (current, _previous, onCleanup) => {
  if (!current) return;
  let cancelled = false;
  onCleanup(() => { cancelled = true; });
  const onCellClick = (event: CircleEvent) => {
    const id = event.state.extra;
    if (typeof id === 'string' && id.startsWith('asr-')) tap.value = current[Number(id.slice(4))] ?? null;
  };
  const made: CircleState[] = new Array(current.length);
  let next = 0;
  const slice = () => {
    if (cancelled) return;
    const until = performance.now() + 12;
    while (next < current.length && performance.now() < until) {
      for (const end = Math.min(next + 2_000, current.length); next < end; next++) {
        const a = current[next];
        const id = `asr-${a.registration}`;
        made[next] = createCircleState({
          id, center: createGeoPoint(a), radiusMeters: 500, geodesic: true, zIndex: a.registration,
          fillColor: FILL_COLORS[a.carrier], strokeColor: STROKE_COLORS[a.carrier], strokeWidth: 0.5,
          extra: id, onClick: onCellClick,
        });
      }
    }
    if (next < current.length) setTimeout(slice, 0);
    else allStates.value = made;
  };
  slice();
});
const preparing = computed(() => data.value != null && allStates.value.length !== data.value.length);
const states = computed(() => {
  if (carriers.value.length === CARRIERS.length) return allStates.value;
  if (!data.value || carriers.value.length === 0 || preparing.value) return [];
  const current = data.value;
  return allStates.value.filter((_, index) => carriers.value.includes(current[index].carrier));
});
const selection = computed(() => new CircleSelection(states.value));
watch(states, () => { tap.value = null; });

function toggleCarrier(index: number) {
  const on = carriers.value.includes(index);
  carriers.value = on ? carriers.value.filter(c => c !== index) : [...carriers.value, index];
}
</script>

<template>
  <MapViewContainer
    :key="String(alaska)"
    :initial-camera="alaska ? { lat: 64, lng: -150, zoom: 5 } : { lat: 39, lng: -98, zoom: 4 }"
    @map-click="tap = null"
  >
    <Circles :states="selection" v-bind="loading.bind('circles')" />
    <LoadingOverlay :visible="loading.active || preparing" />
    <InfoBubble v-if="tap" :position="createGeoPoint(tap)"><div>{{ CARRIERS[tap.carrier] }}<br>Cell position · Display radius: 500 m</div></InfoBubble>
  </MapViewContainer>
  <BelowMapCard title="US cell positions (MCC 310–314)">
    <div>{{ error || (!data ? 'Loading OpenCellID data…' : `${states.length.toLocaleString()} / ${data.length.toLocaleString()} circles`) }}</div>
    <button @click="alaska = !alaska">{{ alaska ? 'US overview' : 'Alaska' }}</button>
    <div :style="{ display: 'flex', gap: '6px', margin: '8px 0' }">
      <button
        v-for="(name, index) in CARRIERS"
        :key="name"
        type="button"
        :aria-pressed="carriers.includes(index)"
        :title="name"
        :style="{
          flex: '1 1 0', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '4px',
          padding: '6px 2px', borderRadius: '8px', cursor: 'pointer', background: 'transparent',
          border: `2px solid ${carriers.includes(index) ? `rgb(${COLORS[index]})` : 'transparent'}`,
          color: 'inherit', font: 'inherit', fontSize: '12px', lineHeight: 1.2, opacity: carriers.includes(index) ? 1 : 0.45,
        }"
        @click="toggleCarrier(index)"
      >
        <img :src="CARRIER_ICONS[index]" alt="" width="32" height="32" :style="{ filter: carriers.includes(index) ? undefined : 'grayscale(1)' }">
        {{ name }}
      </button>
    </div>
    <p>Cell positions shown as 500 m radius circles; not signal coverage. Showing all cells for the selected carriers. MCC 310–314; not a complete tower inventory.</p>
    <div>Cell tower data from <a href="https://opencellid.org">OpenCellID</a> · <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a></div>
  </BelowMapCard>
</template>
