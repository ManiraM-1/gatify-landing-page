# Gatify landing page

The public website for Gatify: a working demo of the app beside a 3D housing society, followed by questions and the waitlist.

## Run it

You need Node.js 20 or newer.

```
npm install
npm run dev
```

Open http://localhost:8080. `npm run build` checks the types and writes the finished site to `dist`.

## Where things are

| Folder | What it holds |
|---|---|
| `src/pages` | One file per address: home, privacy, terms, not found |
| `src/story` | The top of the page: scrolling, chapter text, layout. Edit the words in `chapters.ts` |
| `src/phone` | The resident app screens inside the phone |
| `src/film` | The laptop demo: the rendered camera move, Let in, the court lights, the players and the lamp posts drawn in front. The films are in `public/film` |
| `src/society` | The 3D society: buildings, gate, vehicles, court, camera |
| `src/society/shaders` | The small programs that run on the graphics card and decide the colour of every point |
| `src/demo` | The shared demo state. `state.ts` works like a small service class: every tap is an action, and one method decides the new state |
| `src/sections` | Everything below the 3D demo |
| `src/layout` | Header, footer, legal page layout |
| `model` | The Python scripts that build the 3D society and calculate its light |

## How a tap changes the society

1. A button in `src/phone` sends an action, for example `letIn`.
2. `src/demo/state.ts` returns the new state.
3. The phone, the 3D society and the committee table all read that same state, so they change together.

## How the 3D scene stays smooth

`src/society/quality.ts` measures how long frames take. If the device is slow, it steps down one level: lower resolution first, then no reflections and no blur. To see one level on any device, add `?quality=full`, `balanced`, `light` or `smallest` to the address.

| Effect | Where |
|---|---|
| Grain in grass, asphalt, walls and paving, and how rough each surface is | `noiseTexture.ts`, `shaders/building.ts` |
| Evening sky, seen in glass, cars and wet asphalt | `assets/sky.webp`, `skyFrom` in `shaders/common.ts` |
| Shadows, darker corners, light through leaves | Calculated ahead of time by `model/bake.py` |
| Reflections on the pool, road and courts | `SceneRenderer.tsx`, `mirrorAt` in `shaders/common.ts` |
| Beams under the lamps | `LightShafts.tsx` |
| Blur far from the subject | `shaders/finish.ts`, `keep` in `src/story/chapters.ts` |
| Final colours | `grade` in `shaders/common.ts` |

## Changing the 3D model

The site only needs the finished files in `src/society/assets`. To change a building, edit `model/society.py` and follow `model/README.md`.

## Waitlist

The waitlist is closed for now, because there is no public contact address yet. While `CONTACT_EMAIL` in `src/contact.ts` is empty, no email link shows, and the page says the waitlist isn't open and asks for nothing.

To open it, put the public address in `CONTACT_EMAIL`. The email links, the form on laptop and phone, and the matching parts of the privacy and terms pages come back. The form opens the visitor's own email app with the message ready. The site itself stores nothing.
