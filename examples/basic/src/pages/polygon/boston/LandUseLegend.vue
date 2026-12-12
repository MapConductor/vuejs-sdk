<script setup lang="ts">
import { useSampleI18n } from '../../../samples/i18n';
import { LAND_USE_STYLES } from './BostonOverlays';

const { t } = useSampleI18n();
</script>

<template>
  <ul :style="{ listStyle: 'none', margin: '4px 0 8px', padding: 0, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '2px 8px', fontSize: '11px' }">
    <li v-for="(style, key) in LAND_USE_STYLES" :key="key" :style="{ display: 'flex', alignItems: 'center', gap: '4px' }">
      <span :style="{ width: '10px', height: '10px', borderRadius: '2px', background: style.fill, border: '1px solid rgba(71, 85, 105, 0.5)', flex: 'none' }" />
      {{ t(style.label) }}
    </li>
  </ul>
</template>
