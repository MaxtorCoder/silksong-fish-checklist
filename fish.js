// Catches in Saltservant Scratch's list order.
// spots: areas sorted by base catch chance per cast (%), best first.
const FISH = [
  {
    "num": 1,
    "name": "Spindlefin",
    "tier": "Common",
    "lure": "Regular",
    "lures": [
      "Regular"
    ],
    "hint": "They swim the vast, dark sea.",
    "desc": "Common ocean dweller. Swims close to coastlines in small schools, searching for food.",
    "img": "images/fish/01-spindlefin.png",
    "spots": [
      {
        "area": "Twin Isles",
        "note": "",
        "lava": false,
        "chance": 28,
        "rooms": 1
      },
      {
        "area": "The Pillars",
        "note": "",
        "lava": false,
        "chance": 25,
        "rooms": 1
      },
      {
        "area": "The Salty Shell",
        "note": "",
        "lava": false,
        "chance": 15,
        "rooms": 1
      }
    ],
    "map": null
  },
  {
    "num": 2,
    "name": "Slig",
    "tier": "Common",
    "lure": "Regular",
    "lures": [
      "Regular"
    ],
    "hint": "They swim the vast, dark sea.",
    "desc": "Soft, tentacled creature that floats along ocean currents, feeding on detritus.",
    "img": "images/fish/02-slig.png",
    "spots": [
      {
        "area": "Bilewater",
        "note": "seaside, weaver home",
        "lava": false,
        "chance": 38,
        "rooms": 2
      },
      {
        "area": "Pharloom Bay",
        "note": "armada, behind the Seaswimmer, treasure island",
        "lava": false,
        "chance": 38,
        "rooms": 5
      },
      {
        "area": "The Salty Shell",
        "note": "",
        "lava": false,
        "chance": 30,
        "rooms": 1
      },
      {
        "area": "Drowned Depths",
        "note": "",
        "lava": false,
        "chance": 26,
        "rooms": 1
      },
      {
        "area": "Twin Isles",
        "note": "",
        "lava": false,
        "chance": 22,
        "rooms": 1
      },
      {
        "area": "Scourer's Fort",
        "note": "",
        "lava": false,
        "chance": 20,
        "rooms": 3
      }
    ],
    "map": null
  },
  {
    "num": 3,
    "name": "Squibble",
    "tier": "Common",
    "lure": "Regular",
    "lures": [
      "Regular"
    ],
    "hint": "They swim the vast, dark sea.",
    "desc": "Larval form of a Squib. A more effective swimmer than its parents, but cannot yet emerge from the water.",
    "img": "images/fish/03-squibble.png",
    "spots": [
      {
        "area": "Scourer's Fort",
        "note": "",
        "lava": false,
        "chance": 40,
        "rooms": 3
      },
      {
        "area": "Bilewater",
        "note": "seaside, weaver home",
        "lava": false,
        "chance": 38,
        "rooms": 2
      },
      {
        "area": "Pharloom Bay",
        "note": "armada, treasure island",
        "lava": false,
        "chance": 38,
        "rooms": 5
      },
      {
        "area": "Saltbreak Manor",
        "note": "",
        "lava": false,
        "chance": 29,
        "rooms": 1
      },
      {
        "area": "Twin Isles",
        "note": "",
        "lava": false,
        "chance": 22,
        "rooms": 1
      }
    ],
    "map": null
  },
  {
    "num": 4,
    "name": "Flinnlin",
    "tier": "Rare",
    "lure": "Regular",
    "lures": [
      "Regular"
    ],
    "hint": "They swim the vast, dark sea.",
    "desc": "Flighty and fast bug that, upon reaching adulthood, can briefly fly above the water's surface.",
    "img": "images/fish/04-flinnlin.png",
    "spots": [
      {
        "area": "Pharloom Bay",
        "note": "armada, open sea, raft, treasure island",
        "lava": false,
        "chance": 100,
        "rooms": 5
      },
      {
        "area": "Saltbreak Manor",
        "note": "",
        "lava": false,
        "chance": 29,
        "rooms": 1
      },
      {
        "area": "Scourer's Fort",
        "note": "",
        "lava": false,
        "chance": 21,
        "rooms": 2
      }
    ],
    "map": null
  },
  {
    "num": 5,
    "name": "Sea Criggle",
    "tier": "Common",
    "lure": "Regular",
    "lures": [
      "Regular"
    ],
    "hint": "They swim the vast, dark sea.",
    "desc": "Crusty crawler that lives amongst large herds upon Pharloom Bay's shallow reefs.",
    "img": "images/fish/05-sea-criggle.png",
    "spots": [
      {
        "area": "Clambite Cove",
        "note": "",
        "lava": false,
        "chance": 32,
        "rooms": 1
      },
      {
        "area": "Pharloom Bay",
        "note": "",
        "lava": false,
        "chance": 16,
        "rooms": 1
      }
    ],
    "map": null
  },
  {
    "num": 6,
    "name": "Salt Urchin",
    "tier": "Common",
    "lure": "Regular",
    "lures": [
      "Regular"
    ],
    "hint": "They swim the vast, dark sea.",
    "desc": "Common ocean creature. Filters salt from the water to fortify its shell.",
    "img": "images/fish/06-salt-urchin.png",
    "spots": [
      {
        "area": "Clambite Cove",
        "note": "",
        "lava": false,
        "chance": 32,
        "rooms": 1
      },
      {
        "area": "The Salty Shell",
        "note": "",
        "lava": false,
        "chance": 30,
        "rooms": 1
      },
      {
        "area": "Pharloom Bay",
        "note": "armada, treasure island",
        "lava": false,
        "chance": 8,
        "rooms": 3
      }
    ],
    "map": null
  },
  {
    "num": 7,
    "name": "Cuegong",
    "tier": "Common",
    "lure": "Regular",
    "lures": [
      "Regular"
    ],
    "hint": "They swim the vast, dark sea.",
    "desc": "Soft cylindrical creature that can suction nutrients through its dual mouths.",
    "img": "images/fish/07-cuegong.png",
    "spots": [
      {
        "area": "Saltbreak Manor",
        "note": "",
        "lava": false,
        "chance": 29,
        "rooms": 1
      },
      {
        "area": "The Pillars",
        "note": "",
        "lava": false,
        "chance": 25,
        "rooms": 1
      }
    ],
    "map": null
  },
  {
    "num": 8,
    "name": "Shell Hermit",
    "tier": "Common",
    "lure": "Regular",
    "lures": [
      "Regular"
    ],
    "hint": "They swim the vast, dark sea.",
    "desc": "Soft crustacean inhabiting a discarded shell for defence. As it grows larger, it will seek out new shells.",
    "img": "images/fish/08-shell-hermit.png",
    "spots": [
      {
        "area": "Sharpshoal Reef",
        "note": "",
        "lava": false,
        "chance": 53,
        "rooms": 1
      },
      {
        "area": "Pharloom Bay",
        "note": "armada, treasure island",
        "lava": false,
        "chance": 8,
        "rooms": 3
      }
    ],
    "map": null
  },
  {
    "num": 9,
    "name": "Pod Hermit",
    "tier": "Uncommon",
    "lure": "Regular",
    "lures": [
      "Regular"
    ],
    "hint": "They swim the vast, dark sea.",
    "desc": "Soft crustacean inhabiting a hollowed-out seagrass pod. The pod provides defence as well as nutrition.",
    "img": "images/fish/09-pod-hermit.png",
    "spots": [
      {
        "area": "Sharpshoal Reef",
        "note": "",
        "lava": false,
        "chance": 24,
        "rooms": 1
      },
      {
        "area": "Pharloom Bay",
        "note": "armada, treasure island",
        "lava": false,
        "chance": 8,
        "rooms": 3
      }
    ],
    "map": null
  },
  {
    "num": 10,
    "name": "Cone Hermit",
    "tier": "Uncommon",
    "lure": "Regular",
    "lures": [
      "Regular"
    ],
    "hint": "They swim the vast, dark sea.",
    "desc": "Soft crustacean inhabiting a discarded cone-crust. The hard, sharp material can be used as a weapon.",
    "img": "images/fish/10-cone-hermit.png",
    "spots": [
      {
        "area": "Sharpshoal Reef",
        "note": "",
        "lava": false,
        "chance": 48,
        "rooms": 1
      },
      {
        "area": "Pharloom Bay",
        "note": "armada, treasure island",
        "lava": false,
        "chance": 8,
        "rooms": 3
      }
    ],
    "map": null
  },
  {
    "num": 11,
    "name": "Red Grendis",
    "tier": "Uncommon",
    "lure": "Regular",
    "lures": [
      "Regular"
    ],
    "hint": "They swim the vast, dark sea.",
    "desc": "Vibrant swimmer with a thick-plated mask and pointed claws. An effective hunter of smaller seabugs.",
    "img": "images/fish/11-red-grendis.png",
    "spots": [
      {
        "area": "Pharloom Bay",
        "note": "treasure island",
        "lava": false,
        "chance": 42,
        "rooms": 1
      },
      {
        "area": "The Pillars",
        "note": "",
        "lava": false,
        "chance": 25,
        "rooms": 1
      },
      {
        "area": "Clambite Cove",
        "note": "",
        "lava": false,
        "chance": 16,
        "rooms": 1
      }
    ],
    "map": null
  },
  {
    "num": 12,
    "name": "Plasmified Squibble",
    "tier": "Uncommon",
    "lure": "Lifeblood",
    "lures": [
      "Lifeblood"
    ],
    "hint": "Around the island wreathed in storm. Their shell has been overtaken by a foreign substance.",
    "desc": "Larval form of a Squib, overtaken by Plasmium. It glows faintly with liquid life.",
    "img": "images/fish/12-plasmified-squibble.png",
    "spots": [
      {
        "area": "Saltbreak Manor",
        "note": "basement",
        "lava": false,
        "chance": 50,
        "rooms": 2
      },
      {
        "area": "Pharloom Bay",
        "note": "raft, treasure island",
        "lava": false,
        "chance": 36,
        "rooms": 2
      },
      {
        "area": "Gamorga",
        "note": "basement",
        "lava": false,
        "chance": 33,
        "rooms": 3
      }
    ],
    "map": null
  },
  {
    "num": 13,
    "name": "Watertokk",
    "tier": "Rare",
    "lure": "Lifeblood",
    "lures": [
      "Lifeblood"
    ],
    "hint": "Around the island wreathed in storm. Their shell has been overtaken by a foreign substance.",
    "desc": "Small swimmer deformed and distended by a cursed substance.",
    "img": "images/fish/13-watertokk.png",
    "spots": [
      {
        "area": "Gamorga",
        "note": "basement",
        "lava": false,
        "chance": 36,
        "rooms": 3
      }
    ],
    "map": null
  },
  {
    "num": 14,
    "name": "Plasmella",
    "tier": "Rare",
    "lure": "Lifeblood",
    "lures": [
      "Lifeblood"
    ],
    "hint": "Around the island wreathed in storm. Their shell has been overtaken by a foreign substance.",
    "desc": "Gelatinous ocean drifter overtaken by a mysterious substance. Its innards pulse with glowing light.",
    "img": "images/fish/14-plasmella.png",
    "spots": [
      {
        "area": "Gamorga",
        "note": "basement",
        "lava": false,
        "chance": 24,
        "rooms": 3
      }
    ],
    "map": null
  },
  {
    "num": 15,
    "name": "Sorsha",
    "tier": "Common",
    "lure": "Regular",
    "lures": [
      "Regular"
    ],
    "hint": "In wet caves choked with salt and kelp.",
    "desc": "Mysterious ocean creature, often found dancing in large schools.",
    "img": "images/fish/15-sorsha.png",
    "spots": [
      {
        "area": "Drowned Depths",
        "note": "",
        "lava": false,
        "chance": 29,
        "rooms": 11
      },
      {
        "area": "Pharloom Bay",
        "note": "armada, treasure island",
        "lava": false,
        "chance": 8,
        "rooms": 3
      }
    ],
    "map": "images/maps/15-sorsha.png"
  },
  {
    "num": 16,
    "name": "Lydra",
    "tier": "Uncommon",
    "lure": "Regular",
    "lures": [
      "Regular"
    ],
    "hint": "In wet caves choked with salt and kelp.",
    "desc": "Nimble parasitic bug armed with needle-sharp fangs.",
    "img": "images/fish/16-lydra.png",
    "spots": [
      {
        "area": "Drowned Depths",
        "note": "",
        "lava": false,
        "chance": 29,
        "rooms": 11
      },
      {
        "area": "Pharloom Bay",
        "note": "armada, treasure island",
        "lava": false,
        "chance": 8,
        "rooms": 3
      }
    ],
    "map": "images/maps/15-sorsha.png"
  },
  {
    "num": 17,
    "name": "Laoma",
    "tier": "Uncommon",
    "lure": "Regular",
    "lures": [
      "Regular"
    ],
    "hint": "In wet caves choked with salt and kelp.",
    "desc": "Frilled gelatinous dweller of the Undersea's deeper caves. Survives only in the dampest environments.",
    "img": "images/fish/17-laoma.png",
    "spots": [
      {
        "area": "Drowned Depths",
        "note": "",
        "lava": false,
        "chance": 28,
        "rooms": 11
      }
    ],
    "map": "images/maps/17-laoma.png"
  },
  {
    "num": 18,
    "name": "Sea Gel",
    "tier": "Uncommon",
    "lure": "Regular",
    "lures": [
      "Regular"
    ],
    "hint": "In wet caves choked with salt and kelp.",
    "desc": "Simple gelatinous creature of the Undersea's deeper, greener caverns.",
    "img": "images/fish/18-sea-gel.png",
    "spots": [
      {
        "area": "Drowned Depths",
        "note": "",
        "lava": false,
        "chance": 25,
        "rooms": 11
      },
      {
        "area": "Pharloom Bay",
        "note": "armada, treasure island",
        "lava": false,
        "chance": 8,
        "rooms": 3
      }
    ],
    "map": "images/maps/17-laoma.png"
  },
  {
    "num": 19,
    "name": "Plasmified Gel",
    "tier": "Rare",
    "lure": "Lifeblood",
    "lures": [
      "Lifeblood"
    ],
    "hint": "In wet caves choked with salt and kelp. Their shell has been overtaken by a foreign substance.",
    "desc": "Gelatinous creature imbued with a foreign substance. If harmed, it will quickly regenerate to full form.",
    "img": "images/fish/19-plasmified-gel.png",
    "spots": [
      {
        "area": "Drowned Depths",
        "note": "",
        "lava": false,
        "chance": 20,
        "rooms": 11
      }
    ],
    "map": "images/maps/17-laoma.png"
  },
  {
    "num": 20,
    "name": "Plasmamor",
    "tier": "Uncommon",
    "lure": "Lifeblood",
    "lures": [
      "Lifeblood"
    ],
    "hint": "In wet caves choked with salt and kelp. Their shell has been overtaken by a foreign substance.",
    "desc": "Deep-dwelling ocean creature overtaken by Plasmium. Bright orbs of the substance pulse along its length.",
    "img": "images/fish/20-plasmamor.png",
    "spots": [
      {
        "area": "Drowned Depths",
        "note": "",
        "lava": false,
        "chance": 15,
        "rooms": 12
      }
    ],
    "map": "images/maps/17-laoma.png"
  },
  {
    "num": 21,
    "name": "Grand Sea Gel",
    "tier": "Rare",
    "lure": "Regular",
    "lures": [
      "Regular"
    ],
    "hint": "They wait in the dark at the sea's deepest depth.",
    "desc": "Simple gelatinous creature grown large after a long life of scavenging upon the deep ocean floor. It will live indefinitely if not eaten by predators.",
    "img": "images/fish/21-grand-sea-gel.png",
    "spots": [
      {
        "area": "Drowned Depths",
        "note": "",
        "lava": false,
        "chance": 26,
        "rooms": 1
      },
      {
        "area": "Pharloom Bay",
        "note": "armada, treasure island",
        "lava": false,
        "chance": 8,
        "rooms": 3
      }
    ],
    "map": "images/maps/21-grand-sea-gel.png"
  },
  {
    "num": 22,
    "name": "Lady's Veil",
    "tier": "Rare",
    "lure": "Regular",
    "lures": [
      "Regular"
    ],
    "hint": "They wait in the dark at the sea's deepest depth.",
    "desc": "Deep-dwelling ocean creature. Admired for its pearls that pulse in many colours.",
    "img": "images/fish/22-ladys-veil.png",
    "spots": [
      {
        "area": "Drowned Depths",
        "note": "",
        "lava": false,
        "chance": 42,
        "rooms": 1
      }
    ],
    "map": "images/maps/21-grand-sea-gel.png"
  },
  {
    "num": 23,
    "name": "Mosspuggle",
    "tier": "Common",
    "lure": "Regular",
    "lures": [
      "Regular"
    ],
    "hint": "In vibrant moss, far from these waters.",
    "desc": "Aquatic herbivore that lives its whole life in algae-filled lakes. A relative of the mossy bugs that live above the water.",
    "img": "images/fish/23-mosspuggle.png",
    "spots": [
      {
        "area": "Wormways",
        "note": "",
        "lava": false,
        "chance": 22,
        "rooms": 1
      },
      {
        "area": "Moss Grotto",
        "note": "",
        "lava": false,
        "chance": 19,
        "rooms": 1
      },
      {
        "area": "Weavenest Atla",
        "note": "",
        "lava": false,
        "chance": 17,
        "rooms": 1
      },
      {
        "area": "Bone Bottom",
        "note": "Bonegrave",
        "lava": false,
        "chance": 13,
        "rooms": 1
      }
    ],
    "map": null
  },
  {
    "num": 24,
    "name": "Pendralin",
    "tier": "Common",
    "lure": "Regular",
    "lures": [
      "Regular"
    ],
    "hint": "In vibrant moss, far from these waters.",
    "desc": "Larval form of a Pendra that hunts smaller creatures beneath the water before it is large enough to emerge.",
    "img": "images/fish/24-pendralin.png",
    "spots": [
      {
        "area": "Weavenest Atla",
        "note": "",
        "lava": false,
        "chance": 36,
        "rooms": 3
      },
      {
        "area": "Moss Grotto",
        "note": "",
        "lava": false,
        "chance": 32,
        "rooms": 1
      },
      {
        "area": "Verdania",
        "note": "",
        "lava": false,
        "chance": 29,
        "rooms": 11
      },
      {
        "area": "Bone Bottom",
        "note": "Bonegrave",
        "lava": false,
        "chance": 26,
        "rooms": 1
      },
      {
        "area": "Memorium",
        "note": "",
        "lava": false,
        "chance": 24,
        "rooms": 1
      },
      {
        "area": "Wormways",
        "note": "",
        "lava": false,
        "chance": 11,
        "rooms": 1
      }
    ],
    "map": null
  },
  {
    "num": 25,
    "name": "Chask",
    "tier": "Common",
    "lure": "Regular",
    "lures": [
      "Lava",
      "Regular"
    ],
    "hint": "Beneath the bone, in lava lakes.",
    "desc": "Bone-plated bug found slowly wriggling through Pharloom's lowlands. Supposedly descended from ancient gargantuans.",
    "img": "images/fish/25-chask.png",
    "spots": [
      {
        "area": "Wormways",
        "note": "",
        "lava": false,
        "chance": 30,
        "rooms": 1
      },
      {
        "area": "Deep Docks",
        "note": "",
        "lava": true,
        "chance": 22,
        "rooms": 5
      },
      {
        "area": "The Marrow",
        "note": "",
        "lava": true,
        "chance": 22,
        "rooms": 3
      },
      {
        "area": "Weavenest Atla",
        "note": "",
        "lava": true,
        "chance": 14,
        "rooms": 2
      },
      {
        "area": "Far Fields",
        "note": "",
        "lava": true,
        "chance": 11,
        "rooms": 4
      },
      {
        "area": "The Abyss",
        "note": "",
        "lava": true,
        "chance": 11,
        "rooms": 1
      },
      {
        "area": "Moss Grotto",
        "note": "",
        "lava": false,
        "chance": 10,
        "rooms": 1
      },
      {
        "area": "Weavenest Atla",
        "note": "",
        "lava": false,
        "chance": 8,
        "rooms": 1
      },
      {
        "area": "Bone Bottom",
        "note": "Bonegrave",
        "lava": false,
        "chance": 8,
        "rooms": 1
      }
    ],
    "map": null
  },
  {
    "num": 26,
    "name": "Marrowmunda",
    "tier": "Common",
    "lure": "Lava",
    "lures": [
      "Lava"
    ],
    "hint": "Beneath the bone, in lava lakes.",
    "desc": "Basic boney bug that drifts within lava flows.",
    "img": "images/fish/26-marrowmunda.png",
    "spots": [
      {
        "area": "The Marrow",
        "note": "",
        "lava": true,
        "chance": 29,
        "rooms": 3
      },
      {
        "area": "Deep Docks",
        "note": "",
        "lava": true,
        "chance": 11,
        "rooms": 7
      },
      {
        "area": "Far Fields",
        "note": "",
        "lava": true,
        "chance": 11,
        "rooms": 1
      },
      {
        "area": "The Abyss",
        "note": "",
        "lava": true,
        "chance": 11,
        "rooms": 1
      },
      {
        "area": "Weavenest Atla",
        "note": "",
        "lava": true,
        "chance": 11,
        "rooms": 1
      }
    ],
    "map": null
  },
  {
    "num": 27,
    "name": "Borne",
    "tier": "Uncommon",
    "lure": "Lava",
    "lures": [
      "Lava"
    ],
    "hint": "Beneath the bone, in lava lakes.",
    "desc": "Hardy bug that spends most of its life buried in rock, occasionally venturing out to hunt or breed.",
    "img": "images/fish/27-borne.png",
    "spots": [
      {
        "area": "Deep Docks",
        "note": "",
        "lava": true,
        "chance": 22,
        "rooms": 7
      },
      {
        "area": "The Marrow",
        "note": "",
        "lava": true,
        "chance": 22,
        "rooms": 3
      },
      {
        "area": "Weavenest Atla",
        "note": "",
        "lava": true,
        "chance": 14,
        "rooms": 2
      },
      {
        "area": "Far Fields",
        "note": "",
        "lava": true,
        "chance": 11,
        "rooms": 1
      },
      {
        "area": "The Abyss",
        "note": "",
        "lava": true,
        "chance": 11,
        "rooms": 1
      }
    ],
    "map": null
  },
  {
    "num": 28,
    "name": "Chuttle",
    "tier": "Uncommon",
    "lure": "Lava",
    "lures": [
      "Lava"
    ],
    "hint": "Beneath the bone, in lava lakes.",
    "desc": "Mineral-eating bug found in magma pools.",
    "img": "images/fish/28-chuttle.png",
    "spots": [
      {
        "area": "Weavenest Atla",
        "note": "",
        "lava": true,
        "chance": 23,
        "rooms": 2
      },
      {
        "area": "Deep Docks",
        "note": "Forge",
        "lava": true,
        "chance": 21,
        "rooms": 16
      },
      {
        "area": "The Abyss",
        "note": "",
        "lava": true,
        "chance": 14,
        "rooms": 2
      },
      {
        "area": "Far Fields",
        "note": "",
        "lava": true,
        "chance": 14,
        "rooms": 8
      },
      {
        "area": "The Marrow",
        "note": "",
        "lava": true,
        "chance": 8,
        "rooms": 3
      }
    ],
    "map": "images/maps/28-chuttle.png"
  },
  {
    "num": 29,
    "name": "Gem Chuttle",
    "tier": "Rare",
    "lure": "Lava",
    "lures": [
      "Lava"
    ],
    "hint": "Near steel structures, built to mine blazing stone.",
    "desc": "Hard-shelled magma dweller that hunts for and feeds on glittering stones.",
    "img": "images/fish/29-gem-chuttle.png",
    "spots": [
      {
        "area": "Deep Docks",
        "note": "Forge",
        "lava": true,
        "chance": 29,
        "rooms": 13
      },
      {
        "area": "The Abyss",
        "note": "",
        "lava": true,
        "chance": 29,
        "rooms": 2
      },
      {
        "area": "Far Fields",
        "note": "",
        "lava": true,
        "chance": 11,
        "rooms": 1
      },
      {
        "area": "Weavenest Atla",
        "note": "",
        "lava": true,
        "chance": 11,
        "rooms": 2
      }
    ],
    "map": "images/maps/28-chuttle.png"
  },
  {
    "num": 30,
    "name": "Lavaslig",
    "tier": "Common",
    "lure": "Lava",
    "lures": [
      "Lava"
    ],
    "hint": "Near steel structures, built to mine blazing stone.",
    "desc": "Infant form of a Lavalug. Scavenges for food around the shores of magma pools.",
    "img": "images/fish/30-lavaslig.png",
    "spots": [
      {
        "area": "Deep Docks",
        "note": "Forge",
        "lava": true,
        "chance": 29,
        "rooms": 15
      },
      {
        "area": "The Abyss",
        "note": "",
        "lava": true,
        "chance": 29,
        "rooms": 2
      },
      {
        "area": "Far Fields",
        "note": "",
        "lava": true,
        "chance": 11,
        "rooms": 4
      },
      {
        "area": "Weavenest Atla",
        "note": "",
        "lava": true,
        "chance": 11,
        "rooms": 1
      }
    ],
    "map": null
  },
  {
    "num": 31,
    "name": "Skurklin",
    "tier": "Common",
    "lure": "Lava",
    "lures": [
      "Lava"
    ],
    "hint": "Across cindered fields at Pharloom's base.",
    "desc": "Round, hard-plated creature that nestles in the kingdom's super-heated depths.",
    "img": "images/fish/31-skurklin.png",
    "spots": [
      {
        "area": "Far Fields",
        "note": "",
        "lava": true,
        "chance": 24,
        "rooms": 8
      },
      {
        "area": "Deep Docks",
        "note": "",
        "lava": true,
        "chance": 11,
        "rooms": 4
      },
      {
        "area": "The Abyss",
        "note": "",
        "lava": true,
        "chance": 11,
        "rooms": 1
      },
      {
        "area": "Weavenest Atla",
        "note": "",
        "lava": true,
        "chance": 11,
        "rooms": 1
      }
    ],
    "map": "images/maps/31-skurklin.png"
  },
  {
    "num": 32,
    "name": "Salornia",
    "tier": "Rare",
    "lure": "Regular",
    "lures": [
      "Regular"
    ],
    "hint": "Through sparkling waters in the bones of an ancient beast.",
    "desc": "Nimble aquatic bug. Prized as a delicacy and for the supposed medicinal qualities of its long fins.",
    "img": "images/fish/32-salornia.png",
    "spots": [
      {
        "area": "Far Fields",
        "note": "Sprintmaster Arena",
        "lava": false,
        "chance": 56,
        "rooms": 1
      }
    ],
    "map": "images/maps/32-salornia.png"
  },
  {
    "num": 33,
    "name": "Greyleaf",
    "tier": "Common",
    "lure": "Regular",
    "lures": [
      "Regular"
    ],
    "hint": "Upon the moors, in still, dark pools.",
    "desc": "Camouflaged bug that hides itself from predators amongst fallen leaves.",
    "img": "images/fish/33-greyleaf.png",
    "spots": [
      {
        "area": "Greymoor",
        "note": "Craw Lake",
        "lava": false,
        "chance": 29,
        "rooms": 9
      },
      {
        "area": "Wisp Thicket",
        "note": "",
        "lava": false,
        "chance": 9,
        "rooms": 1
      }
    ],
    "map": null
  },
  {
    "num": 34,
    "name": "Raggle",
    "tier": "Common",
    "lure": "Regular",
    "lures": [
      "Regular"
    ],
    "hint": "Upon the moors, in still, dark pools.",
    "desc": "Simple lake-dwelling bug that disguises itself as discarded rag.",
    "img": "images/fish/34-raggle.png",
    "spots": [
      {
        "area": "Greymoor",
        "note": "Craw Lake, Crowcourt",
        "lava": false,
        "chance": 33,
        "rooms": 10
      }
    ],
    "map": null
  },
  {
    "num": 35,
    "name": "Squarb",
    "tier": "Uncommon",
    "lure": "Regular",
    "lures": [
      "Regular"
    ],
    "hint": "Upon the moors, in still, dark pools.",
    "desc": "Bulky, voracious predator found in Pharloom's midlands. Emits a haunting cry when outside of water.",
    "img": "images/fish/35-squarb.png",
    "spots": [
      {
        "area": "Greymoor",
        "note": "Craw Lake, Crowcourt",
        "lava": false,
        "chance": 42,
        "rooms": 6
      }
    ],
    "map": null
  },
  {
    "num": 36,
    "name": "Ooglig",
    "tier": "Rare",
    "lure": "Regular",
    "lures": [
      "Regular"
    ],
    "hint": "Above the grey plains, in a grove grown thick.",
    "desc": "Toxic-skinned hopping bug. Considered a harbinger of ill fortune.",
    "img": "images/fish/36-ooglig.png",
    "spots": [
      {
        "area": "Wisp Thicket",
        "note": "",
        "lava": false,
        "chance": 43,
        "rooms": 1
      }
    ],
    "map": null
  },
  {
    "num": 37,
    "name": "Pondpollo",
    "tier": "Common",
    "lure": "Regular",
    "lures": [
      "Regular"
    ],
    "hint": "It hides within the tangled wood.",
    "desc": "Larval form of a Pond Skipper. Relies on its parents for food.",
    "img": "images/fish/37-pondpollo.png",
    "spots": [
      {
        "area": "Shellwood",
        "note": "",
        "lava": false,
        "chance": 37,
        "rooms": 5
      },
      {
        "area": "Memorium",
        "note": "",
        "lava": false,
        "chance": 35,
        "rooms": 1
      }
    ],
    "map": null
  },
  {
    "num": 38,
    "name": "Splinterswim",
    "tier": "Common",
    "lure": "Regular",
    "lures": [
      "Regular"
    ],
    "hint": "It hides within the tangled wood.",
    "desc": "Brittle lake-dweller that has adapted to disguise itself as a fallen twig.",
    "img": "images/fish/38-splinterswim.png",
    "spots": [
      {
        "area": "Shellwood",
        "note": "",
        "lava": false,
        "chance": 34,
        "rooms": 12
      },
      {
        "area": "Memorium",
        "note": "",
        "lava": false,
        "chance": 22,
        "rooms": 1
      }
    ],
    "map": null
  },
  {
    "num": 39,
    "name": "Mandara",
    "tier": "Uncommon",
    "lure": "Regular",
    "lures": [
      "Regular"
    ],
    "hint": "It hides within the tangled wood.",
    "desc": "Graceful lake-dwelling bug that darts quickly through the waters using its wide fins.",
    "img": "images/fish/39-mandara.png",
    "spots": [
      {
        "area": "Shellwood",
        "note": "",
        "lava": false,
        "chance": 29,
        "rooms": 11
      }
    ],
    "map": null
  },
  {
    "num": 40,
    "name": "Servitor Lis",
    "tier": "Rare",
    "lure": "Regular",
    "lures": [
      "Regular"
    ],
    "hint": "Beside the moss, in a shrine of spiders.",
    "desc": "Aquatic servant of the Weavers, tasked with searching and purifying natural sources of water.",
    "img": "images/fish/40-servitor-lis.png",
    "spots": [
      {
        "area": "Weavenest Atla",
        "note": "",
        "lava": false,
        "chance": 45,
        "rooms": 2
      },
      {
        "area": "Bilewater",
        "note": "weaver home",
        "lava": false,
        "chance": 36,
        "rooms": 1
      }
    ],
    "map": null
  },
  {
    "num": 41,
    "name": "Gildspindle",
    "tier": "Uncommon",
    "lure": "Regular",
    "lures": [
      "Regular"
    ],
    "hint": "Atop the grand citadel, in waters flowing fast.",
    "desc": "Domesticated descendant of an ocean-dwelling bug, bred for its gilded scales.",
    "img": "images/fish/41-gildspindle.png",
    "spots": [
      {
        "area": "High Halls",
        "note": "",
        "lava": false,
        "chance": 30,
        "rooms": 5
      }
    ],
    "map": "images/maps/41-gildspindle.png"
  },
  {
    "num": 42,
    "name": "Engel",
    "tier": "Rare",
    "lure": "Regular",
    "lures": [
      "Regular"
    ],
    "hint": "Atop the grand citadel, in waters flowing fast.",
    "desc": "Fine-winged swimmer with a gleaming coat. Its beauty is prized by bugs of refinement.",
    "img": "images/fish/42-engel.png",
    "spots": [
      {
        "area": "High Halls",
        "note": "",
        "lava": false,
        "chance": 24,
        "rooms": 5
      }
    ],
    "map": "images/maps/42-engel.png"
  },
  {
    "num": 43,
    "name": "Smelg",
    "tier": "Common",
    "lure": "Lava",
    "lures": [
      "Lava"
    ],
    "hint": "In smelting pools buried below the gilded capital.",
    "desc": "Magma-dwelling crustacean. Leeches metals from its surroundings to fortify its shell.",
    "img": "images/fish/43-smelg.png",
    "spots": [
      {
        "area": "Underworks",
        "note": "",
        "lava": true,
        "chance": 29,
        "rooms": 4
      }
    ],
    "map": "images/maps/43-smelg.png"
  },
  {
    "num": 44,
    "name": "Shardfin",
    "tier": "Uncommon",
    "lure": "Lava",
    "lures": [
      "Lava"
    ],
    "hint": "In smelting pools buried below the gilded capital.",
    "desc": "Armoured aquatic creature. Born soft-skinned and vulnerable, it girds itself in the fallen shell parts of other beasts before venturing into the magma.",
    "img": "images/fish/44-shardfin.png",
    "spots": [
      {
        "area": "Underworks",
        "note": "",
        "lava": true,
        "chance": 29,
        "rooms": 4
      },
      {
        "area": "Far Fields",
        "note": "",
        "lava": true,
        "chance": 24,
        "rooms": 4
      }
    ],
    "map": "images/maps/43-smelg.png"
  },
  {
    "num": 45,
    "name": "Crust Urchin",
    "tier": "Common",
    "lure": "Regular",
    "lures": [
      "Regular"
    ],
    "hint": "In the fortress prison, where crust meets stone.",
    "desc": "Spine-coated crustbug. Roams and rolls along riverbeds until it finds a place to settle and grow its shell.",
    "img": "images/fish/45-crust-urchin.png",
    "spots": [
      {
        "area": "The Slab",
        "note": "",
        "lava": false,
        "chance": 40,
        "rooms": 3
      }
    ],
    "map": "images/maps/45-crust-urchin.png"
  },
  {
    "num": 46,
    "name": "Okara-kara",
    "tier": "Common",
    "lure": "Regular",
    "lures": [
      "Regular"
    ],
    "hint": "Search inside the frosted peak.",
    "desc": "Crystal-shelled swimmer that flourishes in the kingdom's coldest waters.",
    "img": "images/fish/46-okara-kara.png",
    "spots": [
      {
        "area": "Mount Fay",
        "note": "Brightvein",
        "lava": false,
        "chance": 45,
        "rooms": 5
      }
    ],
    "map": null
  },
  {
    "num": 47,
    "name": "Mneminite",
    "tier": "Uncommon",
    "lure": "Regular",
    "lures": [
      "Regular"
    ],
    "hint": "Search inside the frosted peak.",
    "desc": "Crystalline lifeform found growing from the stone in cold waters.",
    "img": "images/fish/47-mneminite.png",
    "spots": [
      {
        "area": "Mount Fay",
        "note": "Brightvein",
        "lava": false,
        "chance": 39,
        "rooms": 5
      }
    ],
    "map": null
  },
  {
    "num": 48,
    "name": "Mnemonodite",
    "tier": "Rare",
    "lure": "Regular",
    "lures": [
      "Regular"
    ],
    "hint": "Search inside the frosted peak.",
    "desc": "Large crystalline lifeform found growing from the stone in cold waters. What it feeds on is unknown.",
    "img": "images/fish/48-mnemonodite.png",
    "spots": [
      {
        "area": "Mount Fay",
        "note": "Brightvein",
        "lava": false,
        "chance": 42,
        "rooms": 2
      }
    ],
    "map": "images/maps/48-mnemonodite.png"
  },
  {
    "num": 49,
    "name": "Scutter",
    "tier": "Common",
    "lure": "Regular",
    "lures": [
      "Regular"
    ],
    "hint": "Cast beside the many cages.",
    "desc": "Common scuttling bug found on the floors of lakes and ponds.",
    "img": "images/fish/49-scutter.png",
    "spots": [
      {
        "area": "The Abyss",
        "note": "",
        "lava": false,
        "chance": 100,
        "rooms": 3
      },
      {
        "area": "Wisp Thicket",
        "note": "",
        "lava": false,
        "chance": 35,
        "rooms": 2
      },
      {
        "area": "The Slab",
        "note": "",
        "lava": false,
        "chance": 20,
        "rooms": 3
      },
      {
        "area": "Memorium",
        "note": "",
        "lava": false,
        "chance": 17,
        "rooms": 1
      },
      {
        "area": "Shellwood",
        "note": "",
        "lava": false,
        "chance": 17,
        "rooms": 12
      },
      {
        "area": "Weavenest Atla",
        "note": "",
        "lava": false,
        "chance": 14,
        "rooms": 1
      },
      {
        "area": "Greymoor",
        "note": "",
        "lava": false,
        "chance": 9,
        "rooms": 7
      },
      {
        "area": "Sinner's Road",
        "note": "",
        "lava": false,
        "chance": 6,
        "rooms": 7
      }
    ],
    "map": null
  },
  {
    "num": 50,
    "name": "Mucklip",
    "tier": "Uncommon",
    "lure": "Regular",
    "lures": [
      "Regular"
    ],
    "hint": "Cast beside the many cages.",
    "desc": "Descendant of an ocean-dwelling bug. It has developed a resemblance to Muckmaggots as a form of protection.",
    "img": "images/fish/50-mucklip.png",
    "spots": [
      {
        "area": "Sinner's Road",
        "note": "",
        "lava": false,
        "chance": 30,
        "rooms": 8
      },
      {
        "area": "Wisp Thicket",
        "note": "",
        "lava": false,
        "chance": 24,
        "rooms": 1
      },
      {
        "area": "Bilewater",
        "note": "seaside",
        "lava": false,
        "chance": 11,
        "rooms": 10
      }
    ],
    "map": null
  },
  {
    "num": 51,
    "name": "Squittle",
    "tier": "Common",
    "lure": "Regular",
    "lures": [
      "Regular"
    ],
    "hint": "In waters choked by maggots and muck.",
    "desc": "Larval form of a Swamp Squit. Most often found near the water's surface due to its buoyancy.",
    "img": "images/fish/51-squittle.png",
    "spots": [
      {
        "area": "Bilewater",
        "note": "seaside, weaver home",
        "lava": false,
        "chance": 36,
        "rooms": 22
      },
      {
        "area": "Sinner's Road",
        "note": "",
        "lava": false,
        "chance": 36,
        "rooms": 1
      },
      {
        "area": "Pharloom Bay",
        "note": "",
        "lava": false,
        "chance": 13,
        "rooms": 1
      }
    ],
    "map": null
  },
  {
    "num": 52,
    "name": "Morg",
    "tier": "Common",
    "lure": "Regular",
    "lures": [
      "Regular"
    ],
    "hint": "In waters choked by maggots and muck.",
    "desc": "Scum-eating bottom feeder of the fetid waters.",
    "img": "images/fish/52-morg.png",
    "spots": [
      {
        "area": "Sinner's Road",
        "note": "",
        "lava": false,
        "chance": 36,
        "rooms": 8
      },
      {
        "area": "Wisp Thicket",
        "note": "",
        "lava": false,
        "chance": 29,
        "rooms": 1
      },
      {
        "area": "Bilewater",
        "note": "seaside, weaver home",
        "lava": false,
        "chance": 22,
        "rooms": 22
      },
      {
        "area": "Pharloom Bay",
        "note": "",
        "lava": false,
        "chance": 22,
        "rooms": 1
      },
      {
        "area": "Putrified Ducts",
        "note": "",
        "lava": false,
        "chance": 13,
        "rooms": 5
      },
      {
        "area": "Pale Lake",
        "note": "",
        "lava": false,
        "chance": 12,
        "rooms": 1
      }
    ],
    "map": null
  },
  {
    "num": 53,
    "name": "Scradlug",
    "tier": "Uncommon",
    "lure": "Regular",
    "lures": [
      "Regular"
    ],
    "hint": "In waters choked by maggots and muck.",
    "desc": "Younger form of a Slubberlug. Uses its newly-developed jaws to snap at anything it encounters.",
    "img": "images/fish/53-scradlug.png",
    "spots": [
      {
        "area": "Bilewater",
        "note": "",
        "lava": false,
        "chance": 62,
        "rooms": 4
      },
      {
        "area": "Pharloom Bay",
        "note": "",
        "lava": false,
        "chance": 26,
        "rooms": 1
      }
    ],
    "map": "images/maps/53-scradlug.png"
  },
  {
    "num": 54,
    "name": "Golsac",
    "tier": "Rare",
    "lure": "Regular",
    "lures": [
      "Regular"
    ],
    "hint": "In waters choked by maggots and muck.",
    "desc": "Cumbersome aquatic creature, resplendent in a gilded shell.",
    "img": "images/fish/54-golsac.png",
    "spots": [
      {
        "area": "Bilewater",
        "note": "seaside",
        "lava": false,
        "chance": 14,
        "rooms": 18
      },
      {
        "area": "Putrified Ducts",
        "note": "",
        "lava": false,
        "chance": 8,
        "rooms": 5
      },
      {
        "area": "Pale Lake",
        "note": "",
        "lava": false,
        "chance": 4,
        "rooms": 1
      },
      {
        "area": "Sinner's Road",
        "note": "",
        "lava": false,
        "chance": 2,
        "rooms": 1
      }
    ],
    "map": null
  },
  {
    "num": 55,
    "name": "Spit Squittle",
    "tier": "Common",
    "lure": "Regular",
    "lures": [
      "Regular"
    ],
    "hint": "Within once flowing waters turned sick and stagnant.",
    "desc": "Larval form of a Spit Squit, found in stagnant and swampy waters.",
    "img": "images/fish/55-spit-squittle.png",
    "spots": [
      {
        "area": "Pale Lake",
        "note": "",
        "lava": false,
        "chance": 38,
        "rooms": 1
      },
      {
        "area": "Putrified Ducts",
        "note": "",
        "lava": false,
        "chance": 38,
        "rooms": 5
      }
    ],
    "map": null
  },
  {
    "num": 56,
    "name": "Gorrag",
    "tier": "Uncommon",
    "lure": "Regular",
    "lures": [
      "Regular"
    ],
    "hint": "Within once flowing waters turned sick and stagnant.",
    "desc": "Sightless bug that detects prey with its sensitive whiskers.",
    "img": "images/fish/56-gorrag.png",
    "spots": [
      {
        "area": "Pale Lake",
        "note": "",
        "lava": false,
        "chance": 23,
        "rooms": 1
      },
      {
        "area": "Putrified Ducts",
        "note": "",
        "lava": false,
        "chance": 23,
        "rooms": 5
      }
    ],
    "map": null
  },
  {
    "num": 57,
    "name": "Whitewing",
    "tier": "Common",
    "lure": "Regular",
    "lures": [
      "Regular"
    ],
    "hint": "Swimming shallow in the purest, palest waters.",
    "desc": "Pale-winged aquatic bug that favours clean water.",
    "img": "images/fish/57-whitewing.png",
    "spots": [
      {
        "area": "Pale Lake",
        "note": "",
        "lava": false,
        "chance": 40,
        "rooms": 2
      },
      {
        "area": "Bilewater",
        "note": "",
        "lava": false,
        "chance": 35,
        "rooms": 1
      },
      {
        "area": "Far Fields",
        "note": "Sprintmaster Arena",
        "lava": false,
        "chance": 28,
        "rooms": 1
      }
    ],
    "map": null
  },
  {
    "num": 58,
    "name": "Fleur",
    "tier": "Uncommon",
    "lure": "Regular",
    "lures": [
      "Regular"
    ],
    "hint": "Swimming shallow in the purest, palest waters.",
    "desc": "Lithe and graceful swimmer, found only in the purest of waters.",
    "img": "images/fish/58-fleur.png",
    "spots": [
      {
        "area": "Pale Lake",
        "note": "",
        "lava": false,
        "chance": 45,
        "rooms": 2
      }
    ],
    "map": null
  },
  {
    "num": 59,
    "name": "Floonid",
    "tier": "Rare",
    "lure": "Regular",
    "lures": [
      "Regular"
    ],
    "hint": "Swimming shallow in the purest, palest waters.",
    "desc": "Predatory bug that sucks the innards from smaller creatures until only their shell is left.",
    "img": "images/fish/59-floonid.png",
    "spots": [
      {
        "area": "Bilewater",
        "note": "",
        "lava": false,
        "chance": 35,
        "rooms": 1
      },
      {
        "area": "Pale Lake",
        "note": "",
        "lava": false,
        "chance": 32,
        "rooms": 2
      }
    ],
    "map": null
  },
  {
    "num": 60,
    "name": "Greenleaf",
    "tier": "Uncommon",
    "lure": "Regular",
    "lures": [
      "Regular"
    ],
    "hint": "Once alive in green caves lost to time. Could it still exist?",
    "desc": "Pond-dwelling bug that resembles fallen leaves to avoid predators.",
    "img": "images/fish/60-greenleaf.png",
    "spots": [
      {
        "area": "Memorium",
        "note": "",
        "lava": false,
        "chance": 48,
        "rooms": 1
      },
      {
        "area": "Verdania",
        "note": "",
        "lava": false,
        "chance": 36,
        "rooms": 11
      }
    ],
    "map": "images/maps/60-greenleaf.png"
  }
];

