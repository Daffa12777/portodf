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
| Water, light and reflections shared by both scenes | `src/three/kit.js` |
| HMAC simulation | `src/hmac.js` (checks), `src/three/verify.js` (3D), `src/components/HmacDemo.jsx` |
| Colours and layout | `src/index.css` |

The 3D scenes pause when they are off screen, lower their resolution on slow devices, stay still for visitors who prefer reduced motion, and fall back to an image when WebGL is not available. The contact form sends email through [Web3Forms](https://web3forms.com).
