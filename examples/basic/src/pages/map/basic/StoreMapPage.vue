<script setup lang="ts">
import { computed, onBeforeUnmount, shallowRef, watch } from 'vue';
import {
  ImageDefaultIcon,
  createGeoPoint,
  createMarkerState,
  type MapDesignTypeInterface,
  type MapViewStateInterface,
  type MarkerState,
} from '@mapconductor/js-sdk-core';
import { InfoBubble, Markers } from '@mapconductor/js-sdk-vue';
import { STORES, type StoreInfo } from '../../../data/storeData';
import MapViewContainer from '../../../MapViewContainer.vue';
import StoreInfoView from './StoreInfoView.vue';
import LoadingOverlay from '../../../components/LoadingOverlay.vue';
import { useLoadingOverlay } from '../../../components/useLoadingOverlay';

const INIT_CAMERA = { lat: 21.382314, lng: -157.933097, zoom: 10 };

const STORE_ICON_URLS: Record<string, string> = {
  coffee_bean: `${import.meta.env.BASE_URL}store-icons/coffee_bean.webp`,
  honolulu_coffee: `${import.meta.env.BASE_URL}store-icons/honolulu_coffee.webp`,
  coffee_extra: `${import.meta.env.BASE_URL}store-icons/coffee_extra.webp`,
  starbucks: `${import.meta.env.BASE_URL}store-icons/starbucks.webp`,
};

const loading = useLoadingOverlay();
// Gets the mapViewState for controll map view.
const mapViewState = shallowRef<MapViewStateInterface<MapDesignTypeInterface<unknown>> | null>(null);
// Holds the selected marker state.
const selectedMarker = shallowRef<MarkerState | null>(null);
// Holds icon images.
const storeImages = shallowRef<Record<string, HTMLImageElement>>({});

watch(mapViewState, () => {
  selectedMarker.value = null;
});

// (1) Loads icon image files
let cancelled = false;
Promise.all(
  Object.entries(STORE_ICON_URLS).map(([key, url]) =>
    new Promise<[string, HTMLImageElement]>((resolve, reject) => {
      const img = new Image();
      img.onload = () => resolve([key, img]);
      img.onerror = () => reject(new Error(`Failed to load icon: ${url}`));
      img.src = url;
    }),
  ),
)
  .then(results => {
    if (!cancelled) storeImages.value = Object.fromEntries(results);
  })
  .catch(err => console.error('Failed to preload store icons', err));
onBeforeUnmount(() => { cancelled = true; });

// (2) Creates marker states for POIs (coffee stores).
const markers = computed(() =>
  STORES.map(({ lat, lng, ...info }) => {
    const img = storeImages.value[info.store] ?? storeImages.value['starbucks'];
    return createMarkerState({
      position: createGeoPoint({ latitude: lat, longitude: lng }),
      extra: info,
      icon: img ? new ImageDefaultIcon({ backgroundImage: img }) : null,
      clickable: true,
      draggable: true,
      onClick: (state: MarkerState) => {
        console.log('clicked', state);
        selectedMarker.value = state;
      },
    });
  }),
);
</script>

<template>
  <MapViewContainer
    :initial-camera="INIT_CAMERA"
    @state-ready="state => (mapViewState = state)"
    @map-click="selectedMarker = null"
  >
    <Markers :states="markers" v-bind="loading.bind('markers')" />
    <LoadingOverlay :visible="loading.active" />
    <InfoBubble v-if="selectedMarker" :marker="selectedMarker" bubble-color="#ffffff">
      <StoreInfoView :info="selectedMarker.extra as StoreInfo" />
    </InfoBubble>
  </MapViewContainer>
</template>
