import type { SamplePageDoc } from '../types';

const doc: SamplePageDoc = {
  code: `<MapViewContainer :state="mapViewState">
  <Marker :state="marker" />
  <InfoBubble v-if="selected" :marker="marker">Simple text content</InfoBubble>
</MapViewContainer>`,
  state: `const position = createGeoPoint({ latitude: 35.6812, longitude: 139.7671 });
const selected = ref(false);
const marker = createMarkerState({
  id: 'place', position, onClick: () => { selected.value = true; },
});`,
  explanation: {
    en: [
      'Anchor a simple bubble of Vue content to a marker selected by the user.',
      "A boolean selected flag lives in a ref, and the marker's onClick flips it to true.",
      'The InfoBubble renders only while selected is true (v-if) and its slot holds plain text, showing the minimal shape of a marker-anchored bubble.',
    ],
    ja: [
      'ユーザーが選択したマーカーに、シンプルな Vue コンテンツの吹き出しを固定します。',
      '真偽値の selected を ref で保持し、マーカーの onClick がそれを true にします。',
      'InfoBubble は selected が true の間だけ（v-if）描画され、スロットにプレーンテキストを入れることで、マーカーに固定した吹き出しの最小構成を示します。',
    ],
    'es-419': [
      'Ancla un globo sencillo con contenido Vue al marcador seleccionado por el usuario.',
      'Una bandera booleana selected vive en un ref, y el onClick del marcador la cambia a true.',
      'El InfoBubble se dibuja solo mientras selected es true (v-if) y su slot contiene texto plano, mostrando la forma mínima de un globo anclado a un marcador.',
    ],
    de: [
      'Eine einfache Sprechblase mit Vue-Inhalt an einem vom Nutzer ausgewählten Marker verankern.',
      'Ein boolesches selected-Flag liegt in einem ref, und das onClick des Markers setzt es auf true.',
      'Die InfoBubble wird nur gerendert, solange selected true ist (v-if), und ihr Slot enthält reinen Text — die kleinstmögliche Form einer am Marker verankerten Sprechblase.',
    ],
    th: [
      'ตรึงบับเบิลเนื้อหา Vue อย่างง่ายไว้กับมาร์กเกอร์ที่ผู้ใช้เลือก',
      'ค่าบูลีน selected เก็บอยู่ใน ref และ onClick ของมาร์กเกอร์เปลี่ยนค่าเป็น true',
      'InfoBubble เรนเดอร์เฉพาะตอนที่ selected เป็น true (v-if) และสล็อตมีแค่ข้อความล้วน ซึ่งเป็นรูปแบบพื้นฐานที่สุดของบับเบิลที่ตรึงกับมาร์กเกอร์',
    ],
    hi: [
      'उपयोगकर्ता के चुने हुए मार्कर से एक सादा Vue सामग्री वाला बबल बाँधें।',
      'एक बूलियन selected फ़्लैग एक ref में रहता है, और मार्कर का onClick उसे true कर देता है।',
      'InfoBubble तभी रेंडर होता है जब selected true हो (v-if), और उसके slot में सादा टेक्स्ट भर होता है — मार्कर से बँधे बबल का सबसे छोटा रूप।',
    ],
  },
};

export default doc;
