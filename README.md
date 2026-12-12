# Silksong: Sea of Sorrow - Fish Checklist

A checklist of all 60 catches for the Angler / Reeler's Memento in Hollow Knight: Silksong's Sea of Sorrow DLC.

**Open it:** https://maxtorcoder.github.io/silksong-fish-checklist/

- Click a card to mark it caught. Progress is saved in your browser.
- Every fish lists the areas it can be caught in, best catch chance first, with lava pools and DLC areas tagged.
- Filter by DLC or base-game maps, area, lure, or caught/missing.
- Shows each fish's rarity and the in-game hint from Saltservant Scratch.
- A loot table lists the one-off items (and the boss) you can fish up.
- The progress bar marks the unlocks at 12 (Wish, see all species), 22 (Lava Lure) and 36 (Lifeblood Lure key).

## Data

All data lives in [`fish.js`](fish.js):

- `FISH`: one entry per catch, with `tier`, `lure` (the lure needed to catch it at all), `lures` (every lure it can be caught with), `hint`, and `spots`.
- `spots`: one entry per area, sorted by `chance`, the base catch chance per cast (%) in the best room of that area. `rooms` is how many rooms in that area have it, `lava` marks lava pools (Lava Lure), `note` names sub-locations.
- `LOOT`: one-off item catches with their chance per cast.

Areas in the `DLC_AREAS` list in `index.html` are tagged as Sea of Sorrow.

Catch chances, rarity, hints and room locations were read from the game's data files. Every cast that misses a fish raises its odds by 25% until it is caught, so real odds climb above the listed base chance.

## Credits

Fish descriptions, icons and location maps come from the Steam guide [All Fish/Catches for the Angler / Reeler's Memento](https://steamcommunity.com/sharedfiles/filedetails/?id=3854502960). Hollow Knight: Silksong and its art belong to Team Cherry. This is an unofficial fan project.
