import { markRaw } from 'vue';
import {
  type MapDesignTypeInterface,
  type MapViewStateInterface,
} from '@mapconductor/js-sdk-core';
import { loadHere } from '../../../providers/singleton/loadHere';
import { INITIAL_CAMERA } from './cameraSyncData';
import type { PaneProvider, PaneState } from './types';

// The React page imports every react-for-* package up front and creates all 36
// states (18 providers x 2 panes) with hooks on its first render. Here each
// provider's package is imported the first time a pane shows it, and the
// pane's state is created then (and kept, so switching back returns to the
// same state), as SingletonMaps.vue does for the shared maps: a vue-for-*
// entry evaluates its map SDK, HERE needs its CDN scripts before its module is
// evaluated, and deck.gl / Longdo clash on `globalThis.deck`. The state
// parameters are the React page's, unchanged.

/** Each provider's package, with the stylesheet the React page imports for it. */
export const CAMERA_SYNC_PROVIDER_MODULES = {
  googlemaps: () => import('@mapconductor/vue-for-googlemaps'),
  maplibre: () => import('@mapconductor/vue-for-maplibre/style.css').then(() => import('@mapconductor/vue-for-maplibre')),
  mapbox: () => import('@mapconductor/vue-for-mapbox/style.css').then(() => import('@mapconductor/vue-for-mapbox')),
  leaflet: () => import('@mapconductor/vue-for-leaflet/style.css').then(() => import('@mapconductor/vue-for-leaflet')),
  openlayers: () => import('@mapconductor/vue-for-openlayers/style.css').then(() => import('@mapconductor/vue-for-openlayers')),
  arcgis: () => import('@mapconductor/vue-for-arcgis'),
  mapkit: () => import('@mapconductor/vue-for-mapkit'),
  // Cesium's widgets.css sizes .cesium-widget and its canvas to fill the
  // container; without it the WebGL canvas stays at the 300x150 HTML default.
  cesium: () => import('@mapconductor/vue-for-cesium/style.css').then(() => import('@mapconductor/vue-for-cesium')),
  azuremaps: () => import('@mapconductor/vue-for-azuremaps/style.css').then(() => import('@mapconductor/vue-for-azuremaps')),
  // The HERE module reads the `H` global when it is evaluated, so its CDN scripts come first.
  here: () => loadHere().then(() => import('@mapconductor/vue-for-here')),
  tomtom: () => import('@mapconductor/vue-for-tomtom'),
  maptiler: () => import('@mapconductor/vue-for-maptiler/style.css').then(() => import('@mapconductor/vue-for-maptiler')),
  longdo: () => import('@mapconductor/vue-for-longdo'),
  mappls: () => import('@mapconductor/vue-for-mappls'),
  deckgl: () => import('@mapconductor/vue-for-deckgl'),
};

type AnyMapViewState = MapViewStateInterface<MapDesignTypeInterface<unknown>>;

function paneState(provider: PaneProvider, mapState: AnyMapViewState): PaneState {
  // Plain objects: never let Vue wrap the state (VUE_PORT.md).
  return markRaw({ provider, mapState: markRaw(mapState) });
}

