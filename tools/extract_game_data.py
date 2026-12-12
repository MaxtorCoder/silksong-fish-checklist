"""Regenerates fish.js from a Hollow Knight: Silksong install.

    python tools/extract_game_data.py --game "<Steam>/steamapps/common/Hollow Knight Silksong"

Reads the fishing catch tables, rarity, in-game hints, descriptions and every
fishing spot in every scene from the game's Addressables bundles and English
localisation, then rewrites fish.js (FISH and LOOT). Fish keep their number,
icon and map from the current fish.js, matched by name; fish not in it are
appended and reported, since they still need an icon.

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

TIER = {0: "Common", 1: "Uncommon", 2: "Rare"}
LURE_REGULAR, LURE_LAVA, LURE_LIFEBLOOD = 0, 1, 2
BEHAVIOUR_BOSS = 8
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


def _init_worker(version, source_ids, manager_id):
    UnityPy.config.FALLBACK_UNITY_VERSION = version
    _SCAN["sources"] = source_ids
    _SCAN["manager"] = manager_id


def _qmul(a, b):
    ax, ay, az, aw = a
    bx, by, bz, bw = b
    return (
        aw * bx + ax * bw + ay * bz - az * by,
        aw * by - ax * bz + ay * bw + az * bx,
        aw * bz + ax * by - ay * bx + az * bw,
        aw * bw - ax * bx - ay * by - az * bz,
    )


def _world_angle_z(gobj):
    """World Z euler angle in degrees, folding parent rotations from the root down."""
    transform = None
    for c in gobj.m_Component:
        comp = c.component.read()
        if comp.object_reader.type.name in ("Transform", "RectTransform"):
            transform = comp
            break
    chain = []
    while transform is not None:
        r = transform.m_LocalRotation
        chain.append((r.x, r.y, r.z, r.w))
        father = transform.m_Father
        transform = father.read() if father and father.m_PathID else None
    q = (0.0, 0.0, 0.0, 1.0)
    for r in reversed(chain):
        q = _qmul(q, r)
    x, y, z, w = q
    return math.degrees(math.atan2(2 * (w * z + x * y), 1 - 2 * (y * y + z * z))) % 360


def _scan_scene(path):
    """Fishing spots and map zone of one scene bundle."""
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
        elif script in _SCAN["sources"]:
            tree = obj.read_typetree()
            try:
                angle = _world_angle_z(obj.read().m_GameObject.read())
            except Exception:
                angle = None
            rows.append({
                "kind": "source",
                "class": _SCAN["sources"][script],
                "group": tree["reelbugGroup"]["m_PathID"],
                "persistent": tree["reelbugGroupPersistent"]["m_PathID"],
                "chance": tree.get("reelbugGroupPersistentChance"),
                "reject": tree.get("rejectReelbugLure"),
                "lavafall": tree.get("isLavaFall"),
                "angle_z": angle,
            })
    return os.path.basename(path)[:-len(".bundle")], rows


def scan_scenes(aa_dir, version, script_ids, jobs):
    scene_dir = os.path.join(aa_dir, "scenes_scenes_scenes")
    paths = sorted(os.path.join(scene_dir, f) for f in os.listdir(scene_dir) if f.endswith(".bundle"))
    sources = {script_ids[c]: c for c in SOURCE_CLASSES}
    result = {}
    with Pool(jobs, _init_worker, (version, sources, script_ids[SCENE_MANAGER_CLASS])) as pool:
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
    """Every spot that can take a cast: scene, area, lava, catch table, one-off item table."""
    settings = next(v for v in assets.values() if v["script"] == "Reelbugs")["tree"]
    zone_default = [p["m_PathID"] for p in settings["mapZoneDefaultGroups"]]
    spots = []
    for scene, rows in sorted(scenes.items()):
        if scene in SKIP_SCENES:
            continue
        zone = next((r["zone"] for r in rows if r["kind"] == "scene"), None)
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
            })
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
            a = areas.setdefault((s["area"], s["lava"]), {"area": s["area"], "lava": s["lava"], "chance": 0, "rooms": set(), "notes": set()})
            a["chance"] = max(a["chance"], c)
            a["rooms"].add(s["scene"])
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
                "rooms": len(a["rooms"]),
            } for a in spot_list],
            "map": prev.get("map") if prev else None,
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


def write_fish_js(path, fish, loot):
    with open(path, "w", encoding="utf-8", newline="\n") as out:
        out.write("// Generated by tools/extract_game_data.py. Catches in Saltservant Scratch's list order.\n")
        out.write("// spots: areas sorted by base catch chance per cast (%), best first.\n")
        out.write("const FISH = " + json.dumps(fish, indent=2, ensure_ascii=False) + ";\n\n")
        out.write("// One-off item catches (chance per cast until caught) and the boss catch.\n")
        out.write("const LOOT = " + json.dumps(loot, indent=2, ensure_ascii=False) + ";\n")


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
    ap.add_argument("--out", default=os.path.join(repo, "fish.js"), help="fish.js to rewrite")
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

    if args.cache and os.path.exists(args.cache):
        scenes = json.load(open(args.cache, encoding="utf-8"))
        print(f"scene scan from {args.cache}")
    else:
        print("scanning scenes")
        scenes = scan_scenes(aa_dir, version, script_ids, args.jobs)
        if args.cache:
            json.dump(scenes, open(args.cache, "w", encoding="utf-8"))
    spots = fishable_spots(scenes, assets)
    print(f"{len(spots)} fishable spots in {len({s['scene'] for s in spots})} rooms")

    item_pids = set()
    for s in spots:
        if s["persistent"] in assets:
            ref = assets[s["persistent"]]["tree"]["reelbugGroup"][0]["Reelbug"]["m_PathID"]
            item_pids.add(assets[ref]["tree"]["collectibleItem"]["m_PathID"])
    item_names = collectable_names(bundles["collectableitems.bundle"], item_pids, loc)

    existing = read_existing(args.out)
    fish, loot = build(assets, spots, loc, item_names, existing)
    report_changes(existing, fish)
    write_fish_js(args.out, fish, loot)
    print(f"wrote {args.out}: {len(fish)} fish, {len(loot)} loot entries")


if __name__ == "__main__":
    main()
