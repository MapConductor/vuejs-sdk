<script setup lang="ts">
import { computed, markRaw, onBeforeUnmount, onMounted, shallowReactive, shallowRef, watch, type Ref } from 'vue';
import {
  createMapCameraPosition,
  type MapCameraPosition,
} from '@mapconductor/js-sdk-core';
import CameraSyncMapPane from './CameraSyncMapPane.vue';
import {
  cameraSyncProviderById,
  cameraSyncProviders,
  type CameraSyncProviderView,
} from './cameraSyncProviderRegistry';
import { createCameraSyncProviderState } from './cameraSyncProviders';
import {
  FLY_TO_DURATION_MS,
  INITIAL_CAMERA,
  MOVE_SYNC_INTERVAL_MS,
  PROGRAMMATIC_GRACE_MS,
  PROGRAMMATIC_TTL_MS,
  boundsPolyline,
  defaultLocations,
  referenceRectangles,
} from './cameraSyncData';
import {
  clearPairedFlyTo,
  clearProgrammaticMove,
  isProgrammaticMove,
  markProgrammaticMove,
  type MutableRefObject,
} from './cameraSyncLogic';
import type {
  CameraLocationInfo,
  PairedFlyToState,
  PaneId,
  PaneProvider,
  PaneState,
  ProgrammaticMoveState,
} from './types';

const pageRef = shallowRef<HTMLDivElement | null>(null);
const locations = defaultLocations();
const boundsPolylines = locations.map(boundsPolyline);
const rectangles = referenceRectangles(locations);

const leftProvider = shallowRef<PaneProvider>('longdo');
const rightProvider = shallowRef<PaneProvider>('google-maps');
const leftCameraPosition = shallowRef(INITIAL_CAMERA);
const rightCameraPosition = shallowRef(INITIAL_CAMERA);
const showOverlays = shallowRef(true);
const isFullscreen = shallowRef(false);

function handleFullscreenChange() {
  isFullscreen.value = document.fullscreenElement === pageRef.value;
}
onMounted(() => document.addEventListener('fullscreenchange', handleFullscreenChange));
onBeforeUnmount(() => document.removeEventListener('fullscreenchange', handleFullscreenChange));

async function toggleFullscreen() {
  if (document.fullscreenElement === pageRef.value) {
    await document.exitFullscreen();
    return;
  }
  await pageRef.value?.requestFullscreen();
}

// React's useCameraSyncProviderStates(prefix): each pane's state per provider.
// Here a provider's state (and view) is made the first time the pane shows it,
// then kept, so switching back returns to the same state (cameraSyncProviders.ts).
interface LoadedPane {
  paneState: PaneState;
  view: CameraSyncProviderView;
}
const loadedPanes: Record<PaneId, Partial<Record<PaneProvider, LoadedPane>>> = {
  left: shallowReactive<Partial<Record<PaneProvider, LoadedPane>>>({}),
  right: shallowReactive<Partial<Record<PaneProvider, LoadedPane>>>({}),
};
const pendingPanes = new Map<string, Promise<void>>();

function ensurePane(pane: PaneId, provider: PaneProvider) {
  const key = `${pane}:${provider}`;
  if (loadedPanes[pane][provider] || pendingPanes.has(key)) return;
  const promise = Promise.all([
    createCameraSyncProviderState(provider, pane),
    cameraSyncProviderById[provider].load(),
  ]).then(([paneState, view]) => {
    loadedPanes[pane][provider] = markRaw({ paneState, view: markRaw(view) });
  }).catch(error => {
    console.error(`Failed to load the ${provider} map`, error);
    pendingPanes.delete(key);
  });
  pendingPanes.set(key, promise);
}

watch(leftProvider, provider => ensurePane('left', provider), { immediate: true });
watch(rightProvider, provider => ensurePane('right', provider), { immediate: true });

const leftPane = computed(() => loadedPanes.left[leftProvider.value] ?? null);
const rightPane = computed(() => loadedPanes.right[rightProvider.value] ?? null);
const leftProgrammaticRef: MutableRefObject<ProgrammaticMoveState> = { current: { key: null, target: null, sinceMs: 0, untilMs: 0 } };
const rightProgrammaticRef: MutableRefObject<ProgrammaticMoveState> = { current: { key: null, target: null, sinceMs: 0, untilMs: 0 } };
const pairedFlyToRef: MutableRefObject<PairedFlyToState> = {
  current: {
    active: false,
    untilMs: 0,
    leftEnded: false,
    rightEnded: false,
  },
};
const lastLeftMoveSyncAtMs = { current: 0 };
const lastRightMoveSyncAtMs = { current: 0 };

function programmaticRefFor(pane: PaneId) {
  return pane === 'left' ? leftProgrammaticRef : rightProgrammaticRef;
}

function selectedPaneState(pane: PaneId): PaneState | null {
  return (pane === 'left' ? leftPane.value : rightPane.value)?.paneState ?? null;
}

function setCameraForPane(pane: PaneId, camera: MapCameraPosition) {
  const target: Ref<MapCameraPosition> = pane === 'left' ? leftCameraPosition : rightCameraPosition;
  target.value = camera;
}

