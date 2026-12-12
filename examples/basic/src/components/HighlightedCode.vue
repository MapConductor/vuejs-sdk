<script setup lang="ts">
import { computed } from 'vue';
import { highlightLines, NIGHT_OWL_PLAIN, tokenProps } from './codeHighlight';

// The React example's <Highlight theme={themes.nightOwl}> block: `pre-class` and
// `line-class` are its `sample-code` / `sample-code-line` (or `hello-map-code*`).
const props = withDefaults(defineProps<{
  code: string;
  language?: string;
  preClass: string;
  lineClass: string;
}>(), { language: 'tsx' });
const lines = computed(() => highlightLines(props.code, props.language));
</script>

<template>
  <pre :class="`prism-code ${preClass}`" :style="NIGHT_OWL_PLAIN"><code><span
    v-for="(line, lineIndex) in lines"
    :key="lineIndex"
    :class="`token-line ${lineClass}`"
  ><span v-for="(token, tokenIndex) in line" :key="tokenIndex" v-bind="tokenProps(token)">{{ token.content }}</span>{{ '\n' }}</span></code></pre>
</template>
