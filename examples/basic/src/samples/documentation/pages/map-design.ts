import type { SamplePageDoc } from '../types';

const doc: SamplePageDoc = {
  code: `<select
  :value="selectedDesignId"
  @change="event => handleDesignChange((event.target as HTMLSelectElement).value)"
>
  <option
    v-for="option in mapDesignOptions"
    :key="String(option.design.id)"
    :value="String(option.design.id)"
  >
    {{ option.label }}
  </option>
</select>
<MapViewContainer :state="mapViewState" />`,
  state: `const mapDesignOptions = Object.entries(ProviderDesign)
  .filter((entry): entry is [string, typeof mapViewState.mapDesignType] =>
    typeof entry[1] === 'object' && entry[1] !== null && 'id' in entry[1])
  .map(([label, design]) => ({ label, design }));
const selectedDesignId = ref(String(mapViewState.mapDesignType.id));
const handleDesignChange = (designId: string) => {
  const option = mapDesignOptions.find(item => String(item.design.id) === designId);
  if (!option) return;
  mapViewState.mapDesignType = option.design;
  selectedDesignId.value = String(option.design.id);
};`,
  explanation: {
    en: [
      'Change the abstract map design on the view state, and let each provider resolve it to its corresponding native style.',
      "The mapDesignOptions come from the active provider's design list, and the selectedDesignId ref mirrors mapViewState.mapDesignType.id so the <select>, bound with :value, always shows the current design.",
      'handleDesignChange finds the chosen option and assigns option.design to mapViewState.mapDesignType; the provider then swaps to the matching native style without rebuilding the map.',
    ],
    ja: [
      '抽象的な地図デザインを ViewState へ設定し、各プロバイダーに対応するネイティブスタイルへ変換させます。',
      'mapDesignOptions は使用中プロバイダーのデザイン一覧から取得し、ref の selectedDesignId は mapViewState.mapDesignType.id を反映し、:value で結び付けた <select> が常に現在のデザインを示します。',
      'handleDesignChange は選択されたオプションを探し、option.design を mapViewState.mapDesignType へ代入します。プロバイダーはそのデザインを地図を作り直さずに対応スタイルへ切り替えます。',
    ],
    'es-419': [
      'Cambia el diseño abstracto del mapa en el estado de la vista y deja que cada proveedor lo convierta a su estilo nativo correspondiente.',
      'Las mapDesignOptions provienen de la lista de diseños del proveedor activo y el ref selectedDesignId refleja mapViewState.mapDesignType.id para que el <select>, enlazado con :value, muestre siempre el diseño actual.',
      'handleDesignChange busca la opción elegida y asigna option.design a mapViewState.mapDesignType; el proveedor cambia entonces al estilo nativo equivalente sin reconstruir el mapa.',
    ],
    de: [
      'Das abstrakte Kartendesign am View-State ändern und jeden Anbieter es auf seinen entsprechenden nativen Stil auflösen lassen.',
      'Die mapDesignOptions stammen aus der Designliste des aktiven Anbieters, und das ref selectedDesignId spiegelt mapViewState.mapDesignType.id, damit das per :value gebundene <select> stets das aktuelle Design zeigt.',
      'handleDesignChange sucht die gewählte Option und weist option.design an mapViewState.mapDesignType zu; der Anbieter wechselt daraufhin zum passenden nativen Stil, ohne die Karte neu aufzubauen.',
    ],
    th: [
      'เปลี่ยนดีไซน์แผนที่เชิงนามธรรมบนสถานะมุมมอง แล้วให้ผู้ให้บริการแต่ละรายแปลงเป็นสไตล์เนทีฟของตน',
      'mapDesignOptions มาจากรายการดีไซน์ของผู้ให้บริการที่ใช้อยู่ และ ref ชื่อ selectedDesignId สะท้อน mapViewState.mapDesignType.id เพื่อให้ <select> ที่ผูกด้วย :value แสดงดีไซน์ปัจจุบันเสมอ',
      'handleDesignChange หาตัวเลือกที่เลือกแล้วกำหนด option.design ให้ mapViewState.mapDesignType จากนั้นผู้ให้บริการจะสลับไปใช้สไตล์เนทีฟที่ตรงกันโดยไม่ต้องสร้างแผนที่ใหม่',
    ],
    hi: [
      'व्यू स्टेट पर अमूर्त मैप डिज़ाइन बदलें, और हर प्रोवाइडर को उसे अपने नेटिव स्टाइल में बदलने दें।',
      'mapDesignOptions चालू प्रोवाइडर की डिज़ाइन सूची से आते हैं, और selectedDesignId ref mapViewState.mapDesignType.id की नकल रखता है ताकि :value से बँधा <select> हमेशा मौजूदा डिज़ाइन दिखाए।',
      'handleDesignChange चुना गया विकल्प ढूँढ़कर option.design को mapViewState.mapDesignType में डाल देता है; फिर प्रोवाइडर मैप दोबारा बनाए बिना उससे मेल खाते नेटिव स्टाइल पर चला जाता है।',
    ],
  },
};

export default doc;
