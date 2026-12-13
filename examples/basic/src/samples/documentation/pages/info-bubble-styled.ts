import type { SamplePageDoc } from '../types';

const doc: SamplePageDoc = {
  code: `<label>Bubble <input v-model="fillColor" type="color" /></label>
<label>Border <input v-model="strokeColor" type="color" /></label>
<label>Text <input v-model="fontColor" type="color" /></label>
<label>Marker <input v-model="markerColor" type="color" /></label>
<input v-model.number="strokeWidth" aria-label="Border width" type="range" min="0" max="8" />
<input v-model.number="markerScale" aria-label="Marker scale" type="range" min="0.5" max="2" step="0.1" />
<MapViewContainer :state="mapViewState">
  <Marker :state="marker" />
  <InfoBubble
    :marker="marker"
    :bubble-color="fillColor"
    :border-color="strokeColor"
    :border-width="strokeWidth"
    :corner-radius="6"
    :content-padding="10"
  >
    <div :style="{ color: fontColor }">Custom Styled Bubble</div>
  </InfoBubble>
</MapViewContainer>`,
  state: `const fillColor = ref('#ffffff');
const strokeColor = ref('#111827');
const fontColor = ref('#111827');
const markerColor = ref('#ef4444');
const strokeWidth = ref(2.0);
const markerScale = ref(1.0);

const marker = createMarkerState({
  id: 'styled-bubble-marker',
  position: createGeoPoint({ latitude: 35.6812, longitude: 139.7671 }),
  icon: new DefaultMarkerIcon({ fillColor: '#ef4444' }),
});

watch([markerColor, markerScale], ([color, scale]) => {
  marker.icon = new DefaultMarkerIcon({ fillColor: color, scale });
});`,
  explanation: {
    en: [
      'InfoBubble accepts bubbleColor, borderColor and borderWidth, so the bubble chrome — tail included — can be restyled without drawing it yourself.',
      'The bubble content is ordinary template markup in the slot, so the font color is just an inline style on the content element.',
      'The marker is restyled by assigning a new DefaultMarkerIcon with fillColor and scale; the map picks up the change automatically.',
    ],
    ja: [
      'InfoBubble は bubbleColor・borderColor・borderWidth を受け取るため、しっぽも含めた吹き出しの外観を自前で描かずに変更できます。',
      '吹き出しの中身はスロットに書く通常のテンプレートなので、文字色はコンテンツ要素のスタイルで指定するだけです。',
      'マーカーは fillColor と scale を指定した DefaultMarkerIcon を代入し直すだけで、地図側が自動的に反映します。',
    ],
    'es-419': [
      'InfoBubble acepta bubbleColor, borderColor y borderWidth, por lo que el marco del globo — punta incluida — puede reestilizarse sin dibujarlo manualmente.',
      'El contenido del globo es marcado de plantilla normal dentro del slot, así que el color de la fuente es solo un estilo en el elemento de contenido.',
      'El marcador se reestiliza asignando un nuevo DefaultMarkerIcon con fillColor y scale; el mapa aplica el cambio automáticamente.',
    ],
    de: [
      'InfoBubble nimmt bubbleColor, borderColor und borderWidth entgegen, sodass sich das Aussehen der Sprechblase — Schwanz eingeschlossen — umgestalten lässt, ohne sie selbst zu zeichnen.',
      'Der Inhalt der Sprechblase ist gewöhnliches Template-Markup im Slot, die Schriftfarbe also schlicht ein Inline-Style am Inhaltselement.',
      'Der Marker wird umgestaltet, indem ein neues DefaultMarkerIcon mit fillColor und scale zugewiesen wird; die Karte übernimmt die Änderung von selbst.',
    ],
    th: [
      'InfoBubble รับ bubbleColor, borderColor และ borderWidth จึงจัดสไตล์กรอบของบับเบิลรวมถึงหางได้โดยไม่ต้องวาดเอง',
      'เนื้อหาของบับเบิลเป็นมาร์กอัปเทมเพลตธรรมดาในสล็อต สีตัวอักษรจึงเป็นเพียงสไตล์อินไลน์บนอิลิเมนต์เนื้อหา',
      'มาร์กเกอร์เปลี่ยนรูปลักษณ์ด้วยการกำหนด DefaultMarkerIcon ตัวใหม่พร้อม fillColor และ scale แผนที่จะรับการเปลี่ยนแปลงนั้นเอง',
    ],
    hi: [
      'InfoBubble bubbleColor, borderColor और borderWidth लेता है, इसलिए बबल का ढाँचा — पूँछ सहित — खुद खींचे बिना बदला जा सकता है।',
      'बबल की सामग्री slot में लिखा सामान्य टेम्पलेट मार्कअप है, इसलिए फ़ॉन्ट का रंग सामग्री एलिमेंट पर एक इनलाइन स्टाइल भर है।',
      'मार्कर को fillColor और scale के साथ नया DefaultMarkerIcon देकर बदला जाता है; मैप वह बदलाव अपने आप उठा लेता है।',
    ],
  },
};

export default doc;
