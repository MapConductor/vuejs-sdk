<script setup lang="ts">
import { markRaw, provide, shallowReactive, type Component } from 'vue';
import { createMapCameraPosition, type MapDesignTypeInterface } from '@mapconductor/js-sdk-core';
import {
  DEFAULT_SINGLETON_CAMERA,
  SINGLETON_MAP_IDS,
  SINGLETON_PROVIDERS,
  SingletonMapsKey,
  type AnyMapViewState,
  type SingletonMapContent,
  type SingletonMapId,
  type SingletonMapsContextValue,
} from './singletonMaps';

/**
 * One map per provider, kept alive across page navigation — the Vue port of the
 * React example's SingletonMapsProvider.
 *
 * How the map stays alive: as in React, this component sits in the map stage of
 * SamplePageLayout, which stays mounted while the route changes, and renders
 * every provider visited so far as an absolutely positioned layer. Only the
 * current page's layer is `active` (visible); the others stay mounted, hidden.
 * The map's DOM never moves, so no SDK sees its container re-parented.
 *
 * How a page puts its overlays on it: the page renders `<MapViewContainer>`
 * (which renders nothing) and that registers a SingletonMapContent here: the
 * page's default slot plus its per-page settings. The provider's layer renders
 * that slot as the map view's children, keyed by the page. This is React's
 * "children through context" move. Vue slots are plain functions, so the slot
 * runs inside the map view: the overlays inject the map's context, and their
 * reactivity on page state still works (it is tracked where the slot runs).
 *
 * Not Teleport: teleporting the page's overlays would move their DOM but keep
 * them in the page's component tree, where the map's provide/inject is not
 * visible; teleporting the map into the page would re-parent the SDK's
 * container on every navigation (canvas/WebGL contexts and resize observers do
 * not all survive that).
 *
 * Difference from React: React creates all 18 view states up front, because a
 * React hook cannot be called later. Here each provider's module — the view
 * and the call creating its state — is a separate chunk loaded the first time
 * a page shows that provider. A Vue provider package's entry evaluates the
 * map SDK, so creating every state eagerly would load all 15 SDKs on the
 * first page (and deck.gl / Longdo clash on `globalThis.deck`; HERE needs its
 * CDN scripts first). Pages see the same thing as in React: the state arrives
 * through `@state-ready` once it exists.
 */

const mounted = shallowReactive<Partial<Record<SingletonMapId, boolean>>>({});
const content = shallowReactive<Partial<Record<SingletonMapId, SingletonMapContent | null>>>({});
const loaded = shallowReactive<Partial<Record<SingletonMapId, { view: Component; state: AnyMapViewState }>>>({});
const loading = new Map<SingletonMapId, Promise<AnyMapViewState>>();
// Each provider's default map design, captured when its state is created, before
// any page can change the shared state's mapDesignType. resetMapState() restores these.
const defaultDesigns: Partial<Record<SingletonMapId, MapDesignTypeInterface<unknown>>> = {};

function ensureState(id: SingletonMapId): Promise<AnyMapViewState> {
  let promise = loading.get(id);
  if (!promise) {
    promise = SINGLETON_PROVIDERS[id].load().then(module => {
      // Plain objects: never let Vue wrap the state (VUE_PORT.md).
      const state = markRaw(module.createState(DEFAULT_SINGLETON_CAMERA));
      defaultDesigns[id] = state.mapDesignType;
      // Stored now, rendered once a page registers content for `id`.
      loaded[id] = markRaw({ view: markRaw(module.default as Component), state });
      return state;
    });
    promise.catch(error => {
      console.error(`Failed to load the ${id} map`, error);
      loading.delete(id);
    });
    loading.set(id, promise);
  }
  return promise;
}

function register(id: SingletonMapId, next: SingletonMapContent) {
  if (!mounted[id]) mounted[id] = true;
  content[id] = next;
}

function unregister(id: SingletonMapId, owner: string) {
  if (content[id]?.owner === owner) content[id] = null;
}

// Every provider is driven by a single shared map instance kept alive across
// navigation. That means view-level settings a page changes — the map design
// and the camera's bearing/tilt — would otherwise persist into the next page.
// Reset them to a clean baseline on each page entry (MapViewContainer calls
// this before applying the new page's initialCamera).
//
// The camera restriction is not reset here: it is a per-page prop that flows
// through SingletonMapContent, so leaving a page clears the content and the
// next page's value (or undefined) is applied straight away.
function resetMapState(id: SingletonMapId) {
  const state = loaded[id]?.state;
  const defaultDesign = defaultDesigns[id];
  if (!state || !defaultDesign) return;

  if (state.mapDesignType.id !== defaultDesign.id) {
    state.mapDesignType = defaultDesign;
  }

  // Neutral top-down orientation. Position/zoom are left untouched because the
  // page's own initialCamera is applied right after this, which also re-applies
  // any tilt/bearing a page intentionally wants (e.g. the Tilt sample).
  if (state.cameraPosition.bearing !== 0 || state.cameraPosition.tilt !== 0) {
    state.moveCameraTo(
      createMapCameraPosition({
        position: state.cameraPosition.position,
        zoom: state.cameraPosition.zoom,
        bearing: 0,
        tilt: 0,
      }),
      0,
    );
  }
}

const contextValue: SingletonMapsContextValue = { ensureState, register, unregister, resetMapState };
provide(SingletonMapsKey, contextValue);
</script>

<template>
  <template v-for="id in SINGLETON_MAP_IDS" :key="id">
    <div
      v-if="mounted[id] && loaded[id]"
      :class="['singleton-map-layer', content[id] ? 'active' : '']"
      :data-singleton-map="id"
    >
      <component
        :is="loaded[id]!.view"
        v-bind="SINGLETON_PROVIDERS[id].props"
        :state="loaded[id]!.state"
        :content="content[id] ?? null"
      />
    </div>
  </template>
  <slot />
</template>
