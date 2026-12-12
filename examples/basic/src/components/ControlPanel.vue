<script setup lang="ts">
import { computed, ref } from 'vue';

/**
 * The options of a sample, over the map.
 *
 * The title is a button that folds the panel away. Until someone presses it,
 * the screen width decides (`auto`, in CSS): open beside a desktop map, folded
 * to its title on a phone, where an open panel would cover most of the map.
 * Folding only hides the body, so the controls keep their state.
 */
defineProps<{ title: string }>();

const open = ref<boolean | null>(null);
function toggle() {
  if (open.value !== null) {
    open.value = !open.value;
    return;
  }
  // Still `auto`: flip whatever the screen width shows now.
  open.value = typeof window !== 'undefined' && window.matchMedia('(max-width: 760px)').matches;
}
const mode = computed(() => (open.value === null ? 'auto' : open.value ? 'open' : 'folded'));
</script>

<template>
  <div :class="`control-panel control-panel-${mode}`">
    <button type="button" class="control-panel-header" :aria-expanded="open ?? undefined" @click="toggle">
      <h3 class="control-panel-title">{{ title }}</h3>
      <svg class="control-panel-chevron" viewBox="0 0 16 16" width="16" height="16" aria-hidden="true">
        <path d="M4 10l4-4 4 4" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" />
      </svg>
    </button>
    <div class="control-panel-body"><slot /></div>
  </div>
</template>
