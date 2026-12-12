<script setup lang="ts">
import { createGeoPoint, createMapCameraPosition } from '@mapconductor/js-sdk-core';
import { DeckGLDesign, DeckGLMapView, useDeckGLMapViewState } from '@mapconductor/vue-for-deckgl';
import Demo from '../components/Demo.vue';

const state = useDeckGLMapViewState({
  mapDesignType: DeckGLDesign.Standard,
  cameraPosition: createMapCameraPosition({
    position: createGeoPoint({ latitude: 35.681, longitude: 139.767 }),
    zoom: 12,
  }),
});
// CARTO's Light / Dark tiles carry an "API key required" watermark (the React
// example shows the same), so Satellite comes second.
const designs = {
  Standard: DeckGLDesign.Standard,
  Satellite: DeckGLDesign.Satellite,
  Light: DeckGLDesign.Light,
  Dark: DeckGLDesign.Dark,
  None: DeckGLDesign.None,
};
</script>

<template>
  <Demo title="deck.gl" :map-view="DeckGLMapView" :state="state" :designs="designs" />
</template>
