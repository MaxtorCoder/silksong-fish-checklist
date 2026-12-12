// Catches in Saltservant Scratch's list order.
// loc: comma-separated areas, an optional (note) after an area.
const FISH = [
  {
    "num": 1,
    "name": "Spindlefin",
    "lure": "Regular",
    "loc": "The Pillars",
    "desc": "Common ocean dweller. Swims close to coastlines in small schools, searching for food.",
    "img": "images/fish/01-spindlefin.png",
    "map": null
  },
  {
    "num": 2,
    "name": "Slig",
    "lure": "Regular",
    "loc": "Pharloom Bay (behind the Seaswimmer), Drowned Depths",
    "desc": "Soft, tentacled creature that floats along ocean currents, feeding on detritus.",
    "img": "images/fish/02-slig.png",
    "map": null
  },
  {
    "num": 3,
    "name": "Squibble",
    "lure": "Regular",
    "loc": "Saltbreak Manor",
    "desc": "Larval form of a Squib. A more effective swimmer than its parents, but cannot yet emerge from the water.",
    "img": "images/fish/03-squibble.png",
    "map": null
  },
  {
    "num": 4,
    "name": "Flinnlin",
    "lure": "Regular",
    "loc": "Saltbreak Manor",
    "desc": "Flighty and fast bug that, upon reaching adulthood, can briefly fly above the water's surface.",
    "img": "images/fish/04-flinnlin.png",
    "map": null
  },
  {
    "num": 5,
    "name": "Sea Criggle",
    "lure": "Regular",
    "loc": "Clambite Cove",
    "desc": "Crusty crawler that lives amongst large herds upon Pharloom Bay's shallow reefs.",
    "img": "images/fish/05-sea-criggle.png",
    "map": null
  },
  {
    "num": 6,
    "name": "Salt Urchin",
    "lure": "Regular",
    "loc": "The Salty Shell",
    "desc": "Common ocean creature. Filters salt from the water to fortify its shell.",
    "img": "images/fish/06-salt-urchin.png",
    "map": null
  },
  {
    "num": 7,
    "name": "Cuegong",
    "lure": "Regular",
    "loc": "Saltbreak Manor, The Pillars",
    "desc": "Soft cylindrical creature that can suction nutrients through its dual mouths.",
    "img": "images/fish/07-cuegong.png",
    "map": null
  },
  {
    "num": 8,
    "name": "Shell Hermit",
    "lure": "Regular",
    "loc": "Sharpshoal Reef",
    "desc": "Soft crustacean inhabiting a discarded shell for defence. As it grows larger, it will seek out new shells.",
    "img": "images/fish/08-shell-hermit.png",
    "map": null
  },
  {
    "num": 9,
    "name": "Pod Hermit",
    "lure": "Regular",
    "loc": "Sharpshoal Reef",
    "desc": "Soft crustacean inhabiting a hollowed-out seagrass pod. The pod provides defence as well as nutrition.",
    "img": "images/fish/09-pod-hermit.png",
    "map": null
  },
  {
    "num": 10,
    "name": "Cone Hermit",
    "lure": "Regular",
    "loc": "Sharpshoal Reef",
    "desc": "Soft crustacean inhabiting a discarded cone-crust. The hard, sharp material can be used as a weapon.",
    "img": "images/fish/10-cone-hermit.png",
    "map": null
  },
  {
    "num": 11,
    "name": "Red Grendis",
    "lure": "Regular",
    "loc": "The Pillars",
    "desc": "Vibrant swimmer with a thick-plated mask and pointed claws. An effective hunter of smaller seabugs.",
    "img": "images/fish/11-red-grendis.png",
    "map": null
  },
  {
    "num": 12,
    "name": "Plasmified Squibble",
    "lure": "Lifeblood",
    "loc": "Gamorga",
    "desc": "Larval form of a Squib, overtaken by Plasmium. It glows faintly with liquid life.",
    "img": "images/fish/12-plasmified-squibble.png",
    "map": null
  },
  {
    "num": 13,
    "name": "Watertokk",
    "lure": "Lifeblood",
    "loc": "Gamorga",
    "desc": "Small swimmer deformed and distended by a cursed substance.",
    "img": "images/fish/13-watertokk.png",
    "map": null
  },
  {
    "num": 14,
    "name": "Plasmella",
    "lure": "Lifeblood",
    "loc": "Gamorga",
    "desc": "Gelatinous ocean drifter overtaken by a mysterious substance. Its innards pulse with glowing light.",
    "img": "images/fish/14-plasmella.png",
    "map": null
  },
  {
    "num": 15,
    "name": "Sorsha",
    "lure": "Regular",
    "loc": "Drowned Depths",
    "desc": "Mysterious ocean creature, often found dancing in large schools.",
    "img": "images/fish/15-sorsha.png",
    "map": "images/maps/15-sorsha.png"
  },
  {
    "num": 16,
    "name": "Lydra",
    "lure": "Regular",
    "loc": "Drowned Depths",
    "desc": "Nimble parasitic bug armed with needle-sharp fangs.",
    "img": "images/fish/16-lydra.png",
    "map": "images/maps/15-sorsha.png"
  },
  {
    "num": 17,
    "name": "Laoma",
    "lure": "Regular",
    "loc": "Drowned Depths",
    "desc": "Frilled gelatinous dweller of the Undersea's deeper caves. Survives only in the dampest environments.",
    "img": "images/fish/17-laoma.png",
    "map": "images/maps/17-laoma.png"
  },
  {
    "num": 18,
    "name": "Sea Gel",
    "lure": "Regular",
    "loc": "Drowned Depths",
    "desc": "Simple gelatinous creature of the Undersea's deeper, greener caverns.",
    "img": "images/fish/18-sea-gel.png",
    "map": "images/maps/17-laoma.png"
  },
  {
    "num": 19,
    "name": "Plasmified Gel",
    "lure": "Lifeblood",
    "loc": "Drowned Depths",
    "desc": "Gelatinous creature imbued with a foreign substance. If harmed, it will quickly regenerate to full form.",
    "img": "images/fish/19-plasmified-gel.png",
    "map": "images/maps/17-laoma.png"
  },
  {
    "num": 20,
    "name": "Plasmamor",
    "lure": "Lifeblood",
    "loc": "Drowned Depths",
    "desc": "Deep-dwelling ocean creature overtaken by Plasmium. Bright orbs of the substance pulse along its length.",
    "img": "images/fish/20-plasmamor.png",
    "map": "images/maps/17-laoma.png"
  },
  {
    "num": 21,
    "name": "Grand Sea Gel",
    "lure": "Regular",
    "loc": "Drowned Depths",
    "desc": "Simple gelatinous creature grown large after a long life of scavenging upon the deep ocean floor. It will live indefinitely if not eaten by predators.",
    "img": "images/fish/21-grand-sea-gel.png",
    "map": "images/maps/21-grand-sea-gel.png"
  },
  {
    "num": 22,
    "name": "Lady's Veil",
    "lure": "Regular",
    "loc": "Drowned Depths",
    "desc": "Deep-dwelling ocean creature. Admired for its pearls that pulse in many colours.",
    "img": "images/fish/22-ladys-veil.png",
    "map": "images/maps/21-grand-sea-gel.png"
  },
  {
    "num": 23,
    "name": "Mosspuggle",
    "lure": "Regular",
    "loc": "Moss Grotto",
    "desc": "Aquatic herbivore that lives its whole life in algae-filled lakes. A relative of the mossy bugs that live above the water.",
    "img": "images/fish/23-mosspuggle.png",
    "map": null
  },
  {
    "num": 24,
    "name": "Pendralin",
    "lure": "Regular",
    "loc": "Moss Grotto",
    "desc": "Larval form of a Pendra that hunts smaller creatures beneath the water before it is large enough to emerge.",
    "img": "images/fish/24-pendralin.png",
    "map": null
  },
  {
    "num": 25,
    "name": "Chask",
    "lure": "Regular",
    "loc": "Moss Grotto, The Marrow (Lava lure)",
    "desc": "Bone-plated bug found slowly wriggling through Pharloom's lowlands. Supposedly descended from ancient gargantuans.",
    "img": "images/fish/25-chask.png",
    "map": null
  },
  {
    "num": 26,
    "name": "Marrowmunda",
    "lure": "Lava",
    "loc": "The Marrow",
    "desc": "Basic boney bug that drifts within lava flows.",
    "img": "images/fish/26-marrowmunda.png",
    "map": null
  },
  {
    "num": 27,
    "name": "Borne",
    "lure": "Lava",
    "loc": "The Marrow",
    "desc": "Hardy bug that spends most of its life buried in rock, occasionally venturing out to hunt or breed.",
    "img": "images/fish/27-borne.png",
    "map": null
  },
  {
    "num": 28,
    "name": "Chuttle",
    "lure": "Lava",
    "loc": "The Marrow, Deep Docks",
    "desc": "Mineral-eating bug found in magma pools.",
    "img": "images/fish/28-chuttle.png",
    "map": "images/maps/28-chuttle.png"
  },
  {
    "num": 29,
    "name": "Gem Chuttle",
    "lure": "Lava",
    "loc": "Deep Docks",
    "desc": "Hard-shelled magma dweller that hunts for and feeds on glittering stones.",
    "img": "images/fish/29-gem-chuttle.png",
    "map": "images/maps/28-chuttle.png"
  },
  {
    "num": 30,
    "name": "Lavaslig",
    "lure": "Lava",
    "loc": "The Marrow, Deep Docks",
    "desc": "Infant form of a Lavalug. Scavenges for food around the shores of magma pools.",
    "img": "images/fish/30-lavaslig.png",
    "map": null
  },
  {
    "num": 31,
    "name": "Skurklin",
    "lure": "Lava",
    "loc": "Far Fields",
    "desc": "Round, hard-plated creature that nestles in the kingdom's super-heated depths.",
    "img": "images/fish/31-skurklin.png",
    "map": "images/maps/31-skurklin.png"
  },
  {
    "num": 32,
    "name": "Salornia",
    "lure": "Regular",
    "loc": "Far Fields (Sprintmaster Arena)",
    "desc": "Nimble aquatic bug. Prized as a delicacy and for the supposed medicinal qualities of its long fins.",
    "img": "images/fish/32-salornia.png",
    "map": "images/maps/32-salornia.png"
  },
  {
    "num": 33,
    "name": "Greyleaf",
    "lure": "Regular",
    "loc": "Greymoor",
    "desc": "Camouflaged bug that hides itself from predators amongst fallen leaves.",
    "img": "images/fish/33-greyleaf.png",
    "map": null
  },
  {
    "num": 34,
    "name": "Raggle",
    "lure": "Regular",
    "loc": "Greymoor",
    "desc": "Simple lake-dwelling bug that disguises itself as discarded rag.",
    "img": "images/fish/34-raggle.png",
    "map": null
  },
  {
    "num": 35,
    "name": "Squarb",
    "lure": "Regular",
    "loc": "Greymoor",
    "desc": "Bulky, voracious predator found in Pharloom's midlands. Emits a haunting cry when outside of water.",
    "img": "images/fish/35-squarb.png",
    "map": null
  },
  {
    "num": 36,
    "name": "Ooglig",
    "lure": "Regular",
    "loc": "Wisp Thicket",
    "desc": "Toxic-skinned hopping bug. Considered a harbinger of ill fortune.",
    "img": "images/fish/36-ooglig.png",
    "map": null
  },
  {
    "num": 37,
    "name": "Pondpollo",
    "lure": "Regular",
    "loc": "Shellwood",
    "desc": "Larval form of a Pond Skipper. Relies on its parents for food.",
    "img": "images/fish/37-pondpollo.png",
    "map": null
  },
  {
    "num": 38,
    "name": "Splinterswim",
    "lure": "Regular",
    "loc": "Shellwood",
    "desc": "Brittle lake-dweller that has adapted to disguise itself as a fallen twig.",
    "img": "images/fish/38-splinterswim.png",
    "map": null
  },
  {
    "num": 39,
    "name": "Mandara",
    "lure": "Regular",
    "loc": "Shellwood",
    "desc": "Graceful lake-dwelling bug that darts quickly through the waters using its wide fins.",
    "img": "images/fish/39-mandara.png",
    "map": null
  },
  {
    "num": 40,
    "name": "Servitor Lis",
    "lure": "Regular",
    "loc": "Weavenest Atla",
    "desc": "Aquatic servant of the Weavers, tasked with searching and purifying natural sources of water.",
    "img": "images/fish/40-servitor-lis.png",
    "map": null
  },
  {
    "num": 41,
    "name": "Gildspindle",
    "lure": "Regular",
    "loc": "High Halls",
    "desc": "Domesticated descendant of an ocean-dwelling bug, bred for its gilded scales.",
    "img": "images/fish/41-gildspindle.png",
    "map": "images/maps/41-gildspindle.png"
  },
  {
    "num": 42,
    "name": "Engel",
    "lure": "Regular",
    "loc": "High Halls",
    "desc": "Fine-winged swimmer with a gleaming coat. Its beauty is prized by bugs of refinement.",
    "img": "images/fish/42-engel.png",
    "map": "images/maps/42-engel.png"
  },
  {
    "num": 43,
    "name": "Smelg",
    "lure": "Lava",
    "loc": "Underworks",
    "desc": "Magma-dwelling crustacean. Leeches metals from its surroundings to fortify its shell.",
    "img": "images/fish/43-smelg.png",
    "map": "images/maps/43-smelg.png"
  },
  {
    "num": 44,
    "name": "Shardfin",
    "lure": "Lava",
    "loc": "Underworks, Far Fields",
    "desc": "Armoured aquatic creature. Born soft-skinned and vulnerable, it girds itself in the fallen shell parts of other beasts before venturing into the magma.",
    "img": "images/fish/44-shardfin.png",
    "map": "images/maps/43-smelg.png"
  },
  {
    "num": 45,
    "name": "Crust Urchin",
    "lure": "Regular",
    "loc": "The Slab",
    "desc": "Spine-coated crustbug. Roams and rolls along riverbeds until it finds a place to settle and grow its shell.",
    "img": "images/fish/45-crust-urchin.png",
    "map": "images/maps/45-crust-urchin.png"
  },
  {
    "num": 46,
    "name": "Okara-kara",
    "lure": "Regular",
    "loc": "Mount Fay",
    "desc": "Crystal-shelled swimmer that flourishes in the kingdom's coldest waters.",
    "img": "images/fish/46-okara-kara.png",
    "map": null
  },
  {
    "num": 47,
    "name": "Mneminite",
    "lure": "Regular",
    "loc": "Mount Fay",
    "desc": "Crystalline lifeform found growing from the stone in cold waters.",
    "img": "images/fish/47-mneminite.png",
    "map": null
  },
  {
    "num": 48,
    "name": "Mnemonodite",
    "lure": "Regular",
    "loc": "Mount Fay (Brightvein)",
    "desc": "Large crystalline lifeform found growing from the stone in cold waters. What it feeds on is unknown.",
    "img": "images/fish/48-mnemonodite.png",
    "map": "images/maps/48-mnemonodite.png"
  },
  {
    "num": 49,
    "name": "Scutter",
    "lure": "Regular",
    "loc": "The Slab, Greymoor, Wisp Thicket, Memorium",
    "desc": "Common scuttling bug found on the floors of lakes and ponds.",
    "img": "images/fish/49-scutter.png",
    "map": null
  },
  {
    "num": 50,
    "name": "Mucklip",
    "lure": "Regular",
    "loc": "Bilewater",
    "desc": "Descendant of an ocean-dwelling bug. It has developed a resemblance to Muckmaggots as a form of protection.",
    "img": "images/fish/50-mucklip.png",
    "map": null
  },
  {
    "num": 51,
    "name": "Squittle",
    "lure": "Regular",
    "loc": "Bilewater",
    "desc": "Larval form of a Swamp Squit. Most often found near the water's surface due to its buoyancy.",
    "img": "images/fish/51-squittle.png",
    "map": null
  },
  {
    "num": 52,
    "name": "Morg",
    "lure": "Regular",
    "loc": "Sinner's Road, Bilewater",
    "desc": "Scum-eating bottom feeder of the fetid waters.",
    "img": "images/fish/52-morg.png",
    "map": null
  },
  {
    "num": 53,
    "name": "Scradlug",
    "lure": "Regular",
    "loc": "Bilewater",
    "desc": "Younger form of a Slubberlug. Uses its newly-developed jaws to snap at anything it encounters.",
    "img": "images/fish/53-scradlug.png",
    "map": "images/maps/53-scradlug.png"
  },
  {
    "num": 54,
    "name": "Golsac",
    "lure": "Regular",
    "loc": "Bilewater, Putrified Ducts",
    "desc": "Cumbersome aquatic creature, resplendent in a gilded shell.",
    "img": "images/fish/54-golsac.png",
    "map": null
  },
  {
    "num": 55,
    "name": "Spit Squittle",
    "lure": "Regular",
    "loc": "Bilewater, Putrified Ducts",
    "desc": "Larval form of a Spit Squit, found in stagnant and swampy waters.",
    "img": "images/fish/55-spit-squittle.png",
    "map": null
  },
  {
    "num": 56,
    "name": "Gorrag",
    "lure": "Regular",
    "loc": "Bilewater, Putrified Ducts",
    "desc": "Sightless bug that detects prey with its sensitive whiskers.",
    "img": "images/fish/56-gorrag.png",
    "map": null
  },
  {
    "num": 57,
    "name": "Whitewing",
    "lure": "Regular",
    "loc": "Pale Lake, Far Fields (Sprintmaster Arena)",
    "desc": "Pale-winged aquatic bug that favours clean water.",
    "img": "images/fish/57-whitewing.png",
    "map": null
  },
  {
    "num": 58,
    "name": "Fleur",
    "lure": "Regular",
    "loc": "Pale Lake",
    "desc": "Lithe and graceful swimmer, found only in the purest of waters.",
    "img": "images/fish/58-fleur.png",
    "map": null
  },
  {
    "num": 59,
    "name": "Floonid",
    "lure": "Regular",
    "loc": "Pale Lake",
    "desc": "Predatory bug that sucks the innards from smaller creatures until only their shell is left.",
    "img": "images/fish/59-floonid.png",
    "map": null
  },
  {
    "num": 60,
    "name": "Greenleaf",
    "lure": "Regular",
    "loc": "Memorium",
    "desc": "Pond-dwelling bug that resembles fallen leaves to avoid predators.",
    "img": "images/fish/60-greenleaf.png",
    "map": "images/maps/60-greenleaf.png"
  }
];
