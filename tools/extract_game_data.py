"""Regenerates data/fish.js and data/map.js from a Hollow Knight: Silksong install.

    python tools/extract_game_data.py --game "<Steam>/steamapps/common/Hollow Knight Silksong"

Reads the fishing catch tables, rarity, in-game hints, descriptions and every
fishing spot in every scene from the game's Addressables bundles and English
localisation, then rewrites data/fish.js (FISH and LOOT). Fish keep their number
and icon from the current data/fish.js, matched by name; fish not in it are
appended and reported, since they still need an icon. data/map.js (MAP) holds the
in-game map traced into SVG paths, with every fishing room and spot on it.

Requires: pip install -r tools/requirements.txt
"""
import argparse
import base64
import html
import json
import math
import os
import re
import struct
import sys
import warnings
from collections import defaultdict
from multiprocessing import Pool

warnings.filterwarnings("ignore")

import UnityPy  # noqa: E402
import UnityPy.config  # noqa: E402
from Crypto.Cipher import AES  # noqa: E402

from game_map import SCALE, GameMap, path_data  # noqa: E402

# AES-256-ECB key of Team Cherry's localisation TextAssets (base64, PKCS7).
LOC_KEY = b"UKu52ePUBwetZ9wNX88o54dnfKRu0T1l"

DATA_BUNDLES = [
    "reelbugs.bundle",
    "reelbuggroups.bundle",
    "reelbugreferences.bundle",
    "reelbugregions.bundle",
    "globalsettings_assets_all.bundle",
]
SOURCE_CLASSES = ("ReelbugSource", "SurfaceWaterRegion", "LavaBox")
SCENE_MANAGER_CLASS = "CustomSceneManager"
TILEMAP_CLASS = "tk2dTileMap"
SCAN_VERSION = 2  # scene scan cache format

TIER = {0: "Common", 1: "Uncommon", 2: "Rare"}
LURE_REGULAR, LURE_LAVA, LURE_LIFEBLOOD = 0, 1, 2
BEHAVIOUR_ITEM, BEHAVIOUR_CURRENCY, BEHAVIOUR_JUNK, BEHAVIOUR_BOSS, BEHAVIOUR_NONE = 5, 6, 7, 8, 9
EXTRA_ORDER = ["item", "boss", "rosaries", "junk", "none"]
SPOT_MARGIN = 8  # SVG units a spot box may reach past its room's drawing (water sits on the bottom edge)
BOSS_NAMES = {"Boss Blue Angel": "Plasmidia"}

# Scene name -> (area, sub-location). Scenes not listed fall through to PREFIX.
EXACT = {
    "bay_island_pillars": ("The Pillars", ""),
    "bay_mansion": ("Saltbreak Manor", ""),
    "bay_mansion_basement": ("Saltbreak Manor", "basement"),
    "bay_island_clam": ("Clambite Cove", ""),
    "bay_island_tavern": ("The Salty Shell", ""),
    "bay_island_test": ("Sharpshoal Reef", ""),
    "bay_island": ("Gamorga", ""),
    "bay_island_basement": ("Gamorga", "basement"),
    "bay_island_basement_03": ("Gamorga", "basement"),
    "bay_island_twins": ("Twin Isles", ""),
    "bay_treasure_island": ("Pharloom Bay", "treasure island"),
    "bay_raft": ("Pharloom Bay", "raft"),
    "bay_open_sea": ("Pharloom Bay", "open sea"),
    "bay_armada": ("Pharloom Bay", "armada"),
    "bay_04": ("Bilewater", "seaside"),
    "bay_05": ("Pale Lake", ""),
    "aqueduct_05": ("Pale Lake", ""),
    "bonegrave": ("Bone Bottom", "Bonegrave"),
    "sprintmaster_cave": ("Far Fields", "Sprintmaster Arena"),
    "shadow_weavehome": ("Bilewater", "weaver home"),
    "room_forge": ("Deep Docks", "Forge"),
    "room_crowcourt_02": ("Greymoor", "Crowcourt"),
    "greymoor_15": ("Greymoor", "Craw Lake"),
    "greymoor_15b": ("Greymoor", "Craw Lake"),
    "peak_06": ("Mount Fay", "Brightvein"),
    "song_10": ("The Citadel", "spa"),
    "room_caravan_spa": ("Flea Caravan", "spa"),
    "bone_east_01": ("Deep Docks", ""),
    "bone_east_12": ("Deep Docks", ""),
}
PREFIX = [
    ("bay_cave", "Drowned Depths"), ("bay_fort", "Scourer's Fort"), ("bay_", "Pharloom Bay"),
    ("tut_", "Moss Grotto"), ("crawl_", "Wormways"), ("weave_", "Weavenest Atla"), ("clover_", "Verdania"),
    ("arborium_", "Memorium"), ("greymoor_", "Greymoor"), ("wisp_", "Wisp Thicket"), ("shellwood_", "Shellwood"),
    ("slab_", "The Slab"), ("peak_", "Mount Fay"), ("hang_", "High Halls"), ("song_", "The Citadel"),
    ("under_", "Underworks"), ("dock_", "Deep Docks"), ("bone_east_", "Far Fields"), ("bone_", "The Marrow"),
    ("abyss_", "The Abyss"), ("shadow_", "Bilewater"), ("dust_", "Sinner's Road"),
    ("aqueduct_", "Putrified Ducts"), ("belltown_", "Bellhart"), ("mosstown_", "Mosshome"),
]
# Event variants of a room that duplicate its fishing spots.
SKIP_SCENES = {"aqueduct_05_festival"}
# Directions from the Steam guide that the game data does not carry: fish -> area -> note.
GUIDE_NOTES = {"Slig": {"Pharloom Bay": "behind the Seaswimmer"}}


