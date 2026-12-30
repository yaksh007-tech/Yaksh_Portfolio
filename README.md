# Yaksh Portfolio

Personal portfolio of **Barot Yaksh** — aspiring software developer & AI/ML enthusiast based in Ahmedabad, India.

Premium Swiss editorial / brutalist design — strict black-and-white, oversized typography, 1px grid, large B&W portrait — fully responsive for mobile, tablet and laptop. It showcases 14 featured projects (LifeSync, Instant Printing ATM, Society Maintenance, Sportify Arena, RestaurantOS, TapNova, DAITRA Couture, StudyAI, AI Image Classification, Sentiment Analytics, Pathfinding Visualizer, Smart Water Tank Monitor, ESP8266 Desk Robot, Digital Trust Auditor) with GitHub repo and live site links.

## Stack

- `index.html` with external `styles.css` and `app.js` (strict CSP, no inline script or style)
- Security headers on every response: CSP, HSTS, nosniff, frame denial, referrer and permissions policies
- GSAP + ScrollTrigger and Lenis smooth scrolling via CDN
- Zero-dependency Node.js static server (`server.js`)

## Run locally

```bash
node server.js
# http://localhost:3000  (health check: /health)
```

## Deploy

Deployed on Render (free tier) from `render.yaml` as a Node web service; pushes to `main` auto-deploy.

## Contact

- GitHub: https://github.com/yaksh007-tech
- LinkedIn: https://linkedin.com/in/yaksh-barot-2007t
- Email: 25ai002@sxca.edu.in
