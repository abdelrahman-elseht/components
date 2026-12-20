# Location Picker: real map, two versions to compare

Two versions of the same picker, on a real map around the user's location. Both ask the browser for the location, centre the map there, and look up the street under the pin. Both keep the look, the pin, the lift and land, the status texts and the Confirm states of the KokonutUI "Location Picker" (https://kokonutui.com/docs/inputs/location-picker, MIT). The reference source is in `../original/kokonut-location-picker.tsx`.

## The two files

- `location-picker-openfreemap.html`: **OpenFreeMap vector map drawn with MapLibre GL JS 4.7.1** (loaded from unpkg). No API key. Light and dark styles from OpenFreeMap. Heavier: MapLibre's script is 803,086 bytes raw and 212,058 bytes gzip (measured from the CDN file). Map gestures (drag, pinch, arrows, double tap off) come from MapLibre.
- `location-picker-esri.html`: **Esri World Street Map raster tiles** drawn with plain HTML and CSS, the same tile code as the earlier versions. No API key, no library. Lighter. Dark mode inverts the tiles, because this layer has no dark style.

- `location-picker-esri.min.html`: the Esri version with its CSS and JS minified by esbuild 0.24.0. **22,392 bytes raw, 8,070 bytes gzip, 6,990 bytes brotli** (raw is above the 20 KB target; gzip and brotli are well under it). The readable `location-picker-esri.html` is the same code before minifying; read that one when you need to see what the code does.

## Place search

Both real-map files should get a search box above the Confirm button. The Esri version has one now:

- Type a place or street name in Arabic or English. After 2 letters, the search runs 250 ms after you stop typing.
- Results come from Photon (`photon.komoot.io`), which handles misspellings (for example "tahrir sqaure" finds Tahrir Square, Cairo). It asks for 15 matches and the page shows the 5 nearest to your location, with the distance next to each one.
- A place only shows up if it is in OpenStreetMap. If a street is missing, add it at openstreetmap.org (free account), and it will appear after the next Photon data update. Until then, drag the map to the spot and tap it.
- Pick a result with the mouse, or with the arrow keys and Enter. The pin glides to that place and the address is set from the result.
- Escape closes the list.

Both files are single HTML files. Open them through a local server (see below), not by double-clicking.

## How to test

```powershell
npx --yes serve "F:\projects\components\location-picker\final"
```

Then open the address it prints and try `/location-picker-openfreemap.html` and `/location-picker-esri.html`. Allow location when the browser asks. You need an internet connection.

## Privacy

- Your location is read in the browser and is not stored by these files.
- The map requests tiles from OpenFreeMap or from Esri. Those requests show which area you are looking at.
- Each time you set a pickup, its coordinates go to `nominatim.openstreetmap.org` to get the street name.
- When you type in the search box, the text you type and your location (if known) go to `photon.komoot.io`.
- Confirm passes the pickup to your page only.

## Usage

Any element with `data-location-picker` is mounted on load. Script API: `LocationPicker.mountAll(scope?)` and `LocationPicker.mount(rootEl, { onConfirm })`. `onConfirm` and the bubbling `pickupconfirm` event receive `{ address, lat, lng }`.

## Checked so far (no browser run)

- Both scripts parse, and every class used in the markup has a style rule.
- In a DOM emulator (happy-dom, not a real browser), the source and the minified Esri file both: start in the denied state, reach the ready state with a mocked location, and run the search (mocked Photon response) without errors. The search result sets the pickup and enables Confirm.
- The MapLibre 4.7.1 files and the OpenFreeMap `liberty` and `dark` style URLs return 200.
- The Esri tile URL returns 200 for a sample tile at zoom 18 near Cairo (`/tile/{z}/{y}/{x}` order).
- The Wikimedia Maps version showed no tiles in your browser, so it was moved to `../original/previous-version/location-picker-wikimedia.html`.

## Not verified yet

- Neither map has been loaded in a browser. The first thing to check is whether the map shows at all, then the address and the walk time.
- No benchmark has been run. Load time, memory and frame rate for the two versions are still to be measured.

## Production notes

- OpenFreeMap says its public instance has no limits on views and requests, but it caps bulk downloads. Check its terms before a commercial launch.
- Esri's keyless `server.arcgisonline.com` endpoints may be retired. A third-party source says Esri is moving Leaflet apps to an authenticated service, and I could not confirm that from Esri's own pages.
- Nominatim allows about one request per second. Repeated lookups are cached per coordinate.
- Photon is a free service run by Komoot. Check its usage terms before a commercial launch, and consider hosting your own instance if traffic grows.
