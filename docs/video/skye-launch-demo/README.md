# Skye launch teaser (openfilm demo project)

A 38-second Skye promo built end to end with the tools in this repo, in the
style of fast founder-launch teaser videos. Original branding and wording
throughout, including Pip, an original cloud mascot drawn and animated in
code (squash & stretch, blinks, expressions) who appears across ten shots.
Export: `export.mp4` (1920x1080, 30 fps, H.264 CRF 16, 38.0 s).

## Timeline (two-drop structure)

| Time | Shot | Page |
|---|---|---|
| 0-3.6 | Scatter-type hook: "Your codebase isn't the problem." / "The busywork is." | `pages/s1-type.html` |
| 3.6-6.0 | Build: "All it needs is a whole team." | `pages/s2-build.html` |
| 6.0-7.1 | DROP 1: gradient flood, navy inversion "SKYE." slam, Pip zoom-through | `pages/s3-drop.html` |
| 7.1-9.7 | Logo seed: dot, ring, aperture arcs, letters fly in | `pages/s4-seed.html` |
| 9.7-15.6 | Orb hero: env-lit WebGL sphere, Pip rides on top, tagline types | `pages/s5-orb.html` |
| 15.6-20.6 | UI demo over moving gradient: prompt types, send click, Pip reacts | `pages/s6-ui.html` |
| 20.6-22.4 | Loading pill: "Assembling your team..." | `pages/s7-load.html` |
| 22.4-25.6 | Quiet serif interlude: "Every big idea deserves a crew." | `pages/s8-serif.html` |
| 25.6-30.0 | DROP 2: rapid-cut montage - Pip dioramas (terminal, rocket, moon, DJ, tumble) intercut with duotone-graded archival clips | `pages/pip-*.html` |
| 30.0-32.6 | Pip line-up (style variants) + sticker collage | `pages/s10-lineup.html` |
| 32.6-35.0 | Logo rebuild | `pages/s11-logo.html` |
| 35.0-38.0 | End card with tagline | `pages/s12-end.html` |

Sound: `make-sound.py` synthesizes the full mix (pads, risers, impacts, sub
drops, word pops, keyclicks, a whoosh/impact on every cut, end stingers) to
`assets/audio/sfx-mix.m4a`. Cuts land on the mix's hits.

## Rebuild and rerender

```sh
python3 make-sound.py                                  # regenerates the audio mix
node docs/video/skye-launch-demo/build-film.mjs        # regenerates film.html (run from repo root)
cd skye/studio/vendor/openfilm
node -e 'import("./src/render.mjs").then(m=>m.render(["docs/video/skye-launch-demo"],{out:"docs/video/skye-launch-demo/export.mp4",fps:30,workers:2}))'
```

(Absolute paths under the openfilm dir; see that directory's docs for render
options. Stopped renders resume from drawn chunks.)

## Assets and credits

Fonts: Noto Sans and Noto Serif Italic (SIL Open Font License 1.1). Archival
clips are trimmed from public-domain Internet Archive films and ship with
their credits in `assets/archival/CREDITS.txt`; the full license metadata is
in `skye/studio/stock/index.json` (see docs/video/STOCK.md). The audio mix,
Pip, the sphere and all dioramas are original code/synthesis in this project.
