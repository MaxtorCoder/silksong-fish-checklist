const KEY = "silksong-sea-of-sorrow-fish";
const MILESTONES = [
  { at: 12, label: "12: Wish, see all species" },
  { at: 22, label: "22: Lava Lure" },
  { at: 36, label: "36: Lifeblood Lure key" },
];
const LURES = ["Regular", "Lava", "Lifeblood"];
const DLC_AREAS = new Set([
  "Pharloom Bay", "Twin Isles", "Clambite Cove", "The Salty Shell", "Sharpshoal Reef",
  "The Pillars", "Gamorga", "Scourer's Fort", "Saltbreak Manor", "Drowned Depths",
]);
const PIN = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2a7 7 0 0 0-7 7c0 5.2 7 13 7 13s7-7.8 7-13a7 7 0 0 0-7-7zm0 9.5a2.5 2.5 0 1 1 0-5 2.5 2.5 0 0 1 0 5z"/></svg>';
const SHOWN_SPOTS = 3;

let caught = new Set();
try {
  caught = new Set(JSON.parse(localStorage.getItem(KEY) || "[]"));
} catch (e) {}
const state = { region: "all", show: "all", lure: "all", area: "all", q: "" };
const isDlcArea = area => DLC_AREAS.has(area.replace("’", "'"));

for (const f of FISH) {
  for (const s of f.spots)
    s.dlc = isDlcArea(s.area);
  f.dlc = f.spots.some(s => s.dlc);
  f.base = f.spots.some(s => !s.dlc);
  f.search = [f.name, f.num, f.desc, f.hint, ...f.spots.map(s => s.area + " " + s.note)].join(" ").toLowerCase();
}
const AREAS = [...new Set(FISH.flatMap(f => f.spots.map(s => s.area)))].sort();
const cards = new Map();
const spotRows = [];
const $ = id => document.getElementById(id);

function save() {
  try {
    localStorage.setItem(KEY, JSON.stringify([...caught].sort((a, b) => a - b)));
  } catch (e) {}
}

function el(tag, cls, text) {
  const e = document.createElement(tag);
  if (cls)
    e.className = cls;
  if (text != null)
    e.textContent = text;
  return e;
}

function build() {
  const grid = $("grid");
  for (const f of FISH) {
    const card = el("div", "card");
    card.tabIndex = 0;
    card.setAttribute("role", "checkbox");
    const num = el("span", "num", "#" + String(f.num).padStart(2, "0") + " · ");
    num.append(el("span", "tier " + f.tier, f.tier));
    card.append(num);
    card.append(el("span", "box"));
    const art = el("div", "art");
    const img = el("img");
    img.src = f.img;
    img.alt = f.name;
    art.append(img);
    card.append(art);
    const head = el("div", "head");
    head.append(el("span", "name", f.name));
    head.append(el("span", "lure " + f.lure, f.lure + " lure"));
    card.append(head);
    card.append(buildWhere(f));
    const hint = el("p", "hint", f.hint);
    hint.prepend(el("b", null, "Hint"));
    card.append(hint);
    card.append(el("p", "desc", f.desc));
    card.addEventListener("click", () => toggle(f.num));
    card.addEventListener("keydown", ev => {
      if (ev.target === card && (ev.key === " " || ev.key === "Enter")) {
        ev.preventDefault();
        toggle(f.num);
      }
    });
    cards.set(f.num, card);
    grid.append(card);
  }
  const select = $("area");
  for (const [label, dlc] of [["Sea of Sorrow (DLC)", true], ["Base game", false]]) {
    const group = document.createElement("optgroup");
    group.label = label;
    for (const a of AREAS.filter(a => isDlcArea(a) === dlc))
      group.append(new Option(a, a));
    select.append(group);
  }
  const bar = $("bar");
  for (const m of MILESTONES) {
    const t = el("div", "tick");
    t.style.left = (m.at / FISH.length * 100) + "%";
    t.dataset.at = m.at;
    t.append(el("span", null, m.label));
    bar.append(t);
  }
  buildLoot();
}