def unity_version(game_dir):
    """Highest Unity version string embedded in UnityPlayer.dll (bundles ship with it stripped)."""
    data = open(os.path.join(game_dir, "UnityPlayer.dll"), "rb").read()
    found = {m.decode() for m in re.findall(rb"\b(\d{4}\.\d+\.\d+[abfp]\d+)\b", data)}
    if not found:
        sys.exit("No Unity version found in UnityPlayer.dll")
    return max(found, key=lambda v: [int(x) for x in re.findall(r"\d+", v)])


def find_files(root, names):
    found = {}
    for d, _, files in os.walk(root):
        for f in files:
            if f in names:
                found[f] = os.path.join(d, f)
    missing = set(names) - set(found)
    if missing:
        sys.exit(f"Missing bundles: {', '.join(sorted(missing))}")
    return found


def fix_text(s):
    return s.replace("�", "'").replace("’", "'").replace("<br>", " ").strip()


class Localisation:
    """English text sheets from resources.assets, decrypted on first use."""

    def __init__(self, data_dir):
        self.assets = {}
        self.sheets = {}
        env = UnityPy.load(os.path.join(data_dir, "resources.assets"))
        for obj in env.objects:
            if obj.type.name != "TextAsset":
                continue
            name = obj.peek_name()
            if name.startswith("EN_"):
                self.assets[name[3:]] = obj

    def sheet(self, name):
        if name not in self.sheets:
            script = self.assets[name].read().m_Script
            raw = script.encode("utf-8", "surrogateescape") if isinstance(script, str) else bytes(script)
            plain = AES.new(LOC_KEY, AES.MODE_ECB).decrypt(base64.b64decode(raw))
            text = plain[:-plain[-1]].decode("utf-8", "replace")
            self.sheets[name] = {
                m.group(1): html.unescape(m.group(2))
                for m in re.finditer(r'<entry name="([^"]+)">(.*?)</entry>', text, re.S)
            }
        return self.sheets[name]

    def get(self, ref):
        return fix_text(self.sheet(ref["Sheet"]).get(ref["Key"], ref["Key"]))


def monoscript_ids(aa_dir):
    """MonoScript class name -> path id, from the shared monoscripts bundle."""
    name = next(f for f in os.listdir(aa_dir) if f.endswith("_monoscripts.bundle"))
    ids = {}
    for obj in UnityPy.load(os.path.join(aa_dir, name)).objects:
        if obj.type.name == "MonoScript":
            ids[obj.read().m_ClassName] = obj.path_id
    return ids


def load_assets(paths, script_ids):
    """Every MonoBehaviour of the given bundles: path id -> {script, name, tree}.

    PPtrs between these bundles are resolved by path id alone; Addressables path ids are
    hashes, unique across bundles.
    """
    class_of = {pid: name for name, pid in script_ids.items()}
    assets = {}
    for p in paths:
        for obj in UnityPy.load(p).objects:
            if obj.type.name != "MonoBehaviour":
                continue
            tree = obj.read_typetree()
            script = class_of.get(tree["m_Script"]["m_PathID"], "")
            assets[obj.path_id] = {"script": script, "name": tree.get("m_Name", ""), "tree": tree}
    return assets


def collectable_names(path, pids, loc):
    """Display names of the collectable items (item catches) with the given path ids."""
    names = {}
    for obj in UnityPy.load(path).objects:
        if obj.path_id in pids:
            names[obj.path_id] = loc.get(obj.read_typetree()["displayName"])
    return names


