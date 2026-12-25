# Solar System AR Tour (WebAR)

Computer Class No. 2, "Multimedia Systems Software. Part 2. XR Applications".
Emre Şahin, KP-34, Kyiv 2026.

A WebAR application with three AR scenes. Each scene opens when the phone camera
recognises one of three tour cards (marker images):

| Marker | Scene | 3D objects | Multimedia | Animation / interaction |
|---|---|---|---|---|
| 01 The Sun | Stop 1 | textured Sun, glow, orbit ring with a small Earth | narration (mp3), 3D text, facts | Sun rotates, glow pulses, Earth orbits; tap the Sun → solar flare |
| 02 The Earth | Stop 2 | Earth, cloud layer, Moon | narration, 3D text, facts | Earth and clouds rotate, Moon orbits; tap Earth → clouds on/off, tap Moon → Moon fact |
| 03 Mars | Stop 3 | NASA Mars model, NASA Perseverance rover model, ground | narration, 3D text, facts | Mars and rover rotate; tap the rover → it drives |

The three stops form one tour: the top bar shows which stops were visited, and a
message appears when all three are done. "Next fact" and "Narration" buttons work
in every scene.

## Run

The camera needs HTTPS (or `localhost`).

- Local test with a webcam: `npx serve .` in this folder, open `http://localhost:3000`,
  and show the marker images (folder `../markers`) to the webcam on a phone screen or printed.
- Phone: open the published HTTPS address and point the camera at the cards.

## Files

```
index.html        A-Frame scene: three mindar-image-target entities, assets, HUD
app.js            fit-size component, facts, narration, found/lost events, taps
style.css         start screen and HUD
targets.mind      compiled image targets (marker 01 = index 0, 02 = 1, 03 = 2)
assets/           textures, glTF models, narration audio
```

## Technologies

- A-Frame 1.5.0 (three.js based WebXR framework), MIT licence
- MindAR 1.2.5 image tracking, MIT licence
- gltf-transform 4 (model optimisation), Playwright (tests)

## Sources and licences of assets

| Asset | Source | Licence |
|---|---|---|
| Sun, Earth, clouds, Moon, Mars textures (2k) | Solar System Scope, https://www.solarsystemscope.com/textures/ | CC BY 4.0 (based on NASA data) |
| Mars 3D model (`mars.glb`) | NASA, https://science.nasa.gov/resource/planet-mars-3d-model/ | NASA media usage guidelines (not copyrighted, educational use allowed) |
| Perseverance rover 3D model (`perseverance.glb`) | NASA, https://science.nasa.gov/resource/mars-perseverance-rover-3d-model/ | NASA media usage guidelines |
| Narration audio | generated with Windows speech synthesis (Microsoft Zira voice) from my own text | own work |
| Marker cards | designed by me (card.html) from the textures above | own work + CC BY 4.0 textures |

Models were reduced with gltf-transform (WebP textures, quantisation, simplification):
Perseverance 11.7 MB → 3.7 MB, Mars 4.0 MB → 0.26 MB.
