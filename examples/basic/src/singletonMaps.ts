import { inject, type InjectionKey } from 'vue';
import { createGeoPoint, createMapCameraPosition } from '@mapconductor/js-sdk-core';
import type { AnyMapViewState, SingletonMapContent, SingletonViewModule } from './providers/singleton/types';
import { loadHere } from './providers/singleton/loadHere';

export type { SingletonMapContent, AnyMapViewState };

export type SingletonMapId =
  | 'google-2d'
  | 'google-3d'
  | 'maplibre-2d'
  | 'maplibre-3d'
  | 'mapbox'
  | 'leaflet'
  | 'openlayers'
  | 'arcgis-2d'
  | 'arcgis-3d'
  | 'mapkit'
  | 'azuremaps'
  | 'cesium'
  | 'here'
  | 'tomtom'
  | 'maptiler'
  | 'longdo'
  | 'mappls'
  | 'deckgl';

export const DEFAULT_SINGLETON_CAMERA = createMapCameraPosition({
  position: createGeoPoint({ latitude: 35.6812, longitude: 139.7671 }),
  zoom: 12,
});

interface SingletonProviderEntry {
  load(): Promise<SingletonViewModule>;
  /** Extra props for the view (React passes them in SingletonMaps.tsx's layer list). */
  props?: Record<string, unknown>;
}

/**
 * Every shared map, in the React example's layer order. Each provider's module
 * (its view and the call that creates its state) is loaded the first time a
 * page shows that provider — see SingletonMaps.vue for why the state is created
 * there too.
 */
export const SINGLETON_PROVIDERS: Record<SingletonMapId, SingletonProviderEntry> = {
  'google-2d': { load: () => import('./providers/singleton/GoogleSingletonView.vue'), props: { use3D: false } },
  'google-3d': { load: () => import('./providers/singleton/GoogleSingletonView.vue'), props: { use3D: true } },
  'maplibre-2d': { load: () => import('./providers/singleton/MapLibreSingletonView.vue'), props: { useGlobe: false } },
  'maplibre-3d': { load: () => import('./providers/singleton/MapLibreSingletonView.vue'), props: { useGlobe: true } },
  mapbox: { load: () => import('./providers/singleton/MapboxSingletonView.vue') },
  leaflet: { load: () => import('./providers/singleton/LeafletSingletonView.vue') },
  openlayers: { load: () => import('./providers/singleton/OpenLayersSingletonView.vue') },
  'arcgis-2d': { load: () => import('./providers/singleton/ArcGISSingletonView.vue'), props: { useSceneView: false } },
  'arcgis-3d': { load: () => import('./providers/singleton/ArcGISSingletonView.vue'), props: { useSceneView: true } },
  mapkit: { load: () => import('./providers/singleton/MapKitSingletonView.vue') },
  azuremaps: { load: () => import('./providers/singleton/AzureMapsSingletonView.vue') },
  cesium: { load: () => import('./providers/singleton/CesiumSingletonView.vue') },
  // The HERE module reads the `H` global when it is evaluated, so its CDN scripts come first.
  here: { load: () => loadHere().then(() => import('./providers/singleton/HereSingletonView.vue')) },
  tomtom: { load: () => import('./providers/singleton/TomTomSingletonView.vue') },
  maptiler: { load: () => import('./providers/singleton/MapTilerSingletonView.vue') },
  longdo: { load: () => import('./providers/singleton/LongdoSingletonView.vue') },
  mappls: { load: () => import('./providers/singleton/MapplsSingletonView.vue') },
  deckgl: { load: () => import('./providers/singleton/DeckGLSingletonView.vue') },
};

export const SINGLETON_MAP_IDS = Object.keys(SINGLETON_PROVIDERS) as SingletonMapId[];

export interface SingletonMapsContextValue {
  /** Loads the provider (once) and returns its shared state. */
  ensureState(id: SingletonMapId): Promise<AnyMapViewState>;
  register(id: SingletonMapId, content: SingletonMapContent): void;
  unregister(id: SingletonMapId, owner: string): void;
  /**
   * Resets the shared (singleton) map instance for `id` back to its defaults so
   * settings a previous page applied don't leak across navigation.
   */
  resetMapState(id: SingletonMapId): void;
}

export const SingletonMapsKey: InjectionKey<SingletonMapsContextValue> = Symbol('SingletonMaps');

export function useSingletonMaps(): SingletonMapsContextValue {
  const value = inject(SingletonMapsKey, null);
  if (!value) {
    throw new Error('SingletonMaps is missing');
  }
  return value;
}

/** The shared map a sample URL shows: the switch of the React example's MapViewContainer. */
export function singletonMapIdForPath(pathname: string): SingletonMapId | null {
  const is = (prefix: string) => pathname.startsWith(prefix);
  if (is('/google-maps-3d')) return 'google-3d';
  if (is('/google-maps')) return 'google-2d';
  if (is('/leaflet')) return 'leaflet';
  if (is('/openlayers')) return 'openlayers';
  if (is('/maplibre-3d')) return 'maplibre-3d';
  if (is('/maplibre')) return 'maplibre-2d';
  if (is('/mapbox')) return 'mapbox';
  if (is('/arcgis-3d')) return 'arcgis-3d';
  if (is('/arcgis')) return 'arcgis-2d';
  if (is('/mapkit')) return 'mapkit';
  if (is('/azuremaps')) return 'azuremaps';
  if (is('/cesium')) return 'cesium';
  if (is('/here')) return 'here';
  if (is('/tomtom')) return 'tomtom';
  if (is('/maptiler')) return 'maptiler';
  if (is('/longdo')) return 'longdo';
  if (is('/mappls')) return 'mappls';
  if (is('/deckgl')) return 'deckgl';
  return null;
}
