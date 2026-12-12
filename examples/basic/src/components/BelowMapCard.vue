<script setup lang="ts">
import { inject } from 'vue';
import { BelowMapSlot } from './belowMapSlot';

/**
 * A sample's options as a card under the map instead of a ControlPanel over it, for pages
 * whose controls would hide too much of the map.
 *
 * The page renders inside the map stage, so the card is teleported out to the layout's slot
 * (React: createPortal). The slot is only known after mount.
 */
defineProps<{ title: string }>();
const target = inject(BelowMapSlot, null);
</script>

<template>
  <Teleport v-if="target" :to="target">
    <section class="below-map-card">
      <h3 class="below-map-card-title">{{ title }}</h3>
      <slot />
    </section>
  </Teleport>
</template>
