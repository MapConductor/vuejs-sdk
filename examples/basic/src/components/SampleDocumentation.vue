<script setup lang="ts">
import { computed } from 'vue';
import type { SupportedLanguage } from '../samples/sampleRegistry';
import { getSampleDocumentation } from '../samples/documentation';
import { translate } from '../samples/i18n';
import HighlightedCode from './HighlightedCode.vue';

// The code shown is a complete single-file component for the chosen provider,
// assembled by samples/documentation and type-checked by
// scripts/check-doc-snippets.mjs.
const props = defineProps<{
  page: string;
  provider: string;
  language: SupportedLanguage;
}>();
const documentation = computed(() => getSampleDocumentation(props.page, props.provider, props.language));
const paragraphs = computed(() => documentation.value.explanation[props.language] ?? documentation.value.explanation.en);
</script>

<template>
  <article class="sample-documentation">
    <h2>{{ translate(language, {
      en: 'Code example',
      ja: 'コード例',
      'es-419': 'Ejemplo de código',
      de: 'Codebeispiel',
      th: 'ตัวอย่างโค้ด',
      hi: 'कोड उदाहरण',
    }) }}</h2>
    <HighlightedCode :code="documentation.code" language="tsx" pre-class="sample-code" line-class="sample-code-line" />
    <h3>{{ translate(language, {
      en: 'How the code works',
      ja: 'コードの読み方',
      'es-419': 'Cómo funciona el código',
      de: 'Wie der Code funktioniert',
      th: 'โค้ดนี้ทำงานอย่างไร',
      hi: 'कोड कैसे काम करता है',
    }) }}</h3>
    <p v-for="(paragraph, index) in paragraphs" :key="index">{{ paragraph }}</p>
  </article>
</template>
