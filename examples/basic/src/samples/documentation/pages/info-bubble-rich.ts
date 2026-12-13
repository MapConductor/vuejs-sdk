import type { SamplePageDoc } from '../types';

const doc: SamplePageDoc = {
  code: `<MapViewContainer :state="mapViewState">
  <Marker :state="marker" />
  <InfoBubble v-if="selected" :marker="marker" bubble-color="#ffffff">
    <article>
      <h3>Place details</h3>
      <button @click="openDetails">Open details</button>
    </article>
  </InfoBubble>
</MapViewContainer>`,
  state: `const position = createGeoPoint({ latitude: 35.6812, longitude: 139.7671 });
const selected = ref(false);
const marker = createMarkerState({
  id: 'place', position, onClick: () => { selected.value = true; },
});
const openDetails = () => window.alert('Tokyo Station, Tokyo, Japan');`,
  explanation: {
    en: [
      'Render interactive Vue template elements inside a marker-anchored bubble, including headings and buttons.',
      'The bubble content is a full <article> with a heading and a button wired to openDetails with @click.',
      'bubbleColor sets the background while the slot content remains an ordinary Vue template, so clicks and other handlers work normally inside the bubble.',
    ],
    ja: [
      '見出しやボタンなど、操作可能な Vue テンプレートの要素をマーカーに固定した吹き出し内へ描画します。',
      '吹き出しの中身は見出しと、@click で openDetails につないだボタンを持つ完全な <article> です。',
      'bubbleColor が背景色を設定し、スロットの中身は通常の Vue テンプレートのままなので、吹き出し内でもクリックなどのハンドラーがそのまま動きます。',
    ],
    'es-419': [
      'Dibuja elementos interactivos de plantilla Vue, como encabezados y botones, dentro de un globo anclado a un marcador.',
      'El contenido del globo es un <article> completo con un encabezado y un botón conectado a openDetails con @click.',
      'bubbleColor define el fondo mientras que el contenido del slot sigue siendo una plantilla Vue normal, así que los clics y otros manejadores funcionan dentro del globo.',
    ],
    de: [
      'Interaktive Vue-Template-Elemente innerhalb einer am Marker verankerten Sprechblase rendern, Überschriften und Schaltflächen eingeschlossen.',
      'Der Inhalt der Sprechblase ist ein vollwertiges <article> mit Überschrift und einer Schaltfläche, die per @click an openDetails hängt.',
      'bubbleColor setzt den Hintergrund, während der Slot-Inhalt ein gewöhnliches Vue-Template bleibt — Klicks und andere Handler funktionieren in der Sprechblase ganz normal.',
    ],
    th: [
      'เรนเดอร์อิลิเมนต์เทมเพลต Vue แบบโต้ตอบได้ภายในบับเบิลที่ตรึงกับมาร์กเกอร์ รวมถึงหัวข้อและปุ่ม',
      'เนื้อหาของบับเบิลเป็น <article> เต็มรูปแบบ มีหัวข้อและปุ่มที่ผูกกับ openDetails ด้วย @click',
      'bubbleColor กำหนดพื้นหลัง ขณะที่เนื้อหาในสล็อตยังเป็นเทมเพลต Vue ปกติ การคลิกและตัวจัดการอื่นจึงทำงานได้ตามปกติภายในบับเบิล',
    ],
    hi: [
      'मार्कर से बँधे बबल के भीतर इंटरैक्टिव Vue टेम्पलेट एलिमेंट रेंडर करें — शीर्षक और बटन सहित।',
      'बबल की सामग्री एक पूरा <article> है, जिसमें शीर्षक और @click से openDetails से जुड़ा एक बटन है।',
      'bubbleColor पृष्ठभूमि तय करता है, जबकि slot की सामग्री सामान्य Vue टेम्पलेट ही रहती है — इसलिए क्लिक और दूसरे हैंडलर बबल के अंदर भी सामान्य रूप से चलते हैं।',
    ],
  },
};

export default doc;
