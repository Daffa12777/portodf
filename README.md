# Portfolio of Muhammad Daffa Fadlurrahman

Personal site built with React and Vite, live at [daffa12777.github.io/portodf](https://daffa12777.github.io/portodf/). Every push to `main` deploys it through GitHub Actions.

## Run locally

```bash
npm install
npm run dev
```

`npm run build` creates the production site in `dist/`, and `npm run lint` checks the code.

## Update the content

| To change | Edit |
| --- | --- |
| Projects, roles, organizations, certificates, skills, links | `src/data.js` |
| The two featured projects | `src/components/Work.jsx` |
| Lab photos and captions | `src/components/Lab.jsx`, images in `public/photos/` |
| CV | Replace `public/CV-Muhammad-Daffa-Fadlurrahman.pdf`, keeping the file name |
| Colours and layout | `src/index.css` |

The contact form sends email through [Web3Forms](https://web3forms.com).
