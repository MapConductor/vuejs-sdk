import type { TreeGroup } from './bostonTreesData';

// The framework-free part of the React example's BostonTreesPage.tsx, shared by
// BostonTreesPage.vue, TreeLegend.vue and TreeInfo.vue.

type Label = { en: string; ja: string; 'es-419': string; de: string; th: string; hi: string };

/** How a tree group is drawn: the outline in the colour, the crown in the same colour at half alpha. */
export const TREE_STYLES: Record<TreeGroup, { color: string; label: Label }> = {
  maple: { color: '#E8590C', label: { en: 'Maple', ja: 'カエデ', 'es-419': 'Arce', de: 'Ahorn', th: 'เมเปิล', hi: 'मेपल' } },
  oak: { color: '#8C6239', label: { en: 'Oak', ja: 'ナラ・カシ', 'es-419': 'Roble', de: 'Eiche', th: 'โอ๊ก', hi: 'ओक' } },
  honeylocust: { color: '#FAB005', label: { en: 'Honeylocust', ja: 'アメリカサイカチ', 'es-419': 'Acacia de tres espinas', de: 'Gleditschie', th: 'ฮันนีโลคัสต์', hi: 'हनीलोकस्ट' } },
  linden: { color: '#12B886', label: { en: 'Linden', ja: 'シナノキ', 'es-419': 'Tilo', de: 'Linde', th: 'ลินเดน', hi: 'लिंडन' } },
  elm: { color: '#1C7ED6', label: { en: 'Elm', ja: 'ニレ', 'es-419': 'Olmo', de: 'Ulme', th: 'เอล์ม', hi: 'एल्म' } },
  flowering: { color: '#E64980', label: { en: 'Flowering', ja: '花木', 'es-419': 'De flor', de: 'Blühgehölz', th: 'ไม้ดอก', hi: 'फूलदार' } },
  conifer: { color: '#2B8A3E', label: { en: 'Conifer', ja: '針葉樹', 'es-419': 'Conífera', de: 'Nadelbaum', th: 'สน', hi: 'शंकुधारी' } },
  other: { color: '#868E96', label: { en: 'Other', ja: 'その他', 'es-419': 'Otros', de: 'Sonstige', th: 'อื่น ๆ', hi: 'अन्य' } },
};

/** '#RRGGBB' at `alpha`, as rgba(). */
export function withAlpha(hex: string, alpha: number): string {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
}

export function formatRadius(metres: number): string {
  return `${metres.toFixed(1)} m`;
}
