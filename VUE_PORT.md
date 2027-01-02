# Vue.js 移植の方針

2026-12-12 に合意。数セッションにまたがる作業なので、ここを正とする。
進めたら「進捗」を更新すること。

## 結論

- `js-sdk-core` / `js-vectorstyle` / `vectorstyle` はフレームワーク非依存。**そのまま共有する。**
- `js-sdk-react` は名前に反して React 専用（React を import するファイルが 51 本、
  非依存なのは約 900 / 6,900 行）。Vue 用には **`js-sdk-vue` を新設**して作り直す。
- `react-for-*` は**丸ごと作り直さない。** 中身の 8〜9 割（Controller / OverlayRenderer /
  Layer / Design / カメラ変換）は `js-sdk-core` にしか依存していない。React に触れているのは
  `*View.web.tsx` と `*ViewState.ts`（`useXxxViewState`）だけ。

## 目標の構成

```
js-sdk-core            共通（既存）
js-for-<sdk>           プロバイダのフレームワーク非依存部分（react-for-<sdk> から切り出す）
react-for-<sdk>        js-for-<sdk> + React の View と hook だけ
js-sdk-vue             js-sdk-react の Vue 版（web 専用・Vue 3.5+）
vue-for-<sdk>          js-for-<sdk> + Vue の View と composable だけ
```

拡張（marker-clustering / geojson / kml / heatmap / icons / vectortile / pmtiles）も
同じ形にする: 非依存の本体 + React / Vue の薄い層。

`react-for-*` を丸ごとコピーして `vue-for-*` を作らないこと。16 プロバイダ分のロジックを
2 系統で直し続けることになり、android / ios / react の三者同期にもう 1 系統が加わる。

## 守ること

- **`react-for-*` は正のリファレンス。** `js-for-*` の切り出しは挙動を変えない移動に限る。
  切り出しの PR で直したくなった不具合は別 PR にする。
- 切り出し後は `react-for-*` 側で必ず確認する: `npm run build`、
  `node scripts/api-surface.mjs check`（公開 API は凍結）、`npm run smoke`（実描画）。
- `react-for-*` の公開 API は変えない。`js-for-*` から re-export して、アプリの import は
  そのまま通るようにする。
- Vue 側は **`vuejs-sdk` リポジトリ**（react-sdk と兄弟のディレクトリ、npm workspace）に
  置く（2026-12-12 にユーザーが react-sdk から移した）。GitHub で公開済み（MapConductor/vuejs-sdk、
  既定 main）。`js-sdk-core` / `js-sdk-vue` / `js-for-maplibre` / `vue-for-maplibre` は submodule、
  `examples/` は親に直接置く。新しいパッケージのリポジトリ作成はユーザーに確認してから。
- react-sdk には Vue 関係のものを置かない（ワークスペース登録・api-surface 登録は撤去済み）。

## Vue 版の対応表（js-sdk-react → js-sdk-vue）

| React | Vue |
|---|---|
| Context + `<XxxProvider>` | `provide` / `inject`（`provideXxx()`。互換用に `<XxxProvider>` も置く） |
| hook（`useXxx`） | composable。引数は `MaybeRefOrGetter`、戻り値の値は `Ref` / `ComputedRef` |
| `children` | default slot |
| `onClick` 等のコールバック prop | 同名の prop として宣言 → テンプレートでは `@click` / `@add-start` で書ける |
| `className` | `class`（属性のフォールスルー）。`<InfoBubble class="...">` |
| `useEffect(..., [deps])` | `watch(getter, cb, { immediate: true })` + `onCleanup` |
| 描画中の登録（`useMarkerRenderingSupport`） | `watch(..., { flush: 'sync' })` |
| `InfoBubbleEntry.content: ReactNode` | `content: () => VNodeChild` は**置き場の空要素**を返す。`<InfoBubble>` が中身をそこへ `Teleport` する |
| 推論されたコンポーネント型 | `ComponentProps.ts` の明示型（React と同名）で `SdkComponent<P>` にキャスト |

罠:

