import type { MapCameraPosition } from '@mapconductor/js-sdk-core';
import type { AnyMapViewState } from '../../providers/singleton/types';
import type { SingletonMapId } from '../../singletonMaps';

// The React page's per-provider components (MapLibreHeatmapLayerPage, ...): each
// gives the page a map of its own with the design React picks. The view comes
// from the shared maps' provider modules (`providers/singleton/*SingletonView.vue`),
// which render the same `*MapView2D` React uses; the state is created here with
// React's parameters.

export interface HeatmapLayerMap {
  /** The provider module whose view renders the map. */
  view: SingletonMapId;
  createState(cameraPosition: MapCameraPosition): Promise<AnyMapViewState>;
}

const maplibre: HeatmapLayerMap = {
  view: 'maplibre-2d',
  async createState(cameraPosition) {
    const { useMapLibreViewState, MapLibreDesign } = await import('@mapconductor/vue-for-maplibre');
    return useMapLibreViewState({ mapDesignType: MapLibreDesign.MapTilerTonerEn, cameraPosition });
  },
};

const mapbox: HeatmapLayerMap = {
  view: 'mapbox',
  async createState(cameraPosition) {
    const { useMapboxViewState, MapboxDesign } = await import('@mapconductor/vue-for-mapbox');
    return useMapboxViewState({
      accessToken: import.meta.env.VITE_MAPBOX_ACCESS_TOKEN ?? '',
      mapDesignType: MapboxDesign.Light,
      cameraPosition,
    });
  },
};

const leaflet: HeatmapLayerMap = {
  view: 'leaflet',
  async createState(cameraPosition) {
    const { useLeafletMapViewState, LeafletDesign } = await import('@mapconductor/vue-for-leaflet');
    return useLeafletMapViewState({ mapDesignType: LeafletDesign.OpenStreetMap, cameraPosition });
  },
};

const openlayers: HeatmapLayerMap = {
  view: 'openlayers',
  async createState(cameraPosition) {
    const { useOpenLayersMapViewState, OpenLayersDesign } = await import('@mapconductor/vue-for-openlayers');
    return useOpenLayersMapViewState({ mapDesignType: OpenLayersDesign.OpenStreetMap, cameraPosition });
  },
};

const arcgis: HeatmapLayerMap = {
  view: 'arcgis-2d',
  async createState(cameraPosition) {
    const { useArcGISViewState, ArcGISDesign } = await import('@mapconductor/vue-for-arcgis');
    return useArcGISViewState({
      apiKey: import.meta.env.VITE_ARCGIS_API_KEY ?? '',
      mapDesignType: ArcGISDesign.Streets,
      cameraPosition,
    });
  },
};

const tomtom: HeatmapLayerMap = {
  view: 'tomtom',
  async createState(cameraPosition) {
    const { useTomTomViewState, TomTomDesign } = await import('@mapconductor/vue-for-tomtom');
    return useTomTomViewState({
      apiKey: import.meta.env.VITE_TOMTOM_API_KEY ?? '',
      mapDesignType: TomTomDesign.MonoLight,
      cameraPosition,
    });
  },
};

const mappls: HeatmapLayerMap = {
  view: 'mappls',
  async createState(cameraPosition) {
    const { useMapplsViewState, MapplsDesign } = await import('@mapconductor/vue-for-mappls');
    return useMapplsViewState({
      apiKey: import.meta.env.VITE_MAPPLS_API_KEY ?? '',
      mapDesignType: MapplsDesign.Default,
      cameraPosition,
    });
  },
};

const maptiler: HeatmapLayerMap = {
  view: 'maptiler',
  async createState(cameraPosition) {
    const { useMapTilerViewState, MapTilerDesign } = await import('@mapconductor/vue-for-maptiler');
    return useMapTilerViewState({
      apiKey: import.meta.env.VITE_MAPTILER ?? '',
      mapDesignType: MapTilerDesign.StreetsLight,
      cameraPosition,
    });
  },
};

const deckgl: HeatmapLayerMap = {
  view: 'deckgl',
  async createState(cameraPosition) {
    const { useDeckGLMapViewState, DeckGLDesign } = await import('@mapconductor/vue-for-deckgl');
    return useDeckGLMapViewState({ mapDesignType: DeckGLDesign.Light, cameraPosition });
  },
};

/**
 * The React page's `HeatmapLayerPage` switch. `null` is Google Maps, which uses
 * the shared map; anything not listed falls back to MapLibre, as in React.
 */
export function heatmapLayerMapForPath(pathname: string): HeatmapLayerMap | null {
  if (pathname.startsWith('/google-maps')) return null;
  if (pathname.startsWith('/maptiler')) return maptiler;
  if (pathname.startsWith('/tomtom')) return tomtom;
  if (pathname.startsWith('/mappls')) return mappls;
  if (pathname.startsWith('/deckgl')) return deckgl;
  if (pathname.startsWith('/mapbox')) return mapbox;
  if (pathname.startsWith('/leaflet')) return leaflet;
  if (pathname.startsWith('/openlayers')) return openlayers;
  if (pathname.startsWith('/arcgis')) return arcgis;
  return maplibre;
}