# ---------- scene scan (worker processes) ----------

_SCAN = {}


def _init_worker(version, source_ids, manager_id, tilemap_id):
    UnityPy.config.FALLBACK_UNITY_VERSION = version
    _SCAN["sources"] = source_ids
    _SCAN["manager"] = manager_id
    _SCAN["tilemap"] = tilemap_id


def _qmul(a, b):
    ax, ay, az, aw = a
    bx, by, bz, bw = b
    return (
        aw * bx + ax * bw + ay * bz - az * by,
        aw * by - ax * bz + ay * bw + az * bx,
        aw * bz + ax * by - ay * bx + az * bw,
        aw * bw - ax * bx - ay * by - az * bz,
    )


def _angle_z(q):
    """Z euler angle of a quaternion, in radians."""
    x, y, z, w = q
    return math.atan2(2 * (w * z + x * y), 1 - 2 * (y * y + z * z))


def _affine(m, n):
    """Product m * n of 2D affine maps (a, b, c, d, tx, ty): x' = a x + c y + tx, y' = b x + d y + ty."""
    a1, b1, c1, d1, x1, y1 = m
    a2, b2, c2, d2, x2, y2 = n
    return (a1 * a2 + c1 * b2, b1 * a2 + d1 * b2, a1 * c2 + c1 * d2, b1 * c2 + d1 * d2,
            a1 * x2 + c1 * y2 + x1, b1 * x2 + d1 * y2 + y1)


def _placement(gobj):
    """World Z angle (degrees) of a GameObject and the world box of its BoxCollider2D.

    The box is [left, bottom, right, top]; without a BoxCollider2D it is the object's position.
    Transforms are folded from the root down.
    """
    transform = box = None
    for c in gobj.m_Component:
        comp = c.component.read()
        kind = comp.object_reader.type.name
        if kind in ("Transform", "RectTransform") and transform is None:
            transform = comp
        elif kind == "BoxCollider2D" and box is None:
            box = comp
    chain = []
    while transform is not None:
        chain.append(transform)
        father = transform.m_Father
        transform = father.read() if father and father.m_PathID else None
    q = (0.0, 0.0, 0.0, 1.0)
    m = (1.0, 0.0, 0.0, 1.0, 0.0, 0.0)
    for t in reversed(chain):
        r, p, s = t.m_LocalRotation, t.m_LocalPosition, t.m_LocalScale
        q = _qmul(q, (r.x, r.y, r.z, r.w))
        a = _angle_z((r.x, r.y, r.z, r.w))
        m = _affine(m, (math.cos(a) * s.x, math.sin(a) * s.x, -math.sin(a) * s.y, math.cos(a) * s.y, p.x, p.y))
    corners = [(0.0, 0.0)]
    if box is not None:
        o, size = box.m_Offset, box.m_Size
        corners = [(o.x + i * size.x / 2, o.y + j * size.y / 2) for i in (-1, 1) for j in (-1, 1)]
    pts = [(m[0] * x + m[2] * y + m[4], m[1] * x + m[3] * y + m[5]) for x, y in corners]
    rect = [round(f(p[k] for p in pts), 2) for f, k in ((min, 0), (min, 1), (max, 0), (max, 1))]
    return math.degrees(_angle_z(q)) % 360, rect


def _scan_scene(path):
    """Fishing spots, tilemap size and map zone of one scene bundle."""
    rows = []
    for obj in UnityPy.load(path).objects:
        if obj.type.name != "MonoBehaviour":
            continue
        raw = obj.get_raw_data()
        if len(raw) < 28:
            continue
        # MonoBehaviour layout: m_GameObject PPtr (12), m_Enabled (1, aligned to 4), m_Script PPtr.
        script = struct.unpack_from("<q", raw, 20)[0]
        if script == _SCAN["manager"]:
            rows.append({"kind": "scene", "zone": obj.read_typetree().get("mapZone")})
        elif script == _SCAN["tilemap"]:
            tree = obj.read_typetree()
            rows.append({"kind": "tilemap", "w": tree["width"], "h": tree["height"]})
        elif script in _SCAN["sources"]:
            tree = obj.read_typetree()
            try:
                angle, rect = _placement(obj.read().m_GameObject.read())
            except Exception:
                angle, rect = None, None
            rows.append({
                "kind": "source",
                "class": _SCAN["sources"][script],
                "group": tree["reelbugGroup"]["m_PathID"],
                "persistent": tree["reelbugGroupPersistent"]["m_PathID"],
                "chance": tree.get("reelbugGroupPersistentChance"),
                "reject": tree.get("rejectReelbugLure"),
                "lavafall": tree.get("isLavaFall"),
                "angle_z": angle,
                "rect": rect,
            })
    return os.path.basename(path)[:-len(".bundle")], rows


