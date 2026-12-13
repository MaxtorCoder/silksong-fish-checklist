# Silksong: Sea of Sorrow - Fish Checklist

A checklist of all 60 catches for the Angler / Reeler's Memento in Hollow Knight: Silksong's Sea of Sorrow DLC.

**Open it:** https://maxtorcoder.github.io/silksong-fish-checklist/

- Click a card to mark it caught. Progress is saved in your browser.
- Every fish lists the areas it can be caught in, best catch chance first, with lava pools and DLC areas tagged.
- An interactive map, traced from the game's own map, shows every fishing room: pick a fish to see each room it lives in with its catch chance there and the exact water or lava it bites in, or hover a room to see everything that lives in it. With no fish picked, rooms are shaded by how many of the listed fish live there, so the Missing and lure filters show where to go next. The "Game art" button switches the plain outlines for the game's own map art (a 1.6 MB image, loaded on first use; the choice is remembered).
- Filter by DLC or base-game maps, area, lure, or caught/missing.
- Shows each fish's rarity and the in-game hint from Saltservant Scratch.
- A loot table lists the one-off items (and the boss) you can fish up.
- The progress bar marks the unlocks at 12 (Wish, see all species), 22 (Lava Lure) and 36 (Lifeblood Lure key).

The Changelog button lists what changed (a dot marks news for returning visitors); add an entry at the top of `data/changelog.js` with each release. `#map` in the address opens the map, `#map/<number>` opens it on that fish (`#map/54` for Golsac).

## Files

| Path | What |
|---|---|
| `index.html` | page markup |
| `css/style.css` | styles |
| `js/checklist.js` | cards, filters, progress |
| `js/map-view.js` | the map panel |
| `js/changelog.js` | the changelog dialog |
| `data/changelog.js` | `CHANGELOG`, written by hand, newest first |
| `data/fish.js` | `FISH` and `LOOT`, generated |
| `data/map.js` | `MAP`, generated |
| `images/fish/` | fish icons |
| `images/map/rooms.webp` | the game's room art, packed into one sheet, generated |
| `tools/` | the generator |

## Data

- `FISH`: one entry per catch, with `tier`, `lure` (the lure needed to catch it at all), `lures` (every lure it can be caught with), `hint`, and `spots`.
- `spots`: one entry per area, sorted by `chance`, the base catch chance per cast (%) in the best room of that area. `rooms` lists the rooms (scenes) in that area with their own chance and the spots in them that hold the fish, `lava` marks lava pools (Lava Lure), `note` names sub-locations.
- `LOOT`: one-off item catches with their chance per cast.
- `MAP`: every room of the in-game map as SVG paths. `rooms` holds the fishing rooms by scene, each with its outline, its fishing spots and `other`, what else bites there (one-off items, the boss, rosaries, junk, or nothing at all); `base` draws the rest. `art` places each room's sprite from `images/map/rooms.webp` (map rectangle, then sheet rectangle), coloured as the game colours it. The Sea of Sorrow islands, which the game shows one at a time, sit in their own boxes beside the world map. Five fishing scenes have no map room (the sailing scenes and the Flea Caravan spa) and are listed as off the map.

Areas in the `DLC_AREAS` list in `js/checklist.js` are tagged as Sea of Sorrow.

Catch chances, rarity, hints, descriptions, room locations and the map were read from the game's data files. Every cast that misses a fish raises its odds by 25% until it is caught, so real odds climb above the listed base chance.

## Regenerating from the game

After a game update, rebuild `data/fish.js` and `data/map.js` from your install:

```sh
pip install -r tools/requirements.txt
python tools/extract_game_data.py --game "<Steam>/steamapps/common/Hollow Knight Silksong" --cache scan.json
```

The script reads the fishing tables and every fishing spot from the game's Addressables bundles (the scene scan takes a few minutes; `--cache` keeps it for reruns), prints which areas changed per fish, and rewrites `data/fish.js`. Fish keep their number and icon; a new fish is appended and reported, and needs an icon in `images/fish/`. Room-to-area names live in `EXACT` and `PREFIX` at the top of the script; a room it cannot place is reported as a warning. `tools/game_map.py` then traces the in-game map into `data/map.js` and packs the room art into `images/map/rooms.webp`.

## Credits

Fish icons come from the Steam guide [All Fish/Catches for the Angler / Reeler's Memento](https://steamcommunity.com/sharedfiles/filedetails/?id=3854502960). Hollow Knight: Silksong and its art belong to Team Cherry. This is an unofficial fan project.
