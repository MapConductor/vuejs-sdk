import { CesiumDesign } from '@mapconductor/vue-for-cesium';
import type { MapDesignOption } from './types';

export const CESIUM_DESIGNS: MapDesignOption[] = [
  { label: 'OpenStreetMap', design: CesiumDesign.Default },
  { label: 'None', design: CesiumDesign.None },
];
