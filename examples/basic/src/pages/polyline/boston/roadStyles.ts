import { computeWGS84DistanceBetween, type GeoPoint } from '@mapconductor/js-sdk-core';
import type { RoadClass } from './bostonRoadsData';

// The framework-free part of the React example's BostonRoadsPage.tsx, shared by
// BostonRoadsPage.vue, RoadLegend.vue and RoadInfo.vue.

type Label = { en: string; ja: string; 'es-419': string; de: string; th: string; hi: string };

/** How a road class is drawn: colour, width in CSS px, zIndex (bigger roads on top). */
export const ROAD_STYLES: Record<RoadClass, { color: string; width: number; zIndex: number; label: Label }> = {
  highway: { color: '#E8590C', width: 5, zIndex: 6, label: { en: 'Highway', ja: '高速・幹線', 'es-419': 'Autopista', de: 'Autobahn', th: 'ทางหลวง', hi: 'राजमार्ग' } },
  primary: { color: '#F08C00', width: 4, zIndex: 5, label: { en: 'Primary', ja: '主要道', 'es-419': 'Principal', de: 'Hauptstraße', th: 'ถนนสายหลัก', hi: 'मुख्य सड़क' } },
  secondary: { color: '#FAB005', width: 3.5, zIndex: 4, label: { en: 'Secondary', ja: '二次道', 'es-419': 'Secundaria', de: 'Nebenstraße', th: 'ถนนสายรอง', hi: 'द्वितीयक सड़क' } },
  tertiary: { color: '#FFD43B', width: 3, zIndex: 3, label: { en: 'Tertiary', ja: '三次道', 'es-419': 'Terciaria', de: 'Verbindungsstraße', th: 'ถนนสายย่อย', hi: 'तृतीयक सड़क' } },
  local: { color: '#868E96', width: 2, zIndex: 2, label: { en: 'Local', ja: '生活道路', 'es-419': 'Local', de: 'Anliegerstraße', th: 'ถนนในชุมชน', hi: 'स्थानीय सड़क' } },
  service: { color: '#ADB5BD', width: 1.5, zIndex: 1, label: { en: 'Service', ja: '構内道路', 'es-419': 'De servicio', de: 'Zufahrt', th: 'ถนนบริการ', hi: 'सर्विस रोड' } },
  path: { color: '#74B816', width: 1, zIndex: 0, label: { en: 'Path', ja: '歩道・小径', 'es-419': 'Sendero', de: 'Weg', th: 'ทางเดิน', hi: 'पथ' } },
};

/** The length of a road in metres: the sum of its segments' geodesic lengths. */
export function roadLength(points: readonly GeoPoint[]): number {
  let metres = 0;
  for (let i = 1; i < points.length; i++) metres += computeWGS84DistanceBetween(points[i - 1], points[i]);
  return metres;
}

export function formatLength(metres: number): string {
  return metres >= 1000 ? `${(metres / 1000).toFixed(2)} km` : `${Math.round(metres).toLocaleString('en-US')} m`;
}
