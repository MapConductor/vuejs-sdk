# MapConductor Vue.js SDK

Vue 3 bindings for MapConductor: one API for markers, shapes, info bubbles
and layers across map providers. The counterpart of
[react-sdk](https://github.com/MapConductor/react-sdk).

```
js-sdk-core/       shared core (same as react-sdk)
js-sdk-vue/        Vue components and composables (counterpart of js-sdk-react)
js-for-<provider>/   provider core, shared with react-for-<provider>
vue-for-<provider>/  map view for Vue
examples/basic/    Vite + Vue example
```

Each package is a git submodule.

```shell
git clone --recurse-submodules git@github.com:MapConductor/vuejs-sdk.git
cd vuejs-sdk
npm install
npm run dev          # builds the packages, then serves examples/basic on :5174
```

Providers: ArcGIS, Azure Maps, Cesium, deck.gl, Google Maps, HERE, Leaflet,
Longdo Map, Mapbox, MapKit JS, MapLibre, Mappls, MapTiler, OpenLayers and TomTom.
`examples/basic` has one page per provider (`?provider=<id>`); API keys go in
`examples/basic/.env` (see `.env.example`). The plan and progress of the port are in
[VUE_PORT.md](./VUE_PORT.md) (Japanese).
