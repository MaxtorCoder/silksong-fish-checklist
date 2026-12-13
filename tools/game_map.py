"""The in-game map of Hollow Knight: Silksong: room outlines, room frames and area labels.

The map prefab Game_Map_Hornet (maps_assets_all.bundle) has one child per map zone and under
it one object per room, named after the room's scene, with a SpriteRenderer and a
GameMapScene. The room sprites live in the hornet_map sprite atlases. Outlines are traced from
the sprite alpha into polygons in SVG units: map units times SCALE, with y pointing down.

Rooms under a GameMapIsolatedSceneGroup (the Sea of Sorrow islands) are not on the world map:
the game shows one such group at a time, in place of the world map, while the player is on it.
Their groups overlap each other in map space, so layout() moves each group into an inset
beside the world map.
"""
import os

import UnityPy
from PIL import Image, ImageChops

ROOT = "Game_Map_Hornet"
SCALE = 32  # SVG units per map unit; outlines are traced at this resolution
SIMPLIFY = 0.75  # outline tolerance in SVG units
MIN_LOOP_AREA = 6  # outline loops below this area (SVG units squared) are dropped
STATE_ROUGH = 1  # GameMapScene.States.Rough: the renderer shows a dotted outline, fullSprite the room
SPRITE_BUNDLES = ["hud_assets_all.bundle"]  # map sprites outside the hornet_map atlases
ART_WIDTH = 4096  # room art sheet width in pixels
ART_GAP = 2  # transparent pixels between sprites in the sheet


def _dp(points, eps):
    """Douglas-Peucker on an open polyline; both ends are kept."""
    keep = [False] * len(points)
    keep[0] = keep[-1] = True
    stack = [(0, len(points) - 1)]
    while stack:
        i, j = stack.pop()
        (ax, ay), (bx, by) = points[i], points[j]
        dx, dy = bx - ax, by - ay
        norm = (dx * dx + dy * dy) ** 0.5
        best, idx = -1.0, -1
        for k in range(i + 1, j):
            px, py = points[k]
            if norm:
                d = abs(dy * (px - ax) - dx * (py - ay)) / norm
            else:
                d = ((px - ax) ** 2 + (py - ay) ** 2) ** 0.5
            if d > best:
                best, idx = d, k
        if best > eps:
            keep[idx] = True
            stack += [(i, idx), (idx, j)]
    return [p for p, k in zip(points, keep) if k]


def _simplify(loop, eps):
    """Simplifies a closed loop, split at the point farthest from its first point."""
    x0, y0 = loop[0]
    far = max(range(len(loop)), key=lambda k: (loop[k][0] - x0) ** 2 + (loop[k][1] - y0) ** 2)
    a = _dp(loop[:far + 1], eps)
    b = _dp(loop[far:] + [loop[0]], eps)
    return a[:-1] + b[:-1]


def _area(loop):
    return abs(sum(x0 * y1 - x1 * y0 for (x0, y0), (x1, y1) in zip(loop, loop[1:] + loop[:1]))) / 2


def _take(out, v, d):
    """Next vertex after v; at a vertex with two exits, the right turn from direction d."""
    ends = out[v]
    e = ends[0]
    if len(ends) > 1 and d is not None:
        e = max(ends, key=lambda e: d[0] * (e[1] - v[1]) - d[1] * (e[0] - v[0]))
    ends.remove(e)
    if not ends:
        del out[v]
    return e


