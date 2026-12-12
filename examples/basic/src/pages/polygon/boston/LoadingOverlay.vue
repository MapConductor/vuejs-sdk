<script setup lang="ts">
import { computed } from 'vue';
import { useSampleI18n } from '../../../samples/i18n';
import type { OverlayPhase } from './BostonOverlays';

/**
 * Covers the map while a dataset loads. The spinner turns by a CSS transform,
 * which the compositor keeps animating while decoding or building the states
 * holds the main thread.
 */
const props = withDefaults(defineProps<{ progress: OverlayPhase; shapes?: 'polygons' | 'roads' | 'trees' }>(), { shapes: 'polygons' });

const MB = 1024 * 1024;
const { t } = useSampleI18n();

const view = computed((): { text: string; percent: number | null } => {
  const { progress, shapes } = props;
  let text: string;
  let percent: number | null = null;
  switch (progress.phase) {
    case 'download': {
      const loaded = (progress.loaded / MB).toFixed(1);
      if (progress.total) {
        percent = Math.round((progress.loaded / progress.total) * 100);
        const total = (progress.total / MB).toFixed(1);
        text = t({ en: `Loading data… ${loaded} / ${total} MB`, ja: `データを読み込み中… ${loaded} / ${total} MB`, 'es-419': `Cargando datos… ${loaded} / ${total} MB`, de: `Daten werden geladen… ${loaded} / ${total} MB`, th: `กำลังโหลดข้อมูล… ${loaded} / ${total} MB`, hi: `डेटा लोड हो रहा है… ${loaded} / ${total} MB` });
      } else {
        text = t({ en: `Loading data… ${loaded} MB`, ja: `データを読み込み中… ${loaded} MB`, 'es-419': `Cargando datos… ${loaded} MB`, de: `Daten werden geladen… ${loaded} MB`, th: `กำลังโหลดข้อมูล… ${loaded} MB`, hi: `डेटा लोड हो रहा है… ${loaded} MB` });
      }
      break;
    }
    case 'decode':
      text = shapes === 'roads'
        ? t({ en: 'Reading the roads…', ja: '道路を読み取り中…', 'es-419': 'Leyendo las calles…', de: 'Straßen werden gelesen…', th: 'กำลังอ่านถนน…', hi: 'सड़कें पढ़ी जा रही हैं…' })
        : shapes === 'trees'
          ? t({ en: 'Reading the trees…', ja: '木を読み取り中…', 'es-419': 'Leyendo los árboles…', de: 'Bäume werden gelesen…', th: 'กำลังอ่านต้นไม้…', hi: 'पेड़ पढ़े जा रहे हैं…' })
          : t({ en: 'Reading the polygons…', ja: 'ポリゴンを読み取り中…', 'es-419': 'Leyendo los polígonos…', de: 'Polygone werden gelesen…', th: 'กำลังอ่านโพลีกอน…', hi: 'पॉलीगॉन पढ़े जा रहे हैं…' });
      break;
    case 'build':
      text = shapes === 'roads'
        ? t({ en: 'Preparing the roads…', ja: '道路を準備中…', 'es-419': 'Preparando las calles…', de: 'Straßen werden vorbereitet…', th: 'กำลังเตรียมถนน…', hi: 'सड़कें तैयार हो रही हैं…' })
        : shapes === 'trees'
          ? t({ en: 'Preparing the trees…', ja: '木を準備中…', 'es-419': 'Preparando los árboles…', de: 'Bäume werden vorbereitet…', th: 'กำลังเตรียมต้นไม้…', hi: 'पेड़ तैयार हो रहे हैं…' })
          : t({ en: 'Preparing the polygons…', ja: 'ポリゴンを準備中…', 'es-419': 'Preparando los polígonos…', de: 'Polygone werden vorbereitet…', th: 'กำลังเตรียมโพลีกอน…', hi: 'पॉलीगॉन तैयार हो रहे हैं…' });
      break;
    case 'draw':
      text = t({ en: 'Drawing the map…', ja: '地図に描画中…', 'es-419': 'Dibujando el mapa…', de: 'Karte wird gezeichnet…', th: 'กำลังวาดแผนที่…', hi: 'मैप बनाया जा रहा है…' });
      break;
  }
  return { text, percent };
});
</script>

<template>
  <div
    data-testid="loading-overlay"
    role="status"
    aria-live="polite"
    :style="{ position: 'absolute', inset: 0, zIndex: 20, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(15, 23, 42, 0.35)' }"
  >
    <div :style="{ background: 'white', borderRadius: '10px', padding: '16px 20px', minWidth: '240px', boxShadow: '0 8px 24px rgba(0,0,0,0.25)', display: 'flex', flexDirection: 'column', gap: '10px', alignItems: 'center' }">
      <div class="mc-loading-spinner" />
      <div :style="{ fontSize: '14px', color: '#0f172a' }">{{ view.text }}</div>
      <div v-if="view.percent != null" :style="{ width: '100%', height: '6px', background: '#e2e8f0', borderRadius: '3px', overflow: 'hidden' }">
        <div :style="{ width: `${view.percent}%`, height: '100%', background: '#2563eb' }" />
      </div>
    </div>
  </div>
</template>

<!-- React puts this in a <style> element inside the overlay; a Vue template drops <style>. -->
<style>
.mc-loading-spinner { width: 28px; height: 28px; border-radius: 50%; border: 3px solid #cbd5e1; border-top-color: #2563eb; animation: mc-spin 0.8s linear infinite; }
@keyframes mc-spin { to { transform: rotate(360deg); } }
</style>
