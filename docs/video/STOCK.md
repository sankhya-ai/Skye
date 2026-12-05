# Stock and archival media library

Skye keeps a curated index of stock and archival clips the video agent (or you)
can search and drop into a project. The index ships in the repo
(`skye/studio/stock/index.json`, ~28 entries); the media does not. Clips are
fetched on demand into a project's `assets/stock/`, each with a
`.license.json` sidecar next to it.

## License policy

An item is admitted to the index only when its source metadata states a
license. Every entry records `license`, `license_url`, `page_url` (the page
that states it) and the exact `download_url`. The seed set is all public
domain: Prelinger-collection films from the Internet Archive carrying the CC
public-domain dedication, public-domain Popeye cartoons, and NASA footage
(public domain as a US Government work, per NASA's media guidelines). Verify
the license again before commercial use; the index records what the source
stated at seed time (2026-12-05), not a legal opinion.

## Commands

```sh
skye studio stock list                     # everything indexed
skye studio stock search rocket            # words match title, tags, mood, era
skye studio stock search --tag animation --era 1950s
skye studio stock search --license "public domain" --json
skye studio stock pull Apollo1116mmOnboardFilm --into /path/to/project
skye studio stock add <internet-archive-id> --category space --tags moon,apollo --mood awe
```

`pull` downloads the clip to `assets/stock/<id>.mp4` and writes
`assets/stock/<id>.license.json` with the license, credit line and source
page. `add` refuses items whose metadata states no license. Search and list
make no network calls.

## How the video agent uses it

1. Search for what the shot needs (`skye studio stock search "rocket launch" --json`).
2. `pull` the pick into the project; the output is the asset path, license
   and credit line.
3. Insert the asset as a normal timeline clip (Compose accepts it as a
   `source`, or add it in the editor). In the browser UI, the
   `POST /api/studio/import-url` route can import the same URL instead.
4. Keep the credit line for the video's credits or description when the
   license asks for attribution (the seeded public-domain items do not
   require it; CC-BY items admitted later will).

## Seed contents (28 items)

- Space: Apollo 11 16mm onboard film (1969), NASA Ultra High Definition
- Animation: A Case of Spring Fever (1940), four public-domain Popeye shorts (1954–1957)
- Newsreel/history: Hindenburg (1937), Spot News (1937)
- Mid-century life: How to Go Places (1954), Time Savers for House Makers (1936), Private Life of a Cat (1947)
- School/health films: Duck and Cover (1951), General Health Habits (1928), Sleep for Health (1950), and nine more
- Industry/science: From the Ground Up (1954), Experiments in the Revival of Organisms (1940)

## Limits

The index is small and hand-seeded; it is a starting library, not a stock
site. Entries point at whole films, so long reels still need a cut picked
from them (`skye studio reference` measures pacing, or trim on import).
Library of Congress and Wikimedia Commons sources are not seeded yet; the
`add` command currently admits Internet Archive items only.
