<script setup lang="ts">
import { computed, type CSSProperties } from 'vue';
import { useSampleI18n } from '../../../samples/i18n';

/**
 * 選択した KML プレースマークの属性（name / description / ExtendedData）を
 * そのまま並べる汎用の表。android-sdk の `KMLMapPage.kt` の PropertyTable と
 * 同じ Property / Value の 2 列構成。
 */
const cellStyle: CSSProperties = { border: '1px solid #bbb', padding: '4px 8px', color: '#222' };

const props = defineProps<{ properties: Record<string, unknown> }>();
const { t } = useSampleI18n();
const entries = computed(() => Object.entries(props.properties));
</script>

<template>
  <p v-if="entries.length === 0" :style="{ margin: 0, fontSize: '13px' }">{{ t(
    {
      en: 'No properties',
      ja: 'プロパティなし',
      'es-419': 'Sin propiedades',
      de: 'Keine Eigenschaften',
      th: 'ไม่มีคุณสมบัติ',
      hi: 'कोई प्रॉपर्टी नहीं',
    },
  ) }}</p>
  <table v-else :style="{ borderCollapse: 'collapse', fontSize: '13px', minWidth: '220px' }">
    <thead>
      <tr :style="{ background: '#e0e0e0' }">
        <th :style="cellStyle">{{ t(
          {
            en: 'Property',
            ja: 'プロパティ',
            'es-419': 'Propiedad',
            de: 'Eigenschaft',
            th: 'คุณสมบัติ',
            hi: 'प्रॉपर्टी',
          },
        ) }}</th><th :style="cellStyle">{{ t(
          {
            en: 'Value',
            ja: '値',
            'es-419': 'Valor',
            de: 'Wert',
            th: 'ค่า',
            hi: 'मान',
          },
        ) }}</th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="[key, value] in entries" :key="key">
        <td :style="cellStyle">{{ key }}</td>
        <td :style="cellStyle">{{ value == null ? '' : String(value) }}</td>
      </tr>
    </tbody>
  </table>
</template>
