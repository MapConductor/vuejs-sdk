<script setup lang="ts">
import { computed } from 'vue';
import { useSampleI18n } from '../../../samples/i18n';
import type { Building } from './bostonData';
import { areaSquareMetres, formatArea, LAND_USE_STYLES } from './BostonOverlays';

/** What a tapped polygon carries, shown in an InfoBubble at the tap. */
const props = defineProps<{ building: Building }>();
const { t } = useSampleI18n();

const rows = computed(() => {
  const building = props.building;
  const rows: [string, string][] = [];
  if (building.use) {
    rows.push([t({ en: 'Land use', ja: '土地利用', 'es-419': 'Uso del suelo', de: 'Nutzung', th: 'การใช้ที่ดิน', hi: 'भूमि उपयोग' }), t(LAND_USE_STYLES[building.use].label)]);
  } else {
    if (building.n) rows.push([t({ en: 'Name', ja: '名前', 'es-419': 'Nombre', de: 'Name', th: 'ชื่อ', hi: 'नाम' }), building.n]);
    rows.push([
      t({ en: 'Height', ja: '高さ', 'es-419': 'Altura', de: 'Höhe', th: 'ความสูง', hi: 'ऊँचाई' }),
      building.h == null ? t({ en: 'unknown', ja: '不明', 'es-419': 'desconocida', de: 'unbekannt', th: 'ไม่ทราบ', hi: 'अज्ञात' }) : `${building.h} m`,
    ]);
  }
  rows.push([t({ en: 'Area', ja: '面積', 'es-419': 'Superficie', de: 'Fläche', th: 'พื้นที่', hi: 'क्षेत्रफल' }), formatArea(areaSquareMetres(building))]);
  rows.push([
    t({ en: 'Vertices', ja: '頂点', 'es-419': 'Vértices', de: 'Eckpunkte', th: 'จุดยอด', hi: 'शीर्ष' }),
    String(building.rings.reduce((n, r) => n + r.length / 2, 0)) +
      (building.rings.length > 1 ? ` (${t({ en: 'holes', ja: '穴', 'es-419': 'huecos', de: 'Löcher', th: 'รู', hi: 'छेद' })} ${building.rings.length - 1})` : ''),
  ]);
  return rows;
});
</script>

<template>
  <table data-testid="polygon-info" :style="{ borderCollapse: 'collapse', fontSize: '12px', lineHeight: 1.5 }">
    <tbody>
      <tr v-for="[key, value] in rows" :key="key">
        <th :style="{ textAlign: 'left', fontWeight: 600, paddingRight: '10px', whiteSpace: 'nowrap', color: '#475569' }">{{ key }}</th>
        <td :style="{ whiteSpace: 'nowrap' }">{{ value }}</td>
      </tr>
    </tbody>
  </table>
</template>
