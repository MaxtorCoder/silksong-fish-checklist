# Silksong: Sea of Sorrow - Fish Checklist

A checklist of all 60 catches for the Angler / Reeler's Memento in Hollow Knight: Silksong's Sea of Sorrow DLC.

**Open it:** https://maxtorcoder.github.io/silksong-fish-checklist/

- Click a card to mark it caught. Progress is saved in your browser.
- Filter by DLC or base-game maps, area, lure, or caught/missing.
- The progress bar marks the unlocks at 12 (Wish, see all species), 22 (Lava Lure) and 36 (Lifeblood Lure key).

## Editing

All fish data lives in [`fish.js`](fish.js), one entry per catch:

```js
{
  "num": 25,
  "name": "Chask",
  "lure": "Regular",
  "loc": "Moss Grotto, The Marrow (Lava lure)",
  "desc": "...",
  "img": "images/fish/25-chask.png",
  "map": null
}
```

`loc` is a comma-separated list of areas; text in parentheses after an area is shown as a note under it. Areas in the `DLC_AREAS` list in `index.html` are tagged as Sea of Sorrow.

## Credits

Fish data, icons and location maps come from the Steam guide [All Fish/Catches for the Angler / Reeler's Memento](https://steamcommunity.com/sharedfiles/filedetails/?id=3854502960). Hollow Knight: Silksong and its art belong to Team Cherry. This is an unofficial fan project.