function placeEl(s) {
  const place = el("span", "place");
  const area = el("span", "area", s.area);
  area.title = "Show all fish in " + s.area;
  area.addEventListener("click", ev => {
    ev.stopPropagation();
    setArea(s.area);
  });
  place.append(area);
  if (s.dlc)
    place.append(el("span", "tag", "DLC"));
  if (s.lava)
    place.append(el("span", "tag lava", "LAVA"));
  return place;
}

// Areas sorted by catch chance; the first SHOWN_SPOTS are listed, the rest behind a toggle.
function buildWhere(f) {
  const where = el("div", f.base ? "where" : "where dlc");
  const label = el("div", "label");
  const left = el("span");
  left.innerHTML = PIN + "Caught at";
  label.append(left, el("span", "per", "chance / cast"));
  where.append(label);
  f.spots.forEach((s, i) => {
    const row = el("div", "spot" + (i === 0 ? " best" : "") + (i >= SHOWN_SPOTS ? " extra" : ""));
    row.append(placeEl(s));
    const rooms = s.rooms.length;
    const chance = el("span", "chance", s.chance + "%");
    chance.title = "Base chance per cast in the best room" + (rooms > 1 ? " (" + rooms + " rooms here)" : "");
    row.append(chance);
    const notes = [s.note, rooms > 1 ? rooms + " rooms" : ""].filter(Boolean).join(" · ");
    if (notes)
      row.append(el("span", "note", notes));
    where.append(row);
    spotRows.push({ row, area: s.area });
  });
  const actions = el("div", "where-actions");
  const extra = f.spots.length - SHOWN_SPOTS;
  if (extra > 0) {
    const moreText = "+" + extra + " more " + (extra === 1 ? "area" : "areas");
    const more = el("button", "more", moreText);
    more.addEventListener("click", ev => {
      ev.stopPropagation();
      const open = where.classList.toggle("open");
      more.textContent = open ? "Show fewer" : moreText;
    });
    actions.append(more);
  }
  const onMap = el("button", "onmap");
  onMap.innerHTML = PIN + "Show on map";
  onMap.title = "Show every room " + f.name + " lives in";
  onMap.addEventListener("click", ev => {
    ev.stopPropagation();
    FishMap.showFish(f.num);
  });
  actions.append(onMap);
  where.append(actions);
  return where;
}

function buildLoot() {
  const body = $("loot");
  for (const item of LOOT) {
    const tr = el("tr");
    tr.append(el("td", "item", item.name));
    const td = el("td");
    for (const w of item.where) {
      const row = el("div", "row");
      row.append(placeEl({ ...w, dlc: isDlcArea(w.area) }));
      if (w.note)
        row.append(el("span", "note", " " + w.note + " "));
      row.append(el("span", "pct", w.chance != null ? w.chance + "% / cast" : "needs Lifeblood Lure"));
      td.append(row);
    }
    tr.append(td);
    body.append(tr);
  }
}

function toggle(num) {
  if (caught.has(num))
    caught.delete(num);
  else
    caught.add(num);
  save();
  update();
}

function matches(f) {
  const has = caught.has(f.num);
  if (state.region === "dlc" && !f.dlc)
    return false;
  if (state.region === "base" && !f.base)
    return false;
  if (state.show === "caught" && !has)
    return false;
  if (state.show === "missing" && has)
    return false;
  if (state.lure !== "all" && !f.lures.includes(state.lure))
    return false;
  if (state.area !== "all" && !f.spots.some(s => s.area === state.area))
    return false;
  return !state.q || f.search.includes(state.q);
}