/** React's `useCameraSyncProviderStates(prefix)[provider]`, created on first use. */
export async function createCameraSyncProviderState(provider: PaneProvider, prefix: 'left' | 'right'): Promise<PaneState> {
  const googleMapsApiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY || '';
  const arcGISApiKey = import.meta.env.VITE_ARCGIS_API_KEY || '';
  const mapKitToken = import.meta.env.VITE_MAPKIT_TOKEN || '';
  const mapboxAccessToken = import.meta.env.VITE_MAPBOX_ACCESS_TOKEN || '';
  const azureMapsKey = import.meta.env.VITE_AZURE_MAPS_SUBSCRIOTION_KEY || '';
  const tomtomApiKey = import.meta.env.VITE_TOMTOM_API_KEY || '';
  const mapTilerApiKey = import.meta.env.VITE_MAPTILER || '';
  const longdoApiKey = import.meta.env.VITE_LONGDO || '';
  const mapplsApiKey = import.meta.env.VITE_MAPPLS_API_KEY || '';
  const m = CAMERA_SYNC_PROVIDER_MODULES;
  switch (provider) {
    case 'maplibre': {
      const { useMapLibreViewState, MapLibreDesign } = await m.maplibre();
      return paneState(provider, useMapLibreViewState({ id: `camera-sync-${prefix}-maplibre`, mapDesignType: prefix === 'left' ? MapLibreDesign.OsmBrightJa : MapLibreDesign.MapTilerBasicJa, cameraPosition: INITIAL_CAMERA }));
    }
    case 'mapbox': {
      const { useMapboxViewState, MapboxDesign } = await m.mapbox();
      return paneState(provider, useMapboxViewState({ id: `camera-sync-${prefix}-mapbox`, accessToken: mapboxAccessToken, mapDesignType: prefix === 'left' ? MapboxDesign.Streets : MapboxDesign.Light, cameraPosition: INITIAL_CAMERA }));
    }
    case 'mapbox-3d': {
      const { useMapboxViewState, MapboxDesign } = await m.mapbox();
      return paneState(provider, useMapboxViewState({ id: `camera-sync-${prefix}-mapbox-3d`, accessToken: mapboxAccessToken, mapDesignType: prefix === 'left' ? MapboxDesign.Outdoors : MapboxDesign.SatelliteStreets, cameraPosition: INITIAL_CAMERA }));
    }
    case 'leaflet': {
      const { useLeafletMapViewState, LeafletDesign } = await m.leaflet();
      return paneState(provider, useLeafletMapViewState({ id: `camera-sync-${prefix}-leaflet`, mapDesignType: LeafletDesign.OpenStreetMap, cameraPosition: INITIAL_CAMERA }));
    }
    case 'openlayers': {
      const { useOpenLayersMapViewState, OpenLayersDesign } = await m.openlayers();
      return paneState(provider, useOpenLayersMapViewState({ id: `camera-sync-${prefix}-openlayers`, mapDesignType: OpenLayersDesign.OpenStreetMap, cameraPosition: INITIAL_CAMERA }));
    }
    case 'google-maps': {
      const { useGoogleMapViewState, GoogleMapDesign } = await m.googlemaps();
      return paneState(provider, useGoogleMapViewState({ id: `camera-sync-${prefix}-google-2d`, apiKey: googleMapsApiKey, mapDesignType: GoogleMapDesign.Normal, cameraPosition: INITIAL_CAMERA }));
    }
    case 'google-maps-3d': {
      const { useGoogleMapViewState, GoogleMapDesign } = await m.googlemaps();
      return paneState(provider, useGoogleMapViewState({ id: `camera-sync-${prefix}-google-3d`, apiKey: googleMapsApiKey, mapDesignType: GoogleMapDesign.Normal, cameraPosition: INITIAL_CAMERA }));
    }
    case 'arcgis': {
      const { useArcGISViewState, ArcGISDesign } = await m.arcgis();
      return paneState(provider, useArcGISViewState({ id: `camera-sync-${prefix}-arcgis-2d`, apiKey: arcGISApiKey, mapDesignType: ArcGISDesign.Streets, cameraPosition: INITIAL_CAMERA }));
    }
    case 'arcgis-3d': {
      const { useArcGISViewState, ArcGISDesign } = await m.arcgis();
      return paneState(provider, useArcGISViewState({ id: `camera-sync-${prefix}-arcgis-3d`, apiKey: arcGISApiKey, mapDesignType: ArcGISDesign.OsmStandard, cameraPosition: INITIAL_CAMERA }));
    }
    case 'mapkit': {
      const { useMapKitViewState, MapKitMapDesign } = await m.mapkit();
      return paneState(provider, useMapKitViewState({ id: `camera-sync-${prefix}-mapkit`, token: mapKitToken, mapDesignType: prefix === 'left' ? MapKitMapDesign.Standard : MapKitMapDesign.MutedStandard, cameraPosition: INITIAL_CAMERA }));
    }
    case 'cesium': {
      const { useCesiumMapViewState, CesiumDesign } = await m.cesium();
      return paneState(provider, useCesiumMapViewState({ id: `camera-sync-${prefix}-cesium`, mapDesignType: CesiumDesign.Default, cameraPosition: INITIAL_CAMERA }));
    }
    case 'azuremaps': {
      const { useAzureMapsViewState, AzureMapsDesign } = await m.azuremaps();
      return paneState(provider, useAzureMapsViewState({ id: `camera-sync-${prefix}-azuremaps`, subscriptionKey: azureMapsKey, mapDesignType: prefix === 'left' ? AzureMapsDesign.Road : AzureMapsDesign.GrayscaleLight, cameraPosition: INITIAL_CAMERA }));
    }
    case 'here': {
      const { useHereViewState, HereMapDesign } = await m.here();
      return paneState(provider, useHereViewState({ id: `camera-sync-${prefix}-here`, mapDesignType: HereMapDesign.NormalDay, cameraPosition: INITIAL_CAMERA }));
    }
    case 'tomtom': {
      const { useTomTomViewState, TomTomDesign } = await m.tomtom();
      return paneState(provider, useTomTomViewState({ id: `camera-sync-${prefix}-tomtom`, apiKey: tomtomApiKey, mapDesignType: prefix === 'left' ? TomTomDesign.Standard : TomTomDesign.MonoLight, cameraPosition: INITIAL_CAMERA }));
    }
    case 'maptiler': {
      const { useMapTilerViewState, MapTilerDesign } = await m.maptiler();
      return paneState(provider, useMapTilerViewState({ id: `camera-sync-${prefix}-maptiler`, apiKey: mapTilerApiKey, mapDesignType: prefix === 'left' ? MapTilerDesign.Streets : MapTilerDesign.StreetsLight, cameraPosition: INITIAL_CAMERA }));
    }
    case 'longdo': {
      const { useLongdoViewState, LongdoDesign } = await m.longdo();
      return paneState(provider, useLongdoViewState({ id: `camera-sync-${prefix}-longdo`, apiKey: longdoApiKey, mapDesignType: LongdoDesign.Normal, cameraPosition: INITIAL_CAMERA }));
    }
    case 'mappls': {
      const { useMapplsViewState, MapplsDesign } = await m.mappls();
      return paneState(provider, useMapplsViewState({ id: `camera-sync-${prefix}-mappls`, apiKey: mapplsApiKey, mapDesignType: MapplsDesign.Default, cameraPosition: INITIAL_CAMERA }));
    }
    case 'deckgl': {
      const { useDeckGLMapViewState, DeckGLDesign } = await m.deckgl();
      return paneState(provider, useDeckGLMapViewState({ id: `camera-sync-${prefix}-deckgl`, mapDesignType: DeckGLDesign.Standard, cameraPosition: INITIAL_CAMERA }));
    }
  }
}
