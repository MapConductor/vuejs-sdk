import type { SamplePageDoc } from '../types';

const doc: SamplePageDoc = {
  camera: { latitude: 43.05, longitude: 141.31, zoom: 12 },
  code: `<MapViewContainer
  :state="mapViewState"
  :marker-tiling-options="markerTilingOptions"
  @map-click="selected = null"
>
  <Markers :states="postOfficeMarkers" />
  <InfoBubble v-if="selected" :marker="selected">{{ selected.extra as string }}</InfoBubble>
</MapViewContainer>`,
  state: `const postOffices = [
  { id: 'maruyama', lat: 43.043751, lng: 141.305428, name: '円山西町簡易郵便局' },
  { id: 'jingu', lat: 43.057305, lng: 141.311483, name: '北海道神宮前郵便局' },
  { id: 'miyanomori', lat: 43.057305, lng: 141.303150, name: '札幌宮の森郵便局' },
  { id: 'araiyama', lat: 43.050833, lng: 141.298262, name: '札幌荒井山簡易郵便局' },
  { id: 'futagoyama', lat: 43.043085, lng: 141.318733, name: '札幌双子山郵便局' },
];
const selected = shallowRef<MarkerState | null>(null);
const postOfficeMarkers = postOffices.map(office => createMarkerState({
  id: office.id,
  position: createGeoPoint({ latitude: office.lat, longitude: office.lng }),
  extra: office.name,
  onClick: markerState => { selected.value = markerState; },
}));
const markerTilingOptions = {
  ...MarkerTilingOptions.Default,
  // Use five inline records here; load the full dataset for a large-marker map.
  minMarkerCount: 2,
  iconScaleCallback: (_state: MarkerState, zoom: number) =>
    zoom > 10 ? 0.8 : zoom > 5 ? 0.5 : 0.2,
};`,
  explanation: {
    en: [
      'Use the batched Markers component for a large postal-office dataset and display details only for the selected item.',
      'The postOfficeMarkers are built once from the postOffices dataset as a plain constant, each office stored in extra with an onClick that marks it selected in a shallowRef.',
      'A markerTilingOptions.iconScaleCallback shrinks the icons as the zoom drops so a dense dataset stays readable, and the InfoBubble opens only for the chosen office (v-if).',
    ],
    ja: [
      '大量の郵便局データを Markers コンポーネントで一括処理し、選択項目だけに詳細を表示します。',
      'postOfficeMarkers は postOffices データセットから普通の定数として一度だけ生成し、各局を extra に保持して、選択を shallowRef に記録する onClick を持たせます。',
      'markerTilingOptions の iconScaleCallback がズームに応じてアイコンを縮小し、密集したデータでも見やすく保ちます。InfoBubble は選択した局にだけ（v-if）開きます。',
    ],
    'es-419': [
      'Usa el componente Markers por lotes para un conjunto grande de oficinas postales y muestra detalles solo del elemento seleccionado.',
      'Los postOfficeMarkers se crean una sola vez desde el conjunto postOffices como una constante normal, y cada oficina se guarda en extra con un onClick que la marca como seleccionada en un shallowRef.',
      'Un markerTilingOptions.iconScaleCallback reduce los iconos a medida que baja el zoom para que un conjunto denso siga siendo legible, y el InfoBubble se abre solo para la oficina elegida (v-if).',
    ],
    de: [
      'Die gebündelte Markers-Komponente für einen großen Postfilialdatensatz nutzen und Details nur für den ausgewählten Eintrag zeigen.',
      'Die postOfficeMarkers werden einmalig aus dem postOffices-Datensatz als gewöhnliche Konstante erzeugt, jede Filiale liegt in extra und trägt ein onClick, das sie in einem shallowRef als ausgewählt markiert.',
      'Ein markerTilingOptions.iconScaleCallback verkleinert die Icons beim Herauszoomen, damit ein dichter Datensatz lesbar bleibt, und die InfoBubble öffnet sich nur für die gewählte Filiale (v-if).',
    ],
    th: [
      'ใช้คอมโพเนนต์ Markers แบบรวมกลุ่มกับชุดข้อมูลที่ทำการไปรษณีย์ขนาดใหญ่ และแสดงรายละเอียดเฉพาะรายการที่เลือก',
      'postOfficeMarkers สร้างครั้งเดียวจากชุดข้อมูล postOffices เป็นค่าคงที่ธรรมดา โดยเก็บที่ทำการแต่ละแห่งไว้ใน extra พร้อม onClick ที่บันทึกที่ทำการที่ถูกเลือกไว้ใน shallowRef',
      'markerTilingOptions.iconScaleCallback ย่อไอคอนลงเมื่อระดับซูมลดลง ชุดข้อมูลที่หนาแน่นจึงยังอ่านออก และ InfoBubble จะเปิดเฉพาะที่ทำการที่เลือกไว้ (v-if)',
    ],
    hi: [
      'डाकघरों के बड़े डेटासेट के लिए बंडल किया हुआ Markers कंपोनेंट इस्तेमाल करें, और ब्योरा सिर्फ़ चुने हुए के लिए दिखाएँ।',
      'postOfficeMarkers postOffices डेटासेट से एक साधारण स्थिरांक के रूप में एक बार बनते हैं; हर डाकघर extra में रहता है और उसका onClick उसे shallowRef में चुना हुआ दर्ज कर देता है।',
      'markerTilingOptions.iconScaleCallback ज़ूम घटने पर आइकन छोटे कर देता है, ताकि सघन डेटासेट पढ़ा जा सके, और InfoBubble सिर्फ़ चुने हुए डाकघर के लिए (v-if) खुलता है।',
    ],
  },
};

export default doc;