- **吹き出しの中身をプロバイダの render で描かない。** React 版のように中身そのものを
  エントリに入れてプロバイダが描くと、手書き render 関数では「プロバイダ再描画 → 自分の
  slot を描き直す → `<InfoBubble>` 更新 → プロバイダを起こす」が無限に回る
  （テストで `Maximum recursive updates exceeded` を確認済み）。Teleport なら中身は
  アプリ側のツリーで描かれ、プロバイダを起こす必要が無い。
- **`defineComponent` の推論型を公開しない。** 既定値つき prop の並び順がビルドごとに
  変わり、`api-surface.mjs check` が無変更でも落ちる。明示型にしたら安定し、記録も読める。
- **tsup の共有チャンクに入った型はゲートに記録されない**（js-sdk-react も同じ既存の穴）。
  `index` と `internal` の両方から import されるファイルが公開型を import するとチャンクへ
  引きずり込まれる。`MapViewScopeProvider` を `MapViewScope.ts` から分けたのはこのため。

- **Boolean prop は `default: undefined` を明示する。** 省略すると Vue は `false` にする
  （`clickable` が既定 true にならない）。
- **state オブジェクトを `ref()` / `reactive()` に入れない。** 深い Proxy で包まれ、コレクタが
  Proxy を持つことになる。`shallowRef` / `markRaw` を使う。js-sdk-vue は受け取った state を
  `toRaw` してからコレクタへ渡すが、アプリ側でも避けること。
- null を返すコンポーネントは `inheritAttrs: false`。

## フレームワーク非依存の部品は js-sdk-core

`OwnedOverlays`、`AddProgressTracker`、`MarkerAnimationStore`、`MapViewScope`（クラス部分）、
`infoBubbleStyles`、`boundsRing`、各 `syncXxxState`、吹き出しの配置（`infoBubbleOffset`）、
`polygonOf`、`resolveMapAttributions` は `js-sdk-core` にある（2026-12-19、js-sdk-core#69・
js-sdk-vue#2、MapConductor/parity の段 2a）。`js-sdk-vue` に写さないこと。React と違うのは
`MapViewScope` / `InfoBubbleEntry` の吹き出しの中身の型だけ。

## 進捗

- [x] 0. 方針合意（2026-12-12）
- [x] 1. `js-sdk-vue` の作成（web 部分のみ。RN の native-bridge は対象外）（2026-12-12）
       happy-dom テスト 10 本。実地図での確認は 2b で済んだ。
       **vuejs-sdk には公開 API の門番（react-sdk の scripts/api-surface.mjs）がまだ無い。**
       `js-sdk-vue/api/*.api.d.ts` は react-sdk にあった頃に取った記録のまま。
- [x] 2a. `js-for-maplibre`（vuejs-sdk 内）を作成（2026-12-12）。react-for-maplibre の `src/` から
       `MapLibreView.web.tsx` / `state.ts` / `useMapLibreViewState` を除いて**無変更で**移した。
       テスト 55 本はそのまま通る。
- [x] 2b. `vue-for-maplibre` と `examples/basic`（Vite + SFC）を作成し、ヘッドレス Chromium で実描画確認
       （2026-12-12）: 地図・タイル 200、マーカー / 100 本一括 + onAddEnd / 円（半径スライダ）/
       穴あきポリゴン / ポリライン / 矩形 / 地理院ラスター + attribution / InfoBubble（slot の更新、
       開閉、カメラ移動とマーカードラッグへの追従）/ Drop アニメ / デザインのその場切替 /
       クリック各種 / ドラッグ終了。console エラー 0。vue-tsc でテンプレートの prop 型検査も効く。
       検証は `examples/basic/scripts/smoke-*.mjs`（dev サーバ起動中に node で実行）。
- [x] 2c. react-for-maplibre を js-for-maplibre に切り替え（2026-12-12 マージ済み: react-for-maplibre#47、react-sdk#117）。
- [x] 3a. 残り 14 プロバイダの js-for-* / vue-for-* を作成し GitHub で公開（2026-12-12）。移したソースとテストは
       react-for-* と byte 一致（index.ts / state.ts / ViewState 以外）。全プロバイダで smoke を実施:
       arcgis / arcgis-3d / cesium / leaflet / longdo / mapbox / maplibre / mappls / tomtom は全項目 OK。
       残りの FAIL はすべて原因調査済みで移植の誤りではない（下の「既知の問題」）。
