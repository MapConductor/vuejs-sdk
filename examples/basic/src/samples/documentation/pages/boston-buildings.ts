import type { SamplePageDoc } from '../types';

const doc: SamplePageDoc = {
  code: `<MapViewContainer :state="mapViewState" @map-click="select(null)">
  <Polygons :states="states" />
  <InfoBubble v-if="tapped" :position="tapped.point" :content-padding="8">
    {{ tapped.building.name }} · {{ tapped.building.height }} m
  </InfoBubble>
</MapViewContainer>`,
  helpers: `interface Building {
  id: string;
  name: string;
  height: number;
  ring: [number, number][];
}

// Footprints as [longitude, latitude]. The page itself streams about
// 100,000 of them from a file; any list of outlines works the same way.
const BUILDINGS: Building[] = [
  {
    id: 'b-1', name: 'Tower', height: 140,
    ring: [[-71.0608, 42.3558], [-71.0600, 42.3558],
      [-71.0600, 42.3552], [-71.0608, 42.3552]],
  },
  {
    id: 'b-2', name: 'Office', height: 45,
    ring: [[-71.0598, 42.3560], [-71.0590, 42.3560],
      [-71.0590, 42.3554], [-71.0598, 42.3554]],
  },
  {
    id: 'b-3', name: 'Shop', height: 12,
    ring: [[-71.0614, 42.3550], [-71.0608, 42.3550],
      [-71.0608, 42.3545], [-71.0614, 42.3545]],
  },
];
const TAPPED = 'rgba(37, 99, 235, 0.85)';

// Darker for taller buildings.
function fillFor(height: number): string {
  if (height < 15) return 'rgba(254, 240, 138, 0.7)';
  if (height < 60) return 'rgba(249, 115, 22, 0.7)';
  return 'rgba(127, 29, 29, 0.75)';
}`,
  state: `interface Tapped {
  building: Building;
  point: GeoPoint;
  state: PolygonState;
}
const tapped = shallowRef<Tapped | null>(null);
// Puts the previous building's colour back and highlights the new one.
const select = (next: Tapped | null) => {
  const previous = tapped.value;
  if (previous) previous.state.fillColor = fillFor(previous.building.height);
  if (next) next.state.fillColor = TAPPED;
  tapped.value = next;
};
const states = BUILDINGS.map(building => createPolygonState({
  id: building.id,
  points: building.ring.map(([longitude, latitude]) =>
    createGeoPoint({ latitude, longitude })),
  strokeColor: 'rgba(68, 64, 60, 0.8)',
  strokeWidth: 1,
  fillColor: fillFor(building.height),
  onClick: event => select({
    building, point: event.clicked, state: event.state,
  }),
}));`,
  camera: { latitude: 42.3553, longitude: -71.0602, zoom: 17 },
  explanation: {
    en: [
      'Draw building footprints as polygons and register them all with one <Polygons states>. The page loads about 100,000 Boston footprints this way; the example uses three so it runs on its own.',
      'Each PolygonState is created once, as a plain constant, and coloured by the building\'s height. The selection lives in a shallowRef that onClick reads when it runs, so the states never have to be rebuilt.',
      'Tapping a building sets fillColor on its state to highlight it, puts the previous one back, and opens an InfoBubble at the tapped point. Tapping the map elsewhere clears the selection.',
    ],
    ja: [
      '建物の輪郭をポリゴンとして描き、すべてを 1 つの <Polygons states> で登録します。ページ本体はこの方法でボストンの輪郭約 10 万件を読み込みますが、例では単独で動くよう 3 件にしています。',
      '各 PolygonState は普通の定数として 1 度だけ作り、建物の高さで色を付けます。選択は shallowRef に持ち、onClick は呼ばれた時点でそれを読むので、state を作り直す必要がありません。',
      '建物をタップすると、その state の fillColor を変えて強調し、直前の建物の色を戻して、タップした地点に InfoBubble を開きます。地図の他の場所をタップすると選択が解除されます。',
    ],
    'es-419': [
      'Dibuja las huellas de edificios como polígonos y regístralas todas con un solo <Polygons states>. La página carga así unas 100,000 huellas de Boston; el ejemplo usa tres para funcionar por sí solo.',
      'Cada PolygonState se crea una sola vez, como una constante simple, y se colorea según la altura del edificio. La selección vive en un shallowRef que onClick lee al ejecutarse, así que nunca hace falta reconstruir los estados.',
      'Al tocar un edificio se cambia fillColor en su estado para resaltarlo, se restaura el anterior y se abre un InfoBubble en el punto tocado. Tocar otra parte del mapa borra la selección.',
    ],
    de: [
      'Gebäudegrundrisse als Polygone zeichnen und alle mit einem einzigen <Polygons states> registrieren. Die Seite lädt so etwa 100.000 Grundrisse aus Boston; das Beispiel nutzt drei, damit es eigenständig läuft.',
      'Jeder PolygonState wird einmal als einfache Konstante erzeugt und nach der Gebäudehöhe eingefärbt. Die Auswahl liegt in einem shallowRef, das onClick beim Aufruf liest, daher müssen die States nie neu gebaut werden.',
      'Ein Tipp auf ein Gebäude setzt fillColor in seinem State zur Hervorhebung, stellt das vorherige wieder her und öffnet eine InfoBubble am getippten Punkt. Ein Tipp an anderer Stelle der Karte hebt die Auswahl auf.',
    ],
    th: [
      'วาดรูปตีนอาคารเป็นโพลีกอน แล้วลงทะเบียนทั้งหมดด้วย <Polygons states> ตัวเดียว หน้านี้โหลดรูปตีนอาคารในบอสตันราว 100,000 รูปด้วยวิธีนี้ ส่วนตัวอย่างใช้ 3 รูปเพื่อให้ทำงานได้ด้วยตัวเอง',
      'PolygonState แต่ละชิ้นสร้างครั้งเดียวเป็นค่าคงที่ธรรมดา และใส่สีตามความสูงของอาคาร การเลือกเก็บไว้ใน shallowRef ซึ่ง onClick อ่านตอนที่ถูกเรียก จึงไม่ต้องสร้าง state ใหม่',
      'เมื่อแตะอาคาร fillColor ของ state นั้นจะเปลี่ยนเพื่อเน้น สีของอาคารก่อนหน้าจะกลับคืน และ InfoBubble จะเปิดที่จุดที่แตะ แตะที่อื่นบนแผนที่เพื่อยกเลิกการเลือก',
    ],
    hi: [
      'इमारतों की रूपरेखा पॉलीगॉन के रूप में बनाएँ और सबको एक ही <Polygons states> से दर्ज करें। पेज इसी तरह बोस्टन की लगभग 1,00,000 रूपरेखाएँ लोड करता है; उदाहरण अपने-आप चल सके, इसलिए इसमें तीन हैं।',
      'हर PolygonState एक साधारण स्थिरांक के रूप में एक बार बनता है और इमारत की ऊँचाई के अनुसार रंगा जाता है। चयन एक shallowRef में रहता है, जिसे onClick चलते समय पढ़ता है, इसलिए state कभी दोबारा नहीं बनाने पड़ते।',
      'किसी इमारत पर टैप करने से उसके state का fillColor बदलकर उसे उभारा जाता है, पिछली इमारत का रंग लौटता है, और टैप की जगह InfoBubble खुलता है। मैप पर कहीं और टैप करने से चयन हट जाता है।',
    ],
  },
};

export default doc;
