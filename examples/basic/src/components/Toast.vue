<script setup lang="ts">
import ToastItem from './ToastItem.vue';
import type { ToastMessage } from './useToast';

defineProps<{
  messages: ToastMessage[];
  onDismiss: (id: number) => void;
}>();
</script>

<template>
  <div class="toast-stack">
    <ToastItem v-for="message in messages" :key="message.id" :message="message" :on-dismiss="onDismiss" />
  </div>
</template>
