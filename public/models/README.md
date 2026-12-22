# Araanto 3D Models (`.glb`) Drop-In Folder

Drop your Draco-compressed photorealistic `.glb` models here (target `2–4 MB` each for smooth 60fps on mobile):

| Filename | Used In | Description |
|---|---|---|
| `ai-board.glb` | Chapter 01 · AI Digital Board | Sculpted metallic 4K interactive flat panel with bezel, speakers, ports & VESA rear |
| `smart-lock.glb` | Chapter 02 · Smart Lock | Fingerprint + PIN + RFID metallic smart lock with handle & steel deadbolt |
| `showroom.glb` | Optional Hero Gallery | Enclosed architectural showroom arches & floor |

## Export Tips (from Blender)
1. Apply all transforms (`Ctrl + A → All Transforms`).
2. Origin at center of object (`Object → Set Origin → Geometry to Origin`).
3. Format: **glTF Binary (`.glb`)**, enable **Compression (Draco)** and **Include → Materials**.
4. Once placed here, `<GlbViewer modelUrl="/models/ai-board.glb" />` loads it automatically with procedural HDRI reflections (`PMREMGenerator`) and 360° drag-to-rotate!
