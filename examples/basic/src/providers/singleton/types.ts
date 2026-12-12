import {
  CircleTilingOptions,
  PolylineTilingOptions,
  type CameraRestriction,
  type GeoPoint,
  type MapCameraPosition,
  type MapDesignTypeInterface,
  type MapViewStateInterface,
  type MapViewStyle,
} from '@mapconductor/js-sdk-core';
import type { VNodeChild } from 'vue';

export type AnyMapViewState = MapViewStateInterface<MapDesignTypeInterface<unknown>>;

/**
 * What the page currently shown on a provider hands to that provider's shared
 * map. Same fields as the React example's SingletonMapContent; `children` is the
 * page's `<MapViewContainer>` default slot instead of a ReactNode.
 */
export interface SingletonMapContent {
  owner: string;
  /** Renders the page's overlays. Called inside the shared map view, so they find its context. */
  children?: () => VNodeChild;
  onMapClick?: (point: GeoPoint) => void;
  onCameraMoveStart?: (camera: MapCameraPosition) => void;
  onCameraMove?: (camera: MapCameraPosition) => void;
  onCameraMoveEnd?: (camera: MapCameraPosition) => void;
  /**
   * ページごとのカメラ可動範囲制限。core の `setCameraRestriction` で実行時に
   * 変更できるので、共有インスタンスのままページごとに差し替えられる。
   */
  cameraRestriction?: CameraRestriction | null;
  /**
   * ページが指定する地図の見た目そのもの（ベクタースタイル）。**全プロバイダに渡す**
   * こと: 一部だけ配線すると「型は通るが何も起きない prop」になる。
   */
  mapStyle?: MapViewStyle | null;
  onStyleDiagnostics?: (diagnostics: readonly string[]) => void;
  /** ページを離れたら既定（`PolylineTilingOptions.Default`）に戻す。 */
  polylineTilingOptions?: PolylineTilingOptions;
  /** ページを離れたら既定（`CircleTilingOptions.Default`）に戻す。 */
  circleTilingOptions?: CircleTilingOptions;
}

/**
 * The props every `*SingletonView` passes from the content to its map view —
 * the same list each React singleton view spells out. `v-bind` this on the view.
 */
export function singletonViewProps(content: SingletonMapContent | null) {
  return {
    cameraRestriction: content?.cameraRestriction ?? null,
    mapStyle: content?.mapStyle ?? null,
    onStyleDiagnostics: content?.onStyleDiagnostics,
    polylineTilingOptions: content?.polylineTilingOptions ?? PolylineTilingOptions.Default,
    circleTilingOptions: content?.circleTilingOptions ?? CircleTilingOptions.Default,
    onMapClick: content?.onMapClick,
    onCameraMoveStart: content?.onCameraMoveStart,
    onCameraMove: content?.onCameraMove,
    onCameraMoveEnd: content?.onCameraMoveEnd,
  };
}

/** A lazily loaded `providers/singleton/*SingletonView.vue` module. */
export interface SingletonViewModule {
  default: unknown;
  /** Creates the provider's view state (React's `use<Provider>ViewState(...)` call in SingletonMaps). */
  createState(cameraPosition: MapCameraPosition): AnyMapViewState;
}
