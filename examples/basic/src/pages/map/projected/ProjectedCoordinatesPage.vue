<script setup lang="ts">
import { computed, shallowRef, watch } from 'vue';
import {
  ColorDefaultIcon,
  MarkerAnimation,
  Spherical,
  createMarkerState,
  type GeoPoint,
  type MapCameraPosition,
  type MapCoordinateSystem,
  type MapDesignTypeInterface,
  type MapViewHolder,
  type MapViewStateInterface,
  type MarkerState,
} from '@mapconductor/js-sdk-core';
import { Marker } from '@mapconductor/js-sdk-vue';
import ControlPanel from '../../../components/ControlPanel.vue';
import MapViewContainer from '../../../MapViewContainer.vue';
import { useSampleI18n } from '../../../samples/i18n';

// android / ios の同ページと同じカメラ。並べて数値を突き合わせるため揃えてある。
const INIT_CAMERA = { lat: 35.681236, lng: 139.767125, zoom: 12 };

type Holder = MapViewHolder<unknown, unknown>;

let dropCount = 0;

/**
 * タップした地点（赤）と、その投影座標を緯度経度へ戻した地点（青・小）に落とすマーカー。
 *
 * 投影と逆投影が合っていれば、青は赤のピン先に重なる。タップのたびに新しい id に
 * するので、Drop がそのつど再生される。青は zIndex 1 にして、赤より手前に描く。
 * 青は `iconSize` で小さくしている（android / ios の同ページと同じ）。
 */
function dropMarkers(tapped: GeoPoint, holder: Holder | null): MarkerState[] {
  dropCount += 1;
  const markers = [
    createMarkerState({
      id: `projected-tapped-${dropCount}`,
      position: tapped,
      icon: new ColorDefaultIcon({ fillColor: '#e53935', label: 'T' }),
      animation: MarkerAnimation.Drop,
    }),
  ];
  const projected = holder?.toProjectedPoint(tapped) ?? null;
  const back = projected && holder ? holder.fromProjectedPoint(projected) : null;
  if (back) {
    markers.push(createMarkerState({
      id: `projected-back-${dropCount}`,
      position: back,
      icon: new ColorDefaultIcon({ fillColor: '#1e88e5', label: 'P', iconSize: 28 }),
      animation: MarkerAnimation.Drop,
      zIndex: 1,
    }));
  }
  return markers;
}

function formatSystem(system: MapCoordinateSystem): string {
  return `${system.code ?? '(engine-defined)'} (${system.unit})`;
}

/**
 * 1 地点ぶん: 緯度経度、投影座標（地図エンジンの座標系での x / y。画面座標ではない）、
 * その x / y を緯度経度へ戻した値と元の地点とのずれ。ずれが 0 に近ければ往復できている。
 * （React の ProjectionLines コンポーネントの計算部分）
 */
function projectionLines(label: string, point: GeoPoint | null, holder: Holder | null, unavailable: string) {
  const projected = point && holder ? holder.toProjectedPoint(point) : null;
  const back = projected && holder ? holder.fromProjectedPoint(projected) : null;
  const error = point && back ? Spherical.computeDistanceBetween(point, back) : null;
  return {
    label,
    point: point?.toUrlValue(6) ?? unavailable,
    projected: projected ? `x=${projected.x.toFixed(2)}, y=${projected.y.toFixed(2)}` : unavailable,
    back: `${back?.toUrlValue(6) ?? unavailable}${error !== null ? ` (error ${error.toFixed(3)} m)` : ''}`,
  };
}

const { t } = useSampleI18n();
const state = shallowRef<MapViewStateInterface<MapDesignTypeInterface<unknown>> | null>(null);
const center = shallowRef<GeoPoint | null>(null);
const tapped = shallowRef<GeoPoint | null>(null);
// ホルダは地図が出来てから付く。描画のたびに読むと、付いた後に描き直しが
// 起きず取り残されるので、地図の通知で取り直して state に持つ。
const holder = shallowRef<Holder | null>(null);
const markers = shallowRef<MarkerState[]>([]);
// Some engines send no camera event when the map comes up: take the initial
// values from the state, retrying until the holder is attached.
watch([state, holder], ([currentState, currentHolder], _previous, onCleanup) => {
  if (!currentState || currentHolder) return;
  const timer = window.setInterval(() => {
    const attached = currentState.getMapViewHolder();
    if (!attached) return;
    holder.value = attached;
    center.value = center.value ?? currentState.cameraPosition.position;
  }, 300);
  onCleanup(() => window.clearInterval(timer));
}, { immediate: true });

