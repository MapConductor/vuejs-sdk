<script setup lang="ts">
import { computed } from 'vue';
import {
  getProviderLabel,
  getSamplePageLabel,
  getSamplePageDefinition,
  type SupportedLanguage,
} from './sampleRegistry';
import { translate } from './i18n';
import { getVueSamplePageMetadata } from './vueMetadata';

const props = defineProps<{
  page: string;
  provider: string;
  language: SupportedLanguage;
}>();

const metadata = computed(() => getVueSamplePageMetadata(props.page, props.provider, props.language));
const label = computed(() => {
  const definition = getSamplePageDefinition(props.page);
  return definition ? getSamplePageLabel(definition, props.language) : undefined;
});
const providerLabel = computed(() => getProviderLabel(props.provider));
</script>

<template>
  <section class="sample-page-seo" aria-labelledby="sample-page-title">
    <h2 id="sample-page-title">{{ metadata.title }}</h2>
    <p>{{ metadata.description }}</p>
    <p>
      {{ translate(language, {
        en: `This interactive example demonstrates the ${label ?? 'Store Map'} feature through the MapConductor abstraction on ${providerLabel}.`,
        ja: `このインタラクティブサンプルでは、MapConductorの抽象APIを通じて${providerLabel}上で${label ?? '店舗マップ'}を実装します。`,
        'es-419': `Este ejemplo interactivo muestra ${label ?? 'el mapa de tiendas'} mediante la abstracción de MapConductor sobre ${providerLabel}.`,
        de: `Dieses interaktive Beispiel zeigt ${label ?? 'Filialkarte'} über die MapConductor-Abstraktion auf ${providerLabel}.`,
        th: `ตัวอย่างเชิงโต้ตอบนี้แสดง ${label ?? 'แผนที่ร้านค้า'} ผ่านการห่อหุ้มของ MapConductor บน ${providerLabel}`,
        hi: `यह इंटरैक्टिव उदाहरण ${providerLabel} पर MapConductor की एब्स्ट्रैक्शन के ज़रिए ${label ?? 'स्टोर मैप'} दिखाता है।`,
      }) }}
    </p>
  </section>
</template>
