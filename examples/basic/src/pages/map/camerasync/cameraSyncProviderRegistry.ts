import { h, type Component, type VNodeChild } from 'vue';
import type { MapCameraPosition } from '@mapconductor/js-sdk-core';
import {
  ZoomAltitudeConverter as GoogleZoomAltitudeConverter,
  type GoogleMapViewStateInterface,
} from '@mapconductor/vue-for-googlemaps';
import { CAMERA_SYNC_PROVIDER_MODULES as modules } from './cameraSyncProviders';
import type { PaneProvider, PaneState } from './types';

// The React registry renders JSX from statically imported views. Here a
// provider's view (and its zoom/altitude converter) comes with its package,
// imported the first time a pane shows it (see cameraSyncProviders.ts), so
// `load()` resolves to the same `render` / `altitude` pair React has up front.

export interface MapViewRenderProps {
  paneState: PaneState;
  /** The pane's overlays: the map view's default slot. */
  children: () => VNodeChild;
  onCameraMove: (camera: MapCameraPosition) => void;
  onCameraMoveEnd: (camera: MapCameraPosition) => void;
}

export interface CameraSyncProviderView {
  render(props: MapViewRenderProps): VNodeChild;
  altitude(paneState: PaneState, position: MapCameraPosition): number;
}

export interface CameraSyncProviderAdapter {
  id: PaneProvider;
  label: string;
  load(): Promise<CameraSyncProviderView>;
}

interface ZoomConverter {
  zoomLevelToAltitude(params: { zoomLevel: number; latitude: number; tilt: number }): number;
}

const googleZoom = new GoogleZoomAltitudeConverter();
let herePlatform: H.service.Platform | null = null;

function convertedAltitude(position: MapCameraPosition, converter: ZoomConverter): number {
  return converter.zoomLevelToAltitude({
    zoomLevel: position.zoom,
    latitude: position.position.latitude,
    tilt: position.tilt,
  });
}

const googleReferenceAltitude = (_pane: PaneState, position: MapCameraPosition) => convertedAltitude(position, googleZoom);

function missingKey(title: string, envName: string): VNodeChild {
  return h('div', { class: 'camera-sync-missing-key' }, [
    h('h2', title),
    h('p', ['Add ', h('code', envName), ' to ', h('code', 'examples/basic/.env'), ', or switch this pane to MapLibre.']),
  ]);
}

/**
 * `<View :state v-bind="events" v-bind="extra">{children}</View>`, keyed by the
 * provider so a switch always mounts a fresh view (as React does by changing the element type).
 */
function renderView(view: Component, { paneState: pane, children, ...events }: MapViewRenderProps, extra: Record<string, unknown> = {}): VNodeChild {
  return h(view, { key: pane.provider, state: pane.mapState, ...events, ...extra }, { default: children });
}

function googleAltitude(pane: PaneState, position: MapCameraPosition): number {
  if (pane.provider === 'google-maps-3d') {
    const holder = pane.mapState.getMapViewHolder() as { map?: { camera?: { altitude?: number }; cameraPosition?: { altitude?: number } }; zoomConverter?: GoogleZoomAltitudeConverter } | null;
    const actual = holder?.map?.camera?.altitude ?? holder?.map?.cameraPosition?.altitude;
    if (actual != null) return actual;
    return convertedAltitude(position, holder?.zoomConverter ?? googleZoom);
  }
  return convertedAltitude(position, googleZoom);
}

async function googleView(is3D: boolean): Promise<CameraSyncProviderView> {
  const { GoogleMapView, GoogleMapView2D } = await modules.googlemaps();
  return {
    altitude: googleAltitude,
    render: props => {
      const state = props.paneState.mapState as GoogleMapViewStateInterface;
      if (!state.apiKey || state.apiKey === 'your_api_key_here') return missingKey('Google Maps API Key is Missing', 'VITE_GOOGLE_MAPS_API_KEY');
      return renderView(is3D ? GoogleMapView : GoogleMapView2D, props, { mapId: 'DEMO_MAP_ID', version: 'alpha' });
    },
  };
}

async function mapboxView(projection: 'mercator' | 'globe'): Promise<CameraSyncProviderView> {
  const { MapBoxMapView, MapBoxMapView2D, ZoomAltitudeConverter } = await modules.mapbox();
  const mapboxZoom = new ZoomAltitudeConverter();
  return {
    altitude: (_pane, position) => convertedAltitude(position, mapboxZoom),
    render: props => {
      const state = props.paneState.mapState as { accessToken?: string };
      if (!state.accessToken) return missingKey('Mapbox Access Token is Missing', 'VITE_MAPBOX_ACCESS_TOKEN');
      return renderView(projection === 'globe' ? MapBoxMapView : MapBoxMapView2D, props);
    },
  };
}

/** A provider whose view needs an API key on its state (TomTom, MapTiler, Longdo, Mappls). */
function keyedView(view: Component, title: string, envName: string): CameraSyncProviderView {
  return {
    altitude: googleReferenceAltitude,
    render: props => {
      const state = props.paneState.mapState as { apiKey?: string };
      if (!state.apiKey || state.apiKey === 'your_api_key_here') return missingKey(title, envName);
      return renderView(view, props);
    },
  };
}