def scan_scenes(aa_dir, version, script_ids, jobs):
    scene_dir = os.path.join(aa_dir, "scenes_scenes_scenes")
    paths = sorted(os.path.join(scene_dir, f) for f in os.listdir(scene_dir) if f.endswith(".bundle"))
    sources = {script_ids[c]: c for c in SOURCE_CLASSES}
    result = {}
    init = (version, sources, script_ids[SCENE_MANAGER_CLASS], script_ids[TILEMAP_CLASS])
    with Pool(jobs, _init_worker, init) as pool:
        for i, (name, rows) in enumerate(pool.imap_unordered(_scan_scene, paths), 1):
            result[name] = rows
            if i % 100 == 0 or i == len(paths):
                print(f"  scenes {i}/{len(paths)}", flush=True)
    return result


# ---------- data assembly ----------

def place(scene):
    if scene in EXACT:
        return EXACT[scene]
    for prefix, area in PREFIX:
        if scene.startswith(prefix):
            return area, ""
    print(f"  warning: no area for scene {scene}", file=sys.stderr)
    return scene, ""


def fishable_spots(scenes, assets):
    """Every spot that can take a cast: scene, area, lava, catch table, one-off item table.

    rect is the spot's water or lava box in scene units, tilemap the scene's size, and idx
    the spot's number within its scene.
    """
    settings = next(v for v in assets.values() if v["script"] == "Reelbugs")["tree"]
    zone_default = [p["m_PathID"] for p in settings["mapZoneDefaultGroups"]]
    spots = []
    for scene, rows in sorted(scenes.items()):
        if scene in SKIP_SCENES:
            continue
        zone = next((r["zone"] for r in rows if r["kind"] == "scene"), None)
        tilemaps = [(r["w"], r["h"]) for r in rows if r["kind"] == "tilemap"]
        tilemap = max(tilemaps, key=lambda t: t[0] * t[1], default=None)
        idx = 0
        for r in rows:
            if r["kind"] != "source" or r["reject"] or r["lavafall"]:
                continue
            a = r["angle_z"]
            if a is not None and min(a, 360 - a) > 0.1:
                continue
            group = r["group"] or (zone_default[zone] if zone is not None and zone < len(zone_default) else 0)
            if group not in assets:
                continue
            area, note = place(scene)
            spots.append({
                "scene": scene, "area": area, "note": note, "lava": r["class"] == "LavaBox",
                "group": group, "persistent": r["persistent"], "chance": r["chance"],
                "rect": r["rect"], "tilemap": tilemap, "idx": idx,
            })
            idx += 1
    return spots


