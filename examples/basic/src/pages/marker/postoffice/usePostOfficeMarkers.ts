import { computed, shallowRef, toValue, watch, type ComputedRef, type MaybeRefOrGetter, type ShallowRef } from 'vue';
import {
  ImageIcon,
  createGeoPoint,
  createMarkerState,
  type MarkerState,
} from '@mapconductor/js-sdk-core';
import type { PostOfficeDataSource, PostOfficeRecord } from './postOfficeData';

// The React example's usePostOfficeMarkers.ts as a composable: useState →
// shallowRef, useMemo → computed, useEffect → watch(..., { immediate: true }).

export interface PostOfficeExtra {
  name: string;
  address: string;
}

interface PostOfficeMarkerResult {
  error: ShallowRef<string | null>;
  markerStates: ComputedRef<MarkerState[]>;
  records: ShallowRef<PostOfficeRecord[] | null>;
  clusterImage: ShallowRef<HTMLImageElement | null>;
}

export function usePostOfficeMarkers(
  dataSource: MaybeRefOrGetter<PostOfficeDataSource>,
  includeClusterImage: boolean,
  onMarkerClick: (marker: MarkerState) => void,
  iconScale = 1,
): PostOfficeMarkerResult {
  const records = shallowRef<PostOfficeRecord[] | null>(null);
  const icon = shallowRef<ImageIcon | null>(null);
  const clusterImage = shallowRef<HTMLImageElement | null>(null);
  const error = shallowRef<string | null>(null);
  watch(() => toValue(dataSource), (source, _previous, onCleanup) => {
    let active = true;
    onCleanup(() => { active = false; });
    source.load(includeClusterImage).then(assets => {
      if (!active) return;
      records.value = assets.records;
      icon.value = new ImageIcon(assets.markerImageUrl, { scale: iconScale });
      clusterImage.value = assets.clusterImage ?? null;
    }).catch(reason => {
      if (active) error.value = String(reason);
    });
  }, { immediate: true });

  // #region markerStates
  const markerStates = computed(() =>
    (records.value ?? []).map(([latitude, longitude, name, address], index) =>
      createMarkerState({
        id: `po-${index}`,
        position: createGeoPoint({ latitude, longitude }),
        extra: { name, address } satisfies PostOfficeExtra,
        icon: icon.value,
        onClick: onMarkerClick,
      })),
  );
  // #endregion markerStates

  return { error, markerStates, records, clusterImage };
}
