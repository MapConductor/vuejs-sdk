<script setup lang="ts">
import PageNav from '../components/PageNav.vue';

defineProps<{
  menuOpen: boolean;
  sidebarOpen: boolean;
  onCloseMenu: () => void;
  onToggleSidebar: () => void;
}>();
</script>

<template>
  <div :class="`desktop-sidebar ${sidebarOpen ? 'open' : 'closed'}`">
    <PageNav v-if="sidebarOpen" />
    <button
      type="button"
      class="sidebar-toggle"
      :aria-label="`${sidebarOpen ? 'Close' : 'Open'} samples sidebar`"
      :aria-expanded="sidebarOpen"
      @click="onToggleSidebar"
    >
      {{ sidebarOpen ? '‹' : '›' }}
    </button>
  </div>
  <div :class="`mobile-menu-scrim ${menuOpen ? 'open' : ''}`" @click="onCloseMenu" />
  <div :class="`mobile-menu-drawer ${menuOpen ? 'open' : ''}`"><PageNav :on-navigate="onCloseMenu" /></div>
</template>
