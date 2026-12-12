<script setup lang="ts">
import type { StoreInfo } from '../../../data/storeData';

const props = defineProps<{ info: StoreInfo }>();

function openDirections() {
  window.open(`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(props.info.address)}`, '_blank', 'noopener,noreferrer');
}
</script>

<template>
  <div :style="{ minWidth: '220px', maxWidth: '280px', color: '#111827' }">
    <div :style="{ fontWeight: 700, fontSize: '15px', marginBottom: '2px' }">{{ info.name }}</div>
    <div :style="{ fontSize: '13px', lineHeight: 1.35, marginBottom: '8px' }">{{ info.address }}</div>
    <div
      v-if="info.instore || info.driveThrough"
      :style="{ display: 'flex', gap: '10px', flexWrap: 'wrap', fontSize: '12px', marginBottom: '8px' }"
    >
      <span v-if="info.instore">● In store eating</span>
      <span v-if="info.driveThrough">● Drive Through</span>
    </div>
    <button
      type="button"
      :style="{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '8px',
        border: 0,
        borderRadius: '16px',
        padding: '8px 12px',
        background: '#f5f5f5',
        color: '#111827',
        fontWeight: 700,
        cursor: 'pointer',
      }"
      @click="openDirections"
    >
      <span :style="{ width: '12px', height: '12px', borderRadius: '50%', background: '#111827', display: 'inline-block' }" />
      Get Directions
    </button>
  </div>
</template>
