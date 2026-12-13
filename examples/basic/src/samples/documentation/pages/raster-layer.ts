import type { SamplePageDoc } from '../types';

const doc: SamplePageDoc = {
  code: `<input aria-label="Opacity" type="range" min="0" max="1" step="0.05"
  v-model.number="opacity" />
<MapViewContainer :state="mapViewState">
  <RasterLayer :state="layer" />
</MapViewContainer>`,
  state: `const opacity = ref(0.75);
const tileSource = RasterLayerSource.UrlTemplate({
  template: 'https://cyberjapandata.gsi.go.jp/xyz/std/{z}/{x}/{y}.png',
  tileSize: 256,
});
const layer = createRasterLayerState({
  source: tileSource,
  opacity: 0.75,
});
watch(opacity, value => { layer.opacity = value; });`,
  explanation: {
    en: [
      'Add a tiled raster source through the shared layer state and update its opacity without replacing the map.',
      'The tileSource is a RasterLayerSource.UrlTemplate pointing at a {z}/{x}/{y} tile URL, while opacity is held in a ref bound to the slider with v-model.',
      'createRasterLayerState wraps both values, and a watch on opacity updates the existing RasterLayer in place instead of rebuilding the map.',
    ],
    ja: [
      '共通のレイヤー State からタイル形式のラスターデータを追加し、地図を作り直さず透明度を更新します。',
      'tileSource は {z}/{x}/{y} 形式の URL を指す RasterLayerSource.UrlTemplate で、opacity は v-model でスライダーと結んだ ref に保持します。',
      'createRasterLayerState が両者をまとめ、opacity の変更を watch して、地図を作り直さずに既存の RasterLayer をその場で更新します。',
    ],
    'es-419': [
      'Agrega una fuente ráster en mosaicos mediante el estado compartido de la capa y cambia su opacidad sin recrear el mapa.',
      'El tileSource es un RasterLayerSource.UrlTemplate que apunta a una URL de mosaicos {z}/{x}/{y}, mientras que opacity se guarda en un ref enlazado al control deslizante con v-model.',
      'createRasterLayerState envuelve ambos valores, y un watch sobre opacity actualiza la RasterLayer existente en el sitio en lugar de reconstruir el mapa.',
    ],
    de: [
      'Über den gemeinsamen Ebenen-State eine gekachelte Rasterquelle hinzufügen und ihre Deckkraft ändern, ohne die Karte zu ersetzen.',
      'Die tileSource ist eine RasterLayerSource.UrlTemplate auf eine {z}/{x}/{y}-Kachel-URL, während die Deckkraft in einem per v-model an den Schieberegler gebundenen ref liegt.',
      'createRasterLayerState fasst beide Werte zusammen, und ein watch auf die Deckkraft aktualisiert den bestehenden RasterLayer an Ort und Stelle, statt die Karte neu aufzubauen.',
    ],
    th: [
      'เพิ่มแหล่งข้อมูลราสเตอร์แบบไทล์ผ่านสถานะเลเยอร์ร่วม และปรับความทึบได้โดยไม่ต้องเปลี่ยนแผนที่',
      'tileSource คือ RasterLayerSource.UrlTemplate ที่ชี้ไปยัง URL ของไทล์แบบ {z}/{x}/{y} ส่วนความทึบเก็บอยู่ใน ref ที่ผูกกับสไลเดอร์ด้วย v-model',
      'createRasterLayerState ห่อค่าทั้งสองไว้ และ watch ที่เฝ้าดูความทึบจะอัปเดต RasterLayer ตัวเดิมในที่ แทนที่จะสร้างแผนที่ใหม่',
    ],
    hi: [
      'साझा लेयर स्टेट से टाइल वाला रास्टर स्रोत जोड़ें, और मैप बदले बिना उसकी अपारदर्शिता अपडेट करें।',
      'tileSource एक RasterLayerSource.UrlTemplate है, जो {z}/{x}/{y} वाले टाइल URL की ओर इशारा करता है; अपारदर्शिता एक ref में रहती है, जो v-model से स्लाइडर से जुड़ा है।',
      'createRasterLayerState दोनों मानों को लपेटता है, और अपारदर्शिता पर लगा watch मौजूदा RasterLayer को वहीं अपडेट कर देता है — मैप दोबारा नहीं बनता।',
    ],
  },
};

export default doc;
