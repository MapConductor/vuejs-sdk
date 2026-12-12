<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { getSamplePageDefinition, getSamplePageLabel } from '../samples/sampleRegistry';
import { useSampleI18n } from '../samples/i18n';

// Vue only: a page of the React example that has not been ported yet
// (see pages/index.ts). Shown over the map stage instead of a sample.
const route = useRoute();
const { language } = useSampleI18n();
const label = computed(() => {
  const page = route.path.startsWith('/camera-sync') ? 'camera-sync' : String(route.params.page);
  const definition = getSamplePageDefinition(page);
  return definition ? getSamplePageLabel(definition, language.value) : page;
});
</script>

<template>
  <div class="singleton-map-message not-ported-page" role="status">
    <h2>{{ label }}</h2>
    <p>This sample has not been ported to Vue yet.</p>
  </div>
</template>
