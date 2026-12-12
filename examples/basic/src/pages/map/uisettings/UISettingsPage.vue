<script setup lang="ts">
import { shallowRef } from 'vue';
import {
  type MapDesignTypeInterface,
  MapUISettings,
  type MapCameraPosition,
  type MapViewStateInterface,
} from '@mapconductor/js-sdk-core';
import ControlPanel from '../../../components/ControlPanel.vue';
import MapViewContainer from '../../../MapViewContainer.vue';
import { useSampleI18n, type Phrase } from '../../../samples/i18n';

const INIT_CAMERA = { lat: 35.681236, lng: 139.767125, zoom: 14 };

type GestureKey = keyof MapUISettings;

const GESTURES: { key: GestureKey; label: Phrase }[] = [
  { key: 'scrollGesture', label: { en: 'Pan', ja: 'スクロール', 'es-419': 'Desplazar', de: 'Verschieben', th: 'การเลื่อน', hi: 'पैन' } },
  { key: 'zoomGesture', label: { en: 'Zoom', ja: 'ズーム', 'es-419': 'Zoom', de: 'Zoom', th: 'ซูม', hi: 'ज़ूम' } },
  { key: 'rotateGesture', label: { en: 'Rotate', ja: '回転', 'es-419': 'Rotar', de: 'Drehen', th: 'การหมุน', hi: 'घुमाव' } },
  { key: 'tiltGesture', label: { en: 'Tilt', ja: '傾き', 'es-419': 'Inclinación', de: 'Neigung', th: 'การเอียง', hi: 'झुकाव' } },
];

const { t } = useSampleI18n();
const mapViewState = shallowRef<MapViewStateInterface<MapDesignTypeInterface<unknown>> | null>(null);
const settings = shallowRef<MapUISettings>({ ...MapUISettings.Default });
const camera = shallowRef('');

// Assigning to `uiSettings` pushes the flags straight to the map — the view
// subscribes to the state rather than re-rendering on them.
function update(key: GestureKey, enabled: boolean) {
  const next = { ...settings.value, [key]: enabled };
  settings.value = next;
  if (mapViewState.value) mapViewState.value.uiSettings = next;
}

// Published so a browser test can tell whether a gesture actually moved the
// map — the same trick the Android and iOS sample pages use.
function onCameraMove(next: MapCameraPosition) {
  camera.value = [next.position.latitude, next.position.longitude, next.zoom, next.bearing, next.tilt]
    .map(value => value.toFixed(4)).join(',');
}
</script>

<template>
  <MapViewContainer
    :initial-camera="INIT_CAMERA"
    @state-ready="state => (mapViewState = state)"
    @camera-move="onCameraMove"
  >
    <ControlPanel
      v-if="mapViewState"
      :title="t({ en: 'Gestures', ja: 'ジェスチャ', 'es-419': 'Gestos', de: 'Gesten', th: 'ท่าทางสัมผัส', hi: 'जेस्चर' })"
    >
      <label v-for="{ key, label } in GESTURES" :key="key" class="checkbox-control">
        <input
          type="checkbox"
          :checked="settings[key]"
          @change="event => update(key, (event.target as HTMLInputElement).checked)"
        >
        <span>{{ t(label) }}</span>
      </label>
      <p class="control-panel-note">
        {{ t({
          en: 'A provider that cannot honour a flag logs a one-time warning to the console.',
          ja: 'フラグを反映できないプロバイダは、コンソールに一度だけ警告を出します。',
          'es-419': 'Un proveedor que no puede aplicar una opción escribe una advertencia única en la consola.',
          de: 'Ein Anbieter, der ein Flag nicht umsetzen kann, schreibt einmalig eine Warnung in die Konsole.',
          th: 'ผู้ให้บริการที่ทำตามแฟล็กไม่ได้จะเขียนคำเตือนลงคอนโซลเพียงครั้งเดียว',
          hi: 'जो प्रोवाइडर किसी फ़्लैग को नहीं मान सकता, वह कंसोल में एक बार चेतावनी लिखता है।',
        }) }}
      </p>
    </ControlPanel>
    <div data-testid="camera-readout" :style="{ display: 'none' }">{{ camera }}</div>
  </MapViewContainer>
</template>