function syncFromPane(source: PaneId, position: MapCameraPosition, fromMove: boolean) {
  const now = performance.now();

  if (pairedFlyToRef.current.active) {
    if (now > pairedFlyToRef.current.untilMs) {
      clearPairedFlyTo(pairedFlyToRef);
      clearProgrammaticMove(leftProgrammaticRef);
      clearProgrammaticMove(rightProgrammaticRef);
    } else {
      setCameraForPane(source, position);
      if (!fromMove) {
        if (source === 'left') pairedFlyToRef.current.leftEnded = true;
        else pairedFlyToRef.current.rightEnded = true;

        if (pairedFlyToRef.current.leftEnded && pairedFlyToRef.current.rightEnded) {
          clearPairedFlyTo(pairedFlyToRef);
          clearProgrammaticMove(leftProgrammaticRef);
          clearProgrammaticMove(rightProgrammaticRef);
        }
      }
      return;
    }
  }

  const sourceRef = programmaticRefFor(source);

  if (sourceRef.current.key != null) {
    if (now > sourceRef.current.untilMs) {
      clearProgrammaticMove(sourceRef);
    } else {
      const age = now - sourceRef.current.sinceMs;
      if (age <= PROGRAMMATIC_GRACE_MS || isProgrammaticMove(sourceRef, position, now)) {
        setCameraForPane(source, position);
        return;
      }
      clearProgrammaticMove(sourceRef);
    }
  }

  const lastSyncRef = source === 'left' ? lastLeftMoveSyncAtMs : lastRightMoveSyncAtMs;
  if (fromMove && now - lastSyncRef.current < MOVE_SYNC_INTERVAL_MS) return;
  lastSyncRef.current = now;

  const target: PaneId = source === 'left' ? 'right' : 'left';
  const targetRef = programmaticRefFor(target);
  setCameraForPane(source, position);
  setCameraForPane(target, position);
  markProgrammaticMove(targetRef, position, now);
  selectedPaneState(target)?.mapState.moveCameraTo(position, 0);
}

function flyToLocation(location: CameraLocationInfo) {
  const now = performance.now();
  const position = createMapCameraPosition({
    position: location.center,
    zoom: location.zoom,
    bearing: 0,
    tilt: 0,
  });

  pairedFlyToRef.current = {
    active: true,
    untilMs: now + FLY_TO_DURATION_MS + PROGRAMMATIC_TTL_MS,
    leftEnded: false,
    rightEnded: false,
  };

  selectedPaneState('left')?.mapState.moveCameraTo(position, FLY_TO_DURATION_MS);
  selectedPaneState('right')?.mapState.moveCameraTo(position, FLY_TO_DURATION_MS);
  leftCameraPosition.value = position;
  rightCameraPosition.value = position;
  markProgrammaticMove(leftProgrammaticRef, position, now, FLY_TO_DURATION_MS + PROGRAMMATIC_TTL_MS);
  markProgrammaticMove(rightProgrammaticRef, position, now, FLY_TO_DURATION_MS + PROGRAMMATIC_TTL_MS);
}

function onLocationSelect(event: Event) {
  const location = locations.find(item => item.name === (event.target as HTMLSelectElement).value);
  if (location) flyToLocation(location);
}
</script>

<template>
  <div ref="pageRef" class="camera-sync-page">
    <div class="camera-sync-toolbar">
      <div class="camera-sync-toolbar-heading">
        <h2>Camera Sync</h2>
        <button
          type="button"
          class="camera-sync-fullscreen-button"
          :aria-pressed="isFullscreen"
          @click="() => void toggleFullscreen()"
        >
          {{ isFullscreen ? 'フルスクリーンを終了' : 'フルスクリーン' }}
        </button>
      </div>
      <label class="camera-sync-overlay-toggle">
        <span>地図だけ表示</span>
        <input
          type="checkbox"
          :checked="!showOverlays"
          @change="event => (showOverlays = !(event.target as HTMLInputElement).checked)"
        >
        <span class="camera-sync-switch" aria-hidden="true">
          <span class="camera-sync-switch-thumb" />
        </span>
      </label>
      <div class="camera-sync-location-list">
        <button v-for="location in locations" :key="location.name" type="button" @click="flyToLocation(location)">
          {{ location.name }}
        </button>
      </div>
      <select
        class="camera-sync-location-select"
        value=""
        aria-label="場所を選択"
        @change="onLocationSelect"
      >
        <option value="">場所を選択</option>
        <option v-for="location in locations" :key="location.name" :value="location.name">{{ location.name }}</option>
      </select>
    </div>

    <div class="camera-sync-grid">
      <CameraSyncMapPane
        :label="`Source Camera (${cameraSyncProviderById[leftProvider].label})`"
        :pane-state="leftPane?.paneState ?? null"
        :view="leftPane?.view ?? null"
        :provider-options="cameraSyncProviders"
        :selected-provider="leftProvider"
        :camera-position="leftCameraPosition"
        :bounds-polylines="boundsPolylines"
        :reference-rectangles="rectangles"
        :show-overlays="showOverlays"
        @provider-change="(provider: PaneProvider) => (leftProvider = provider)"
        @camera-move="(position: MapCameraPosition) => syncFromPane('left', position, true)"
        @camera-move-end="(position: MapCameraPosition) => syncFromPane('left', position, false)"
      />
      <CameraSyncMapPane
        :label="`Synced Camera (${cameraSyncProviderById[rightProvider].label})`"
        :pane-state="rightPane?.paneState ?? null"
        :view="rightPane?.view ?? null"
        :provider-options="cameraSyncProviders"
        :selected-provider="rightProvider"
        :camera-position="rightCameraPosition"
        :bounds-polylines="boundsPolylines"
        :reference-rectangles="rectangles"
        :show-overlays="showOverlays"
        @provider-change="(provider: PaneProvider) => (rightProvider = provider)"
        @camera-move="(position: MapCameraPosition) => syncFromPane('right', position, true)"
        @camera-move-end="(position: MapCameraPosition) => syncFromPane('right', position, false)"
      />
    </div>
  </div>
</template>