def build(assets, spots, loc, item_names, existing):
    def lure_of(ref):
        return assets[ref]["tree"]["requiredLureType"]

    def chances(group, lure):
        entries = [e for e in assets[group]["tree"]["reelbugGroup"]
                   if e["Probability"] > 0 and lure_of(e["Reelbug"]["m_PathID"]) in (-1, lure)]
        total = sum(e["Probability"] for e in entries)
        return {e["Reelbug"]["m_PathID"]: e["Probability"] / total for e in entries} if total else {}

    refs_by_item = defaultdict(set)
    for pid, v in assets.items():
        if v["script"] == "Reelbug":
            refs_by_item[v["tree"]["collectibleItem"]["m_PathID"]].add(pid)

    old = {f["name"].lower(): f for f in existing}
    next_num = max((f["num"] for f in existing), default=0) + 1
    fish = []
    for pid, v in assets.items():
        if v["script"] != "CollectableItemReelbug":
            continue
        t = v["tree"]
        name = loc.get(t["displayName"])
        refs = refs_by_item[pid]
        lifeblood = any(lure_of(r) == LURE_LIFEBLOOD for r in refs)

        areas = {}
        for s in spots:
            lure = LURE_LIFEBLOOD if lifeblood else (LURE_LAVA if s["lava"] else LURE_REGULAR)
            table = chances(s["group"], lure)
            c = max((table.get(r, 0) for r in refs), default=0)
            if c <= 0:
                continue
            a = areas.setdefault((s["area"], s["lava"]), {"area": s["area"], "lava": s["lava"], "chance": 0, "rooms": {}, "notes": set()})
            a["chance"] = max(a["chance"], c)
            room = a["rooms"].setdefault(s["scene"], {"id": s["scene"], "chance": 0, "spots": []})
            room["chance"] = max(room["chance"], c)
            room["spots"].append(s["idx"])
            if s["note"]:
                a["notes"].add(s["note"])
        for (area, lava), a in areas.items():
            note = GUIDE_NOTES.get(name, {}).get(area)
            if note and not lava:
                a["notes"].add(note)
        spot_list = sorted(areas.values(), key=lambda a: (-a["chance"], a["area"]))

        lures = sorted({"Lifeblood" if lifeblood else ("Lava" if a["lava"] else "Regular") for a in spot_list})
        prev = old.get(name.lower())
        if prev is None:
            print(f"  new fish: {name} (#{next_num}) needs an icon in images/fish/", file=sys.stderr)
        region = assets[t["region"]["m_PathID"]]["tree"] if t["region"]["m_PathID"] in assets else None
        fish.append({
            "num": prev["num"] if prev else next_num,
            "name": name,
            "tier": TIER[t["rewardTier"]],
            "lure": "Lifeblood" if lifeblood else ("Regular" if "Regular" in lures else "Lava"),
            "lures": lures,
            "hint": loc.get(region["hintDescription"]) if region else "",
            "desc": loc.get(t["description"]),
            "img": prev["img"] if prev else "",
            "spots": [{
                "area": a["area"],
                "note": ", ".join(sorted(a["notes"])),
                "lava": a["lava"],
                "chance": round(a["chance"] * 100),
                "rooms": [{**r, "chance": round(r["chance"] * 100)}
                          for r in sorted(a["rooms"].values(), key=lambda r: (-r["chance"], r["id"]))],
            } for a in spot_list],
        })
        if prev is None:
            next_num += 1
    fish.sort(key=lambda f: f["num"])

    loot = defaultdict(list)
    for s in spots:
        if s["persistent"] in assets:
            ref = assets[s["persistent"]]["tree"]["reelbugGroup"][0]["Reelbug"]["m_PathID"]
            item = assets[ref]["tree"]["collectibleItem"]["m_PathID"]
            loot[item_names.get(item, assets[ref]["name"])].append(
                {"area": s["area"], "note": s["note"], "lava": s["lava"], "chance": s["chance"]})
        for e in assets[s["group"]]["tree"]["reelbugGroup"]:
            ref = assets.get(e["Reelbug"]["m_PathID"])
            if ref and ref["tree"]["behaviour"] == BEHAVIOUR_BOSS:
                name = BOSS_NAMES.get(ref["name"], ref["name"]) + " (boss)"
                loot[name].append({"area": s["area"], "note": s["note"] or "deepest cave", "lava": s["lava"], "chance": None, "lure": "Lifeblood"})
    loot_list = [{"name": k, "where": sorted(v, key=lambda w: -(w["chance"] or 0))} for k, v in sorted(loot.items())]
    return fish, loot_list


def read_existing(path):
    if not os.path.exists(path):
        return []
    text = open(path, encoding="utf-8").read()
    start = text.index("const FISH = ") + len("const FISH = ")
    return json.JSONDecoder().raw_decode(text, start)[0]


def _depth(value):
    """Nesting depth of arrays and objects: 0 for a scalar."""
    if isinstance(value, dict):
        value = list(value.values())
    if isinstance(value, list):
        return 1 + max((_depth(v) for v in value), default=0)
    return 0


def compact_json(value, level=0):
    """Indented JSON; arrays and objects at most two levels deep stay on one line up to 100 characters."""
    one = json.dumps(value, ensure_ascii=False)
    depth = _depth(value)
    if depth == 0 or (depth <= 2 and len(one) <= 100):
        return one
    pad, end = "  " * (level + 1), "  " * level
    if isinstance(value, list):
        items = [pad + compact_json(v, level + 1) for v in value]
        return "[\n" + ",\n".join(items) + "\n" + end + "]"
    items = [pad + json.dumps(k, ensure_ascii=False) + ": " + compact_json(v, level + 1) for k, v in value.items()]
    return "{\n" + ",\n".join(items) + "\n" + end + "}"


def write_fish_js(path, fish, loot):
    text = (
        "// Generated by tools/extract_game_data.py. Catches in Saltservant Scratch's list order.\n"
        "// spots: areas sorted by base catch chance per cast (%), best first; rooms: scenes in that area,\n"
        "// each with its chance and the numbers of its spots (MAP.rooms[id].spots) that hold the catch.\n"
        "const FISH = " + compact_json(fish) + ";\n\n"
        "// One-off item catches (chance per cast until caught) and the boss catch.\n"
        "const LOOT = " + compact_json(loot) + ";\n"
    )
    with open(path, "w", encoding="utf-8", newline="\n") as out:
        out.write(text)