- [x] 3b. react-for-* 14 本を js-for-* に切り替え（2026-12-12 マージ済み: 各 react-for-* の PR と react-sdk#118）。
       export 名は全プロバイダで不変、api-surface 全件通過、RN テスト通過、CI 通過。**これで地図ロジックは
       js-for-* の 1 か所だけになった。** 以後の修正は js-for-* に入れ、react-sdk と vuejs-sdk の参照先を上げる。
- [x] 3c. examples/basic の移植（2026-12-12）: React 版と同じ URL（`/{provider}/{page}/{lang}`）、6 言語、
       15 プロバイダの地図を使い回す SingletonMaps、共通コンポーネント、拡張に依存しない 36 ページ。
       各ページは 9〜14 プロバイダで React 版と操作結果まで突き合わせ済み。通しの smoke
       （`scripts/smoke-app.mjs`、MapLibre / Leaflet / ArcGIS × 32 ページ）は 100/103、落ちた 3 つは
       MapLibre の 3D ページへの切り替えをスクリプトが想定していないだけ（地図は残っていることを別途確認）。
       `?provider=<id>` の確認用ページと smoke-verify / interact / camera-follow はそのまま使える。
       拡張に依存する 10 ページは 4a、Hello Map は 3e で対応済み。
- [x] 3f. ドキュメント欄のコード例を Vue に（2026-12-13）: 42 ページの `samples/documentation/pages/*` を
       `<template>` 断片 + `<script setup>` 文に書き換え、`documentation/index.ts` がプロバイダごとの完全な SFC に
       組み立てる。解説文 6 言語の React 固有の語（useState / useMemo / JSX など）も Vue の語に。
       `npm run check:docs`（`scripts/check-doc-snippets.mjs`）が生成した SFC を vue-tsc で型検査する
       （既定は全ページ × MapLibre + 2 ページ × 全プロバイダ、`--all` で 42 × 19 = 798 本）。
- [x] 3d. SSR / 静的生成（2026-12-13）: `createSSRApp` + `renderToString` で React 版と同じ 4,597 パスを生成
       （パス一覧は diff で一致）。地図はハイドレーション後だけ起動、プロバイダパッケージはサーバ側で読まない。
       `scripts/smoke-ssr.mjs` でハイドレーション不一致が無いことを確認。**デプロイ設定は無い**（Firebase Hosting 用の firebase.json / CI は 2027-01-02 に削除）。
       `vite preview` は事前生成ページを配信しない（SPA フォールバック）ので、確認は cleanUrls 相当の静的サーバで行う。
- [x] 4a. 拡張パッケージの Vue 側（2026-12-13）: js-geojson / js-kml / js-heatmap / js-marker-clustering /
       js-vectortile / js-pmtiles（React 部分以外を byte 一致で移動）と vue-* 6 本、アイコンは js-icons /
       -jp / -us / -weather（React 依存が元から無い。依存名だけ js-icons に）。GitHub 公開、vuejs-sdk に submodule。
       拡張に依存する 10 ページも移植し、React 版と画素比較（差 0〜0.6、TomTom はラベル配置で約 5.7）。
       js-vectorstyle は react-sdk と同じく submodule で持つ（npm 版を Vite が事前バンドルすると wasm の
       URL が壊れ、vector-tile / style-adjustments が動かなかった）。
- [x] 4b. react-* 10 本を js-* に切り替え（2026-12-13 マージ済み: 各 react-* の PR と react-sdk#120）。
- [x] 4c. core が移動中もカメラ変化をオーバーレイのコントローラへ配る（2026-12-13 マージ済み: js-sdk-core#61、
       react-sdk#121）。android-sdk の `notifyMapCameraPosition` と同じ。vue-heatmap の回避策は削除。
- [x] 3e. Hello Map を Vue 向けに書き換え（6 言語、コード例は SFC として型検査済み）。
- [x] 5. 「当面の重複」を `js-sdk-core` へ移す（2026-12-19、js-sdk-core#69・js-sdk-vue#2）
- [ ] 6. smoke を Vue サンプルにも広げる、docs サイト（new-design/）に Vue のサンプルを足す

