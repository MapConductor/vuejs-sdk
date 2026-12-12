<script setup lang="ts">
import { computed, nextTick, onMounted, ref, watch } from 'vue';
import type { SupportedLanguage } from '../samples/sampleRegistry';
import { translate } from '../samples/i18n';
import { getSampleIntro, hasSeenIntro, markIntroSeen } from '../samples/sampleIntro';

/**
 * A one-time instructional overlay drawn over the map stage. It dims the map
 * with a translucent scrim and shows a short "how to try this sample" dialog
 * (instruction text plus an optional GIF). Pressing the close button dismisses
 * it and records the page in memory, so it will not reappear until a reload.
 *
 * Shown only once mounted (as in the React example): the "seen" record exists
 * only in the browser, and this keeps the overlay out of the pre-rendered HTML
 * and the hydration render.
 */
const props = defineProps<{
  page: string;
  language: SupportedLanguage;
}>();

const intro = computed(() => getSampleIntro(props.page));
const visible = ref(false);
const gifOk = ref(true);
const closeButton = ref<HTMLButtonElement | null>(null);

const mounted = ref(false);
onMounted(() => { mounted.value = true; });

watch([() => props.page, intro, mounted], ([page, current, isMounted]) => {
  if (isMounted && current && !hasSeenIntro(page)) {
    gifOk.value = true;
    visible.value = true;
  } else {
    visible.value = false;
  }
}, { immediate: true });

function dismiss() {
  markIntroSeen(props.page);
  visible.value = false;
}

watch(visible, (isVisible, _previous, onCleanup) => {
  if (!isVisible) return;
  void nextTick(() => closeButton.value?.focus());
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape') dismiss();
  };
  window.addEventListener('keydown', onKeyDown);
  onCleanup(() => window.removeEventListener('keydown', onKeyDown));
}, { immediate: true });

const instruction = computed(() => (intro.value ? intro.value.instruction[props.language] ?? intro.value.instruction.en : ''));
</script>

<template>
  <div
    v-if="intro && visible"
    class="sample-intro-overlay"
    role="dialog"
    aria-modal="true"
    aria-labelledby="sample-intro-title"
    @click="dismiss"
  >
    <div class="sample-intro-dialog" @click.stop>
      <h2 id="sample-intro-title" class="sample-intro-title">
        {{ translate(language, {
          en: 'How to try this sample',
          ja: 'このサンプルの使い方',
          'es-419': 'Cómo probar este ejemplo',
          de: 'So probieren Sie dieses Beispiel aus',
          th: 'วิธีลองตัวอย่างนี้',
          hi: 'यह सैंपल कैसे आज़माएँ',
        }) }}
      </h2>
      <img
        v-if="intro.gif && gifOk"
        class="sample-intro-gif"
        :src="intro.gif"
        alt=""
        loading="lazy"
        @error="gifOk = false"
      >
      <p class="sample-intro-instruction">{{ instruction }}</p>
      <button ref="closeButton" type="button" class="sample-intro-close" @click="dismiss">
        {{ translate(language, {
          en: 'Got it',
          ja: '閉じる',
          'es-419': 'Entendido',
          de: 'Verstanden',
          th: 'เข้าใจแล้ว',
          hi: 'समझ गया',
        }) }}
      </button>
    </div>
  </div>
</template>
