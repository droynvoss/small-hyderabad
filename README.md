# Small Hyderabad

[![Explore the illustrated city of Hyderabad](.github/readme-banner.jpg)](https://smallhyd.com/)

[![Three.js](https://img.shields.io/badge/Three.js-3D-17191b?style=for-the-badge&logo=threedotjs)](https://threejs.org/)
[![Node.js](https://img.shields.io/badge/Node.js-22.x-32684e?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![Vercel](https://img.shields.io/badge/Vercel-ready-17191b?style=for-the-badge&logo=vercel)](https://vercel.com/docs/frameworks/frontend/vite)
[![Convex](https://img.shields.io/badge/Convex-Backend-7A3B24?style=for-the-badge)](https://www.convex.dev/)
[![Cloudflare R2](https://img.shields.io/badge/Cloudflare-R2-EA580C?style=for-the-badge&logo=cloudflare&logoColor=white)](https://developers.cloudflare.com/r2/)
[![License](https://img.shields.io/badge/License-GPLv3-926239?style=for-the-badge&logo=opensourceinitiative&logoColor=white)](LICENSE)

**[Open the map](https://smallhyd.com/)** and explore Hyderabad in miniature. Find your street, follow a bus or watch the city light up at sunset.

1. [Explore the city](#explore-the-city)
2. [Follow transport](#follow-transport)
3. [Architecture](#architecture)
4. [Run locally](#run-locally)
5. [Contribute](CONTRIBUTING.md)
6. [Sources and credits](CREDITS.md)
7. [License](LICENSE)

## Explore the city

Search for a place, browse **Featured** or choose **Surprise me**. Try the book stalls at [Abids](https://smallhyd.com/place/abids-sunday-book-bazaar/), the peacocks at [KBR National Park](https://smallhyd.com/place/kbr-national-park/) or the night lights at [Durgam Cheruvu](https://smallhyd.com/place/durgam-cheruvu/).

| Action | Controls |
| --- | --- |
| Move | Drag or use the arrow keys |
| Zoom | Scroll, pinch or press `+` / `−` |
| Rotate | Right-drag, twist with two fingers or press `R` |
| Face north | Tap the compass or press `N` |
| Share this view | Choose **Share** or press `S` |

**Auto** follows Hyderabad time. Switch to **Day**, **Sunset** or **Night** to see the same place in different light.

## Follow transport

Use the tabs at the bottom of the map. Choose **City** to return to exploring.

| Tab | What you can follow |
| --- | --- |
| **Aircraft** | Flights over Hyderabad, with the age of the latest report |
| **Metro** | Trains, stations and upcoming departures |
| **Railway** | MMTS local trains and express services |
| **Bus** | City buses and Pushpak airport services |

Bus and train positions are estimated from timetables. Aircraft movement between reports is estimated too. Check the operator’s timetable when planning a trip.

## Architecture

- **Three.js** renders the city in your browser. As you move, the map loads nearby streets and buildings in small tiles.
- **Vercel** hosts the app and handles flight position and route requests.
- **Convex** powers place search, Featured and the changelog. It also caches recent flight reports.
- **Cloudflare R2** serves versioned map tiles and terrain data so browsers can reuse unchanged files.

## Run locally

Install [Node.js](https://nodejs.org/) 22.12 or a newer 22.x release. From the root of a fresh clone, run the following commands.

```sh
npm ci
npm run dev
```

Open the local URL printed in the terminal. The map uses the files in your clone. No account, keys or extra configuration are needed. Live flights use public data feeds.

---

Inspired by [Tiny SFO](https://tinysfo.com/), [Small SF](https://smallsf.com/) and [Isometric SF](https://isometricsf.com/).

[Back to top](#small-hyderabad)
