import type { SamplePageDoc } from '../types';

const doc: SamplePageDoc = {
  code: `<MapViewContainer :state="mapViewState" @map-click="selectedMarker = null">
  <Markers :states="storeMarkers" />
  <InfoBubble v-if="selectedMarker" :marker="selectedMarker">
    <article>
      <h3>{{ (selectedMarker.extra as Store).name }}</h3>
      <p>{{ (selectedMarker.extra as Store).address }}</p>
    </article>
  </InfoBubble>
</MapViewContainer>`,
  helpers: `// A type alias (not an interface) so it fits MarkerState's extra field.
type Store = {
  id: string;
  name: string;
  address: string;
  lat: number;
  lng: number;
};`,
  state: `const stores: Store[] = [
  { id: 'tokyo', name: 'Tokyo Store', address: 'Tokyo Station', lat: 35.6812, lng: 139.7671 },
  { id: 'ginza', name: 'Ginza Store', address: 'Ginza, Tokyo', lat: 35.6717, lng: 139.7650 },
];
const selectedMarker = shallowRef<MarkerState | null>(null);
// State objects are plain constants: keep them out of ref() / reactive().
const storeMarkers = stores.map(store => createMarkerState({
  id: store.id,
  position: createGeoPoint({ latitude: store.lat, longitude: store.lng }),
  extra: store,
  onClick: markerState => { selectedMarker.value = markerState; },
}));`,
  explanation: {
    en: [
      'Render a collection of store markers in one composition and show an information bubble for the selected store.',
      'The storeMarkers array is created once as a plain constant, outside ref(): each createMarkerState keeps its store record in the extra field and an onClick handler that saves the tapped MarkerState in a shallowRef, while @map-click clears the selection.',
      'The batched <Markers> component draws every store in a single pass, and the InfoBubble is anchored to the selected marker with v-if, so the store details in its slot appear only while a store is chosen.',
    ],
    ja: [
      '店舗マーカーを一括で描画し、選択された店舗に情報を表示する吹き出しを重ねます。',
      'storeMarkers は ref() に入れない普通の定数として一度だけ生成し、各 createMarkerState は店舗データを extra に保持して、タップされた MarkerState を shallowRef に保存する onClick を持ちます。地図の余白をクリックすると @map-click で選択が解除されます。',
      '一括描画用の <Markers> が全店舗を1回で描画し、InfoBubble は v-if で選択中のマーカーに固定されるため、店舗を選んだ間だけスロット内の店舗情報が表示されます。',
    ],
    'es-419': [
      'Dibuja una colección de marcadores de tiendas en una sola composición y muestra un globo de información para la tienda seleccionada.',
      'El arreglo storeMarkers se crea una sola vez como una constante normal, fuera de ref(): cada createMarkerState guarda su registro de tienda en el campo extra y un onClick que almacena el MarkerState tocado en un shallowRef, mientras que @map-click borra la selección.',
      'El componente por lotes <Markers> dibuja todas las tiendas de una sola vez y el InfoBubble se ancla al marcador seleccionado con v-if, por lo que los datos de la tienda en su slot aparecen solo mientras hay una tienda elegida.',
    ],
    de: [
      'Eine Sammlung von Filial-Markern in einer Komposition rendern und für die ausgewählte Filiale eine Info-Sprechblase zeigen.',
      'Das storeMarkers-Array wird einmalig als gewöhnliche Konstante außerhalb von ref() erzeugt: jedes createMarkerState behält seinen Filialdatensatz im Feld extra und einen onClick-Handler, der den angetippten MarkerState in einem shallowRef sichert, während @map-click die Auswahl aufhebt.',
      'Die gebündelte <Markers>-Komponente zeichnet alle Filialen in einem Durchgang, und die InfoBubble hängt per v-if am ausgewählten Marker, sodass die Filialdaten in ihrem Slot nur erscheinen, solange eine Filiale gewählt ist.',
    ],
    th: [
      'เรนเดอร์มาร์กเกอร์ร้านค้าทั้งชุดในองค์ประกอบเดียว และแสดงบับเบิลข้อมูลของร้านที่เลือก',
      'อาร์เรย์ storeMarkers สร้างครั้งเดียวเป็นค่าคงที่ธรรมดาที่ไม่ใส่ไว้ใน ref() โดย createMarkerState แต่ละตัวเก็บระเบียนของร้านไว้ในฟิลด์ extra พร้อมตัวจัดการ onClick ที่บันทึก MarkerState ที่ถูกแตะไว้ใน shallowRef ส่วน @map-click จะล้างการเลือก',
      'คอมโพเนนต์ <Markers> แบบรวมกลุ่มวาดทุกร้านในรอบเดียว และ InfoBubble ตรึงอยู่กับมาร์กเกอร์ที่เลือกด้วย v-if ข้อมูลร้านในสล็อตจึงปรากฏเฉพาะตอนที่มีร้านถูกเลือกอยู่',
    ],
    hi: [
      'स्टोर मार्कर का पूरा संग्रह एक ही रचना में रेंडर करें, और चुने हुए स्टोर के लिए इन्फ़ो बबल दिखाएँ।',
      'storeMarkers सरणी ref() से बाहर एक साधारण स्थिरांक के रूप में एक बार बनती है: हर createMarkerState अपने स्टोर का रिकॉर्ड extra फ़ील्ड में रखता है और एक onClick हैंडलर, जो टैप किए गए MarkerState को shallowRef में सहेजता है; @map-click चयन हटा देता है।',
      'बंडल किया हुआ <Markers> कंपोनेंट हर स्टोर को एक ही चक्कर में खींचता है, और InfoBubble v-if से चुने हुए मार्कर से बँधा रहता है, इसलिए उसके slot में स्टोर की जानकारी तभी दिखती है जब कोई स्टोर चुना हो।',
    ],
  },
};

export default doc;
