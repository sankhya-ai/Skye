# Skye launch teaser (openfilm demo project)

A 29-second Skye promo built end to end with the tools in this repo, in the
style of fast founder-launch teaser videos (type-driven hook, 3D hero object,
product UI shots, archival cutaway, logo card). Original branding and wording
throughout. Export: `export.mp4` (1920x1080, 30 fps, H.264, 29.4 s).

## Timeline

| Time | Shot | Page |
|---|---|---|
| 0-5 | Kinetic-type hook ("Build it like this") | `pages/s1-type.html` |
| 5-7.2 | Tagline with emphasis swap | `pages/s2-type.html` |
| 7.2-13.6 | WebGL chrome sphere with orbiting chips | `pages/s3-orb.html` |
| 13.6-19.6 | Mock UI: cursor types a prompt, agents answer | `pages/s4-ui.html` |
| 19.6-21.4 | Loading pill with progress bars | `pages/s5-loading.html` |
| 21.4-24.7 | Archival cutaway (3 licensed clips, captioned) | `pages/montage-cap.html` |
| 24.7-29.4 | Logo assembly and end card | `pages/s6-logo.html` |

## Rebuild and rerender

```sh
node docs/video/skye-launch-demo/build-film.mjs      # regenerates film.html
cd skye/studio/vendor/openfilm
node -e 'import("./src/render.mjs").then(m=>m.render(["docs/video/skye-launch-demo"],{out:"docs/video/skye-launch-demo/export.mp4",fps:30,workers:2}))'
```

(Absolute paths under the openfilm dir; see that directory's docs for render
options.)

## Assets and credits

Fonts: Noto Sans (SIL Open Font License 1.1). Archival clips are trimmed from
public-domain Internet Archive films and ship with their credits in
`assets/archival/CREDITS.txt`; the full license metadata is in
`skye/studio/stock/index.json` (see docs/video/STOCK.md). The music bed is an
original synthesized placeholder, original to this project, not a licensed
track. The sphere is a procedural WebGL render, original to this project.
