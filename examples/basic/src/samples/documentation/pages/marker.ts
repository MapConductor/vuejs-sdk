import type { SamplePageDoc } from '../types';

const doc: SamplePageDoc = {
  code: `<MapViewContainer :state="mapViewState">
  <Markers :states="markers" />
  <InfoBubble v-if="selected" :marker="selected">{{ selected.extra as string }}</InfoBubble>
</MapViewContainer>`,
  state: `const markerData = [
  { id: 'red', label: 'Red pin', position: { latitude: 35.6812, longitude: 139.7671 },
    icon: new DefaultMarkerIcon({ fillColor: '#ef4444' }) },
  { id: 'blue', label: 'Blue pin', position: { latitude: 35.6862, longitude: 139.7771 },
    icon: new ColorDefaultIcon({ fillColor: '#2563eb', label: 'Tokyo' }) },
];
const selected = shallowRef<MarkerState | null>(null);
const markers = markerData.map(item => createMarkerState({
  id: item.id,
  position: createGeoPoint(item.position),
  icon: item.icon,
  extra: item.label,
  onClick: markerState => { selected.value = markerState; },
}));`,
  explanation: {
    en: [
      'Compose markers with several icon sources and open a bubble when a marker is selected.',
      'The markers array is built once from markerData as a plain constant, and each createMarkerState carries its own icon plus an onClick that records the selected MarkerState in a shallowRef.',
      'The batched <Markers> renders every icon variant together, and the InfoBubble surfaces selected.extra only while a marker stays active.',
    ],
    ja: [
      '複数種類のアイコンを持つマーカーを構成し、選択されたマーカーに吹き出しを表示します。',
      'markers は markerData から普通の定数として一度だけ生成し、各 createMarkerState が独自の icon と、選択された MarkerState を shallowRef に記録する onClick を持ちます。',
      '一括描画の <Markers> が異なるアイコンをまとめて描画し、InfoBubble はマーカーが選択されている間だけ selected.extra を表示します。',
    ],
    'es-419': [
      'Compone marcadores con distintos tipos de iconos y abre un globo cuando se selecciona un marcador.',
      'El arreglo markers se crea una sola vez a partir de markerData como una constante normal, y cada createMarkerState lleva su propio icon más un onClick que registra el MarkerState seleccionado en un shallowRef.',
      'El <Markers> por lotes dibuja juntas todas las variantes de icono, y el InfoBubble muestra selected.extra solo mientras un marcador permanece activo.',
    ],
    de: [
      'Marker aus mehreren Icon-Quellen zusammensetzen und beim Auswählen eines Markers eine Sprechblase öffnen.',
      'Das markers-Array wird einmalig aus markerData als gewöhnliche Konstante erzeugt, und jedes createMarkerState trägt sein eigenes Icon sowie ein onClick, das den ausgewählten MarkerState in einem shallowRef festhält.',
      'Das gebündelte <Markers> rendert alle Icon-Varianten zusammen, und die InfoBubble zeigt selected.extra nur, solange ein Marker aktiv bleibt.',
    ],
    th: [
      'ประกอบมาร์กเกอร์จากแหล่งไอคอนหลายแบบ และเปิดบับเบิลเมื่อมีมาร์กเกอร์ถูกเลือก',
      'อาร์เรย์ markers สร้างครั้งเดียวจาก markerData เป็นค่าคงที่ธรรมดา และ createMarkerState แต่ละตัวพกไอคอนของตนเองพร้อม onClick ที่บันทึก MarkerState ที่เลือกไว้ใน shallowRef',
      '<Markers> แบบรวมกลุ่มเรนเดอร์ไอคอนทุกแบบพร้อมกัน และ InfoBubble แสดง selected.extra เฉพาะตอนที่ยังมีมาร์กเกอร์ทำงานอยู่',
    ],
    hi: [
      'कई आइकन स्रोतों से मार्कर बनाएँ, और मार्कर चुने जाने पर बबल खोलें।',
      'markers सरणी markerData से एक साधारण स्थिरांक के रूप में एक बार बनती है, और हर createMarkerState अपना आइकन तथा एक onClick रखता है, जो चुने गए MarkerState को shallowRef में दर्ज करता है।',
      'बंडल किया हुआ <Markers> हर आइकन रूप को एक साथ रेंडर करता है, और InfoBubble selected.extra तभी दिखाता है जब कोई मार्कर सक्रिय रहे।',
    ],
  },
};

export default doc;
