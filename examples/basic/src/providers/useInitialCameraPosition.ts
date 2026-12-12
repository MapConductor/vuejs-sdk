import { computed, toValue, type ComputedRef, type MaybeRefOrGetter } from 'vue';
import { createGeoPoint, createMapCameraPosition, type MapCameraPosition } from '@mapconductor/js-sdk-core';
import type { InitialCamera } from '../common';

// The React example's useInitialCameraPosition: the same camera, recomputed only
// when one of the five numbers changes (React's useMemo deps).
export function useInitialCameraPosition(initialCamera: MaybeRefOrGetter<InitialCamera>): ComputedRef<MapCameraPosition> {
  const key = computed(() => {
    const camera = toValue(initialCamera);
    return [camera.lat, camera.lng, camera.zoom, camera.bearing ?? 0, camera.tilt ?? 0].join(':');
  });
  // Reads only the key, so a new object with the same numbers keeps the camera.
  return computed(() => {
    const [lat, lng, zoom, bearing, tilt] = key.value.split(':').map(Number);
    return createMapCameraPosition({
      position: createGeoPoint({ latitude: lat, longitude: lng }),
      zoom,
      bearing,
      tilt,
    });
  });
}
