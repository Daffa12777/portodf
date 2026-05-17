# 🌐 Personal Portfolio — Muhammad Daffa Fadlurrahman

A minimalist, Apple-inspired portfolio website built with **React** and **Vite**. Showcasing machine learning projects, education, and professional experience with a clean, professional design.

![React](https://img.shields.io/badge/React-19.1-61DAFB?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-6.3-646CFF?logo=vite&logoColor=white)
![License](https://img.shields.io/badge/License-MIT-green)

---

## ✨ Features

- **Apple-Inspired Design** — Clean, minimalist aesthetic with subtle animations and glassmorphism effects
- **Dark / Light Mode** — Seamless theme switching with system preference detection
- **Responsive Layout** — Fully responsive across desktop, tablet, and mobile devices
- **Typewriter Effect** — Animated headline text on the hero section
- **Scroll Reveal Animations** — Smooth entrance animations as sections come into view
- **Working Contact Form** — Real email delivery via [Web3Forms](https://web3forms.com) API with loading, success, and error states
- **Custom Favicon** — Branded SVG favicon matching the site's dot identity
- **SEO Optimized** — Proper meta tags, semantic HTML, and accessible markup

---

## 🖥️ Sections

| Section | Description |
|---------|-------------|
| **Hero** | Split layout with profile photo, floating "Available for work" card, typewriter headline, and stats bar |
| **About** | Circular profile photo, English bio, 3 fact cards (University, IMTEKKU, CPS Lab), and skill tags |
| **Skills** | Technical arsenal displayed as clean tag groups — ML, Programming (Python, C), Frameworks, Tools, Telecom |
| **Projects** | 4 featured projects with gradient thumbnails, descriptions, and tech stack chips |
| **Experience** | Education timeline (SD → University) and committee experience |
| **Contact** | Working contact form with real email delivery + social links |

---

## 🛠️ Tech Stack

| Category | Technology |
|----------|------------|
| **Framework** | React 19.1 |
| **Build Tool** | Vite 6.3 |
| **Styling** | Vanilla CSS with CSS Custom Properties |
| **Typography** | Inter (Google Fonts) |
| **Form Backend** | Web3Forms API |
| **Linting** | ESLint |
| **Deployment** | Vercel / Netlify / GitHub Pages |

---

## 📁 Project Structure

```
portodf/
├── public/
│   ├── favicon.svg              # Custom branded SVG favicon
│   ├── profile-photo.png        # Profile photo
│   └── hero-illustration.png    # Hero illustration asset
├── src/
│   ├── components/
│   │   ├── Hero.jsx             # Hero section with photo & floating card
│   │   ├── About.jsx            # About section with bio & fact cards
│   │   ├── Skills.jsx           # Technical skills (tag-based layout)
│   │   ├── Projects.jsx         # Featured ML/AI projects
│   │   ├── Research.jsx         # Education & committee experience
│   │   ├── Contact.jsx          # Working contact form (Web3Forms)
│   │   ├── Navbar.jsx           # Sticky navbar with dot logo
│   │   ├── Footer.jsx           # Footer with social links
│   │   ├── LoadingScreen.jsx    # Animated dot loading screen
│   │   └── CustomCursor.jsx     # Custom cursor (desktop only)
│   ├── hooks/
│   │   ├── useScrollReveal.js   # Intersection Observer scroll animation
│   │   └── useTheme.js          # Dark/light theme toggle hook
│   ├── styles/
│   │   ├── index.css            # Global styles, CSS variables, theming
│   │   ├── hero.css             # Hero + stats section styles
│   │   ├── about.css            # About section styles
│   │   ├── skills.css           # Skills section styles
│   │   ├── projects.css         # Projects section styles
│   │   ├── research.css         # Experience section styles
│   │   ├── contact.css          # Contact form styles
│   │   ├── navbar.css           # Navbar styles
│   │   ├── footer.css           # Footer styles
│   │   ├── loading.css          # Loading screen styles
│   │   └── cursor.css           # Custom cursor styles
│   ├── App.jsx                  # Main app shell
│   └── main.jsx                 # React entry point
├── index.html                   # HTML entry with meta tags & fonts
├── vite.config.js               # Vite configuration
├── package.json                 # Dependencies & scripts
└── README.md                    # This file
```

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** ≥ 18.0
- **npm** ≥ 9.0

### Installation

```bash
# Clone the repository
git clone https://github.com/yourusername/portodf.git
cd portodf

# Install dependencies
npm install

# Start development server
npm run dev
```

The site will be available at `http://localhost:5173`.

### Build for Production

```bash
# Create optimized production build
npm run build

# Preview the production build locally
npm run preview
```

---

## 📧 Contact Form Setup

The contact form uses **Web3Forms** to deliver messages directly to your email — no backend server required.

### How to configure:

1. Go to [web3forms.com](https://web3forms.com)
2. Enter your email address and submit
3. Check your inbox for the **access key**
4. Open `src/components/Contact.jsx` and update the access key:

```jsx
access_key: 'YOUR_ACCESS_KEY_HERE',
```

### Form features:
- ✅ Real email delivery to your inbox
- ✅ Loading spinner while sending
- ✅ Success confirmation (green button)
- ✅ Error handling with retry option
- ✅ Auto-reset after 4 seconds

---

## 🎨 Customization

### Theme Colors

Edit CSS variables in `src/styles/index.css`:

```css
:root {
  --color-accent: #0071E3;        /* Primary accent (light mode) */
  --color-text-primary: #1D1D1F;  /* Main text color */
  --color-bg: #FFFFFF;            /* Background */
}

[data-theme="dark"] {
  --color-accent: #2997FF;        /* Primary accent (dark mode) */
  --color-text-primary: #F5F5F7;  /* Main text color */
  --color-bg: #0A0A0A;            /* Background */
}
```

### Profile Photo

Replace `public/profile-photo.png` with your own photo. The image is used in:
- Hero section (rounded rectangle)
- About section (circular crop)

### Social Links

Update the `href` values in:
- `src/components/Hero.jsx` — Hero social icons
- `src/components/Contact.jsx` — Contact social links
- `src/components/Footer.jsx` — Footer links

---

## 📦 Available Scripts

| Command | Description |
|---------|-------------|
| `npm run dev` | Start development server with HMR |
| `npm run build` | Build for production |
| `npm run preview` | Preview production build locally |
| `npm run lint` | Run ESLint |

---

## 🌍 Deployment

### Vercel (Recommended)

1. Push your code to GitHub
2. Go to [vercel.com](https://vercel.com)
3. Import your repository
4. Vercel auto-detects Vite — click **Deploy**

### Netlify

1. Push your code to GitHub
2. Go to [netlify.com](https://netlify.com)
3. Connect your repository
4. Build command: `npm run build`
5. Publish directory: `dist`

### GitHub Pages

```bash
npm run build
# Deploy the `dist` folder to GitHub Pages
```

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

---

## 👤 Author

**Muhammad Daffa Fadlurrahman**

- 🎓 Telecommunication Engineering — Telkom University
- 🔬 Research Assistant — CPS Laboratory
- 📍 Bandung, Indonesia

---

> Built with ❤️ using React + Vite