function update() {
  let visible = 0;
  for (const f of FISH) {
    const card = cards.get(f.num);
    const has = caught.has(f.num);
    card.classList.toggle("caught", has);
    card.setAttribute("aria-checked", has);
    card.classList.toggle("on-map", FishMap.selected() === f.num);
    const show = matches(f);
    card.classList.toggle("hidden", !show);
    if (show)
      visible++;
  }
  $("empty").classList.toggle("hidden", visible > 0);
  for (const s of spotRows)
    s.row.classList.toggle("hit", s.area === state.area);

  const n = caught.size;
  $("count").textContent = n + " / " + FISH.length;
  $("fill").style.width = (n / FISH.length * 100) + "%";
  for (const t of document.querySelectorAll(".tick"))
    t.classList.toggle("done", n >= +t.dataset.at);
  const next = MILESTONES.find(m => n < m.at);
  if (n === FISH.length)
    $("next").textContent = "All species caught.";
  else if (next)
    $("next").textContent = "Next: " + next.label.replace(/^\d+: /, "") + " at " + next.at + " (" + (next.at - n) + " to go)";
  else
    $("next").textContent = (FISH.length - n) + " to go";

  const stat = (label, color, all) =>
    '<b style="color: var(--' + color + ')">' + label + "</b> " + all.filter(f => caught.has(f.num)).length + "/" + all.length;
  $("lurestats").innerHTML =
    stat("Sea of Sorrow", "dlc", FISH.filter(f => f.dlc)) + " &middot; " +
    stat("Base game", "accent", FISH.filter(f => f.base)) +
    '<span class="sep">|</span>' +
    LURES.map(l => stat(l, l.toLowerCase(), FISH.filter(f => f.lure === l))).join(" &middot; ");

  for (const opt of $("area").options) {
    if (opt.value === "all")
      continue;
    const all = FISH.filter(f => f.spots.some(s => s.area === opt.value));
    const got = all.filter(f => caught.has(f.num)).length;
    opt.textContent = opt.value + "  (" + got + "/" + all.length + ")" + (got === all.length ? " ✓" : "");
  }
  FishMap.refresh();
}

function inRegion(area, region) {
  return region === "all" || area === "all" || isDlcArea(area) === (region === "dlc");
}

function setArea(area) {
  if (!inRegion(area, state.region))
    setRegion("all", false);
  state.area = area;
  $("area").value = area;
  update();
  FishMap.focusArea(area);
  window.scrollTo({ top: 0 });
}

function setRegion(region, refresh = true) {
  state.region = region;
  markSegment("region", region);
  for (const group of $("area").querySelectorAll("optgroup"))
    group.hidden = region !== "all" && (group.label.includes("DLC") !== (region === "dlc"));
  if (!inRegion(state.area, region)) {
    state.area = "all";
    $("area").value = "all";
  }
  if (refresh)
    update();
}

function markSegment(id, value) {
  for (const b of $(id).children)
    b.classList.toggle("on", b.dataset.v === value);
}

function segment(id, onChange) {
  $(id).addEventListener("click", ev => {
    const b = ev.target.closest("button");
    if (b)
      onChange(b.dataset.v);
  });
}

// The map panel sits below the sticky header on wide screens.
new ResizeObserver(() => {
  document.documentElement.style.setProperty("--header-h", $("header").offsetHeight + "px");
}).observe($("header"));

$("q").addEventListener("input", ev => {
  state.q = ev.target.value.trim().toLowerCase();
  update();
});
$("area").addEventListener("change", ev => setArea(ev.target.value));
$("mapToggle").addEventListener("click", () => FishMap.toggle());
$("reset").addEventListener("click", () => {
  if (caught.size && confirm("Clear all " + caught.size + " caught fish?")) {
    caught.clear();
    save();
    update();
  }
});
segment("region", v => setRegion(v));
segment("show", v => {
  state.show = v;
  markSegment("show", v);
  update();
});
segment("lure", v => {
  state.lure = v;
  markSegment("lure", v);
  update();
});
build();
FishMap.init();
update();
FishMap.restore();
