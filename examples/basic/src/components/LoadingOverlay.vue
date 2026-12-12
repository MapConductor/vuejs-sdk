<script setup lang="ts">
import { ref, watch } from 'vue';

/** Shorter loads finish before the dialog appears, so small samples do not flash it. */
const SHOW_DELAY_MS = 150;

/**
 * "Loading…" (or `text`) over the map while `visible`, put inside
 * `<MapViewContainer>` beside the collections it waits for. It does not block
 * the map. Pair it with `useLoadingOverlay()` (useLoadingOverlay.ts).
 */
const props = withDefaults(defineProps<{ visible: boolean; text?: string }>(), { text: 'Loading...' });

const shown = ref(false);
watch(() => props.visible, (visible, _previous, onCleanup) => {
  if (!visible) {
    shown.value = false;
    return;
  }
  const timer = setTimeout(() => { shown.value = true; }, SHOW_DELAY_MS);
  onCleanup(() => clearTimeout(timer));
}, { immediate: true });
</script>

<template>
  <div v-if="shown" class="loading-overlay" role="status" aria-live="polite">
    <div class="loading-overlay-dialog">
      <span class="loading-overlay-spinner" aria-hidden="true" />
      {{ text }}
    </div>
  </div>
</template>
