<script setup lang="ts">
import { computed } from 'vue';
import { useSampleI18n } from '../../../samples/i18n';
import type { Tree } from './bostonTreesData';
import { formatRadius, TREE_STYLES } from './treeStyles';

/** What a tapped tree carries, shown in an InfoBubble at its centre. */
const props = defineProps<{ tree: Tree }>();
const { t } = useSampleI18n();

const rows = computed((): [string, string][] => [
  [t({ en: 'Group', ja: '種別', 'es-419': 'Grupo', de: 'Gruppe', th: 'กลุ่ม', hi: 'समूह' }), t(TREE_STYLES[props.tree.group].label)],
  [t({ en: 'Crown radius', ja: '樹冠の半径', 'es-419': 'Radio de la copa', de: 'Kronenradius', th: 'รัศมีทรงพุ่ม', hi: 'छत्र की त्रिज्या' }), formatRadius(props.tree.radiusMeters)],
]);
</script>

<template>
  <table data-testid="tree-info" :style="{ borderCollapse: 'collapse', fontSize: '12px', lineHeight: 1.5 }">
    <tbody>
      <tr v-for="[key, value] in rows" :key="key">
        <th :style="{ textAlign: 'left', fontWeight: 600, paddingRight: '10px', whiteSpace: 'nowrap', color: '#475569' }">{{ key }}</th>
        <td :style="{ whiteSpace: 'nowrap' }">{{ value }}</td>
      </tr>
    </tbody>
  </table>
</template>
