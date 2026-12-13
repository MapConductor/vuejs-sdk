import type { SamplePageDoc } from '../types';

const doc: SamplePageDoc = {
  helpers: `function describeRegion(region: VisibleRegion): string {
  return JSON.stringify({
    bounds: region.bounds.toString(),
    nearLeft: region.nearLeft?.toUrlValue(5), nearRight: region.nearRight?.toUrlValue(5),
    farLeft: region.farLeft?.toUrlValue(5), farRight: region.farRight?.toUrlValue(5),
  }, null, 2);
}`,
  code: `<MapViewContainer
  :state="mapViewState"
  @camera-move="camera => (region = camera.visibleRegion)"
/>

<p v-if="!region">Move the map to read its visible region.</p>
<pre v-else>{{ describeRegion(region) }}</pre>`,
  state: `const region = shallowRef<VisibleRegion | null>(null);`,
  explanation: {
    en: [
      'Read the provider-independent visible region from camera events, including its bounds and four corner coordinates.',
      'Each @camera-move event carries a camera whose visibleRegion is saved into a shallowRef as a VisibleRegion value.',
      'The template then uses describeRegion to print that region’s bounds and its four corners, normalized so the same numbers appear on any provider.',
    ],
    ja: [
      'カメライベントから、境界と四隅の座標を含むプロバイダー非依存の表示領域を取得します。',
      '@camera-move イベントが渡すカメラの visibleRegion を、VisibleRegion 値として shallowRef に保存します。',
      'テンプレートは describeRegion でその表示領域の境界と四隅を表示し、値は正規化されているためどのプロバイダーでも同じ数値になります。',
    ],
    'es-419': [
      'Obtiene de los eventos de cámara la región visible independiente del proveedor, incluidos sus límites y las cuatro esquinas.',
      'Cada evento @camera-move lleva una cámara cuya visibleRegion se guarda en un shallowRef como un valor VisibleRegion.',
      'La plantilla usa entonces describeRegion para mostrar los límites de esa región y sus cuatro esquinas, normalizados para que aparezcan los mismos números en cualquier proveedor.',
    ],
    de: [
      'Den anbieterunabhängigen sichtbaren Bereich aus Kameraereignissen auslesen, samt seiner Grenzen und vier Eckkoordinaten.',
      'Jedes @camera-move-Ereignis trägt eine camera, deren visibleRegion als VisibleRegion-Wert in einem shallowRef abgelegt wird.',
      'Das Template gibt anschließend mit describeRegion die Grenzen dieses Bereichs und seine vier Ecken aus — normalisiert, sodass bei jedem Anbieter dieselben Zahlen erscheinen.',
    ],
    th: [
      'อ่านพื้นที่ที่มองเห็นแบบไม่ผูกกับผู้ให้บริการจากเหตุการณ์ของกล้อง รวมถึงขอบเขตและพิกัดมุมทั้งสี่',
      'เหตุการณ์ @camera-move แต่ละครั้งพก camera ที่มี visibleRegion ซึ่งจะถูกบันทึกลง shallowRef ในรูปค่า VisibleRegion',
      'จากนั้นเทมเพลตจะใช้ describeRegion พิมพ์ขอบเขตของพื้นที่นั้นพร้อมมุมทั้งสี่ โดยปรับให้เป็นมาตรฐานเดียวกัน ตัวเลขจึงออกมาเหมือนกันบนผู้ให้บริการทุกเจ้า',
    ],
    hi: [
      'कैमरा इवेंट से प्रोवाइडर-निरपेक्ष दृश्य क्षेत्र पढ़ें — उसकी सीमा और चारों कोनों के निर्देशांक सहित।',
      'हर @camera-move इवेंट एक camera लाता है, जिसका visibleRegion shallowRef में VisibleRegion मान के रूप में सहेजा जाता है।',
      'फिर टेम्पलेट describeRegion से उस क्षेत्र की सीमा और चारों कोने छापता है — सामान्यीकृत, ताकि किसी भी प्रोवाइडर पर वही अंक दिखें।',
    ],
  },
};

export default doc;
