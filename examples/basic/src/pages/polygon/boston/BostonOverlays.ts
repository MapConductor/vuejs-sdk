import { computeArea, createGeoPoint } from '@mapconductor/js-sdk-core';
import type { Building, LandUse, LoadProgress } from './bostonData';

// The framework-free part of the React example's BostonOverlays.tsx. Its
// components are LandUseLegend.vue, LoadingOverlay.vue and PolygonInfo.vue.

type Label = { en: string; ja: string; 'es-419': string; de: string; th: string; hi: string };

/** Land use of a parcel (Property Assessment `LU`, grouped) and how it is drawn. */
export const LAND_USE_STYLES: Record<LandUse, { fill: string; label: Label }> = {
  family: {
    fill: 'rgba(250, 204, 21, 0.55)',
    label: { en: '1–3 family', ja: '戸建て・2〜3 世帯', 'es-419': '1 a 3 familias', de: '1–3 Familien', th: 'บ้าน 1–3 ครอบครัว', hi: '1–3 परिवार' },
  },
  apartment: {
    fill: 'rgba(249, 115, 22, 0.55)',
    label: { en: 'Apartments', ja: '集合住宅', 'es-419': 'Departamentos', de: 'Mehrfamilienhaus', th: 'อพาร์ตเมนต์', hi: 'अपार्टमेंट' },
  },
  condo: {
    fill: 'rgba(236, 72, 153, 0.5)',
    label: { en: 'Condominium', ja: '区分所有', 'es-419': 'Condominio', de: 'Eigentumswohnungen', th: 'คอนโดมิเนียม', hi: 'कॉन्डोमिनियम' },
  },
  mixed: {
    fill: 'rgba(168, 85, 247, 0.5)',
    label: { en: 'Residential + commercial', ja: '住商併用', 'es-419': 'Residencial y comercial', de: 'Wohnen + Gewerbe', th: 'ที่อยู่อาศัยผสมพาณิชย์', hi: 'आवासीय + व्यावसायिक' },
  },
  commercial: {
    fill: 'rgba(239, 68, 68, 0.55)',
    label: { en: 'Commercial', ja: '商業', 'es-419': 'Comercial', de: 'Gewerbe', th: 'พาณิชย์', hi: 'व्यावसायिक' },
  },
  industrial: {
    fill: 'rgba(100, 116, 139, 0.6)',
    label: { en: 'Industrial', ja: '工業', 'es-419': 'Industrial', de: 'Industrie', th: 'อุตสาหกรรม', hi: 'औद्योगिक' },
  },
  exempt: {
    fill: 'rgba(59, 130, 246, 0.5)',
    label: { en: 'Exempt (public, institutions)', ja: '非課税（公共・団体）', 'es-419': 'Exento (público, instituciones)', de: 'Steuerfrei (öffentlich)', th: 'ยกเว้นภาษี (รัฐ สถาบัน)', hi: 'कर-मुक्त (सार्वजनिक)' },
  },
  vacant: {
    fill: 'rgba(34, 197, 94, 0.45)',
    label: { en: 'Vacant land', ja: '空き地', 'es-419': 'Terreno baldío', de: 'Brachland', th: 'ที่ดินว่าง', hi: 'खाली ज़मीन' },
  },
  unknown: {
    fill: 'rgba(148, 163, 184, 0.35)',
    label: { en: 'No assessment (roads, islands)', ja: '評価なし（道路・島）', 'es-419': 'Sin tasación (calles, islas)', de: 'Ohne Bewertung (Straßen)', th: 'ไม่มีการประเมิน (ถนน เกาะ)', hi: 'मूल्यांकन नहीं (सड़कें)' },
  },
};

/** Where loading has got to after the data itself is in. */
export type OverlayPhase = LoadProgress | { phase: 'build' } | { phase: 'draw' };

/** The area of a polygon in square metres: its outline less its holes. */
export function areaSquareMetres(building: Building): number {
  const areas = building.rings.map(ring => {
    const points = [];
    for (let i = 0; i < ring.length; i += 2) points.push(createGeoPoint({ longitude: ring[i], latitude: ring[i + 1] }));
    return computeArea(points);
  });
  return areas.slice(1).reduce((rest, hole) => rest - hole, areas[0] ?? 0);
}

/** "1,234 m²", or hectares from 10,000 m² up. */
export function formatArea(squareMetres: number): string {
  return squareMetres >= 10_000
    ? `${(squareMetres / 10_000).toFixed(2)} ha`
    : `${Math.round(squareMetres).toLocaleString('en-US')} m²`;
}
