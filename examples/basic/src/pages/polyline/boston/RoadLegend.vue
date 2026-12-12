<script setup lang="ts">
import { useSampleI18n } from '../../../samples/i18n';
import { ROAD_CLASSES, type RoadClass } from './bostonRoadsData';
import { ROAD_STYLES } from './roadStyles';

defineProps<{ counts: Record<RoadClass, number> }>();
const { t } = useSampleI18n();
</script>

<template>
  <ul data-testid="road-legend" :style="{ listStyle: 'none', margin: '4px 0 8px', padding: 0, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2px 8px', fontSize: '11px' }">
    <li v-for="cls in ROAD_CLASSES" :key="cls" :style="{ display: 'flex', alignItems: 'center', gap: '6px' }">
      <span :style="{ width: '18px', height: `${Math.max(1, ROAD_STYLES[cls].width)}px`, borderRadius: `${ROAD_STYLES[cls].width / 2}px`, background: ROAD_STYLES[cls].color, flex: 'none' }" />
      {{ t(ROAD_STYLES[cls].label) }}
      <span v-if="counts[cls] > 0" :style="{ color: '#64748b' }">{{ counts[cls].toLocaleString() }}</span>
    </li>
  </ul>
</template>
