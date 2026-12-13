import type { SamplePageDoc } from '../types';

const doc: SamplePageDoc = {
  code: `<MapViewContainer :state="mapViewState">
  <Polygon :state="polygon" />
  <Markers :states="vertexMarkers" />
</MapViewContainer>`,
  state: `const outerRing = [
  createGeoPoint({ latitude: 35.70, longitude: 139.74 }),
  createGeoPoint({ latitude: 35.66, longitude: 139.74 }),
  createGeoPoint({ latitude: 35.66, longitude: 139.80 }),
  createGeoPoint({ latitude: 35.70, longitude: 139.80 }),
];
const initialHoles = [[
  createGeoPoint({ latitude: 35.69, longitude: 139.76 }),
  createGeoPoint({ latitude: 35.68, longitude: 139.78 }),
  createGeoPoint({ latitude: 35.67, longitude: 139.76 }),
]];
const holes = shallowRef<GeoPoint[][]>(initialHoles);
const polygon = computed(() => createPolygonState({
  id: 'area-with-holes', points: outerRing, holes: holes.value,
  fillColor: 'rgba(37, 99, 235, 0.45)',
}));
const vertexMarkers = initialHoles.flatMap((hole, holeIndex) =>
  hole.map((position, vertexIndex) => createMarkerState({
    id: \`hole-\${holeIndex}-\${vertexIndex}\`, position, draggable: true,
    onDrag: markerState => {
      holes.value = holes.value.map(
        (ring, ringIndex) => ringIndex !== holeIndex ? ring : ring.map(
          (point, pointIndex) => pointIndex === vertexIndex ? markerState.position : point,
        ),
      );
    },
  })),
);`,
  explanation: {
    en: [
      'Define an outer ring and one or more inner rings to render transparent holes inside a polygon.',
      'The polygon keeps a single outerRing plus a holes array in a shallowRef, and a computed rebuilds the PolygonState whenever a hole vertex moves.',
      'vertexMarkers is flat-mapped from every hole ring, and dragging one rewrites only that ring so the transparent cut-out reshapes in real time.',
    ],
    ja: [
      '外周リングと1つ以上の内周リングを指定し、ポリゴン内部に透明な穴を描画します。',
      'ポリゴンは1つの outerRing と holes 配列を shallowRef に保持し、穴の頂点が動くたびに computed が PolygonState を作り直します。',
      'vertexMarkers はすべての穴リングから flatMap で生成され、1つをドラッグするとそのリングだけを書き換えるため、透明な切り抜きがリアルタイムに変形します。',
    ],
    'es-419': [
      'Define un contorno exterior y uno o más contornos interiores para dibujar huecos transparentes dentro de un polígono.',
      'El polígono mantiene un único outerRing más un arreglo holes en un shallowRef, y un computed reconstruye el PolygonState cada vez que se mueve un vértice de un hueco.',
      'vertexMarkers se genera con flatMap a partir de cada anillo de hueco, y arrastrar uno reescribe solo ese anillo para que el recorte transparente se remodele en tiempo real.',
    ],
    de: [
      'Einen äußeren Ring und einen oder mehrere innere Ringe definieren, um durchsichtige Löcher in einem Polygon zu zeichnen.',
      'Das Polygon hält einen einzelnen outerRing plus ein holes-Array in einem shallowRef, und ein computed baut den PolygonState neu, sobald sich ein Loch-Eckpunkt bewegt.',
      'vertexMarkers wird aus allen Loch-Ringen flach zusammengeführt, und das Ziehen eines Punktes schreibt nur diesen Ring neu, sodass sich die durchsichtige Aussparung in Echtzeit umformt.',
    ],
    th: [
      'กำหนดวงรอบนอกและวงรอบในหนึ่งวงหรือมากกว่า เพื่อเจาะรูโปร่งใสภายในโพลีกอน',
      'โพลีกอนเก็บ outerRing หนึ่งวงพร้อมอาร์เรย์ holes ไว้ใน shallowRef และ computed จะสร้าง PolygonState ใหม่ทุกครั้งที่จุดยอดของรูขยับ',
      'vertexMarkers ถูกยุบรวมมาจากทุกวงของรู และการลากจุดหนึ่งจะเขียนเฉพาะวงนั้นใหม่ ส่วนที่เจาะจึงเปลี่ยนรูปแบบทันที',
    ],
    hi: [
      'एक बाहरी रिंग और एक या अधिक भीतरी रिंग तय करें, ताकि पॉलीगॉन के भीतर पारदर्शी छेद बनें।',
      'पॉलीगॉन एक outerRing और shallowRef में एक holes सरणी रखता है, और छेद का कोई शीर्ष हिलते ही एक computed PolygonState दोबारा बना देता है।',
      'vertexMarkers हर छेद की रिंग से चपटा करके जोड़ा जाता है, और कोई एक बिंदु खींचने पर सिर्फ़ वही रिंग दोबारा लिखी जाती है — इसलिए पारदर्शी कटाव तुरंत आकार बदलता है।',
    ],
  },
};

export default doc;
