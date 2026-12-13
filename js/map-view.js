// Interactive map of the fishing rooms, drawn from MAP (data/map.js) in SVG units.
// Uses FISH, caught, matches() and update() from checklist.js.
const FishMap = (() => {
  const SVG_NS = "http://www.w3.org/2000/svg";
  const RAMP = [[47, 95, 107], [95, 211, 191], [230, 196, 106]];
  const MIN_WIDTH = 120;
  const LABEL_PX = 12;
  const LANDMARK_FAR = 1.6;
  const DOT_RADIUS = 9;
  const WIDE = window.matchMedia("(min-width: 1100px)");
  const OTHER_NAMES = { rosaries: "Rosaries", junk: "Junk" };
  const ART_KEY = "silksong-map-art";

  const box = { x: 0, y: 0, w: 1, h: 1 };
  const rooms = new Map();
  const roomFish = new Map();
  let panel, view, svg, tip, labelGroup, chanceGroup, artGroup;
  let built = false;
  let artOn = false;
  let selected = null;
  let pinned = null;

  function svgEl(tag, attrs, cls) {
    const e = document.createElementNS(SVG_NS, tag);
    for (const [k, v] of Object.entries(attrs || {}))
      e.setAttribute(k, v);
    if (cls)
      e.setAttribute("class", cls);
    return e;
  }

  function ramp(t) {
    t = Math.min(Math.max(t, 0), 1) * (RAMP.length - 1);
    const i = Math.min(Math.floor(t), RAMP.length - 2);
    const f = t - i;
    const c = RAMP[i].map((v, k) => Math.round(v + (RAMP[i + 1][k] - v) * f));
    return "rgb(" + c.join(",") + ")";
  }

  const rampCss = () => "linear-gradient(90deg, " + RAMP.map((_, i) => ramp(i / (RAMP.length - 1))).join(", ") + ")";

  // Room id -> catches there: [{ f, chance, lava, spots }], best chance first.
  function indexRooms() {
    for (const f of FISH) {
      for (const s of f.spots) {
        for (const r of s.rooms) {
          if (!roomFish.has(r.id))
            roomFish.set(r.id, []);
          roomFish.get(r.id).push({ f, chance: r.chance, lava: s.lava, spots: r.spots });
        }
      }
    }
    for (const list of roomFish.values())
      list.sort((a, b) => b.chance - a.chance || a.f.num - b.f.num);
  }

  function build() {
    for (const inset of MAP.insets)
      svg.append(svgEl("rect", { x: inset.x, y: inset.y, width: inset.w, height: inset.h, rx: 10 }, "inset-box"));
    svg.append(svgEl("path", { d: MAP.base }, "base"));
    artGroup = svgEl("g", null, "art-layer");
    svg.append(artGroup);
    const roomGroup = svgEl("g");
    const spotGroup = svgEl("g");
    for (const [id, r] of Object.entries(MAP.rooms)) {
      if (r.offmap)
        continue;
      const shapes = [];
      if (r.d)
        shapes.push(svgEl("path", { d: r.d }, "room"));
      if (r.dot)
        shapes.push(svgEl("circle", { cx: r.dot[0], cy: r.dot[1], r: DOT_RADIUS }, "room dot"));
      for (const s of shapes) {
        s.dataset.room = id;
        roomGroup.append(s);
      }
      const spots = r.spots.map(s => {
        if (!s)
          return null;
        const rect = svgEl("rect", { x: s[0], y: s[1], width: Math.max(s[2], 2), height: Math.max(s[3], 2) },
          "spot-box " + (s[4] ? "lava" : "water"));
        spotGroup.append(rect);
        return rect;
      });
      rooms.set(id, { shapes, spots, box: r.box });
    }
    svg.append(roomGroup, spotGroup);

    labelGroup = svgEl("g");
    for (const inset of MAP.insets) {
      const t = svgEl("text", { x: inset.x, y: inset.y, dx: "0.7em", dy: "1.5em" }, "inset-title");
      t.textContent = inset.title;
      labelGroup.append(t);
    }
    for (const label of MAP.labels) {
      const t = svgEl("text", { x: label.x, y: label.y, dy: (label.line * 1.2) + "em" }, label.kind + "-label");
      t.textContent = label.text;
      labelGroup.append(t);
    }
    chanceGroup = svgEl("g");
    svg.append(labelGroup, chanceGroup);
    built = true;
  }

  // Game art: each room cut from the sheet by a nested SVG whose viewBox is the sprite's
  // rectangle in the sheet. The sheet downloads the first time the art is switched on.

  function fillArt() {
    const [width, height] = MAP.art.size;
    for (const [x, y, w, h, sx, sy, sw, sh] of MAP.art.rooms) {
      const frame = svgEl("svg", {
        x,
        y,
        width: w,
        height: h,
        viewBox: sx + " " + sy + " " + sw + " " + sh,
        preserveAspectRatio: "none",
      });
      frame.append(svgEl("image", { href: MAP.art.src, width, height }));
      artGroup.append(frame);
    }
  }

  function setArt(on) {
    artOn = on;
    try {
      localStorage.setItem(ART_KEY, on ? "1" : "0");
    } catch (e) {}
    const button = $("mapArt");
    button.setAttribute("aria-pressed", String(on));
    if (!on || artGroup.childElementCount) {
      svg.classList.toggle("art", on);
      return;
    }
    button.textContent = "Loading...";
    const sheet = new Image();
    sheet.onload = () => {
      fillArt();
      button.textContent = "Game art";
      svg.classList.toggle("art", artOn);
    };
    sheet.onerror = () => {
      button.textContent = "Game art";
      button.setAttribute("aria-pressed", "false");
      artOn = false;
    };
    sheet.src = MAP.art.src;
  }

  // View: the visible part of the map in SVG units, kept at the element's aspect ratio.

  function applyView() {
    const w = view.clientWidth || 1;
    const h = view.clientHeight || 1;
    box.h = box.w * h / w;
    svg.setAttribute("viewBox", box.x + " " + box.y + " " + box.w + " " + box.h);
    const k = box.w / w;
    labelGroup.setAttribute("font-size", LABEL_PX * k);
    chanceGroup.setAttribute("font-size", LABEL_PX * k);
    svg.classList.toggle("far", k > LANDMARK_FAR);
  }

  const clampWidth = w => Math.min(Math.max(w, MIN_WIDTH), MAP.box[2] * 1.6);

  function fitBox(b) {
    const w = view.clientWidth || 1;
    const h = view.clientHeight || 1;
    const need = Math.max(b[2], b[3] * w / h) * 1.15;
    box.w = clampWidth(need);
    box.h = box.w * h / w;
    box.x = b[0] + b[2] / 2 - box.w / 2;
    box.y = b[1] + b[3] / 2 - box.h / 2;
    applyView();
  }

  function union(boxes) {
    if (!boxes.length)
      return MAP.box;
    const x0 = Math.min(...boxes.map(b => b[0]));
    const y0 = Math.min(...boxes.map(b => b[1]));
    const x1 = Math.max(...boxes.map(b => b[0] + b[2]));
    const y1 = Math.max(...boxes.map(b => b[1] + b[3]));
    return [x0, y0, x1 - x0, y1 - y0];
  }

  function zoomAt(cx, cy, factor) {
    const k = box.w / (view.clientWidth || 1);
    const px = box.x + cx * k;
    const py = box.y + cy * k;
    const w = clampWidth(box.w * factor);
    const f = w / box.w;
    box.x = px - (px - box.x) * f;
    box.y = py - (py - box.y) * f;
    box.w = w;
    applyView();
  }

  function fishRooms(num) {
    const f = FISH.find(f => f.num === num);
    return f ? f.spots.flatMap(s => s.rooms.map(r => ({ ...r, lava: s.lava, area: s.area }))) : [];
  }

  function fitCurrent() {
    let ids;
    if (selected != null)
      ids = fishRooms(selected).map(r => r.id);
    else if (state.area !== "all")
      ids = [...rooms.keys()].filter(id => MAP.rooms[id].area === state.area);
    else
      ids = [];
    fitBox(union(ids.filter(id => rooms.has(id)).map(id => rooms.get(id).box)));
  }

  // Painting: overview shades rooms by how many listed fish live there; a selected fish
  // shades its rooms by catch chance and lights the spots that hold it.

  function paint() {
    chanceGroup.replaceChildren();
    svg.classList.toggle("fish-mode", selected != null);
    if (selected != null)
      paintFish();
    else
      paintOverview();
    if (pinned)
      showTip(pinned);
  }

  // A catch in a room passes the lure filter when that lure works there.
  function lureOk(c) {
    if (state.lure === "all")
      return true;
    if (state.lure === "Lava")
      return c.lava;
    if (state.lure === "Lifeblood")
      return c.f.lure === "Lifeblood";
    return !c.lava && c.f.lure !== "Lifeblood";
  }

  function paintOverview() {
    const counts = new Map();
    for (const [id, list] of roomFish) {
      const area = MAP.rooms[id] ? MAP.rooms[id].area : "";
      const shown = state.region === "all" || isDlcArea(area) === (state.region === "dlc");
      const fish = shown ? list.filter(c => matches(c.f) && lureOk(c)) : [];
      counts.set(id, new Set(fish.map(c => c.f.num)).size);
    }
    const max = Math.max(1, ...counts.values());
    for (const [id, room] of rooms) {
      const n = counts.get(id) || 0;
      for (const s of room.shapes) {
        s.style.fill = n ? ramp(n / max) : "";
        s.classList.toggle("dim", !n);
      }
      for (const s of room.spots) {
        if (s)
          s.setAttribute("class", s.getAttribute("class").replace(/ (lit|off)/g, ""));
      }
    }
    setTitle(null);
    const legend = $("mapLegend");
    legend.replaceChildren();
    const r = el("span", null, "Fish listed per room: 1");
    const bar = el("span", "ramp");
    bar.style.background = rampCss();
    r.append(bar, document.createTextNode(String(max)));
    legend.append(r, swatch("water", "fishing water"), swatch("lava", "lava pool"));
  }

  function paintFish() {
    const list = fishRooms(selected);
    const byId = new Map(list.map(r => [r.id, r]));
    const max = Math.max(1, ...list.map(r => r.chance));
    const min = Math.min(...list.map(r => r.chance));
    for (const [id, room] of rooms) {
      const r = byId.get(id);
      for (const s of room.shapes) {
        s.style.fill = r ? ramp(0.15 + 0.85 * r.chance / max) : "";
        s.classList.toggle("dim", !r);
      }
      room.spots.forEach((s, i) => {
        if (!s)
          return;
        const base = s.getAttribute("class").replace(/ (lit|off)/g, "");
        s.setAttribute("class", base + (!r ? " off" : r.spots.includes(i) ? " lit" : ""));
      });
      if (r) {
        const b = room.box;
        const t = svgEl("text", { x: b[0] + b[2] / 2, y: b[1] + b[3] / 2 }, "chance-label");
        t.textContent = r.chance + "%";
        chanceGroup.append(t);
      }
    }
    const f = FISH.find(f => f.num === selected);
    setTitle(f, list);
    const legend = $("mapLegend");
    legend.replaceChildren();
    const r = el("span", null, "Chance per cast: " + min + "%");
    const bar = el("span", "ramp");
    bar.style.background = rampCss();
    r.append(bar, document.createTextNode(max + "%"));
    legend.append(r, swatch(f.lure === "Lava" ? "lava" : "water", "spots with " + f.name));
    const off = list.filter(r => MAP.rooms[r.id] && MAP.rooms[r.id].offmap);
    if (off.length) {
      const names = off.map(r => {
        const m = MAP.rooms[r.id];
        return m.area + (m.note ? " (" + m.note + ")" : "") + " " + r.chance + "%";
      });
      legend.append(el("span", null, "At sea, off the map: " + names.join(", ")));
    }
  }

  function swatch(kind, text) {
    const s = el("span");
    const chip = el("span", "swatch");
    chip.style.background = kind === "lava" ? "var(--lava)" : "var(--regular)";
    s.append(chip, document.createTextNode(text));
    return s;
  }

  function setTitle(f, list) {
    const title = $("mapTitle");
    title.replaceChildren();
    if (!f) {
      title.append(el("span", null, "Fishing rooms"));
      title.append(el("span", "sub", state.area !== "all" ? state.area : "hover or tap a room"));
      return;
    }
    const img = el("img");
    img.src = f.img;
    img.alt = "";
    const onMap = list.filter(r => rooms.has(r.id)).length;
    title.append(img, el("span", null, f.name), el("span", "sub", onMap + (onMap === 1 ? " room" : " rooms")));
    const clear = el("button", "clear", "All fish");
    clear.title = "Show every fishing room again";
    clear.addEventListener("click", () => showFish(null));
    title.append(clear);
  }

  // Tooltip: what lives in a room. It follows the mouse, or stays put after a tap or click.

  function roomOf(target) {
    const shape = target.closest && target.closest(".room");
    return shape ? shape.dataset.room : null;
  }

  function showTip(id, clientX, clientY) {
    const m = MAP.rooms[id];
    tip.replaceChildren();
    tip.append(el("h3", null, m.area + (m.note ? " · " + m.note : "")));
    tip.append(el("div", "room-id", m.name));
    const list = (roomFish.get(id) || []);
    const ul = el("ul");
    for (const c of list) {
      const li = el("li", (caught.has(c.f.num) ? "caught" : "") + (c.f.num === selected ? " selected" : ""));
      const b = el("button", null, c.f.name);
      b.title = "Show " + c.f.name + " on the map";
      b.addEventListener("click", () => showFish(c.f.num));
      li.append(b);
      if (c.lava)
        li.append(el("span", "tag lava", "LAVA"));
      li.append(el("span", "pct", c.chance + "%"));
      ul.append(li);
    }
    if (list.length)
      tip.append(ul);
    const other = m.other || [];
    if (other.some(o => o.kind === "none")) {
      tip.append(el("div", "none", "Nothing ever bites here."));
    } else if (other.length) {
      tip.append(el("div", "also", list.length ? "Also" : "No fish, only"));
      const more = el("ul", "other");
      for (const o of other) {
        const li = el("li");
        li.append(el("span", null, OTHER_NAMES[o.kind] || o.name));
        if (o.once)
          li.append(el("span", "tag", "ONE-OFF"));
        li.append(el("span", "pct", o.chance != null ? o.chance + "%" : "Lifeblood Lure"));
        more.append(li);
      }
      tip.append(more);
    } else if (!list.length) {
      tip.append(el("div", "none", "No fish"));
    }
    tip.hidden = false;
    if (clientX != null) {
      const r = view.getBoundingClientRect();
      const x = Math.min(clientX - r.left + 14, r.width - tip.offsetWidth - 6);
      const y = Math.min(clientY - r.top + 14, r.height - tip.offsetHeight - 6);
      tip.style.left = Math.max(6, x) + "px";
      tip.style.top = Math.max(6, y) + "px";
    }
  }

  function hideTip() {
    tip.hidden = true;
    tip.classList.remove("pinned");
    for (const s of svg.querySelectorAll(".room.pinned"))
      s.classList.remove("pinned");
    pinned = null;
  }

  function pin(id, clientX, clientY) {
    hideTip();
    pinned = id;
    for (const s of rooms.get(id).shapes)
      s.classList.add("pinned");
    showTip(id, clientX, clientY);
    tip.classList.add("pinned");
  }

  function bindPointer() {
    const pointers = new Map();
    let gesture = null;

    view.addEventListener("pointerdown", ev => {
      if (ev.target.closest(".map-tip"))
        return;
      try {
        view.setPointerCapture(ev.pointerId);
      } catch (e) {}
      pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
      if (pointers.size === 1)
        gesture = { moved: 0, target: ev.target };
    });

    view.addEventListener("pointermove", ev => {
      const prev = pointers.get(ev.pointerId);
      if (!prev) {
        if (ev.pointerType === "mouse" && !pinned) {
          const id = roomOf(ev.target);
          if (id)
            showTip(id, ev.clientX, ev.clientY);
          else
            tip.hidden = true;
        }
        return;
      }
      const k = box.w / (view.clientWidth || 1);
      if (pointers.size === 1) {
        box.x -= (ev.clientX - prev.x) * k;
        box.y -= (ev.clientY - prev.y) * k;
        gesture.moved += Math.abs(ev.clientX - prev.x) + Math.abs(ev.clientY - prev.y);
        if (gesture.moved > 4) {
          view.classList.add("dragging");
          if (!pinned)
            tip.hidden = true;
        }
        applyView();
      } else {
        const other = [...pointers].find(([id]) => id !== ev.pointerId)[1];
        const before = Math.hypot(prev.x - other.x, prev.y - other.y);
        const after = Math.hypot(ev.clientX - other.x, ev.clientY - other.y);
        const r = view.getBoundingClientRect();
        if (before > 0 && after > 0)
          zoomAt((ev.clientX + other.x) / 2 - r.left, (ev.clientY + other.y) / 2 - r.top, before / after);
        gesture.moved += 10;
      }
      pointers.set(ev.pointerId, { x: ev.clientX, y: ev.clientY });
    });

    const end = ev => {
      if (!pointers.delete(ev.pointerId) || pointers.size)
        return;
      view.classList.remove("dragging");
      if (gesture && gesture.moved <= 4 && ev.type === "pointerup") {
        const id = roomOf(gesture.target);
        if (id)
          pin(id, ev.clientX, ev.clientY);
        else
          hideTip();
      }
      gesture = null;
    };
    view.addEventListener("pointerup", end);
    view.addEventListener("pointercancel", end);
    view.addEventListener("pointerleave", ev => {
      if (ev.pointerType === "mouse" && !pinned && !pointers.size)
        tip.hidden = true;
    });

    view.addEventListener("wheel", ev => {
      ev.preventDefault();
      const r = view.getBoundingClientRect();
      const delta = ev.deltaY * (ev.deltaMode === 1 ? 33 : 1);
      zoomAt(ev.clientX - r.left, ev.clientY - r.top, Math.exp(delta * 0.0015));
    }, { passive: false });
  }

  function isOpen() {
    return !panel.hidden;
  }

  // The address keeps the map's state: #map, or #map/<fish number> with a fish selected.
  function saveHash() {
    const hash = !isOpen() ? "" : selected != null ? "#map/" + selected : "#map";
    history.replaceState(null, "", location.pathname + location.search + hash);
  }

  function open() {
    if (isOpen())
      return;
    panel.hidden = false;
    document.body.classList.add("map-open");
    $("mapToggle").setAttribute("aria-pressed", "true");
    if (!built) {
      build();
      paint();
      fitCurrent();
      let stored = null;
      try {
        stored = localStorage.getItem(ART_KEY);
      } catch (e) {}
      if (stored === "1")
        setArt(true);
    } else {
      applyView();
      paint();
    }
    saveHash();
  }

  function close() {
    panel.hidden = true;
    document.body.classList.remove("map-open");
    $("mapToggle").setAttribute("aria-pressed", "false");
    hideTip();
    saveHash();
  }

  function showFish(num) {
    selected = num;
    hideTip();
    open();
    update();
    fitCurrent();
    saveHash();
  }

  function restore() {
    const m = /^#map(?:\/(\d+))?$/.exec(location.hash);
    if (!m)
      return;
    const num = m[1] ? +m[1] : null;
    if (num != null && FISH.some(f => f.num === num))
      showFish(num);
    else
      open();
  }

  function init() {
    panel = $("mapPanel");
    view = $("mapView");
    svg = $("mapSvg");
    tip = $("mapTip");
    indexRooms();
    bindPointer();
    const centre = factor => zoomAt(view.clientWidth / 2, view.clientHeight / 2, factor);
    $("mapZoomIn").addEventListener("click", () => centre(0.7));
    $("mapZoomOut").addEventListener("click", () => centre(1 / 0.7));
    $("mapFit").addEventListener("click", fitCurrent);
    $("mapArt").addEventListener("click", () => setArt(!artOn));
    $("mapClose").addEventListener("click", close);
    new ResizeObserver(() => {
      if (built && isOpen())
        applyView();
    }).observe(view);
    document.addEventListener("keydown", ev => {
      if (ev.key !== "Escape" || !isOpen())
        return;
      if (pinned)
        hideTip();
      else if (!WIDE.matches)
        close();
    });
  }

  return {
    init,
    restore,
    showFish,
    selected: () => selected,
    toggle: () => (isOpen() ? close() : open()),
    refresh: () => {
      if (built && isOpen())
        paint();
    },
    focusArea: () => {
      if (built && isOpen() && selected == null)
        fitCurrent();
    },
  };
})();