// One-off item catches (chance per cast until caught) and the boss catch.
const LOOT = [
  {
    "name": "Beast Shard",
    "where": [
      {
        "area": "Far Fields",
        "note": "",
        "lava": true,
        "chance": 20.0
      },
      {
        "area": "Deep Docks",
        "note": "Forge",
        "lava": true,
        "chance": 10.0
      }
    ]
  },
  {
    "name": "Frayed Rosary String",
    "where": [
      {
        "area": "Bone Bottom",
        "note": "Bonegrave",
        "lava": false,
        "chance": 20.0
      },
      {
        "area": "Bilewater",
        "note": "",
        "lava": false,
        "chance": 15.0
      },
      {
        "area": "Greymoor",
        "note": "Craw Lake",
        "lava": false,
        "chance": 10.0
      }
    ]
  },
  {
    "name": "Heavy Rosary Necklace",
    "where": [
      {
        "area": "High Halls",
        "note": "",
        "lava": false,
        "chance": 20.0
      }
    ]
  },
  {
    "name": "Plasmidia (boss)",
    "where": [
      {
        "area": "Drowned Depths",
        "note": "deepest cave",
        "lava": false,
        "chance": null,
        "lure": "Lifeblood"
      }
    ]
  },
  {
    "name": "Pristine Core",
    "where": [
      {
        "area": "Underworks",
        "note": "",
        "lava": true,
        "chance": 10.0
      }
    ]
  },
  {
    "name": "Rosary Necklace",
    "where": [
      {
        "area": "Underworks",
        "note": "",
        "lava": false,
        "chance": 35.0
      }
    ]
  },
  {
    "name": "Shard Bundle",
    "where": [
      {
        "area": "High Halls",
        "note": "",
        "lava": false,
        "chance": 25.0
      },
      {
        "area": "Greymoor",
        "note": "",
        "lava": false,
        "chance": 15.0
      },
      {
        "area": "Bilewater",
        "note": "",
        "lava": false,
        "chance": 10.0
      }
    ]
  }
];
