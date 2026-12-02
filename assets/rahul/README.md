# Rahul ka avatar rig (portfolio ke liye halka)

Lead character: **Rahul Yadav**. Ye `portfolio/source-art/talking-avatar-rig/` ka halka copy hai; original ki files nahi badli (folder sirf source-art me shift hua).

| File | Kya | Size |
|---|---|---|
| `avatar-rig-lite.svg` | wahi rig: blink (eyelids), 6 muh shapes (AA, E, O, U, M, F), haath ka gesture-warp, saare id same | ~9 KB |
| `avatar-base.webp` | base painting (pehle 15.3 MB vector), 1200 px, transparent | ~100 KB |
| `avatar-controller.js` | blink, mouth shapes aur stronger forearm gestures ka controller | ~2 KB |

Kul ~111 KB (pehle 15.6 MB). API same: `new AvatarRig(svg)`, `setBlink(0..1)`, `setMouth('AA'...)`, `setArms(l, r)`, `reset()`.
SVG ko inline daalo (img se nahi), aur `avatar-base.webp` usi folder se serve ho.

Kaise bana: original SVG ko Edge headless me 1400 px transparent render kiya, ffmpeg se WebP (quality 88, 1200 px),
phir SVG me sirf `#original-art` group (15.3 MB) ki jagah `<image>` lagaya (x=-36 y=-10 699x699, viewBox jaisa).
Baaki rig (`neutral-art`, `articulated-body`, eyelids, mouth, filter) wahi `#original-art` ko `<use>` karte hain, isliye
sab same chalta hai. Original vs lite 4 poses me side-by-side check kiya: same.

Naya avatar aaye to: wahi steps, ya original rig folder do, main dobara bana dunga.
