import type { Component } from 'vue';

/**
 * The Vue port of the React example's `pageContent()` switch (ClientMapRoutes.tsx):
 * page id (as in samples/sampleRegistry.ts) → the page component, loaded on demand.
 *
 * Porting a page is adding its line here. A known page with no line yet shows
 * NotPortedPage instead of the React example's fallback (the Store Map), so an
 * unported page is visible as such.
 */
export const PAGE_COMPONENTS: Partial<Record<string, () => Promise<{ default: Component }>>> = {
  map: () => import('./map/basic/StoreMapPage.vue'),
  marker: () => import('./marker/icons/MarkerIconsPage.vue'),
  circle: () => import('./CirclePage.vue'),
  'info-bubble-simple': () => import('./infobubble/SimpleInfoBubblePage.vue'),
  'map-design': () => import('./map/design/MapDesignPage.vue'),
  'fly-to': () => import('./map/flyto/FlyToPage.vue'),
  'fit-bounds': () => import('./map/fitbounds/FitBoundsPage.vue'),
  'camera-restriction': () => import('./map/camerarestriction/CameraRestrictionPage.vue'),
  tilt: () => import('./map/tilt/TiltPage.vue'),
  'ui-settings': () => import('./map/uisettings/UISettingsPage.vue'),
  'visible-region': () => import('./map/visibleregion/VisibleRegionPage.vue'),
  'projected-coordinates': () => import('./map/projected/ProjectedCoordinatesPage.vue'),
  polygon: () => import('./PolygonPage.vue'),
  polyline: () => import('./PolylinePage.vue'),
  'polygon-click': () => import('./polygon/click/PolygonClickPage.vue'),
  'polygon-geodesic': () => import('./polygon/geodesic/PolygonGeodesicPage.vue'),
  'polygon-hole': () => import('./polygon/hole/PolygonHolePage.vue'),
  polygons: () => import('./polygon/collection/PolygonsPage.vue'),
  rectangle: () => import('./rectangle/RectanglePage.vue'),
  'polyline-click': () => import('./polyline/click/PolylineClickPage.vue'),
  'marker-label-position': () => import('./marker/labelposition/MarkerLabelPositionPage.vue'),
  'marker-animation': () => import('./marker/animation/MarkerAnimationPage.vue'),
  'post-office': () => import('./marker/postoffice/PostOfficePage.vue'),
  'post-office-cluster': () => import('./marker/postofficecluster/PostOfficeClusterPage.vue'),
  'street-tree': () => import('./marker/streettree/StreetTreePage.vue'),
  'info-bubble-styled': () => import('./infobubble/StyledInfoBubblePage.vue'),
  'info-bubble-multiple': () => import('./infobubble/MultipleBubblesPage.vue'),
  'info-bubble-rich': () => import('./infobubble/RichContentBubblePage.vue'),
  'ground-image': () => import('./groundimage/GroundImagePage.vue'),
  'raster-layer': () => import('./rasterlayer/RasterLayerPage.vue'),
  'boston-buildings': () => import('./polygon/boston/BostonBuildingsPage.vue'),
  'boston-roads': () => import('./polyline/boston/BostonRoadsPage.vue'),
  'boston-trees': () => import('./circle/boston/BostonTreesPage.vue'),
  'antenna-horizons': () => import('./circle/antennas/AntennaHorizonsPage.vue'),
  'threejs-object': () => import('./threejs/ThreeJsObjectPage.vue'),
  'geojson-basic': () => import('./geojson/basic/BasicGeoJSONPage.vue'),
  'geojson-layer': () => import('./geojson/layer/GeoJSONLayerPage.vue'),
  'kml-layer': () => import('./kml/layer/KMLLayerPage.vue'),
  'gbif-japan': () => import('./cloud/GbifBiodiversityPage.vue'),
  'vector-tile': () => import('./vectortile/VectorTileLayerPage.vue'),
  'plateau-buildings': () => import('./vectortile/PlateauBuildingsPage.vue'),
  pmtiles: () => import('./pmtiles/PMTilesPage.vue'),
  'style-adjustments': () => import('./vectorstyle/StyleAdjustmentsPage.vue'),
  'heatmap-layer': () => import('./heatmaplayer/HeatmapLayerPage.vue'),
};

/** The page React falls back to (unknown page, or a page unavailable on the provider). */
export const FALLBACK_PAGE = 'map';
