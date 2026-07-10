# Forever & Always 💛

A stunning, interactive **love & birthday celebration** website — glassmorphism
throughout, floating hearts, an animated countdown, a memory timeline, a photo
collage, a client-side message wall, a generated ambient melody, and confetti on
tap. Built with plain HTML, CSS, and JavaScript. No build step, no dependencies.

## ✨ Features

| Section | What it does |
| --- | --- |
| **Hero** | Full-screen animated gradient + floating heart particles, staggered title reveal, celebrate button |
| **Countdown** | Live animated timer to a special date (auto-rolls to next year once it passes) |
| **Our Story** | Alternating timeline of memories with scroll-reveal |
| **Collage** | Responsive photo grid with hover zoom, glass captions, and subtle scroll parallax |
| **Message Wall** | Add birthday wishes with validation — saved in the browser via `localStorage` |
| **Playlist** | A soft, generated music-box melody using the Web Audio API (no audio files needed) |
| **Confetti** | Celebration burst on button clicks and on adding a wish |

Plus: light/dark mode toggle (remembered), share button (Web Share API +
clipboard fallback), fully responsive layout, and full `prefers-reduced-motion`
support.

## 🚀 Run it

It's a static site — just open `index.html`, or serve the folder:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

## 🎨 Make it yours

Everything worth changing lives in a couple of obvious places:

- **The special date** — edit `CONFIG.targetMonth` / `CONFIG.targetDay` at the
  top of `js/script.js`.
- **Names & messages** — the hero, timeline, and collage captions are plain text
  in `index.html`.
- **Real photos** — the collage uses gradient placeholders. In `css/styles.css`
  find `.collage__photo--1 … --5` and swap the `background-image` gradient for
  `url("your-photo.jpg")`.
- **Colors** — the whole palette is CSS custom properties at the top of
  `css/styles.css` (`--rose`, `--coral`, `--cream`, `--plum`).

## 🗂 Structure

```
index.html      Semantic markup for every section
css/styles.css  Design tokens, glassmorphism, layout, responsive + reduced-motion
js/script.js    Themed modules: theme, reveal, parallax, particles, countdown,
                message wall, confetti, music player, share
```

## ♿ Accessibility

Semantic landmarks, skip link, visible focus states, `aria` labels on controls,
`aria-live` regions for the timer and wishes, image `role`/labels, and reduced
motion honored throughout.

Made with love. 💛