def trace(mask, w, h):
    """Outline loops of the filled pixels of a w x h mask (bytes of 0 and 1).

    Loops keep the filled side on their right: clockwise around shapes and anticlockwise
    around holes in y-down coordinates, so a nonzero fill reproduces the holes.
    """
    out = {}
    empty = bytes(w)
    for y in range(h + 1):
        above = mask[(y - 1) * w:y * w] if y else empty
        below = mask[y * w:(y + 1) * w] if y < h else empty
        if above == below:
            continue
        for x in range(w):
            if below[x] and not above[x]:
                out.setdefault((x, y), []).append((x + 1, y))
            elif above[x] and not below[x]:
                out.setdefault((x + 1, y), []).append((x, y))
    for y in range(h):
        row = mask[y * w:(y + 1) * w]
        if not any(row):
            continue
        left = 0
        for x in range(w + 1):
            right = row[x] if x < w else 0
            if right and not left:
                out.setdefault((x, y + 1), []).append((x, y))
            elif left and not right:
                out.setdefault((x, y), []).append((x, y + 1))
            left = right

    loops = []
    while out:
        start = next(iter(out))
        pts = [start]
        cur = _take(out, start, None)
        d = (cur[0] - start[0], cur[1] - start[1])
        while cur != start:
            pts.append(cur)
            nxt = _take(out, cur, d)
            d = (nxt[0] - cur[0], nxt[1] - cur[1])
            cur = nxt
        corners = [p for i, p in enumerate(pts)
                   if (p[0] - pts[i - 1][0]) * (pts[(i + 1) % len(pts)][1] - p[1])
                   != (p[1] - pts[i - 1][1]) * (pts[(i + 1) % len(pts)][0] - p[0])]
        if len(corners) >= 3:
            loops.append(corners)
    return loops


def path_data(loops):
    """SVG path data of closed loops with integer coordinates."""
    parts = []
    for loop in loops:
        pts = [(round(x), round(y)) for x, y in loop]
        cmd = [f"M{pts[0][0]} {pts[0][1]}l"]
        cmd.append(" ".join(f"{x1 - x0} {y1 - y0}" for (x0, y0), (x1, y1) in zip(pts, pts[1:])))
        parts.append("".join(cmd) + "z")
    return "".join(parts)