def scene_of_piece(name, scene_names):
    """The scene a map object draws: its own name, or the longest scene name it extends with '_'."""
    key = name.lower().replace(" ", "")
    if key in scene_names:
        return key
    owners = [s for s in scene_names if key.startswith(s + "_")]
    return max(owners, key=len, default=None)


def clip_rect(rect, frame):
    """[x, y, w, h] cut to a frame {x, y, w, h}; None when nothing is left."""
    x0, y0 = max(rect[0], frame["x"]), max(rect[1], frame["y"])
    x1, y1 = min(rect[0] + rect[2], frame["x"] + frame["w"]), min(rect[1] + rect[3], frame["y"] + frame["h"])
    if x1 <= x0 or y1 < y0:
        return None
    return [round(x0, 1), round(y0, 1), round(x1 - x0, 1), round(y1 - y0, 1)]


def spot_extras(spots, assets, item_names):
    """Catches besides fish, per spot: (scene, idx) -> [{kind, name, chance}].

    kind is "item" (a one-off item; once marks a roll that pays out once, checked before the
    table each cast), "boss", "rosaries", "junk" or "none" (the spot never bites). chance is
    the base % per cast with the spot's own lure; the boss has none (it needs the Lifeblood Lure).
    """
    out = {}
    for s in spots:
        lure = LURE_LAVA if s["lava"] else LURE_REGULAR
        entries = [(e["Probability"], assets[e["Reelbug"]["m_PathID"]])
                   for e in assets[s["group"]]["tree"]["reelbugGroup"]
                   if e["Probability"] > 0 and e["Reelbug"]["m_PathID"] in assets]
        allowed = [(p, ref) for p, ref in entries if ref["tree"]["requiredLureType"] in (-1, lure)]
        total = sum(p for p, _ in allowed) or 1
        extras, sums = [], defaultdict(float)
        if s["persistent"] in assets:
            ref = assets[assets[s["persistent"]]["tree"]["reelbugGroup"][0]["Reelbug"]["m_PathID"]]
            name = item_names.get(ref["tree"]["collectibleItem"]["m_PathID"], ref["name"])
            extras.append({"kind": "item", "name": name, "chance": round(s["chance"]), "once": 1})
        for p, ref in entries:
            if ref["tree"]["behaviour"] == BEHAVIOUR_BOSS:
                extras.append({"kind": "boss", "name": BOSS_NAMES.get(ref["name"], ref["name"]), "chance": None})
        for p, ref in allowed:
            behaviour = ref["tree"]["behaviour"]
            if behaviour == BEHAVIOUR_ITEM:
                name = item_names.get(ref["tree"]["collectibleItem"]["m_PathID"], ref["name"])
                extras.append({"kind": "item", "name": name, "chance": round(p / total * 100)})
            elif behaviour == BEHAVIOUR_CURRENCY:
                sums["rosaries"] += p
            elif behaviour == BEHAVIOUR_JUNK:
                sums["junk"] += p
            elif behaviour == BEHAVIOUR_NONE:
                sums["none"] += p
        for kind, p in sums.items():
            extras.append({"kind": kind, "name": kind, "chance": round(p / total * 100)})
        out[(s["scene"], s["idx"])] = extras
    return out


def room_extras(spot_lists):
    """Merges the extras of a room's spots: one entry per kind and name, at its best chance."""
    merged = {}
    for extras in spot_lists:
        for e in extras:
            key = (e["kind"], e["name"])
            if key not in merged or (e["chance"] or 0) > (merged[key]["chance"] or 0):
                merged[key] = e
    return sorted(merged.values(), key=lambda e: (EXTRA_ORDER.index(e["kind"]), -(e["chance"] or 0), e["name"]))


