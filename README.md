# [AniLog](https://blog.anirudha.dev/)

Kumar Anirudha's personal blog built with [Eleventy](https://www.11ty.dev).

Customized from the [11r](https://github.com/reeseschultz/11r) theme.

## Setup

```sh
pnpm install
pnpm dev        # Start dev server
pnpm run build  # Build for production
```

### Create new post

```sh
pnpm run new-post "New Post Title"
```

Create a new post page in draft mode.

### Citations and AI agents

Every post ends with a "Cite this post" box, built by `filters/citation.js`. The author's name and links come from `src/globals/site.json`. The build also writes `/sitemap.xml`, `/robots.txt` and `/llms.txt`, which lists every published post with the first lines of its excerpt.

### Present theme

The Present theme draws the sky over the reader: sun and moon placed from their location and clock, weather from [Open-Meteo](https://open-meteo.com/). It asks for location when chosen, rounds it to about a kilometre before using it, and falls back to the clock alone if declined. The code is in `src/scripts/present/` and `src/styles/present.css`.

To see a sky other than the real one, add `?sky=` with a weather and/or a time, for example `?sky=storm,21:30` or `?sky=snow`. Weathers: `clear`, `pleasant`, `partly-cloudy`, `cloudy`, `overcast`, `fog`, `drizzle`, `rain`, `heavy-rain`, `showers`, `storm`, `hail`, `sleet`, `snow`, `heavy-snow`, `breezy`, `windy`, `cold`, `hot`.

## License

- **Code:** [MIT](./LICENSE)
- **Text and original diagrams of the posts in `src/posts/`:** [CC BY 4.0](./LICENSE-posts.md), other images and quoted material excluded

## Credits/References:

### Background Images

- **Forest theme** — [Photo by Luca Bravo](https://unsplash.com/photos/landscape-photography-of-forest-LAKQ3i-xn84) on Unsplash
- **Beach theme** — [Photo by Cristofer Maximilian](https://unsplash.com/photos/coconut-tree-near-shore-within-mountain-range-RN6ts8IZ4_0) on Unsplash

### Weather

- **[Open-Meteo](https://open-meteo.com/)** — current weather for the Present theme, under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)

### Icons

- **[Lucide](https://lucide.dev/)** — UI icons (theme switcher: moon, book-open, tree-pine, palmtree, cloud-sun, cpu, wand-sparkles; the Present theme's weather readout)
- **[Simple Icons](https://simpleicons.org/)** — Brand icons (GitHub, X, Mastodon)
- LinkedIn icon uses a standard inline SVG (not available in Simple Icons)
