# Galáxia Dev GG — Lucas Gabriel's Portfolio

**English** · [Português](README.pt-BR.md)

Personal portfolio of **Lucas Gabriel** under his dev brand **Galáxia Dev GG**
(the logo reads "Galaxia Dev", without the accent) — the developer
home of his dev YouTube channel, GaláxiaDev (@galaxiadev). A junior AI developer
building AI agents and web projects in public. A static site with no build step, no
framework and no heavy images: plain HTML, CSS and a little progressive
JavaScript (the page works fully with JavaScript disabled).

## What's inside

- **Hero** — who I am and what I'm working on right now.
- **Projects** — eight selected projects (GalaxyCut, Atlas, Sala de Agentes,
  Caixa Agente, Docs Agente, LearnFlow, CodePreview, Tabuada Diária) with
  links to each repository and live demo, filterable by category.
- **About** — honest background, no inflated titles.
- **Stack** — the tools that actually show up in my repositories.
- **GaláxiaDev** — my dev YouTube channel (@galaxiadev): agents, tools and projects in public.
- **Contact** — GitHub and YouTube.
- **Live numbers** — the hero "public projects" counter and the
  "Recently updated on GitHub" list come from the public GitHub API
  (no key, cached 6h in `localStorage`); if the API is unreachable the
  baked-in numbers stay and the list simply does not appear.

## Run it locally

No dependencies. From the repository root:

```bash
python3 -m http.server 8000
```

Then open <http://localhost:8000> in your browser. Opening `index.html`
directly also works.

## Structure

```text
.
├── index.html          # the whole page (semantic HTML)
├── css/
│   └── style.css       # solid colors, editorial layout, responsive
├── js/
│   └── main.js         # progressive enhancement: filter, reveal, scrollspy
├── CLAUDE.md           # context and design rules for AI assistants
├── README.md           # this file (English)
├── README.pt-BR.md     # Portuguese version
└── LICENSE             # MIT
```

## Design notes

Solid colors with real contrast (WCAG AA text), Fraunces for display type,
IBM Plex Sans/Mono for text and labels, an asymmetric left-aligned hero and
an intentionally uneven project grid. No purple/blue gradients, no
glassmorphism, no emoji as icons — inline SVG and CSS shapes only.
Motion is smooth and restrained: scroll reveals with a soft stagger,
button/card micro-interactions and a slowly turning orbit mark — all of it
disabled under `prefers-reduced-motion`. Visible focus states throughout.

## Next step

Deploy on Vercel as a static site (no build command, output = repository
root) and point the GitHub profile link here.

## License

[MIT](LICENSE) © 2026 Lucas Gabriel