## vue-for-* のビューの作り（vue-for-maplibre で確定）

- react の `*View.web.tsx` と同じ手順・同じ順序。effect → `onMounted` / watch、Context → `provide*()`。
- **カメラに連動する部分（attribution / アニメ層 / 吹き出しの配置）は内側の小さなコンポーネントに分ける。**
  カメラが動くたびに描き直されるのはここで、吹き出しの画面座標もここで毎回計算し直す
  （`<InfoBubble>` の中身はこの中の置き場へ Teleport されるので一緒に動く）。描き直しから外れるのは
  アプリの slot に書いた `<InfoBubble>` / `<Marker>` 等で、これらは登録だけで位置を計算しないから
  描き直す必要が無い。地図ドラッグ中の追従は `examples/basic/scripts/smoke-camera-follow.mjs` で確認
  （ずれ最大 0.1px）。
- `className` / `containerStyle` は無し。`class` / `style` は外側の要素へフォールスルーする。
- 子（default slot）は外側の `position: relative` の div の中に入る（React はその兄弟）。
- `useXxxViewState` は Vue では state を 1 回作って返すだけ（ref に入れない）。

## 既知の問題（2026-12-12 時点）

- **解決済み（2026-12-13、js-sdk-core#60・js-for-* 各 #1・react-for-openlayers#29・react-sdk#119）**:
  デザイン変更の通知（core の `setMapDesignTypeChangeListener` / `notifyMapDesignTypeChanged`、全 vue-for-* が購読）、
  MapTiler / HERE の `onMapLoaded`、OpenLayers の holder が初回描画前に投げる件（null を返す）。
- **Vite の依存スキャンは .vue 内のテンプレートリテラルの import 文も拾う**: Hello Map のコード例
  （react-for-maplibre など）を本物の import と誤認して事前バンドル全体を飛ばし、初回読み込みが
  「504 Outdated Optimize Dep」になっていた。コード例は .ts に置く。
- **react-sdk の tsup ビルドは型エラーでも通る**（react-for-openlayers で確認）。CI に `tsc --noEmit` が要る。
- **解決済み（2026-12-13、js-marker-clustering#1・react-sdk#122）: marker-clustering がホイールズーム後に消える**:
  ズームの遷移アニメーションが同じカメラの再送で追い越されて止まっても、`renderState.commit` が走っていた。
  次の再クラスタは「描き終えた計画に収まっている」と判断して何もせず、地図が空のまま残った。
  `updateRenderedMarkers` が最後まで描けたかを返し、追い越されたら commit せず次の再クラスタを強制する。
  追補（js-marker-clustering#2）: ズームの変わった回が**描く前に**追い越されると、次の回が「ズームは変わって
  いない」と見て前のズームの広いカバー範囲で省略していた。描き終えた計画のズームが今と同じときだけ省略する。
  Android（android-marker-clustering#21）・iOS（ios-marker-clustering#12、要求の取りこぼしも修正）も同じ修正を実機で確認済み。
- **localhost では下地を確認できないキー**: Google Maps（RefererNotAllowedMapError）、Azure Maps（403）、
  MapKit（401。許可オリジンは別ドメイン）。React 版の example も同じ。
- **smoke の FAIL のうちプロバイダ固有の挙動**: ドラッグ後の慣性（Azure / deck.gl / OpenLayers / HERE）、
  ドラッグ開始のしきい値（HERE / OpenLayers / ArcGIS / MapKit / deck.gl で camera-follow が 17〜34px 遅れる）、
  Azure の Drop は canvas 描画なので DOM のアニメ層が無い。Cesium は重く、一括実行だとタイムアウトすることがある（単独では全 OK）。

## 未決

- `js-sdk-vue` / `vue-for-*` をこのリポジトリ（react-sdk）に置き続けるか、`vue-sdk` を分けるか。
  当面は同じ npm workspace に置く（`js-sdk-core` をワークスペースで共有できるため）。
- `js-for-*` という名前。
