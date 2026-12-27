# Gatify landing page

The public website for Gatify: a working demo of the app beside a 3D housing society, followed by the waitlist.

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
| `src/society` | The 3D society: buildings, gate, vehicles, court, camera |
| `src/demo` | The shared demo state. `state.ts` works like a small service class: every tap is an action, and one method decides the new state |
| `src/sections` | Everything below the 3D demo |
| `src/layout` | Header, footer, legal page layout |
| `model` | The Python scripts that build the 3D society and calculate its light |

## How a tap changes the society

1. A button in `src/phone` sends an action, for example `letIn`.
2. `src/demo/state.ts` returns the new state.
3. The phone, the 3D society and the committee table all read that same state, so they change together.

## Changing the 3D model

The site only needs the finished files in `src/society/assets`. To change a building, edit `model/society.py` and follow `model/README.md`.

## Waitlist

The form opens the visitor's own email app with a message to hello@gatify.in. Nothing is stored by the site.
