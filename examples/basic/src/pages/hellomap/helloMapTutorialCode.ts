// The Hello Map tutorial's code samples, kept out of the .vue file: Vite's
// dependency scan reads `.vue` script blocks loosely and took the import lines
// inside these template literals for real imports (react-for-maplibre,
// js-sdk-react), so it skipped dependency pre-bundling altogether and every
// first load of a dependency hit "504 Outdated Optimize Dep". A .ts file is
// parsed properly. Text unchanged from the React example.

import type { Phrase } from '../../samples/sampleRegistry';

type Translate = (phrase: Phrase) => string;

export const STEP1_CODE = `npm create vite@latest hello-map -- --template react-ts
cd hello-map
npm install
npm run dev`;

export const STEP2_CODE = `npm install @mapconductor/react-for-maplibre`;

export const STEP3_CODE = `import {
  MapLibreDesign,
  MapLibreMapView,
  useMapLibreViewState,
} from '@mapconductor/react-for-maplibre';
import '@mapconductor/react-for-maplibre/style.css';
import { createGeoPoint, createMapCameraPosition } from '@mapconductor/js-sdk-core';

const TOKYO = createGeoPoint({ latitude: 35.6812, longitude: 139.7671 });
const INITIAL_CAMERA = createMapCameraPosition({ position: TOKYO, zoom: 14 });

export default function App() {
  const mapViewState = useMapLibreViewState({
    mapDesignType: MapLibreDesign.OsmBright,
    cameraPosition: INITIAL_CAMERA,
  });

  return (
    <div style={{ width: '100vw', height: '100vh' }}>
      <MapLibreMapView state={mapViewState} />
    </div>
  );
}`;

export const step4Code = (t: Translate) => `import { useMemo } from 'react';
import { createMarkerState } from '@mapconductor/js-sdk-core';
import { Marker } from '@mapconductor/js-sdk-react';

// ${t(
  {
    en: '...inside App...',
    ja: '...App の中...',
    'es-419': '...dentro de App...',
    de: '...innerhalb von App...',
    th: '...ภายใน App...',
    hi: '...App के अंदर...',
  },
)}
const marker = useMemo(
  () => createMarkerState({ id: 'hello', position: TOKYO }),
  [],
);

// ${t(
  {
    en: '...inside return...',
    ja: '...return の中...',
    'es-419': '...dentro de return...',
    de: '...innerhalb von return...',
    th: '...ภายใน return...',
    hi: '...return के अंदर...',
  },
)}
<MapLibreMapView state={mapViewState}>
  <Marker state={marker} />
</MapLibreMapView>`;

export const STEP5_CODE = `import { useMemo, useState } from 'react';
import {
  MapLibreDesign,
  MapLibreMapView,
  useMapLibreViewState,
} from '@mapconductor/react-for-maplibre';
import '@mapconductor/react-for-maplibre/style.css';
import {
  createGeoPoint,
  createMapCameraPosition,
  createMarkerState,
} from '@mapconductor/js-sdk-core';
import { InfoBubble, Marker } from '@mapconductor/js-sdk-react';

const TOKYO = createGeoPoint({ latitude: 35.6812, longitude: 139.7671 });
const INITIAL_CAMERA = createMapCameraPosition({ position: TOKYO, zoom: 14 });

export default function App() {
  const mapViewState = useMapLibreViewState({
    mapDesignType: MapLibreDesign.OsmBright,
    cameraPosition: INITIAL_CAMERA,
  });

  const [selected, setSelected] = useState(false);

  const marker = useMemo(
    () => createMarkerState({
      id: 'hello',
      position: TOKYO,
      onClick: () => setSelected(true),
    }),
    [],
  );

  return (
    <div style={{ width: '100vw', height: '100vh' }}>
      <MapLibreMapView state={mapViewState} onMapClick={() => setSelected(false)}>
        <Marker state={marker} />
        {selected && (
          <InfoBubble marker={marker}>
            <div style={{ padding: '8px 12px', fontWeight: 600 }}>
              Hello, MapConductor
            </div>
          </InfoBubble>
        )}
      </MapLibreMapView>
    </div>
  );
}`;

