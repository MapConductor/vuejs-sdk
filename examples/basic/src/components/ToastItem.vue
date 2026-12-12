<script setup lang="ts">
import { onBeforeUnmount } from 'vue';
import type { ToastMessage } from './useToast';

const props = defineProps<{
  message: ToastMessage;
  onDismiss: (id: number) => void;
}>();
const timer = setTimeout(() => props.onDismiss(props.message.id), 3000);
onBeforeUnmount(() => clearTimeout(timer));
</script>

<template>
  <div class="toast-item" @click="onDismiss(message.id)">
    {{ message.text }}
  </div>
</template>
