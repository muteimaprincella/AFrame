# Aurelia Cove

## Open the fixed version

Extract the ZIP first, then open `AFrameExams/index.html` in Edge or Chrome.
The main page now embeds its styles, scripts, textures and sculpture. If local
file viewing is restricted, run `start.cmd` and open http://localhost:8000/.
The separate editable scene shell is `index-source.html`.

An interactive coastal resort built with A-Frame 1.6.0. The experience includes a welcome pavilion, furnished guest villas, a dining terrace, an animated pool and a sculpture garden.

## Run locally

From the `AFrameExams` folder, start a static HTTP server:

```sh
python -m http.server 8000
```

Open `http://localhost:8000/`. On Windows, `start.cmd` can start the server if Python is installed. Opening the HTML file directly can prevent the GLB and textures from loading.

## Explore

- Select a destination in the bottom navigation to jump to its viewpoint.
- Select a floating gold marker in the scene to visit its facility.
- Use WASD or arrow keys to move and drag to look around.
- Select **Golden hour** to switch to the evening lighting preset.
- Select **Enter VR** on a compatible browser and headset. Immersive WebXR requires a supported secure context such as HTTPS. Controller support depends on the device.

## Project files

| Path | Purpose |
| --- | --- |
| `index.html` | Self-contained main page |
| `index-source.html` | Editable scene shell with separate asset references |
| `css/resort.css` | Responsive visual design |
| `js/components.js` | A-Frame components for hotspots, foliage and water |
| `js/resort.js` | Scene construction, navigation and lighting controls |
| `assets/` | Original WebP textures and bronze sculpture GLB |
| `vendor/` | A-Frame runtime and MIT licence |
| `tools/` | Original texture and sculpture generation scripts |
| `docs/` | Project documentation PDF |

## Hosting and submission

1. Copy the contents of `AFrameExams` to the `AFrameExams` directory on your assigned personal web space.
2. Open your assigned URL ending in `/AFrameExams/`. Use HTTPS where available.
3. Verify that the scene loads, each destination opens, and the lighting toggle works.
4. Submit the ZIP containing the `AFrameExams` folder, the actual hosted URL and the project report PDF through your course submission channel.

The hosted URL depends on your assigned subdomain. No public deployment has been made by this package.

## Original assets and acknowledgements

The resort layout, procedural models, interface icons, signs, textures and bronze sculpture were created for this project. The scene uses system fonts. A-Frame 1.6.0 is by the A-Frame contributors and is distributed under the MIT licence included in `vendor/AFRAME-LICENSE.txt`. Project references are available at https://aframe.io/ and https://github.com/aframevr/aframe.

## Regenerate assets

The optional scripts in `tools/` require Python 3. The texture script also requires Pillow. From the project root, run:

```sh
python tools/make_textures.py
python tools/make_model.py
```

The generated assets are already included, so regeneration is unnecessary for running or hosting the resort.

## Demonstration notes

Start at Reception, visit Guest villas and Dining, select Pool to show the animated water, and select Garden to inspect the GLB sculpture. Switch to Evening to show the lighting change. Explain the custom components in `js/components.js` and the scene construction in `js/resort.js`.

Desktop browser navigation and lighting were checked locally. Physical headset performance and the public hosting URL still need verification on the target devices. Walking currently has no collision detection.