class GameMap:
    """Rooms and area labels of the in-game map.

    rooms: name -> {name, zone, group, x, y, w, h, sprite, flip, tint, loops, tight}. (x, y)
    is the room centre and (w, h) the sprite size in map units (y up); group is the island
    group or None for the world map; sprite the Sprite path id, flip (x, y) and tint the
    renderer's RGBA colour as the game draws it; loops the outline around the centre
    in SVG units; tight the outline's (left, bottom, right, top) around the centre in map units,
    None for an empty sprite. Rooms the map does not draw (interiors, arenas) have no sprite:
    size 0 and no loops, only a position. A scene's room can be split over several objects
    (Bay_Island_Clam_Top, Dust_09_right): the scene's own object gives its frame, the others
    are named after it plus a suffix.
    labels: {text, kind ("zone" or "landmark"), group, x, y, line} in SVG units; line counts
    the labels above it at the same point.
    """

    def __init__(self, aa_dir, class_of, loc):
        map_path = os.path.join(aa_dir, "maps_assets_all.bundle")
        sprite_paths = [os.path.join(aa_dir, f) for f in SPRITE_BUNDLES]
        for d, _, files in os.walk(aa_dir):
            sprite_paths += [os.path.join(d, f) for f in sorted(files)
                             if f.startswith("hornet_map") and f.endswith(".spriteatlas.bundle")]
        # Sprites resolve by path id across bundles; the prefab is read from its own bundle only.
        sprite_env = UnityPy.load(map_path, *sprite_paths)
        self.sprites = {o.path_id: o for o in sprite_env.objects if o.type.name == "Sprite"}

        self.gos, self.trs, self.tr_of_go = {}, {}, {}
        renderers, scenes, texts, groups = {}, {}, [], {}
        for o in UnityPy.load(map_path).objects:
            kind = o.type.name
            if kind == "GameObject":
                self.gos[o.path_id] = o.read_typetree()
            elif kind in ("Transform", "RectTransform"):
                t = o.read_typetree()
                self.trs[o.path_id] = t
                self.tr_of_go[t["m_GameObject"]["m_PathID"]] = o.path_id
            elif kind == "SpriteRenderer":
                t = o.read_typetree()
                renderers[t["m_GameObject"]["m_PathID"]] = t
            elif kind == "MonoBehaviour":
                t = o.read_typetree()
                cls = class_of.get(t["m_Script"]["m_PathID"])
                go = t["m_GameObject"]["m_PathID"]
                if cls == "GameMapScene":
                    scenes[go] = (o.path_id, t)
                elif cls == "GameMapIsolatedSceneGroup":
                    groups[go] = t
                elif cls == "SetTextMeshProGameText":
                    texts.append(t)

        self.rooms = {}
        for go, (_, t) in scenes.items():
            frame = self._frame(go)
            if not frame:
                continue
            r = renderers.get(go) or {"m_Sprite": {"m_PathID": 0}}
            sprite = r["m_Sprite"]["m_PathID"]
            if t["initialState"] == STATE_ROUGH and t["fullSprite"]["m_PathID"]:
                sprite = t["fullSprite"]["m_PathID"]
            s = self.sprites[sprite].read() if sprite in self.sprites else None
            sx, sy = frame["sx"], frame["sy"]
            name = self.gos[go]["m_Name"]
            room = {
                "name": name,
                "zone": frame["zone"],
                "group": self._group(frame, groups),
                "x": frame["x"],
                "y": frame["y"],
                "w": s.m_Rect.width / s.m_PixelsToUnits * abs(sx) if s else 0.0,
                "h": s.m_Rect.height / s.m_PixelsToUnits * abs(sy) if s else 0.0,
            }
            room["sprite"] = sprite if s else None
            room["flip"] = ((sx < 0) != bool(r.get("m_FlipX")), (sy < 0) != bool(r.get("m_FlipY")))
            room["tint"] = tuple(r.get("m_Color", {}).get(k, 1.0) for k in "rgba")
            room["loops"] = self._trace(room, self._image(room)) if s else []
            room["tight"] = None
            if room["loops"]:
                xs = [p[0] / SCALE for loop in room["loops"] for p in loop]
                ys = [-p[1] / SCALE for loop in room["loops"] for p in loop]
                room["tight"] = (min(xs), min(ys), max(xs), max(ys))
            self.rooms[name] = room

        # Labels: zone titles sit at their zone parent's origin, landmarks on their room.
        # A title inside an island group names that group's inset instead.
        self.labels, titles, seen = [], {}, set()
        for t in texts:
            go = t["m_GameObject"]["m_PathID"]
            name = self.gos[go]["m_Name"]
            frame = self._frame(go)
            if not frame or not name.startswith("Area Name"):
                continue
            if any(self.gos[a]["m_Name"].startswith("Next Area") for a in frame["ancestors"]):
                continue
            try:
                text = loc.get(t["text"])
            except KeyError:
                continue
            text = " ".join(text.split())
            landmark = name.startswith("Area Name Sub")
            group = self._group(frame, groups)
            if group and not landmark:
                titles.setdefault(group, text)
                continue
            if not text or (text, landmark) in seen:
                continue
            seen.add((text, landmark))
            self.labels.append({
                "text": text,
                "kind": "landmark" if landmark else "zone",
                "zone": frame["zone"],
                "group": group,
                "x": frame["x"],
                "y": frame["y"],
                "centre": not landmark and len(frame["ancestors"]) == 1,
            })

        self.groups = {}
        for go, t in groups.items():
            name = self.gos[go]["m_Name"]
            override = t.get("areaNameOverride") or {}
            title = loc.get(override) if override.get("Key") else titles.get(name, name)
            self.groups[name] = {"title": " ".join(title.split())}
        self._layout()

    def _name_of(self, tid):
        return self.gos[self.trs[tid]["m_GameObject"]["m_PathID"]]["m_Name"]

    def _frame(self, go):
        """Position and scale of a GameObject in the map frame, its zone and ancestors.

        ancestors runs from the parent up to the zone parent (a child of ROOT). None when the
        object is not under ROOT. Map transforms carry no rotation.
        """
        chain, tid = [], self.tr_of_go.get(go)
        while tid and self._name_of(tid) != ROOT:
            chain.append(tid)
            tid = self.trs[tid]["m_Father"]["m_PathID"]
        if not tid or not chain:
            return None
        x = y = 0.0
        sx = sy = 1.0
        for t in reversed(chain):
            lp, ls = self.trs[t]["m_LocalPosition"], self.trs[t]["m_LocalScale"]
            x, y = x + lp["x"] * sx, y + lp["y"] * sy
            sx, sy = sx * ls["x"], sy * ls["y"]
        return {
            "x": x,
            "y": y,
            "sx": sx,
            "sy": sy,
            "zone": self._name_of(chain[-1]),
            "ancestors": [self.trs[t]["m_GameObject"]["m_PathID"] for t in chain[1:]],
        }

    def _group(self, frame, groups):
        return next((self.gos[a]["m_Name"] for a in frame["ancestors"] if a in groups), None)

    @staticmethod
    def _bounds(rooms):
        """(left, bottom, right, top) of the drawn outlines of rooms, in map units.

        Rooms with an empty sprite count with their sprite rectangle only when no room is drawn.
        """
        boxes = [(r["x"] + r["tight"][0], r["y"] + r["tight"][1], r["x"] + r["tight"][2], r["y"] + r["tight"][3])
                 for r in rooms if r["tight"]]
        if not boxes:
            boxes = [(r["x"] - r["w"] / 2, r["y"] - r["h"] / 2, r["x"] + r["w"] / 2, r["y"] + r["h"] / 2)
                     for r in rooms]
        return (min(b[0] for b in boxes), min(b[1] for b in boxes),
                max(b[2] for b in boxes), max(b[3] for b in boxes))

    @staticmethod
    def _trace(room, img):
        """Outline loops of a room's sprite image around the room centre, in SVG units (y down)."""
        w, h = max(1, round(room["w"] * SCALE)), max(1, round(room["h"] * SCALE))
        alpha = img.getchannel("A").resize((w, h), Image.Resampling.BOX)
        mask = alpha.point(lambda v: 1 if v >= 128 else 0).tobytes()
        kx, ky = room["w"] * SCALE / w, room["h"] * SCALE / h
        loops = []
        for loop in trace(mask, w, h):
            loop = _simplify(loop, SIMPLIFY)
            if len(loop) >= 3 and _area(loop) >= MIN_LOOP_AREA:
                loops.append([((px - w / 2) * kx, (py - h / 2) * ky) for px, py in loop])
        return loops

    def _layout(self):
        """Centres zone titles on their zone's rooms and moves each island group into an inset.

        Insets fill columns to the right of the world map, each column no taller than the map.
        insets: {group, title, x, y, w, h} in SVG units.
        """
        world = [r for r in self.rooms.values() if not r["group"]]
        for label in self.labels:
            if label["centre"]:
                zone = [r for r in world if r["zone"] == label["zone"]]
                if zone:
                    left, bottom, right, top = self._bounds(zone)
                    label["x"], label["y"] = (left + right) / 2, (bottom + top) / 2
                else:
                    label["drop"] = True
        self.labels = [l for l in self.labels if not l.get("drop")]

        left, bottom, right, top = self._bounds(world)
        pad, head, gap = 0.6, 1.4, 1.5  # map units: inset padding, title band, spacing
        col_x, y, col_w = right + gap * 2, top, 0.0
        self.insets = []
        members = {g: [r for r in self.rooms.values() if r["group"] == g] for g in self.groups}
        for g in sorted((g for g in members if members[g]), key=lambda g: self.groups[g]["title"]):
            gl, gb, gr, gt = self._bounds(members[g])
            w, h = gr - gl + pad * 2, gt - gb + pad * 2 + head
            if y - h < bottom and y < top:
                col_x, y, col_w = col_x + col_w + gap, top, 0.0
            dx, dy = col_x + pad - gl, y - head - pad - gt
            for r in members[g]:
                r["x"] += dx
                r["y"] += dy
            for label in self.labels:
                if label["group"] == g:
                    label["x"] += dx
                    label["y"] += dy
            self.insets.append({
                "group": g,
                "title": self.groups[g]["title"],
                "x": round(col_x * SCALE),
                "y": round(-y * SCALE),
                "w": round(w * SCALE),
                "h": round(h * SCALE),
            })
            y -= h + gap
            col_w = max(col_w, w)
        lines = {}
        for label in self.labels:
            label["x"], label["y"] = round(label["x"] * SCALE), round(-label["y"] * SCALE)
            label["line"] = lines.get((label["x"], label["y"]), 0)
            lines[(label["x"], label["y"])] = label["line"] + 1

    def _image(self, room, tinted=False):
        """The room's sprite over its whole rect as RGBA, flipped as drawn.

        UnityPy returns only the packed texture rectangle of an atlas sprite; textureRectOffset
        places it inside the sprite's rect, measured from the bottom left. tinted multiplies in
        the renderer colour.
        """
        s = self.sprites[room["sprite"]].read()
        img = s.image.convert("RGBA")
        rw, rh = round(s.m_Rect.width), round(s.m_Rect.height)
        if img.size != (rw, rh):
            off = s.m_RD.textureRectOffset
            full = Image.new("RGBA", (rw, rh))
            full.paste(img, (round(off.x), rh - round(off.y) - img.height))
            img = full
        if room["flip"][0]:
            img = img.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
        if room["flip"][1]:
            img = img.transpose(Image.Transpose.FLIP_TOP_BOTTOM)
        if tinted:
            tint = Image.new("RGBA", img.size, tuple(round(c * 255) for c in room["tint"]))
            img = ImageChops.multiply(img, tint)
        return img

    def write_art(self, path):
        """Packs every drawn room's sprite, coloured as in game, into one lossless WebP sheet.

        Sprites are trimmed to their opaque pixels and packed in rows, tallest first, ART_WIDTH
        wide with ART_GAP transparent pixels between them. Returns the sheet size and a list in
        drawing order of [x, y, w, h, sx, sy, sw, sh]: the trimmed sprite on the map in SVG
        units, and its rectangle in the sheet in pixels.
        """
        items = []
        for room in self.rooms.values():
            if not room["loops"]:
                continue
            img = self._image(room, tinted=True)
            box = img.getbbox()
            if box:
                items.append((room, img.crop(box), box, img.size))
        x = y = row = 0
        at = {}
        for room, img, _, _ in sorted(items, key=lambda i: -i[1].height):
            if x + img.width > ART_WIDTH:
                x, y, row = 0, y + row + ART_GAP, 0
            at[room["name"]] = (x, y)
            x += img.width + ART_GAP
            row = max(row, img.height)
        sheet = Image.new("RGBA", (ART_WIDTH, y + row))
        placed = []
        for room, img, box, size in items:
            sx, sy = at[room["name"]]
            sheet.paste(img, (sx, sy))
            kx, ky = room["w"] / size[0], room["h"] / size[1]
            left = room["x"] - room["w"] / 2 + box[0] * kx
            top = room["y"] + room["h"] / 2 - box[1] * ky
            placed.append([round(left * SCALE, 1), round(-top * SCALE, 1),
                           round(img.width * kx * SCALE, 1), round(img.height * ky * SCALE, 1),
                           sx, sy, img.width, img.height])
        sheet.save(path, "WEBP", lossless=True, method=6)
        return sheet.size, placed

    @staticmethod
    def outline(room):
        """Outline loops of a room at its place on the map, in SVG units."""
        cx, cy = room["x"] * SCALE, -room["y"] * SCALE
        return [[(cx + px, cy + py) for px, py in loop] for loop in room["loops"]]

    def scene_rect(self, room, tilemap, rect):
        """A rectangle in scene units mapped onto the room, in SVG units (GameMap.GetMapPosition).

        The scene's tilemap (width, height) spans the room sprite; the rectangle is clipped to it.
        """
        tw, th = tilemap
        x0, y0, x1, y1 = max(rect[0], 0), max(rect[1], 0), min(rect[2], tw), min(rect[3], th)
        if x0 > x1 or y0 > y1 or not room["w"] or not room["h"]:
            return None
        left, bottom = room["x"] - room["w"] / 2, room["y"] - room["h"] / 2
        mx0, mx1 = left + x0 / tw * room["w"], left + x1 / tw * room["w"]
        my0, my1 = bottom + y0 / th * room["h"], bottom + y1 / th * room["h"]
        return [round(mx0 * SCALE, 1), round(-my1 * SCALE, 1),
                round((mx1 - mx0) * SCALE, 1), round((my1 - my0) * SCALE, 1)]
