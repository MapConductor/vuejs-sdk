import { computed, shallowRef, watch, type ComputedRef, type ShallowRef } from 'vue';
import {
  createGeoPoint,
  createGeoRectBounds,
  createMarkerState,
  type GeoRectBounds,
  type ImageIcon,
  type MapCameraPosition,
  type MarkerState,
} from '@mapconductor/js-sdk-core';
import { createSpeciesIcons, LABEL_OUTLINE_PX, labelledIcon, labelSize } from './treeIcons';
import { chooseLabels, type LabelSide } from './streetTreeLabels';
import type { StreetTree, StreetTreeDataSource } from './streetTreeData';

// The React example's useStreetTreeMarkers.ts as a composable: the same steps,
// with useState → shallowRef, useMemo → computed, useRef → a plain variable and
// the relabel effect → watch(markerStates, ..., { immediate: true }).

/** これより寄ったら樹種名を付ける。 */
export const LABEL_MIN_ZOOM = 16;

/** 点の大きさ（CSS px）。 */
const DOT_SIZE = 10;

/** zoom > 15 の iconScaleCallback と同じ値。ラベルの重なりはこの大きさで測る。 */
export const LABEL_ICON_SCALE = 1.4;

/**
 * 見えている範囲が分からないときに使う、中心から上下左右 `AROUND_CENTER_PX` の箱。
 * web の地図は開いた直後のカメラに見えている範囲を持たないことがある。画面より広めに
 * 取っても、画面の外の木にラベルが付くだけで害は無い。
 */
const AROUND_CENTER_PX = 1024;

function aroundCenter(camera: MapCameraPosition): GeoRectBounds {
  const world = 256 * 2 ** camera.zoom;
  const { latitude, longitude } = camera.position;
  const x = ((longitude + 180) / 360) * world;
  const phi = (latitude * Math.PI) / 180;
  const y = ((1 - Math.log(Math.tan(phi) + 1 / Math.cos(phi)) / Math.PI) / 2) * world;
  const lng = (px: number) => (px / world) * 360 - 180;
  const lat = (py: number) => (Math.atan(Math.sinh(Math.PI * (1 - (2 * py) / world))) * 180) / Math.PI;
  return createGeoRectBounds({
    southWest: createGeoPoint({ latitude: lat(y + AROUND_CENTER_PX), longitude: lng(x - AROUND_CENTER_PX) }),
    northEast: createGeoPoint({ latitude: lat(y - AROUND_CENTER_PX), longitude: lng(x + AROUND_CENTER_PX) }),
  });
}

interface StreetTreeMarkerResult {
  error: ShallowRef<string | null>;
  markerStates: ComputedRef<MarkerState[]>;
  trees: ShallowRef<StreetTree[] | null>;
  species: ShallowRef<string[] | null>;
  isLoading: ComputedRef<boolean>;
  /** カメラが止まったら呼ぶ。見えている木に樹種名を付け直す。 */
  relabel: (camera: MapCameraPosition) => void;
}

export function useStreetTreeMarkers(
  dataSource: StreetTreeDataSource,
  onMarkerClick: (marker: MarkerState) => void,
  /** 開いた直後の位置。web の地図は開いたときにカメラの停止を知らせないことがある。 */
  currentCamera?: () => MapCameraPosition | null,
): StreetTreeMarkerResult {
  const trees = shallowRef<StreetTree[] | null>(null);
  const species = shallowRef<string[] | null>(null);
  const icons = shallowRef<ImageIcon[] | null>(null);
  const error = shallowRef<string | null>(null);

  watch(() => dataSource, (source, _previous, onCleanup) => {
    let active = true;
    onCleanup(() => { active = false; });
    source.load().then(data => {
      if (!active) return;
      trees.value = data.trees;
      species.value = data.species;
      icons.value = createSpeciesIcons(data.species.length, DOT_SIZE);
    }).catch(reason => {
      if (active) error.value = String(reason);
    });
  }, { immediate: true });

  const markerStates = computed(() =>
    (trees.value ?? []).map((tree, index) =>
      createMarkerState({
        id: String(index),
        position: createGeoPoint({ latitude: tree.latitude, longitude: tree.longitude }),
        extra: tree,
        icon: icons.value?.[tree.speciesIndex] ?? null,
        onClick: onMarkerClick,
      })),
  );

  // 付けているラベル（木の添字 -> 向き）と、道路ごとの前回の向き。
  let labelled = new Map<number, LabelSide>();
  const roadSides = new Map<string, LabelSide>();
  let labelIcons = new Map<string, ImageIcon>();
  // カメラは木を読み終える前に止まる。そのときの位置を覚えておき、読み終えたら付ける。
  let lastCamera: MapCameraPosition | null = null;

  /**
   * 見えている木のうち、どれにどちら向きのラベルを付けるかを決め直し、変わった木だけ
   * アイコンを差し替える（`MarkerState.icon` をその場で書き換える）。android-sdk の
   * `StreetTreeViewModel.onCameraMoveEnd` と同じ。
   */
  const relabel = (camera: MapCameraPosition) => {
    lastCamera = camera;
    const currentTrees = trees.value;
    const currentIcons = icons.value;
    const states = markerStates.value;
    if (!currentTrees || !currentIcons || states.length !== currentTrees.length) return;
    let sides = new Map<number, LabelSide>();
    if (camera.zoom >= LABEL_MIN_ZOOM) {
      const bounds = camera.visibleRegion?.bounds ?? aroundCenter(camera);
      sides = chooseLabels({
        trees: currentTrees,
        bounds,
        zoom: camera.zoom,
        scale: LABEL_ICON_SCALE,
        dotSize: DOT_SIZE,
        gap: LABEL_OUTLINE_PX,
        labelSize,
        previousSides: roadSides,
      });
      for (const [index, side] of sides) roadSides.set(currentTrees[index].roadName, side);
    }
    for (const index of labelled.keys()) {
      if (!sides.has(index)) states[index].icon = currentIcons[currentTrees[index].speciesIndex];
    }
    for (const [index, side] of sides) {
      if (labelled.get(index) === side) continue;
      const tree = currentTrees[index];
      const key = `${tree.speciesIndex}/${side}`;
      let icon = labelIcons.get(key);
      if (!icon) {
        icon = labelledIcon(currentIcons[tree.speciesIndex], tree.species, side);
        labelIcons.set(key, icon);
      }
      states[index].icon = icon;
    }
    labelled = sides;
  };

  // React: useEffect(..., [relabel, currentCamera]); relabel changes with the marker states.
  watch(markerStates, () => {
    labelled = new Map();
    labelIcons = new Map();
    const camera = lastCamera ?? currentCamera?.();
    if (camera) relabel(camera);
  }, { immediate: true });

  return {
    error,
    markerStates,
    trees,
    species,
    isLoading: computed(() => trees.value === null && error.value === null),
    relabel,
  };
}
