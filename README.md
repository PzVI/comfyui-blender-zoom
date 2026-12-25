# ComfyUI-BlenderZoom 🔍

Zoom the ComfyUI canvas **like in Blender**:  
hold `Ctrl` + the **middle mouse button** and move the mouse — the canvas zooms smoothly toward your cursor.

> Works with ComfyUI 0.50+ (the new @comfyorg/litegraph frontend) and is compatible with older versions.

## ✨ Features

- **Ctrl + middle mouse button + drag** — smooth exponential zoom anchored at the cursor (the point under the mouse stays in place), just like Blender;
- Move up to zoom in, down to zoom out;
- No conflict with the default pan (middle button without Ctrl) or node selection;
- Pure JS extension: **adds no nodes**, doesn't touch your workflows, installs in seconds.

## 📦 Installation

### Via ComfyUI Manager
Search for `ComfyUI-BlenderZoom` in the Manager and install (after the index is updated).

### Manually
```bash
cd ComfyUI/custom_nodes
git clone https://github.com/PzVI/ComfyUI-BlenderZoom.git
```

Then **fully restart ComfyUI** and hard-refresh the browser page (`Ctrl+Shift+R`).

## 🎮 Usage

| Action | Shortcut |
|---|---|
| **Zoom toward cursor** | `Ctrl` + hold middle mouse button + move mouse (up ≈ zoom in) |
| Pan | middle mouse button (default) |
| Wheel zoom | mouse wheel (default) |

While zooming, the cursor changes to a magnifier, and this message appears in the browser console (F12):
`[BlenderZoom] activated: Ctrl + middle mouse button + drag = zoom`

## ⚙️ Configuration

Options are at the top of `js/blender_zoom.js`:

```js
const ZOOM_SPEED = 0.004; // zoom speed (higher = faster)
const POLL_MS    = 250;   // canvas lookup interval on startup
const MAX_WAIT   = 60000; // canvas wait timeout in ms
```

## 🔧 How it works

In the new ComfyUI frontend, litegraph attaches its `pointerdown` handlers **before** third-party extensions load, so a regular event listener can't intercept the middle button — panning starts first. This extension swaps out litegraph's own callback (`canvas._mousedown_callback`): on `Ctrl + middle button` the event is consumed before litegraph processes it, and zooming is done with the built-in `ds.changeDeltaScale()` method anchored at the cursor position.

## 📋 Requirements

- ComfyUI 0.50+ (tested on frontend 1.62.x)
- No Python dependencies

## 📄 License

[MIT](LICENSE)

---

If you find this extension useful, a ⭐ for the repo is appreciated: [github.com/PzVI/ComfyUI-BlenderZoom](https://github.com/PzVI/ComfyUI-BlenderZoom)
