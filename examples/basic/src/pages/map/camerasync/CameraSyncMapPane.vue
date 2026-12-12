<script setup lang="ts">
import { h } from 'vue';
import type {
  MapCameraPosition,
  PolygonState,
  PolylineState,
} from '@mapconductor/js-sdk-core';
import { Polygon, Polyline } from '@mapconductor/js-sdk-vue';
import type { CameraSyncProviderAdapter, CameraSyncProviderView } from './cameraSyncProviderRegistry';
import type { PaneProvider, PaneState } from './types';

const props = defineProps<{
  label: string;
  /** Null until the selected provider's package has loaded (see cameraSyncProviders.ts). */
  paneState: PaneState | null;
  /** The selected provider's view, loaded with its package. */
  view: CameraSyncProviderView | null;
  providerOptions: readonly CameraSyncProviderAdapter[];
  selectedProvider: PaneProvider;
  onProviderChange: (provider: PaneProvider) => void;
  cameraPosition: MapCameraPosition;
  onCameraMove: (position: MapCameraPosition) => void;
  onCameraMoveEnd: (position: MapCameraPosition) => void;
  boundsPolylines: PolylineState[];
  referenceRectangles: PolygonState[];
  showOverlays: boolean;
}>();

function mapDivSize(paneState: PaneState | null): { width: number; height: number } {
  const mapView = paneState?.mapState.getMapViewHolder()?.mapView as HTMLElement | undefined;
  if (!mapView) return { width: 0, height: 0 };
  const rect = mapView.getBoundingClientRect();
  return { width: Math.round(rect.width), height: Math.round(rect.height) };
}

function altitude(): number {
  return props.view && props.paneState ? props.view.altitude(props.paneState, props.cameraPosition) : 0;
}

// `provider.render(...)` of the React pane, as a component so it renders where it sits.
const MapNode = () => {
  const { view, paneState } = props;
  if (!view || !paneState) return null;
  return view.render({
    paneState,
    onCameraMove: props.onCameraMove,
    onCameraMoveEnd: props.onCameraMoveEnd,
    children: () => [
      ...props.boundsPolylines.map(polyline => h(Polyline, { key: polyline.id, state: polyline })),
      ...props.referenceRectangles.map(polygon => h(Polygon, { key: polygon.id, state: polygon })),
    ],
  });
};
</script>

<template>
  <section class="camera-sync-pane">
    <MapNode />

    <label v-if="showOverlays" class="camera-sync-provider">
      <span>{{ label }}</span>
      <select
        :value="selectedProvider"
        @change="event => onProviderChange((event.target as HTMLSelectElement).value as PaneProvider)"
      >
        <option v-for="option in providerOptions" :key="option.id" :value="option.id">{{ option.label }}</option>
      </select>
    </label>

    <div class="camera-sync-info">
      <strong>{{ label }}</strong>
      <span>Lat: {{ cameraPosition.position.latitude.toFixed(5) }}</span>
      <span>Zoom: {{ cameraPosition.zoom }}</span>
      <span>Alt: {{ altitude() }} m</span>
      <span>Map: {{ mapDivSize(paneState).width }}px x {{ mapDivSize(paneState).height }}px</span>
    </div>
  </section>
</template>