def write_map_js(path, game_map, spots, extras, scene_names, art):
    """MAP: the traced in-game map with every fishing room and spot on it, in SVG units.

    art: {src, size, rooms} for the room art sheet that GameMap.write_art made; rooms in
    drawing order, each [x, y, w, h, sx, sy, sw, sh].

    rooms: scene -> {name, area, note, other, d (outline path), box [x, y, w, h], dot, spots};
    other lists the catches besides fish (spot_extras merged over the room); spots
    follow the scene's spot numbers (idx), each [x, y, w, h, lava] or null when unplaced. A
    room the map does not draw has an empty d and a dot [x, y] at its map position; a scene
    without a map object (the sailing scenes) is marked offmap and has no geometry.
    base: path of every other room. labels and insets come from GameMap.
    """
    by_scene = defaultdict(list)
    for s in spots:
        by_scene[s["scene"]].append(s)
    pieces = defaultdict(list)
    for name in game_map.rooms:
        pieces[scene_of_piece(name, scene_names)].append(name)

    rooms, drawn = {}, set()
    for scene in sorted(by_scene):
        area, note = place(scene)
        other = room_extras(extras[(scene, s["idx"])] for s in by_scene[scene])
        own = next((game_map.rooms[n] for n in pieces.get(scene, []) if n.lower() == scene), None)
        if own is None:
            rooms[scene] = {"name": scene, "area": area, "note": note, "other": other, "offmap": 1, "spots": []}
            continue
        loops = [loop for n in pieces[scene] for loop in game_map.outline(game_map.rooms[n])]
        drawn.update(pieces[scene])
        pts = [p for loop in loops for p in loop]
        rooms[scene] = {"name": own["name"], "area": area, "note": note, "other": other, "d": path_data(loops)}
        if pts:
            x0, y0 = min(p[0] for p in pts), min(p[1] for p in pts)
            x1, y1 = max(p[0] for p in pts), max(p[1] for p in pts)
            rooms[scene]["box"] = [round(x0), round(y0), round(x1 - x0), round(y1 - y0)]
        else:
            # Not drawn on the map (an interior or arena): a dot where the map places it.
            cx, cy = round(own["x"] * SCALE), round(-own["y"] * SCALE)
            rooms[scene]["dot"] = [cx, cy]
            rooms[scene]["box"] = [cx - 24, cy - 24, 48, 48]
        # The tilemap spans the sprite's whole rect, which can reach past what the map draws
        # (island sea water, the undrawn middle of the Abyss shaft): spots keep to the drawing.
        bx, by, bw, bh = rooms[scene]["box"]
        drawing = {"x": bx - SPOT_MARGIN, "y": by - SPOT_MARGIN, "w": bw + SPOT_MARGIN * 2, "h": bh + SPOT_MARGIN * 2}
        rooms[scene]["spots"] = []
        for s in sorted(by_scene[scene], key=lambda s: s["idx"]):
            rect = game_map.scene_rect(own, s["tilemap"], s["rect"]) if s["tilemap"] and s["rect"] else None
            if rect:
                rect = clip_rect(rect, drawing)
            rooms[scene]["spots"].append(rect + [int(s["lava"])] if rect else None)

    base = [loop for name, r in game_map.rooms.items() if name not in drawn for loop in game_map.outline(r)]
    pts = [p for r in game_map.rooms.values() for loop in game_map.outline(r) for p in loop]
    pts += [(i["x"], i["y"]) for i in game_map.insets] + [(i["x"] + i["w"], i["y"] + i["h"]) for i in game_map.insets]
    x0, y0 = min(p[0] for p in pts), min(p[1] for p in pts)
    x1, y1 = max(p[0] for p in pts), max(p[1] for p in pts)
    labels = [{k: label[k] for k in ("text", "kind", "x", "y", "line")} for label in game_map.labels]
    insets = [{k: i[k] for k in ("title", "x", "y", "w", "h")} for i in game_map.insets]

    dump = lambda v: json.dumps(v, ensure_ascii=False, separators=(",", ":"))
    with open(path, "w", encoding="utf-8", newline="\n") as out:
        out.write("// Generated by tools/extract_game_data.py from the game's map prefab.\n")
        out.write("// SVG units: map units x 32, y down. Island maps sit in insets right of the world map.\n")
        out.write("const MAP = {\n")
        out.write(f'"box":{dump([round(x0), round(y0), round(x1 - x0), round(y1 - y0)])},\n')
        out.write(f'"labels":{dump(labels)},\n')
        out.write(f'"insets":{dump(insets)},\n')
        out.write(f'"base":{dump(path_data(base))},\n')
        out.write(f'"art":{{"src":{dump(art["src"])},"size":{dump(art["size"])},"rooms":[\n')
        out.write(",\n".join(dump(r) for r in art["rooms"]))
        out.write("\n]},\n")
        out.write('"rooms":{\n')
        out.write(",\n".join(f"{dump(k)}:{dump(v)}" for k, v in rooms.items()))
        out.write("\n}\n};\n")
    missing = sorted(k for k, v in rooms.items() if v.get("offmap"))
    print(f"wrote {path}: {len(rooms) - len(missing)} fishing rooms on the map"
          + (f"; not on it: {', '.join(missing)}" if missing else ""))