function refresh(camera: MapCameraPosition) {
  holder.value = state.value?.getMapViewHolder() ?? null;
  center.value = camera.position;
}

function onMapClick(point: GeoPoint) {
  const current = state.value?.getMapViewHolder() ?? null;
  holder.value = current;
  tapped.value = point;
  markers.value = dropMarkers(point, current);
}

const unavailable = computed(() => t({
  en: 'Unavailable',
  ja: '取得できません',
  'es-419': 'No disponible',
  de: 'Nicht verfügbar',
  th: 'ไม่มีข้อมูล',
  hi: 'उपलब्ध नहीं',
}));

const lines = computed(() => [
  projectionLines(
    t({ en: 'Center', ja: '中心', 'es-419': 'Centro', de: 'Mittelpunkt', th: 'จุดกึ่งกลาง', hi: 'केंद्र' }),
    center.value, holder.value, unavailable.value,
  ),
  projectionLines(
    t({ en: 'Tapped', ja: 'タップ地点', 'es-419': 'Punto tocado', de: 'Angetippt', th: 'จุดที่แตะ', hi: 'टैप किया गया बिंदु' }),
    tapped.value, holder.value, unavailable.value,
  ),
]);
</script>

<template>
  <MapViewContainer
    :initial-camera="INIT_CAMERA"
    @state-ready="next => (state = next)"
    @camera-move="refresh"
    @camera-move-end="refresh"
    @map-click="onMapClick"
  >
    <Marker v-for="marker in markers" :key="marker.id" :state="marker" />
    <ControlPanel :title="t({
      en: 'Projected Coordinates',
      ja: '投影座標',
      'es-419': 'Coordenadas proyectadas',
      de: 'Projizierte Koordinaten',
      th: 'พิกัดที่ฉายแล้ว',
      hi: 'प्रक्षेपित निर्देशांक',
    })">
      <p class="control-panel-note">
        {{ t({
          en: 'Tap the map to project the tapped point.',
          ja: '地図をタップすると、その地点の投影座標を表示します。',
          'es-419': 'Toca el mapa para proyectar el punto tocado.',
          de: 'Tippen Sie auf die Karte, um den angetippten Punkt zu projizieren.',
          th: 'แตะแผนที่เพื่อฉายพิกัดของจุดที่แตะ',
          hi: 'टैप किए गए बिंदु को प्रक्षेपित करने के लिए मैप पर टैप करें।',
        }) }}
      </p>
      <p class="control-panel-note">
        {{ t({
          en: 'Markers: red T = tapped, blue P = back from the projected point.',
          ja: 'マーカー: 赤の T がタップ地点、青の P が投影座標から戻した地点。',
          'es-419': 'Marcadores: T rojo = punto tocado, P azul = de vuelta desde el punto proyectado.',
          de: 'Marker: rotes T = angetippt, blaues P = aus dem projizierten Punkt zurückgerechnet.',
          th: 'หมุด: T สีแดง = จุดที่แตะ, P สีน้ำเงิน = แปลงกลับจากพิกัดที่ฉาย',
          hi: 'मार्कर: लाल T = टैप किया गया बिंदु, नीला P = प्रक्षेपित बिंदु से वापस बदला गया।',
        }) }}
      </p>
      <p class="control-panel-note">
        {{ t({ en: 'Coordinate system', ja: '座標系', 'es-419': 'Sistema de coordenadas', de: 'Koordinatensystem', th: 'ระบบพิกัด', hi: 'निर्देशांक प्रणाली' }) }}: {{ holder ? formatSystem(holder.coordinateSystem) : unavailable }}
      </p>
      <template v-for="line in lines" :key="line.label">
        <p class="control-panel-note">{{ line.label }}: {{ line.point }}</p>
        <p class="control-panel-note">
          &nbsp;&nbsp;Projected: {{ line.projected }}
        </p>
        <p class="control-panel-note">
          &nbsp;&nbsp;Back: {{ line.back }}
        </p>
      </template>
    </ControlPanel>
  </MapViewContainer>
</template>
