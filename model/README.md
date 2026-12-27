# The 3D society

These scripts build the society and calculate how light falls on it. The website itself never runs them. It only loads the finished files in `src/society/assets`.

| File | What it does |
|---|---|
| `society.py` | Where every building, tree, road and lamp stands. Change the design here |
| `kit.py` | Small helpers for boxes, columns and flat shapes |
| `movers.py` | The van, car, scooter, gate and players |
| `bake.py` | Calculates the light with Blender |
| `pack.py` | Turns the results into images and plain data |
| `glb.mjs` | Compresses everything into the files the site loads |

## Run it

You need Python with `bpy`, `numpy` and `pillow`, and in this folder `npm install @gltf-transform/core @gltf-transform/functions @gltf-transform/extensions meshoptimizer sharp`.

```
python movers.py
python bake.py bake 2048 56 bk base,court,lamp
python pack.py
node glb.mjs ../src/society/assets
```

The light step takes about ten minutes. Afterwards copy `raw/scene.json` to `src/society/assets`.