def report_changes(old, new):
    before = {f["name"]: {(s["area"], s["lava"]) for s in f.get("spots", [])} for f in old}
    for f in new:
        now = {(s["area"], s["lava"]) for s in f["spots"]}
        was = before.get(f["name"], set())
        added, removed = now - was, was - now
        if f["name"] in before and (added or removed):
            fmt = lambda xs: ", ".join(a + (" (lava)" if lava else "") for a, lava in sorted(xs))
            print(f"  #{f['num']} {f['name']}: +[{fmt(added)}] -[{fmt(removed)}]")


def main():
    repo = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
    ap = argparse.ArgumentParser(description=__doc__.splitlines()[0])
    ap.add_argument("--game", required=True, help="Hollow Knight Silksong install folder")
    ap.add_argument("--out", default=os.path.join(repo, "data", "fish.js"), help="fish.js to rewrite")
    ap.add_argument("--map-out", default=os.path.join(repo, "data", "map.js"), help="map.js to rewrite")
    ap.add_argument("--art-out", default=os.path.join(repo, "images", "map", "rooms.webp"),
                    help="room art sheet to rewrite; map.js links it relative to the page")
    ap.add_argument("--cache", help="JSON file for the scene scan; reused when it exists")
    ap.add_argument("--jobs", type=int, default=os.cpu_count() or 4)
    args = ap.parse_args()

    data_dir = os.path.join(args.game, "Hollow Knight Silksong_Data")
    aa_dir = os.path.join(data_dir, "StreamingAssets", "aa", "StandaloneWindows64")
    version = unity_version(args.game)
    UnityPy.config.FALLBACK_UNITY_VERSION = version
    print(f"Unity {version}")

    script_ids = monoscript_ids(aa_dir)
    bundles = find_files(aa_dir, set(DATA_BUNDLES) | {"collectableitems.bundle"})
    assets = load_assets([bundles[b] for b in DATA_BUNDLES], script_ids)
    loc = Localisation(data_dir)
    print(f"{sum(v['script'] == 'CollectableItemReelbug' for v in assets.values())} fish, "
          f"{sum(v['script'] == 'ReelbugGroup' for v in assets.values())} catch tables")

    scenes = None
    if args.cache and os.path.exists(args.cache):
        cached = json.load(open(args.cache, encoding="utf-8"))
        if isinstance(cached, dict) and cached.get("version") == SCAN_VERSION:
            scenes = cached["scenes"]
            print(f"scene scan from {args.cache}")
        else:
            print(f"{args.cache} holds an older scan format; rescanning")
    if scenes is None:
        print("scanning scenes")
        scenes = scan_scenes(aa_dir, version, script_ids, args.jobs)
        if args.cache:
            json.dump({"version": SCAN_VERSION, "scenes": scenes}, open(args.cache, "w", encoding="utf-8"))
    spots = fishable_spots(scenes, assets)
    print(f"{len(spots)} fishable spots in {len({s['scene'] for s in spots})} rooms")

    item_pids = set()
    for s in spots:
        if s["persistent"] in assets:
            ref = assets[s["persistent"]]["tree"]["reelbugGroup"][0]["Reelbug"]["m_PathID"]
            item_pids.add(assets[ref]["tree"]["collectibleItem"]["m_PathID"])
        for e in assets[s["group"]]["tree"]["reelbugGroup"]:
            ref = assets.get(e["Reelbug"]["m_PathID"])
            if ref and ref["tree"]["behaviour"] == BEHAVIOUR_ITEM:
                item_pids.add(ref["tree"]["collectibleItem"]["m_PathID"])
    item_names = collectable_names(bundles["collectableitems.bundle"], item_pids, loc)

    existing = read_existing(args.out)
    fish, loot = build(assets, spots, loc, item_names, existing)
    report_changes(existing, fish)
    write_fish_js(args.out, fish, loot)
    print(f"wrote {args.out}: {len(fish)} fish, {len(loot)} loot entries")

    print("tracing the game map")
    game_map = GameMap(aa_dir, {pid: name for name, pid in script_ids.items()}, loc)
    os.makedirs(os.path.dirname(args.art_out), exist_ok=True)
    size, placed = game_map.write_art(args.art_out)
    art = {"src": os.path.relpath(args.art_out, repo).replace(os.sep, "/"), "size": list(size), "rooms": placed}
    print(f"wrote {args.art_out}: {size[0]}x{size[1]}, {len(placed)} rooms, {os.path.getsize(args.art_out) / 1e6:.2f} MB")
    write_map_js(args.map_out, game_map, spots, spot_extras(spots, assets, item_names), set(scenes), art)


if __name__ == "__main__":
    main()