function plainView(view: Component): CameraSyncProviderView {
  return { altitude: googleReferenceAltitude, render: props => renderView(view, props) };
}

const adapters: CameraSyncProviderAdapter[] = [
  { id: 'maplibre', label: 'MapLibre', load: async () => plainView((await modules.maplibre()).MapLibreMapView) },
  { id: 'mapbox', label: 'Mapbox', load: () => mapboxView('mercator') },
  { id: 'mapbox-3d', label: 'Mapbox 3D', load: () => mapboxView('globe') },
  { id: 'leaflet', label: 'Leaflet', load: async () => plainView((await modules.leaflet()).LeafletMapView) },
  { id: 'openlayers', label: 'OpenLayers', load: async () => plainView((await modules.openlayers()).OpenLayersMapView) },
  { id: 'google-maps', label: 'Google Maps', load: () => googleView(false) },
  { id: 'google-maps-3d', label: 'Google Maps 3D', load: () => googleView(true) },
  { id: 'arcgis', label: 'ArcGIS 2D', load: async () => plainView((await modules.arcgis()).ArcGISMapView2D) },
  { id: 'arcgis-3d', label: 'ArcGIS 3D', load: async () => plainView((await modules.arcgis()).ArcGISMapView) },
  {
    id: 'mapkit', label: 'MapKit',
    load: async () => {
      const { MapKitMapView, MapKitZoomAltitudeConverter } = await modules.mapkit();
      const mapkitZoom = new MapKitZoomAltitudeConverter();
      return {
        altitude: (pane, position) => {
          // MapKit JS exposes the camera altitude directly as `cameraDistance`;
          // read the live value, falling back to the converter before the map is ready.
          const holder = pane.mapState.getMapViewHolder() as { map?: { cameraDistance?: number } } | null;
          return holder?.map?.cameraDistance ?? convertedAltitude(position, mapkitZoom);
        },
        render: props => renderView(MapKitMapView, props),
      };
    },
  },
  {
    id: 'cesium', label: 'Cesium',
    load: async () => {
      const { CesiumMapView, ZoomAltitudeConverter } = await modules.cesium();
      const cesiumZoom = new ZoomAltitudeConverter();
      return {
        altitude: (pane, position) => {
          const holder = pane.mapState.getMapViewHolder() as { map?: { camera?: { positionCartographic?: { height?: number } } } } | null;
          return holder?.map?.camera?.positionCartographic?.height ?? convertedAltitude(position, cesiumZoom);
        },
        render: props => renderView(CesiumMapView, props),
      };
    },
  },
  { id: 'azuremaps', label: 'Azure Maps', load: async () => plainView((await modules.azuremaps()).AzureMapsMapView) },
  {
    id: 'here', label: 'HERE',
    load: async () => {
      const { HereMapView2D } = await modules.here();
      return {
        altitude: googleReferenceAltitude,
        render: props => {
          const apiKey = import.meta.env.VITE_HERE_API_KEY || '';
          if (!apiKey || apiKey === 'your_api_key_here') {
            return missingKey('HERE API Key is Missing', 'VITE_HERE_API_KEY');
          }
          herePlatform ??= new H.service.Platform({ apikey: apiKey });
          return renderView(HereMapView2D, props, { platform: herePlatform });
        },
      };
    },
  },
  // TomTom is MapLibre-based; report the unified (Google-reference) altitude like MapLibre.
  { id: 'tomtom', label: 'TomTom', load: async () => keyedView((await modules.tomtom()).TomTomMapView2D, 'TomTom API Key is Missing', 'VITE_TOMTOM_API_KEY') },
  // MapTiler renders through MapLibre GL; report the unified (Google-reference) altitude like MapLibre.
  { id: 'maptiler', label: 'MapTiler', load: async () => keyedView((await modules.maptiler()).MapTilerMapView2D, 'MapTiler API Key is Missing', 'VITE_MAPTILER') },
  // Longdo renders through MapLibre GL (map.Renderer); report the unified (Google-reference) altitude like MapLibre.
  { id: 'longdo', label: 'Longdo', load: async () => keyedView((await modules.longdo()).LongdoMapView2D, 'Longdo API Key is Missing', 'VITE_LONGDO') },
  // Mappls renders through Mapbox GL; report the unified (Google-reference) altitude like MapLibre.
  { id: 'mappls', label: 'Mappls', load: async () => keyedView((await modules.mappls()).MapplsMapView2D, 'Mappls API Key is Missing', 'VITE_MAPPLS_API_KEY') },
  // deck.gl works in unified zoom once the driver has applied its +1 offset,
  // so the Google-reference altitude applies unchanged (same as MapLibre).
  // deck.gl は読み込み時に `globalThis.deck` を取り合うので、選んだときだけ読み込む。
  { id: 'deckgl', label: 'deck.gl', load: async () => plainView((await modules.deckgl()).DeckGLMapView) },
];

export const cameraSyncProviders: readonly CameraSyncProviderAdapter[] = adapters;
export const cameraSyncProviderById: Readonly<Record<PaneProvider, CameraSyncProviderAdapter>> = Object.fromEntries(adapters.map(adapter => [adapter.id, adapter])) as Record<PaneProvider, CameraSyncProviderAdapter>;
