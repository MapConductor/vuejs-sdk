<script setup lang="ts">
import { useSampleI18n } from '../../../samples/i18n';
import { TREE_GROUPS, type TreeGroup } from './bostonTreesData';
import { TREE_STYLES, withAlpha } from './treeStyles';

defineProps<{ counts: Record<TreeGroup, number> }>();
const { t } = useSampleI18n();
</script>

<template>
  <ul data-testid="tree-legend" :style="{ listStyle: 'none', margin: '4px 0 8px', padding: 0, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2px 8px', fontSize: '11px' }">
    <li v-for="group in TREE_GROUPS" :key="group" :style="{ display: 'flex', alignItems: 'center', gap: '6px' }">
      <span :style="{ width: '12px', height: '12px', borderRadius: '6px', background: withAlpha(TREE_STYLES[group].color, 0.5), border: `1px solid ${TREE_STYLES[group].color}`, flex: 'none' }" />
      {{ t(TREE_STYLES[group].label) }}
      <span v-if="counts[group] > 0" :style="{ color: '#64748b' }">{{ counts[group].toLocaleString() }}</span>
    </li>
  </ul>
</template>
