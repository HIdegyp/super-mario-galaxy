# Super Mario Galaxy: O Filme

Landing page conceitual inspirada em *Super Mario Galaxy: O Filme*. Site estático com atmosfera cósmica, animações no scroll e seções de personagens, trailers e contagem regressiva para a estreia.

> Projeto educacional. Nintendo, Mario e personagens relacionados são marcas registradas da Nintendo Co., Ltd.

## Como rodar

Não há build nem dependências de instalação. Basta servir os arquivos estáticos:

```bash
# Opção 1 — Python
python3 -m http.server 5500

# Opção 2 — Node (se tiver npx)
npx serve .
```

Abra `http://localhost:5500` no navegador.

Também dá para abrir o `index.html` direto no navegador, mas um servidor local evita problemas com assets e embeds.

## Seções

| Seção | Conteúdo |
| --- | --- |
| **Hero** | Título, CTA “Assistir Trailer”, fundo com vídeo/estrelas e animações |
| **Personagens** | Destaque visual com parallax e partículas |
| **Trailers** | Carrossel de vídeos oficiais do YouTube |
| **Estreia** | Contagem regressiva com flip cards até a data de lançamento |

Há também navegação flutuante (`SMG`, Personagens, Trailers, Estreia) e um letreiro (marquee) entre as seções.

## Stack

- HTML, CSS e JavaScript (vanilla)
- [GSAP](https://gsap.com/) + ScrollTrigger — animações no scroll
- [particles.js](https://vincentgarreau.com/particles.js/) — partículas na seção de personagens
- Canvas próprio — starfield de fundo
- Fonte [Outfit](https://fonts.google.com/specimen/Outfit) (Google Fonts)
- Embeds do YouTube nos trailers

## Estrutura

```text
super-mario-galaxy/
├── index.html              # Página principal
├── design-system.html      # Referência visual dos tokens
├── css/
│   └── styles.css          # Estilos e design tokens
├── js/
│   ├── script.js           # Lógica da página (nav, carrossel, countdown, etc.)
│   └── scroll-animations.js
├── assets/
│   ├── images/
│   └── videos/
├── docs/                   # Specs de seções e design system
└── prints/                 # Referências visuais
```

## Design system

Os tokens oficiais (cores, tipografia, motion e anti-patterns) estão em [`docs/DESIGN.md`](docs/DESIGN.md). Há também um preview em [`design-system.html`](design-system.html).

Specs por seção em `docs/`:

- `hero-section-spec.md`
- `nav-section-spec.md`
- `marquee-section-spec.md`
- `starfield-section-spec.md`
- `trailers-section-spec.md`
- `estreia-section-spec.md`
- `contador-animacao-spec..md`

## Scripts principais (`js/script.js`)

- `initStarfield` — fundo estrelado no canvas
- `initFloatingNav` — nav flutuante e seção ativa no scroll
- `initTrailersCarousel` — setas, dots e swipe do carrossel
- `initCountdown` — contagem regressiva da estreia
- Animações GSAP (Mario, Yoshi, hero, planeta, personagens)

## Observações

- Os slides 2–5 do carrossel de trailers ainda podem ter placeholders de URL; o primeiro vídeo já usa embed do YouTube (`/embed/ID`).
- Prefira editar tokens CSS via variáveis em `:root` / `docs/DESIGN.md`, em vez de hardcodar cores novas.
