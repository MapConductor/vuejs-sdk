<script setup lang="ts">
import { ref, watch } from 'vue';

// SliderControl of the React example's ControlPanel.tsx. `@change` receives the
// number (the React `onChange` prop).
const props = withDefaults(defineProps<{
  label: string;
  value: number;
  min: number;
  max: number;
  step?: number;
  format?: (value: number) => string;
  debounce?: number;
  onChange: (value: number) => void;
}>(), { step: 0.01, format: undefined, debounce: undefined });

const localValue = ref(props.value);
watch(() => props.value, value => { localValue.value = value; });
let timer: ReturnType<typeof setTimeout> | null = null;

function handleChange(next: number) {
  localValue.value = next;
  if (props.debounce) {
    if (timer) clearTimeout(timer);
    timer = setTimeout(() => props.onChange(next), props.debounce);
  } else {
    props.onChange(next);
  }
}
</script>

<template>
  <div class="slider-control">
    <div class="slider-label">
      <span>{{ label }}</span>
      <span>{{ format ? format(localValue) : localValue.toFixed(1) }}</span>
    </div>
    <input
      type="range"
      :min="min"
      :max="max"
      :step="step"
      :value="localValue"
      @input="event => handleChange(parseFloat((event.target as HTMLInputElement).value))"
    >
  </div>
</template>
