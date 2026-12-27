# Portfolio of Muhammad Daffa Fadlurrahman

Personal site built with React, Vite and three.js, live at [daffa12777.github.io/portodf](https://daffa12777.github.io/portodf/). Every push to `main` deploys it through GitHub Actions.

## Run locally

```bash
npm install
npm run dev
```

`npm run build` creates the production site in `dist/`, and `npm run lint` checks the code.

## Where things are

| To change | Edit |
| --- | --- |
| Links, smaller projects, photos and captions, roles, certificates | `src/data.js` |
| The four large projects | `src/components/Work.jsx` |
| Photos and video files | `public/photos/`, `public/video/` |
| CV | Replace `public/CV-Muhammad-Daffa-Fadlurrahman.pdf`, keeping the file name |
| 3D fibre-optic cable in the hero | `src/three/cable.js` |
| Sea around the cable (sand, reef, fish, light) | `src/three/sea.js` |
| Water, light and reflections shared by both scenes | `src/three/kit.js` |
| HMAC simulation | `src/hmac.js` (checks), `src/three/verify.js` (3D), `src/components/HmacDemo.jsx` |
| Animation of one federated training round (Remotion) | `src/components/FederatedFilm.jsx` |
| Technology logos, childhood game icons | `src/icons.jsx`, `src/components/PixelIcon.jsx` |
| Then and now section | `src/components/Eras.jsx` |
| Scroll entrances, pause button, calmer mode | `src/motion.js` |
| Colours and layout | `src/index.css` |

The 3D scenes pause when they are off screen and lower their resolution on slow devices. When a device has no WebGL or is still too slow, recorded films of the same scenes play instead (`public/video/cable.mp4`, `hmac-*.mp4`). Visitors who ask their system for less motion get a calmer version that still moves. Add `?3d` to the address to force the live scenes.

The contact form sends email through [Web3Forms](https://web3forms.com). Logos come from [Simple Icons](https://simpleicons.org) and belong to their owners.
