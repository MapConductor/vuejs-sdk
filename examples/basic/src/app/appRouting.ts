import { DEFAULT_SAMPLE_PAGE, isKnownSamplePage, isSupportedLanguage, resolveProviderForPage, type SupportedLanguage } from '../samples/sampleRegistry';

// The URL scheme of the React example's app/appRouting.tsx: /{provider}/{page}/{lang},
// plus the provider-less /hello-map/{lang} and /camera-sync/{lang}. The helpers
// are the same code; the <Navigate> redirects of its route components became
// `sampleRedirect`, which router.ts runs as a navigation guard.

export const MAP_PROVIDERS = [
  'maplibre', 'mapbox', 'leaflet', 'openlayers', 'google', 'google-3d', 'arcgis', 'arcgis-3d', 'mapkit', 'azuremaps', 'cesium', 'here', 'tomtom', 'maptiler', 'longdo', 'mappls', 'deckgl',
] as const;

export type MapProvider = typeof MAP_PROVIDERS[number];

const providerByPath = new Map<string, MapProvider>([
  ['maplibre', 'maplibre'], ['maplibre-3d', 'maplibre'], ['mapbox', 'mapbox'],
  ['leaflet', 'leaflet'], ['openlayers', 'openlayers'], ['google-maps', 'google'],
  ['google', 'google'], ['google-maps-3d', 'google-3d'], ['google-3d', 'google-3d'],
  ['arcgis', 'arcgis'], ['arcgis-3d', 'arcgis-3d'], ['mapkit', 'mapkit'], ['azuremaps', 'azuremaps'], ['cesium', 'cesium'], ['here', 'here'], ['tomtom', 'tomtom'], ['maptiler', 'maptiler'], ['longdo', 'longdo'], ['mappls', 'mappls'], ['deckgl', 'deckgl'],
]);

export function parseSamplePath(pathname: string) {
  const [providerPath = 'maplibre', page = DEFAULT_SAMPLE_PAGE] = pathname.split('/').filter(Boolean);
  if (providerPath === 'camera-sync') {
    return { providerPath, page: 'camera-sync', provider: null };
  }
  if (providerPath === 'hello-map') {
    return { providerPath, page: 'hello-map', provider: null };
  }
  return { providerPath, page, provider: providerByPath.get(providerPath) ?? null };
}

export function providerPath(provider: MapProvider, page: string): string {
  const paths: Record<MapProvider, string> = {
    maplibre: resolveProviderForPage('maplibre', page),
    mapbox: 'mapbox', leaflet: 'leaflet', openlayers: 'openlayers',
    google: 'google-maps', 'google-3d': 'google-maps-3d',
    arcgis: 'arcgis', 'arcgis-3d': 'arcgis-3d', mapkit: 'mapkit', azuremaps: 'azuremaps', cesium: 'cesium', here: 'here', tomtom: 'tomtom', maptiler: 'maptiler', longdo: 'longdo', mappls: 'mappls', deckgl: 'deckgl',
  };
  return paths[provider];
}

export function samplePath(provider: string, page: string, language: SupportedLanguage): string {
  if (page === 'camera-sync') return `/camera-sync/${language}`;
  if (page === 'hello-map') return `/hello-map/${language}`;
  return `/${provider}/${page}/${language}`;
}

export function isKnownProviderPath(provider: string | undefined): boolean {
  return provider !== undefined && providerByPath.has(provider);
}

/**
 * Where `/{provider}/{page}/{lang}` has to go instead, or null when it is fine.
 * The checks and their order are those of the React example's ProviderPageRoute.
 */
export function sampleRedirect(provider: string, page: string, language: string): string | null {
  const requestedPage = isKnownSamplePage(page) ? page : DEFAULT_SAMPLE_PAGE;
  if (requestedPage !== page || !isSupportedLanguage(language)) {
    return `/${provider || 'maplibre'}/${requestedPage}/${isSupportedLanguage(language) ? language : 'en'}`;
  }
  if (requestedPage === 'camera-sync' || requestedPage === 'hello-map') {
    return samplePath(provider || 'maplibre', requestedPage, language);
  }
  if (!isKnownProviderPath(provider)) {
    return `/maplibre/${DEFAULT_SAMPLE_PAGE}/${language}`;
  }
  return null;
}
