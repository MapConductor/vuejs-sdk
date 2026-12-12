<script setup lang="ts">
import { computed } from 'vue';
import { useSampleI18n } from '../../../samples/i18n';
import type { Road } from './bostonRoadsData';
import { formatLength, ROAD_STYLES } from './roadStyles';

/** What a tapped road carries, shown in an InfoBubble at the nearest point on it. */
const props = defineProps<{ road: Road; length: number }>();
const { t } = useSampleI18n();

const rows = computed(() => {
  const rows: [string, string][] = [
    [t({ en: 'Class', ja: '種別', 'es-419': 'Tipo', de: 'Klasse', th: 'ประเภท', hi: 'वर्ग' }), t(ROAD_STYLES[props.road.cls].label)],
  ];
  if (props.road.name) rows.push([t({ en: 'Name', ja: '名前', 'es-419': 'Nombre', de: 'Name', th: 'ชื่อ', hi: 'नाम' }), props.road.name]);
  rows.push([t({ en: 'Length', ja: '長さ', 'es-419': 'Longitud', de: 'Länge', th: 'ความยาว', hi: 'लंबाई' }), formatLength(props.length)]);
  return rows;
});
</script>

<template>
  <table data-testid="road-info" :style="{ borderCollapse: 'collapse', fontSize: '12px', lineHeight: 1.5 }">
    <tbody>
      <tr v-for="[key, value] in rows" :key="key">
        <th :style="{ textAlign: 'left', fontWeight: 600, paddingRight: '10px', whiteSpace: 'nowrap', color: '#475569' }">{{ key }}</th>
        <td :style="{ whiteSpace: 'nowrap' }">{{ value }}</td>
      </tr>
    </tbody>
  </table>
</template>
