# STEMinAction

Interactive AP Physics & Calculus animations that bring original AP-style problems to life — built for high school students and paired with short-form TikTok walkthroughs.

## What's Included

- **Mobile-first landing page** (`index.html`, `styles.css`) with zero build step — deploys straight to GitHub Pages or Cloudflare Pages.
- **Interactive simulation (`P1-KIN-01`)** (`app.js`): Projectile launch from a ledge with:
  - Play / Pause, Reset, Playback Speed, and timeline scrubber
  - Toggleable velocity vectors (`vₓ`, `vᵧ`, `v`)
  - Live sliders for initial speed `v₀`, launch angle `θ`, height `y₀`, and gravity presets (`AP 10.0`, `Earth 9.8`, `Mars 3.7`, `Moon 1.6`)
  - Live synchronized equations and predicted values (`Hmax`, `T`, `R`)
  - Quick Check quiz + collapsible step-by-step AP solution
- **Ready-to-enable analytics**: Uncomment the GoatCounter or Cloudflare Web Analytics snippet in `index.html`. Event hooks (`sim-play-p1-kin-01`, `quiz-answer-p1-kin-01`, `solution-open-p1-kin-01`) are already wired up in `app.js`.
- **`.nojekyll`** included so GitHub Pages serves static files directly.

## Preview Locally

You can simply open `index.html` in your browser, or run a lightweight local server:

```bash
python3 -m http.server 8000
```

Then visit `http://localhost:8000`.

## Before Launching

Replace these placeholder links in `index.html` once your accounts are ready:
- TikTok links (`https://www.tiktok.com/`) → your `@steminaction` profile URL
- Email link (`mailto:hello@example.com`) → your contact email
- "Suggest on TikTok" button → your Google Form / Tally problem-request form (optional)

## License & Disclaimer

All problems on STEMinAction are original AP-style exercises created for educational purposes and are not affiliated with or endorsed by the College Board.
