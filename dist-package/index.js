// src/orc-dice-foundry/contracts/types.ts
var e = /* @__PURE__ */ function(e) {
	return e[e.None = 0] = "None", e[e.Fire = 1] = "Fire", e[e.Frost = 2] = "Frost", e[e.Arcane = 4] = "Arcane", e[e.Nature = 8] = "Nature", e[e.Shadow = 16] = "Shadow", e[e.Light = 32] = "Light", e[e.Storm = 64] = "Storm", e[e.Metal = 128] = "Metal", e[e.Stone = 256] = "Stone", e[e.Volumetric = 512] = "Volumetric", e;
}({}), t = /* @__PURE__ */ function(e) {
	return e[e.Low = 0] = "Low", e[e.Balanced = 1] = "Balanced", e[e.Ultra = 2] = "Ultra", e;
}({}), n = /* @__PURE__ */ function(e) {
	return e[e.Hero = 0] = "Hero", e[e.InstancedNear = 1] = "InstancedNear", e[e.InstancedFar = 2] = "InstancedFar", e;
}({}), r = [
	"d4",
	"d6",
	"d8",
	"d10",
	"d100",
	"d12",
	"d20"
], i = {
	d4: 4,
	d6: 6,
	d8: 8,
	d10: 10,
	d100: 10,
	d12: 12,
	d20: 20
}, a = (e, t, n = 0, r = 0, i = 0, a = 1.5) => ({
	metalness: e,
	roughness: t,
	transmission: r,
	ior: a,
	clearcoat: i,
	emissiveStrength: n
}), o = [
	{
		id: "blood-glass",
		name: "Blood Glass",
		layer: "blood-glass",
		category: "orc-official",
		featured: !0,
		sound: "glass",
		animated: !0,
		tint: "#7d0611",
		accent: "#180205",
		glow: "#e6192e",
		numeralColor: "#f7d8be",
		numeralOutline: "#240306",
		intensity: 1.05,
		surface: a(.08, .07, 1, .55, .85),
		params: [2.2, .35],
		paramLabels: ["Vein Frequency", "Pulse Drift"],
		description: "Crystal-clear optical glass filled with deep ruby sloshing blood, crisp meniscus, and rising micro-bubbles."
	},
	{
		id: "crystal",
		name: "Cursed Crystal",
		layer: "crystal",
		category: "orc-official",
		featured: !0,
		sound: "crystal",
		animated: !0,
		tint: "#4c149e",
		accent: "#0f0321",
		glow: "#c96bff",
		numeralColor: "#fcf5ff",
		numeralOutline: "#120224",
		intensity: 1.05,
		surface: a(.12, .06, 1, .48, .82),
		params: [3.8, .5],
		paramLabels: ["Facet Scale", "Internal Shimmer"],
		description: "Deep royal amethyst prism housing a sharp levitating octahedral crystal heart and orbiting runic rings."
	},
	{
		id: "magma",
		name: "Magma",
		layer: "magma",
		category: "orc-official",
		featured: !0,
		sound: "obsidian",
		animated: !0,
		tint: "#1d1a19",
		accent: "#090808",
		glow: "#ff480a",
		numeralColor: "#ffd485",
		numeralOutline: "#120502",
		intensity: .95,
		surface: a(0, .95, .72, 0, 0),
		params: [2.8, .28],
		paramLabels: ["Basalt Scale", "Crack Sparsity"],
		description: "Grounded porous matte volcanic basalt (85% solid dark rock) split by sparse, deep-recessed glowing ember fissures."
	},
	{
		id: "runestone",
		name: "Runestone",
		layer: "runestone",
		category: "orc-official",
		sound: "stone",
		animated: !0,
		tint: "#58616b",
		accent: "#232830",
		glow: "#5ce1ff",
		numeralColor: "#d9f8ff",
		numeralOutline: "#0a1c26",
		intensity: .9,
		surface: a(0, .94, .85, 0, 0),
		params: [3.2, .35],
		paramLabels: ["Slate Strata", "Rune Glow"],
		description: "Clean carved Norse temple slate with warm dusty mineral strata, recessed geometric face borders, and crisp glowing cyan runic numerals."
	},
	{
		id: "gilded",
		name: "Gilded",
		layer: "gilded",
		category: "orc-official",
		featured: !0,
		sound: "metal",
		animated: !1,
		tint: "#f2c14e",
		accent: "#593b0c",
		glow: "#ffe285",
		numeralColor: "#1a1106",
		numeralOutline: "#ffd978",
		intensity: .95,
		surface: a(.96, .21, .06, 0, .18),
		params: [4.2, .45],
		paramLabels: ["Satin Brush", "Antiquing"],
		description: "Solid 24k royal bullion gold with directional satin-brushed luster, subtle antique-bronze crevice patina, and deep dark-lacquer numerals."
	},
	{
		id: "clockwork",
		name: "Gilded Clockwork",
		layer: "clockwork",
		category: "orc-official",
		featured: !0,
		sound: "clockwork",
		animated: !0,
		tint: "#d9ad52",
		accent: "#1c1d22",
		glow: "#ffc25c",
		numeralColor: "#f5dba0",
		numeralOutline: "#120d06",
		intensity: .95,
		surface: a(.92, .24, .16, 0, .32),
		params: [4.5, .55],
		paramLabels: ["Balance Scale", "Beat Tempo"],
		description: "Haute-horlogerie skeleton tourbillon in a brushed brass bezel with one precision golden balance wheel, ruby pivot, and sweep hand."
	},
	{
		id: "frost",
		name: "Frost",
		layer: "frost",
		category: "orc-official",
		sound: "crystal",
		animated: !0,
		tint: "#7cc6f5",
		accent: "#d6f0ff",
		glow: "#7de0ff",
		numeralColor: "#0e2c45",
		numeralOutline: "#e8f8ff",
		intensity: 1.05,
		surface: a(.08, .14, 1, .38, .65),
		params: [4.8, .4],
		paramLabels: ["Rime Scale", "Hoarfrost Edge"],
		description: "Glacial ice core with crisp frosted rime edges and sub-surface blue luminescence."
	},
	{
		id: "spectral",
		name: "Spectral",
		layer: "spectral",
		category: "orc-official",
		sound: "arcane",
		animated: !0,
		tint: "#4bc9c5",
		accent: "#10373f",
		glow: "#9cf7ff",
		numeralColor: "#e6ffff",
		numeralOutline: "#0d343d",
		intensity: 1.15,
		surface: a(0, .28, 1, .62, .25),
		params: [.42, .5],
		paramLabels: ["Wisp Phase", "Fresnel Rim"],
		description: "Translucent ectoplasmic turquoise veil with drifting ethereal wisps."
	},
	{
		id: "spectral-dagger",
		name: "Spectral Dagger",
		layer: "spectral-dagger",
		category: "orc-official",
		sound: "metal",
		animated: !0,
		tint: "#9fd2df",
		accent: "#274250",
		glow: "#c8f4ff",
		numeralColor: "#0d1e26",
		numeralOutline: "#d4f7ff",
		intensity: 1.15,
		surface: a(.78, .16, 1, .4, .55),
		params: [5.5, .45],
		paramLabels: ["Blade Ripple", "Edge Glint"],
		description: "Quenched astral steel etched with Damascus ripples and razor-bright Fresnel edges."
	},
	{
		id: "abyssal",
		name: "Abyssal Void",
		layer: "abyssal",
		category: "orc-official",
		featured: !0,
		sound: "arcane",
		animated: !0,
		tint: "#060814",
		accent: "#141a38",
		glow: "#88d4ff",
		numeralColor: "#dceeff",
		numeralOutline: "#060a18",
		intensity: 1.05,
		surface: a(.18, .07, 1, .45, .86),
		params: [3.6, .55],
		paramLabels: ["Star Density", "Orbit Speed"],
		description: "Deep cosmic indigo glass enclosing a rotating 3D constellation of glowing star nodes and polyhedral dice filaments."
	},
	{
		id: "black-dice",
		name: "Black Dice",
		layer: "black-dice",
		category: "orc-official",
		sound: "obsidian",
		animated: !0,
		tint: "#06070a",
		accent: "#151820",
		glow: "#8e9ab2",
		numeralColor: "#98a3b8",
		numeralOutline: "#040507",
		intensity: .85,
		surface: a(0, .78, .45, .15, .05),
		params: [2.8, .42],
		paramLabels: ["Stealth Grain", "Rim Sheen"],
		description: "Sleek pitch-black obsidian stealth dice with subtle dark-charcoal depth and quiet silver-slate numerals."
	},
	{
		id: "shadow",
		name: "Shadow",
		layer: "shadow",
		category: "orc-official",
		featured: !0,
		sound: "arcane",
		animated: !0,
		tint: "#07080e",
		accent: "#23283b",
		glow: "#a8b8e0",
		numeralColor: "#d0dcff",
		numeralOutline: "#05060c",
		intensity: 1.05,
		surface: a(.02, .14, .75, .45, .65),
		params: [3.2, .58],
		paramLabels: ["Tendril Curl", "Mist Contrast"],
		description: "Living billowing shadow smoke writhing inside smoked glass with backlit dark-indigo ink tendrils, drifting ash motes, and spectral eclipse rim."
	},
	{
		id: "rust",
		name: "Rusted Iron",
		layer: "rust",
		category: "orc-official",
		sound: "metal",
		animated: !1,
		tint: "#9c3e16",
		accent: "#6c7580",
		glow: "#782c0e",
		numeralColor: "#f0e2cf",
		numeralOutline: "#1c1009",
		intensity: .85,
		surface: a(.94, .25, 0, 0, 0),
		params: [2.4, .52],
		paramLabels: ["Oxidation Scale", "Rust Bloom"],
		description: "Brushed heavy gunmetal forged steel contrasted starkly against broad matte terracotta-orange rust blooms pooling in pits and edges."
	},
	{
		id: "ooze",
		name: "Necrotic Ooze",
		layer: "ooze",
		category: "orc-official",
		sound: "glass",
		animated: !0,
		tint: "#246b1a",
		accent: "#071c05",
		glow: "#88e838",
		numeralColor: "#e6f7c6",
		numeralOutline: "#081805",
		intensity: 1,
		surface: a(.02, .06, .85, .6, .92),
		params: [3.2, .55],
		paramLabels: ["Bile Swirl", "Necrotic Spores"],
		description: "Crystal-clear blown glass half-filled with translucent dark-emerald necrotic slime, glowing caustic meniscus, and rising toxic spores."
	},
	{
		id: "bone",
		name: "Antique Bone",
		layer: "bone",
		category: "orc-official",
		sound: "bone",
		animated: !1,
		tint: "#efe5cc",
		accent: "#4d3721",
		glow: "#f5e8cc",
		numeralColor: "#1f140b",
		numeralOutline: "#f2e8d4",
		intensity: .45,
		surface: a(0, .78, 0, 0, 0),
		params: [5.5, .48],
		paramLabels: ["Marrow Cracks", "Umber Patina"],
		description: "Bleached carved skeletal ivory with deep dark-umber marrow patina along joints, branching dark stress fractures, and porous bone edges."
	},
	{
		id: "fungal",
		name: "Forest Fungal",
		layer: "fungal",
		category: "orc-official",
		sound: "wood",
		animated: !0,
		tint: "#2f2418",
		accent: "#265924",
		glow: "#35e8cc",
		numeralColor: "#d9fff2",
		numeralOutline: "#121c10",
		intensity: 1,
		surface: a(0, .9, .85, 0, 0),
		params: [3, .55],
		paramLabels: ["Toadstool Scale", "Mycelium Glow"],
		description: "Moss-draped dark forest bark overgrown with bold glowing turquoise mushroom caps, velvety emerald moss patches, and luminous mycelium veins."
	},
	{
		id: "wood",
		name: "Corrupted Wood",
		layer: "wood",
		category: "orc-official",
		sound: "wood",
		animated: !0,
		tint: "#4d311a",
		accent: "#180f08",
		glow: "#b452ff",
		numeralColor: "#efe0ff",
		numeralOutline: "#1a0924",
		intensity: .95,
		surface: a(0, .88, .8, 0, 0),
		params: [6.8, .45],
		paramLabels: ["Timber Rings", "Blight Fissures"],
		description: "Seamless 3D gnarled charred-oak heartwood rings split by organic branching bark fissures pulsing with deep arcane violet blight."
	},
	{
		id: "art",
		name: "Pack Art (Clean PBR)",
		layer: "",
		category: "orc-official",
		sound: "resin",
		animated: !1,
		tint: "#dfd9cf",
		accent: "#b0a798",
		glow: "#ffd85e",
		numeralColor: "#211c17",
		numeralOutline: "#f7f3ec",
		intensity: 0,
		surface: a(.08, .44, 0, 0, .25),
		params: [1, 0],
		paramLabels: ["Texture Scale", "Accent Mix"],
		description: "Clean ORC baseline PBR resin finish ready for custom painted layers and decals."
	},
	{
		id: "starforged",
		name: "Starforged Nebula",
		layer: "starforged",
		category: "foundry-new",
		sound: "arcane",
		animated: !0,
		tint: "#0e1633",
		accent: "#371a69",
		glow: "#6bd4ff",
		numeralColor: "#f2d996",
		numeralOutline: "#080b19",
		intensity: 1.25,
		surface: a(.24, .08, 1, .25, .9),
		params: [4.2, .55],
		paramLabels: ["Starfield Density", "Parallax Depth"],
		description: "View-parallax deep cosmos suspended inside polished astral glass with inlaid gold."
	},
	{
		id: "obsidian-gold",
		name: "Kintsugi Obsidian",
		layer: "obsidian-gold",
		category: "foundry-new",
		sound: "obsidian",
		animated: !1,
		tint: "#101217",
		accent: "#21242c",
		glow: "#f2be49",
		numeralColor: "#f5cf70",
		numeralOutline: "#09090c",
		intensity: .85,
		surface: a(.45, .22, .45, 0, .72),
		params: [3.6, .28],
		paramLabels: ["Fracture Scale", "Gold Seam Width"],
		description: "Volcanic black glass mended with raised liquid-gold kintsugi seams."
	},
	{
		id: "opal-prism",
		name: "Opal Prism",
		layer: "opal-prism",
		category: "foundry-new",
		featured: !0,
		sound: "crystal",
		animated: !0,
		tint: "#44607d",
		accent: "#1a2c3e",
		glow: "#5ff5e1",
		numeralColor: "#f5fbff",
		numeralOutline: "#07111c",
		intensity: 1,
		surface: a(.06, .14, .88, .26, .72),
		params: [3.8, .86],
		paramLabels: ["Mosaic Cells", "Color Fire"],
		description: "Precious Australian crystal opal with vivid 3D cellular silica play-of-color flashes across aqua, emerald, rose, and gold from every angle including top-down."
	},
	{
		id: "liquid-mercury",
		name: "Liquid Mercury",
		layer: "liquid-mercury",
		category: "foundry-new",
		featured: !0,
		sound: "metal",
		animated: !0,
		tint: "#e6ecf5",
		accent: "#5a687a",
		glow: "#b8dcff",
		numeralColor: "#090d14",
		numeralOutline: "#dfe9f5",
		intensity: .85,
		surface: a(1, .032, .04, 0, .35),
		params: [3.6, .78],
		paramLabels: ["Wave Flow", "Surface Tension"],
		description: "Mirror-chrome liquid quicksilver with sleek laser-etched obsidian-black numerals and animated fluid surface tension ripples."
	},
	{
		id: "jade-dragon",
		name: "Imperial Jade",
		layer: "jade-dragon",
		category: "foundry-new",
		sound: "stone",
		animated: !1,
		tint: "#217a56",
		accent: "#0b3022",
		glow: "#7de0a8",
		numeralColor: "#f2cb72",
		numeralOutline: "#092117",
		intensity: .72,
		surface: a(.05, .16, .45, .32, .78),
		params: [3.4, .52],
		paramLabels: ["Cloud Veining", "Subsurface Glow"],
		description: "Carved translucent celadon nephrite jade with misty mineral veins and gilded carving."
	},
	{
		id: "damascus-steel",
		name: "Damascus Forge",
		layer: "damascus-steel",
		category: "foundry-new",
		sound: "metal",
		animated: !1,
		tint: "#b5bec9",
		accent: "#232830",
		glow: "#78b0ff",
		numeralColor: "#e8c47a",
		numeralOutline: "#12151a",
		intensity: .35,
		surface: a(.96, .22, .1, 0, .28),
		params: [6.4, .58],
		paramLabels: ["Fold Density", "Etch Contrast"],
		description: "Pattern-welded folded carbon & nickel steel with blued temper bevel sheen."
	},
	{
		id: "biolum-coral",
		name: "Abyssal Reef",
		layer: "biolum-coral",
		category: "foundry-new",
		sound: "stone",
		animated: !0,
		tint: "#131d33",
		accent: "#080c17",
		glow: "#ff4da6",
		numeralColor: "#7fffe8",
		numeralOutline: "#0a1221",
		intensity: 1.25,
		surface: a(.08, .74, 1, 0, .18),
		params: [4.6, .48],
		paramLabels: ["Polyp Scale", "Biolum Pulse"],
		description: "Deep ocean basalt encrusted with pulsing magenta & cyan bioluminescent coral."
	},
	{
		id: "amber-fossil",
		name: "Fossilized Amber",
		layer: "amber-fossil",
		category: "foundry-new",
		sound: "resin",
		animated: !0,
		tint: "#c76c0c",
		accent: "#3b1502",
		glow: "#ffba42",
		numeralColor: "#fff0c7",
		numeralOutline: "#381503",
		intensity: 1.05,
		surface: a(.06, .1, .85, .48, .92),
		params: [3.2, .44],
		paramLabels: ["Inclusion Scale", "Honey Depth"],
		description: "Warm translucent Baltic amber with suspended ancient organic inclusions."
	},
	{
		id: "porcelain-cobalt",
		name: "Porcelain & Cobalt",
		layer: "porcelain-cobalt",
		category: "foundry-new",
		sound: "glass",
		animated: !1,
		tint: "#ebe6dc",
		accent: "#1d448f",
		glow: "#4d82e8",
		numeralColor: "#163573",
		numeralOutline: "#f5f2eb",
		intensity: .12,
		surface: a(.04, .12, 0, 0, .95),
		params: [4.2, .35],
		paramLabels: ["Glaze Swirl", "Crackle Craze"],
		description: "Kiln-fired bone porcelain glazed with cobalt brushwork and hairline crackle."
	},
	{
		id: "cyber-circuit",
		name: "Aether Circuit",
		layer: "cyber-circuit",
		category: "foundry-new",
		sound: "metal",
		animated: !0,
		tint: "#161b24",
		accent: "#0a0d12",
		glow: "#2be4ff",
		numeralColor: "#8af0ff",
		numeralOutline: "#09141c",
		intensity: 1.3,
		surface: a(.68, .34, 1, 0, .35),
		params: [5.2, .55],
		paramLabels: ["Trace Grid", "Signal Speed"],
		description: "Machined carbon-titanium housing inlaid with live pulsing orthogonal circuit traces."
	},
	{
		id: "blood-marble",
		name: "Carrara & Crimson",
		layer: "blood-marble",
		category: "foundry-new",
		sound: "obsidian",
		animated: !1,
		tint: "#e6e1d8",
		accent: "#6e1624",
		glow: "#c92e43",
		numeralColor: "#59111d",
		numeralOutline: "#f7f4ee",
		intensity: .15,
		surface: a(.04, .18, 0, 0, .65),
		params: [3.8, .45],
		paramLabels: ["Marble Veins", "Crimson Drift"],
		description: "Honed ivory Carrara marble streaked with smoky slate and deep burgundy veins."
	},
	{
		id: "solar-eclipse",
		name: "Solar Eclipse",
		layer: "solar-eclipse",
		category: "foundry-new",
		sound: "stone",
		animated: !0,
		tint: "#0c0b10",
		accent: "#29150d",
		glow: "#ff9626",
		numeralColor: "#ffd480",
		numeralOutline: "#1c0c04",
		intensity: 1.35,
		surface: a(.28, .42, 1, 0, .3),
		params: [3.5, .6],
		paramLabels: ["Corona Flame", "Rim Flare"],
		description: "Umbral matte black core encircled by a blazing golden solar-corona Fresnel rim."
	},
	{
		id: "sauron-eye",
		name: "Eye of Sauron",
		layer: "sauron-eye",
		category: "foundry-new",
		featured: !0,
		sound: "obsidian",
		animated: !0,
		tint: "#140c0a",
		accent: "#070404",
		glow: "#ff6408",
		numeralColor: "#ffca6b",
		numeralOutline: "#1c0602",
		intensity: 1.35,
		surface: a(.18, .14, 1, .45, .78),
		params: [3.8, .65],
		paramLabels: ["Iris Flame", "Slit Dilate"],
		description: "Charred Mordor obsidian housing a lidless 3D Burning Eye that tracks the viewer with fiery Black Speech edge runes."
	},
	{
		id: "black-hole",
		name: "Singularity",
		layer: "black-hole",
		category: "foundry-new",
		featured: !0,
		sound: "arcane",
		animated: !0,
		tint: "#06070d",
		accent: "#1a0c04",
		glow: "#ff9c38",
		numeralColor: "#ffe0a8",
		numeralOutline: "#09060c",
		intensity: 1.3,
		surface: a(.12, .06, 1, .55, .9),
		params: [4.2, .6],
		paramLabels: ["Disk Swirl", "Lensing"],
		description: "Deep-space optical prism suspending a 3D Gargantua Event Horizon with warped golden relativistic accretion disk."
	},
	{
		id: "storm-core",
		name: "Tempest Bottle",
		layer: "storm-core",
		category: "foundry-new",
		featured: !0,
		sound: "arcane",
		animated: !0,
		tint: "#121526",
		accent: "#070812",
		glow: "#9c78ff",
		numeralColor: "#e2dcff",
		numeralOutline: "#0a0a1a",
		intensity: .45,
		surface: a(.04, .08, .72, .56, .86),
		params: [3.4, .55],
		paramLabels: ["Cloud Churn", "Bolt Flash"],
		description: "Seamless smoked storm-glass trapping churning dark thunderclouds illuminated from within by subtle violet-white lightning."
	},
	{
		id: "dragon-heart",
		name: "Dragon Heart",
		layer: "dragon-heart",
		category: "foundry-new",
		featured: !0,
		sound: "glass",
		animated: !0,
		tint: "#1c0a0c",
		accent: "#090304",
		glow: "#ff3b14",
		numeralColor: "#ffd299",
		numeralOutline: "#1c0402",
		intensity: 1.05,
		surface: a(.08, .08, .95, .5, .86),
		params: [3.6, .55],
		paramLabels: ["Heartbeat Tempo", "Artery Glow"],
		description: "Smoked volcanic obsidian glass suspending a living 3D beating fiery Dragon Heart pulsing with molten arterial veins."
	},
	{
		id: "mana-elixir",
		name: "Mana Elixir",
		layer: "mana-elixir",
		category: "foundry-new",
		featured: !0,
		sound: "glass",
		animated: !0,
		tint: "#0c52d6",
		accent: "#04143d",
		glow: "#38e8ff",
		numeralColor: "#e0f8ff",
		numeralOutline: "#051a3b",
		intensity: 1.15,
		surface: a(.06, .06, 1, .62, .9),
		params: [2.8, .5],
		paramLabels: ["Fizz Rate", "Aether Glow"],
		description: "Low-viscosity watery sapphire mana potion that sloshes briskly inside clear crystal with effervescent rising bubbles."
	},
	{
		id: "venom-vial",
		name: "Venom Vial",
		layer: "venom-vial",
		category: "foundry-new",
		featured: !0,
		sound: "glass",
		animated: !0,
		tint: "#298f0c",
		accent: "#092403",
		glow: "#a2ff2e",
		numeralColor: "#ecffc7",
		numeralOutline: "#0b2104",
		intensity: 1.15,
		surface: a(.05, .08, 1, .52, .86),
		params: [3.2, .6],
		paramLabels: ["Syrup Globules", "Acid Glow"],
		description: "High-viscosity syrupy alchemical venom with heavy slow-rolling waves, thick meniscus, and drifting toxic globules."
	},
	{
		id: "faewild-spore",
		name: "Faewild Spore",
		layer: "faewild-spore",
		category: "foundry-new",
		featured: !0,
		sound: "glass",
		animated: !0,
		tint: "#1d4f44",
		accent: "#0b1e1c",
		glow: "#45ffda",
		numeralColor: "#c9fff3",
		numeralOutline: "#0c2420",
		intensity: 1.05,
		surface: a(.04, .16, .95, .42, .72),
		params: [5.2, .48],
		paramLabels: ["Spore Drift", "Aether Mist"],
		description: "Luminous emerald-teal glass suspending drifting bioluminescent mint spores and delicate glowing etheric tendrils."
	},
	{
		id: "spider-web",
		name: "Widow Silk",
		layer: "spider-web",
		category: "foundry-new",
		featured: !0,
		sound: "glass",
		animated: !0,
		tint: "#11141f",
		accent: "#06070d",
		glow: "#d8e6ff",
		numeralColor: "#edf3ff",
		numeralOutline: "#070912",
		intensity: 1,
		surface: a(.08, .07, .75, .48, .88),
		params: [4, .6],
		paramLabels: ["Web Rings", "Dew Glint"],
		description: "Smoked midnight obsidian glass suspending crisp 3D silver spiderweb silk strands and glistening crystal dewdrop beads."
	},
	{
		id: "clockwork-atelier",
		name: "Clockwork Atelier",
		layer: "clockwork-atelier",
		category: "foundry-new",
		featured: !0,
		sound: "clockwork",
		animated: !0,
		tint: "#e0b768",
		accent: "#0c1324",
		glow: "#ffd27a",
		numeralColor: "#f8e4b8",
		numeralOutline: "#0a0e1a",
		intensity: .95,
		surface: a(.94, .2, .14, 0, .36),
		params: [4.6, .55],
		paramLabels: ["Gear Depth", "Escapement"],
		description: "Upgraded openworked skeleton tourbillon with dual-depth meshing rose-gold & brass gear trains over a midnight-blue guilloché dial."
	},
	{
		id: "abyssal-veil",
		name: "Abyssal Veil",
		layer: "abyssal-veil",
		category: "foundry-new",
		featured: !0,
		sound: "arcane",
		animated: !0,
		tint: "#05060d",
		accent: "#0f1326",
		glow: "#9db8e8",
		numeralColor: "#d4ddf0",
		numeralOutline: "#050710",
		intensity: .65,
		surface: a(.14, .07, .65, .46, .84),
		params: [3.2, .4],
		paramLabels: ["Filament Fine", "Star Whisper"],
		description: "Refined subtle Abyssal Void variant with whisper-thin silver-violet polyhedral constellation filaments and calm starlight readability."
	},
	{
		id: "mercury-cyber",
		name: "Neon Quicksilver",
		layer: "mercury-cyber",
		category: "foundry-new",
		featured: !0,
		sound: "metal",
		animated: !0,
		tint: "#dce5f2",
		accent: "#4a5a6e",
		glow: "#42ecff",
		numeralColor: "#bdf8ff",
		numeralOutline: "#081822",
		intensity: 1,
		surface: a(1, .036, .45, 0, .35),
		params: [3.6, .78],
		paramLabels: ["Wave Flow", "Arc Pulse"],
		description: "Mirror-chrome liquid mercury variant with glowing electric ice-cyan carved numerals for sharp sci-fi readability."
	},
	{
		id: "widow-crimson",
		name: "Widow Silk: Blood Sigil",
		layer: "widow-crimson",
		category: "foundry-new",
		featured: !0,
		sound: "glass",
		animated: !0,
		tint: "#120d14",
		accent: "#070509",
		glow: "#ff2b4a",
		numeralColor: "#ff7a8a",
		numeralOutline: "#1c0408",
		intensity: 1.05,
		surface: a(.08, .07, .85, .48, .88),
		params: [4, .6],
		paramLabels: ["Web Rings", "Crimson Ink"],
		description: "Widow Silk variant pairing the suspended 3D silver spiderweb with molten blood-crimson hourglass decal VFX."
	},
	{
		id: "deep-space",
		name: "Deep Space Stardust",
		layer: "deep-space",
		category: "foundry-new",
		featured: !0,
		sound: "arcane",
		animated: !0,
		tint: "#060814",
		accent: "#180c2e",
		glow: "#78c8ff",
		numeralColor: "#f5e4b8",
		numeralOutline: "#060712",
		intensity: 1.1,
		surface: a(.08, .06, .95, .56, .9),
		params: [4.4, .65],
		paramLabels: ["Nebula Dust", "Star Parallax"],
		description: "Multi-depth 3D cosmic void filled with sweeping violet-teal galactic dust lanes, twinkling multi-hue stars, and golden stardust streams."
	},
	{
		id: "sakura-glass",
		name: "Sakura Blossom",
		layer: "sakura-glass",
		category: "foundry-new",
		featured: !0,
		sound: "crystal",
		animated: !0,
		tint: "#f2b8cc",
		accent: "#592038",
		glow: "#ff8fb8",
		numeralColor: "#fff5f8",
		numeralOutline: "#4a182d",
		intensity: .95,
		surface: a(.04, .07, .72, .56, .9),
		params: [3.6, .52],
		paramLabels: ["Petal Drift", "Pollen Glow"],
		description: "Crystal-clear rose quartz glass suspending gently tumbling 3D pink cherry-blossom petals and floating golden pollen motes."
	},
	{
		id: "aurora-borealis",
		name: "Aurora Borealis",
		layer: "aurora-borealis",
		category: "foundry-new",
		featured: !0,
		sound: "crystal",
		animated: !0,
		tint: "#071b24",
		accent: "#150c2e",
		glow: "#3dffb4",
		numeralColor: "#d9fff0",
		numeralOutline: "#071a1c",
		intensity: 1.05,
		surface: a(.06, .06, .95, .56, .9),
		params: [3.8, .6],
		paramLabels: ["Curtain Wave", "Aurora Shift"],
		description: "Arctic night-sky crystal encapsulating undulating 3D emerald, cyan, and violet Northern Lights silk curtains."
	},
	{
		id: "phoenix-feather",
		name: "Phoenix Plume",
		layer: "phoenix-feather",
		category: "foundry-new",
		featured: !0,
		sound: "glass",
		animated: !0,
		tint: "#240c06",
		accent: "#0c0402",
		glow: "#ff9624",
		numeralColor: "#ffe8a8",
		numeralOutline: "#260a02",
		intensity: 1.1,
		surface: a(.06, .07, .95, .54, .88),
		params: [3.5, .58],
		paramLabels: ["Plume Sway", "Ember Ash"],
		description: "Smoked amber crystal suspending a swaying luminous golden-scarlet 3D phoenix flame feather surrounded by rising golden ash."
	},
	{
		id: "abyssal-jelly",
		name: "Abyssal Jellyfish",
		layer: "abyssal-jelly",
		category: "foundry-new",
		featured: !0,
		sound: "glass",
		animated: !0,
		tint: "#061830",
		accent: "#030a1a",
		glow: "#38e4ff",
		numeralColor: "#d4f6ff",
		numeralOutline: "#05152b",
		intensity: 1.05,
		surface: a(.04, .06, .9, .58, .9),
		params: [3.4, .55],
		paramLabels: ["Bell Pulse", "Tentacle Drift"],
		description: "Deep midnight-ocean glass enclosing a pulsing translucent bioluminescent cyan-magenta jellyfish with undulating glowing tentacles."
	},
	{
		id: "stained-cathedral",
		name: "Cathedral Glass",
		layer: "stained-cathedral",
		category: "foundry-new",
		featured: !0,
		sound: "crystal",
		animated: !1,
		tint: "#1d1a21",
		accent: "#0c0b10",
		glow: "#ffbe4d",
		numeralColor: "#fff7de",
		numeralOutline: "#040407",
		intensity: .92,
		surface: a(.24, .16, .95, .22, .6),
		params: [3.6, .62],
		paramLabels: ["Pane Scale", "Sun Backlight"],
		description: "Dark forged lead-came stained glass holding sunlit ruby, sapphire, emerald, and gold cathedral mosaic jewel panes."
	}
], s = [
	{
		id: "pack",
		name: "Pack Material",
		surface: null
	},
	{
		id: "matte-resin",
		name: "Matte Resin",
		surface: a(0, .72, 0, 0, .1, 1.5)
	},
	{
		id: "polished-metal",
		name: "Polished Metal",
		surface: a(.95, .24, 0, 0, .35, 1.5)
	},
	{
		id: "clear-glass",
		name: "Clear Glass",
		surface: a(0, .12, 0, .8, .4, 1.48)
	},
	{
		id: "brushed-brass",
		name: "Brushed Brass",
		surface: a(.92, .34, .08, 0, .2, 1.5)
	},
	{
		id: "satin-ceramic",
		name: "Satin Ceramic",
		surface: a(.04, .22, 0, 0, .88, 1.52)
	}
], c = [
	{
		id: "gilded",
		name: "Gilded",
		color: "#ffd85e",
		fx: "digit-glow",
		intensity: 1
	},
	{
		id: "ember",
		name: "Ember",
		color: "#ff6a2a",
		fx: "digit-glow",
		intensity: 1.15
	},
	{
		id: "arcane",
		name: "Arcane",
		color: "#a46bff",
		fx: "rim-pulse",
		intensity: 1
	},
	{
		id: "frost",
		name: "Frost",
		color: "#59c8ff",
		fx: "digit-glow",
		intensity: .9
	},
	{
		id: "venom",
		name: "Venom",
		color: "#54e05a",
		fx: "rim-pulse",
		intensity: 1.1
	},
	{
		id: "blood",
		name: "Blood",
		color: "#e03434",
		fx: "digit-glow",
		intensity: 1.2
	}
], l = [
	{
		id: "soft-blend",
		name: "Soft Blend",
		bevelInset: .16,
		edgeDrop: .036,
		faceRecess: 0,
		splitBevelNormals: !1,
		bevelSteps: 3,
		faceDome: 0,
		defaultEdgeSoftness: .72,
		numeralScale: .6,
		description: "Multi-ring smooth filleted bevels with shader edge-blending for zero harsh polygon seams."
	},
	{
		id: "pillow",
		name: "Pillow Cushion",
		bevelInset: .22,
		edgeDrop: .058,
		faceRecess: 0,
		splitBevelNormals: !1,
		bevelSteps: 3,
		faceDome: .036,
		defaultEdgeSoftness: .85,
		numeralScale: .56,
		description: "Gently domed cushion faces melting into plush rounded stone & liquid-glass edges."
	},
	{
		id: "standard",
		name: "Standard Bevel",
		bevelInset: .12,
		edgeDrop: .026,
		faceRecess: 0,
		splitBevelNormals: !1,
		bevelSteps: 2,
		faceDome: 0,
		defaultEdgeSoftness: .42,
		numeralScale: .62,
		description: "Balanced smooth-normal tabletop chamfer matching ORC default dice silhouette."
	},
	{
		id: "sharp",
		name: "Sharp-Edge Resin",
		bevelInset: .038,
		edgeDrop: .008,
		faceRecess: 0,
		splitBevelNormals: !0,
		bevelSteps: 1,
		faceDome: 0,
		defaultEdgeSoftness: .08,
		numeralScale: .68,
		description: "Crisp artisan handmade resin edges with razor specular highlights."
	},
	{
		id: "tumbled",
		name: "Tumbled Classic",
		bevelInset: .24,
		edgeDrop: .072,
		faceRecess: 0,
		splitBevelNormals: !1,
		bevelSteps: 3,
		faceDome: .015,
		defaultEdgeSoftness: .68,
		numeralScale: .54,
		description: "Soft-worn vintage tabletop stone edges with generous curved corners."
	},
	{
		id: "relic",
		name: "Heavy Relic",
		bevelInset: .19,
		edgeDrop: .048,
		faceRecess: 0,
		splitBevelNormals: !1,
		bevelSteps: 2,
		faceDome: 0,
		defaultEdgeSoftness: .34,
		numeralScale: .56,
		description: "Broad architectural chamfers suited for heavy metal & runestone dice."
	},
	{
		id: "gemcut",
		name: "Gemstone Facet",
		bevelInset: .16,
		edgeDrop: .016,
		faceRecess: 0,
		splitBevelNormals: !0,
		bevelSteps: 1,
		faceDome: 0,
		defaultEdgeSoftness: .05,
		numeralScale: .58,
		description: "Steep jewel-cut shoulder facets engineered to catch crisp studio rim lights."
	},
	{
		id: "monolith",
		name: "Inset Plaque",
		bevelInset: .13,
		edgeDrop: .022,
		faceRecess: .042,
		splitBevelNormals: !0,
		bevelSteps: 1,
		faceDome: 0,
		defaultEdgeSoftness: .15,
		numeralScale: .56,
		description: "Physically recessed 3D face plaques framed by raised forged borders."
	},
	{
		id: "cathedral",
		name: "Cathedral Frame",
		bevelInset: .17,
		edgeDrop: .032,
		faceRecess: .024,
		splitBevelNormals: !1,
		bevelSteps: 2,
		faceDome: 0,
		defaultEdgeSoftness: .28,
		numeralScale: .57,
		description: "Refined gilded-heirloom bezel frame with softened outer shoulders and a subtle inner step."
	}
], u = [
	{
		id: "serif",
		name: "Chiseled Serif",
		description: "Deep V-carved classic tabletop serif numerals with recessed 6/9 orientation pips."
	},
	{
		id: "runic",
		name: "Arcane Runic",
		description: "Engraved fantasy numerals framed by subtle geometric corner runes & max-face crest."
	},
	{
		id: "deco",
		name: "Artisan Deco",
		description: "Refined geometric numerals with hairline inlaid filigree borders."
	},
	{
		id: "minimal",
		name: "Precision Milled",
		description: "Clean CNC-engraved geometric numerals with crisp cavity shading."
	}
], d = [
	{
		id: "auto",
		name: "Adaptive Ink",
		description: "Automatically matches ink materiality (metallic, mineral, or glowing) to active shader."
	},
	{
		id: "enamel",
		name: "Satin Enamel",
		description: "Hand-filled satin lacquer pooling naturally inside carved grooves."
	},
	{
		id: "gilded",
		name: "Metal Leaf",
		description: "Burnished metallic foil inlay catching specular highlights along numeral walls."
	},
	{
		id: "etched",
		name: "Raw Etched",
		description: "Unpainted frosted sandblasted engraving blended subtly into the die body."
	},
	{
		id: "glowing",
		name: "Rune Core",
		description: "Subsurface emissive core bleeding light upward through carved channels."
	}
], f = [
	{
		id: "tray-toss",
		name: "Tray Toss",
		launchHeight: 4.8,
		horizontalSpeed: 10.5,
		downwardSpeed: -3.2,
		angularVelocity: 13.5,
		spread: 1.35,
		description: "Natural wrist throw sweeping across the octagonal tray."
	},
	{
		id: "tower-drop",
		name: "Tower Drop",
		launchHeight: 7.4,
		horizontalSpeed: 5.5,
		downwardSpeed: -6.5,
		angularVelocity: 17,
		spread: .85,
		description: "Steep high-energy tumble emulating OpenRollClient Dice Tower."
	},
	{
		id: "power-spin",
		name: "Power Spin",
		launchHeight: 4.2,
		horizontalSpeed: 14.2,
		downwardSpeed: -2.4,
		angularVelocity: 24,
		spread: 1.5,
		description: "High-torque fast ricochet off cushioned tray bumpers."
	},
	{
		id: "gentle",
		name: "Gentle Roll",
		launchHeight: 3.1,
		horizontalSpeed: 6.2,
		downwardSpeed: -1.8,
		angularVelocity: 8,
		spread: 1.2,
		description: "Controlled low-arc drop for close-up shader observation."
	}
], p = [
	{
		id: "auto",
		name: "Shader Auto",
		defaultClarity: .84,
		defaultFill: .08,
		defaultIor: 1.52,
		description: "Uses each shader preset’s signature 3D volumetric interior."
	},
	{
		id: "liquid",
		name: "Liquid Core",
		defaultClarity: .9,
		defaultFill: .08,
		defaultIor: 1.52,
		description: "Crystal-clear glass with gravity-leveled sloshing liquid, meniscus rim, and rising bubbles."
	},
	{
		id: "nebula-gas",
		name: "Swirling Gas",
		defaultClarity: .86,
		defaultFill: .22,
		defaultIor: 1.46,
		description: "Raymarched 3D volumetric ectoplasm, smoke filaments, and suspended stardust."
	},
	{
		id: "arcane-core",
		name: "Arcane Core",
		defaultClarity: .84,
		defaultFill: .14,
		defaultIor: 1.62,
		description: "Levitating glowing crystal heart orbited by counter-rotating 3D runic rings."
	},
	{
		id: "clockwork",
		name: "3D Clockwork",
		defaultClarity: .86,
		defaultFill: .05,
		defaultIor: 1.06,
		description: "Solid brass frame with flat sapphire exhibition crystal showing razor-sharp interlocking brass & steel gears."
	},
	{
		id: "glacial-prism",
		name: "Glacial Prism",
		defaultClarity: .85,
		defaultFill: .12,
		defaultIor: 1.33,
		description: "Deep refracting ice fracture sheets and shifting caustic light prisms."
	},
	{
		id: "molten-heart",
		name: "Molten Chamber",
		defaultClarity: .9,
		defaultFill: .18,
		defaultIor: 1.38,
		description: "Deep parallax blackbody lava glowing and churning beneath matte normal-mapped volcanic basalt."
	},
	{
		id: "biolum-spores",
		name: "Bio Spores",
		defaultClarity: .74,
		defaultFill: .18,
		defaultIor: 1.46,
		description: "Translucent living gel filled with dozens of drifting bioluminescent 3D spore orbs."
	},
	{
		id: "sauron-eye",
		name: "Eye of Sauron",
		defaultClarity: .92,
		defaultFill: 0,
		defaultIor: 1.24,
		description: "3D raymarched Burning Eye suspended in Mordor obsidian that tracks the viewer with a vertical slit pupil."
	},
	{
		id: "black-hole",
		name: "Event Horizon",
		defaultClarity: .94,
		defaultFill: 0,
		defaultIor: 1.3,
		description: "3D Gargantua black hole with pitch-black singularity, golden photon ring, and warped accretion disk."
	},
	{
		id: "storm-core",
		name: "Tempest Storm",
		defaultClarity: .9,
		defaultFill: .16,
		defaultIor: 1.34,
		description: "Swirling 3D thunderclouds inside smoked glass illuminated by internal branching lightning."
	},
	{
		id: "constellation",
		name: "Dice Constellation",
		defaultClarity: .92,
		defaultFill: .12,
		defaultIor: 1.32,
		description: "Rotating 3D starfield constellation of luminous polyhedral nodes and gossamer astral filaments."
	},
	{
		id: "spider-web",
		name: "Widow Silk Web",
		defaultClarity: .88,
		defaultFill: .1,
		defaultIor: 1.36,
		description: "Suspended 3D radial silver spiderweb threads studded with glistening crystal dewdrops inside smoked obsidian."
	},
	{
		id: "dragon-heart",
		name: "Beating Dragon Heart",
		defaultClarity: .92,
		defaultFill: .08,
		defaultIor: 1.28,
		description: "Living 3D pulsing molten Dragon Heart suspended in smoked obsidian with branching fiery arteries."
	},
	{
		id: "deep-space",
		name: "Deep Space Stardust",
		defaultClarity: .94,
		defaultFill: .16,
		defaultIor: 1.28,
		description: "Multi-depth parallax galactic nebula clouds, twinkling stars, and swirling golden stardust streams."
	},
	{
		id: "sakura-petals",
		name: "Sakura Petals",
		defaultClarity: .9,
		defaultFill: .12,
		defaultIor: 1.34,
		description: "Gently tumbling 3D cherry-blossom petals and golden pollen motes floating inside rose-quartz crystal."
	},
	{
		id: "aurora",
		name: "Aurora Curtains",
		defaultClarity: .92,
		defaultFill: .14,
		defaultIor: 1.3,
		description: "Undulating 3D emerald, cyan, and violet Northern Lights curtains inside Arctic night crystal."
	},
	{
		id: "phoenix-plume",
		name: "Phoenix Plume",
		defaultClarity: .92,
		defaultFill: .1,
		defaultIor: 1.3,
		description: "Swaying glowing 3D golden-crimson phoenix feather surrounded by rising ember ash."
	},
	{
		id: "jellyfish",
		name: "Abyssal Jellyfish",
		defaultClarity: .92,
		defaultFill: .1,
		defaultIor: 1.32,
		description: "Pulsing translucent bioluminescent deep-sea jellyfish with undulating trailing tentacles."
	},
	{
		id: "solid",
		name: "Solid Core",
		defaultClarity: 0,
		defaultFill: 0,
		defaultIor: 1.5,
		description: "Classic solid opaque, matte stone, or cast metal die body without transparent interior."
	}
], m = [
	{
		id: "auto",
		name: "Shader Auto",
		description: "Matches numeral VFX to the active shader theme."
	},
	{
		id: "none",
		name: "Static Carved",
		description: "Pure physical V-carve ink with no animation."
	},
	{
		id: "arcane-pulse",
		name: "Arcane Pulse",
		description: "Breathing etheric radiance and traveling magic wave inside glyphs."
	},
	{
		id: "molten-ember",
		name: "Molten Ember",
		description: "Rising white-hot lava heat gradient and ember sparks along strokes."
	},
	{
		id: "prismatic-holo",
		name: "Prismatic Holo",
		description: "Iridescent view-reactive holographic foil shift across carved decals."
	},
	{
		id: "electric-arc",
		name: "Lightning Arc",
		description: "Crackling high-voltage plasma surges snapping through the numerals."
	},
	{
		id: "void-shimmer",
		name: "Void Shimmer",
		description: "Undulating ultraviolet abyssal aura and dark-energy edge corona."
	}
], h = [
	{
		id: "numerals",
		name: "Classic Numerals",
		description: "Standard carved polyhedral numerals."
	},
	{
		id: "crit-emblems",
		name: "Crit Emblems (👑 / 💀)",
		description: "Replaces max crit face with a Crown and nat-1 with a Skull."
	},
	{
		id: "arcane-glyphs",
		name: "Arcane Runes",
		description: "Replaces key faces with carved celestial & elemental sigils."
	},
	{
		id: "emoji-party",
		name: "Emoji Relics",
		description: "Replaces faces with vibrant 3D-carved tabletop emojis while keeping math exact."
	}
], g = [
	"👑",
	"💀",
	"🔥",
	"⚡",
	"🐉",
	"💎",
	"⚔️",
	"👁️",
	"🌙",
	"✨",
	"🩸",
	"🍀"
];
function _(e) {
	switch (e) {
		case "mana-elixir": return {
			mode: "liquid",
			clarity: .94,
			fill: .06,
			ior: 1.48,
			viscosity: .16
		};
		case "blood-glass": return {
			mode: "liquid",
			clarity: .92,
			fill: .06,
			ior: 1.5,
			viscosity: .38
		};
		case "ooze": return {
			mode: "liquid",
			clarity: .94,
			fill: .02,
			ior: 1.46,
			viscosity: .72
		};
		case "venom-vial": return {
			mode: "liquid",
			clarity: .88,
			fill: .12,
			ior: 1.44,
			viscosity: .88
		};
		case "amber-fossil": return {
			mode: "liquid",
			clarity: .82,
			fill: .24,
			ior: 1.54,
			viscosity: .96
		};
		case "spectral": return {
			mode: "nebula-gas",
			clarity: .88,
			fill: .2,
			ior: 1.44,
			viscosity: .35
		};
		case "spectral-dagger": return {
			mode: "nebula-gas",
			clarity: .82,
			fill: .18,
			ior: 1.46,
			viscosity: .35
		};
		case "black-dice": return {
			mode: "nebula-gas",
			clarity: .78,
			fill: .28,
			ior: 1.28,
			viscosity: .5
		};
		case "shadow": return {
			mode: "nebula-gas",
			clarity: .9,
			fill: .32,
			ior: 1.24,
			viscosity: .42
		};
		case "starforged": return {
			mode: "nebula-gas",
			clarity: .88,
			fill: .22,
			ior: 1.48,
			viscosity: .4
		};
		case "crystal": return {
			mode: "arcane-core",
			clarity: .9,
			fill: .12,
			ior: 1.46,
			viscosity: .45
		};
		case "abyssal": return {
			mode: "constellation",
			clarity: .92,
			fill: .12,
			ior: 1.32,
			viscosity: .4
		};
		case "abyssal-veil": return {
			mode: "constellation",
			clarity: .9,
			fill: .08,
			ior: 1.26,
			viscosity: .35
		};
		case "cyber-circuit": return {
			mode: "arcane-core",
			clarity: .72,
			fill: .14,
			ior: 1.38,
			viscosity: .4
		};
		case "solar-eclipse": return {
			mode: "arcane-core",
			clarity: .84,
			fill: .15,
			ior: 1.44,
			viscosity: .5
		};
		case "clockwork": return {
			mode: "clockwork",
			clarity: .88,
			fill: .05,
			ior: 1.04,
			viscosity: .5
		};
		case "clockwork-atelier": return {
			mode: "clockwork",
			clarity: .9,
			fill: .08,
			ior: 1.04,
			viscosity: .5
		};
		case "gilded": return {
			mode: "solid",
			clarity: 0,
			fill: 0,
			ior: 1.5,
			viscosity: .5
		};
		case "frost": return {
			mode: "glacial-prism",
			clarity: .86,
			fill: .14,
			ior: 1.33,
			viscosity: .65
		};
		case "opal-prism": return {
			mode: "solid",
			clarity: 0,
			fill: 0,
			ior: 1.45,
			viscosity: .55
		};
		case "spider-web":
		case "widow-crimson": return {
			mode: "spider-web",
			clarity: .88,
			fill: .1,
			ior: 1.34,
			viscosity: .45
		};
		case "magma": return {
			mode: "molten-heart",
			clarity: .86,
			fill: .08,
			ior: 1.38,
			viscosity: .92
		};
		case "dragon-heart": return {
			mode: "dragon-heart",
			clarity: .92,
			fill: .08,
			ior: 1.28,
			viscosity: .55
		};
		case "deep-space": return {
			mode: "deep-space",
			clarity: .94,
			fill: .16,
			ior: 1.28,
			viscosity: .35
		};
		case "sakura-glass": return {
			mode: "sakura-petals",
			clarity: .9,
			fill: .12,
			ior: 1.34,
			viscosity: .45
		};
		case "aurora-borealis": return {
			mode: "aurora",
			clarity: .92,
			fill: .14,
			ior: 1.3,
			viscosity: .38
		};
		case "phoenix-feather": return {
			mode: "phoenix-plume",
			clarity: .92,
			fill: .1,
			ior: 1.3,
			viscosity: .4
		};
		case "abyssal-jelly": return {
			mode: "jellyfish",
			clarity: .92,
			fill: .1,
			ior: 1.32,
			viscosity: .48
		};
		case "faewild-spore": return {
			mode: "biolum-spores",
			clarity: .82,
			fill: .2,
			ior: 1.42,
			viscosity: .62
		};
		case "fungal": return {
			mode: "solid",
			clarity: 0,
			fill: 0,
			ior: 1.44,
			viscosity: .75
		};
		case "biolum-coral": return {
			mode: "biolum-spores",
			clarity: .82,
			fill: .22,
			ior: 1.44,
			viscosity: .55
		};
		case "jade-dragon": return {
			mode: "biolum-spores",
			clarity: .62,
			fill: .14,
			ior: 1.5,
			viscosity: .75
		};
		case "sauron-eye": return {
			mode: "sauron-eye",
			clarity: .92,
			fill: 0,
			ior: 1.24,
			viscosity: .45
		};
		case "black-hole": return {
			mode: "black-hole",
			clarity: .94,
			fill: 0,
			ior: 1.3,
			viscosity: .4
		};
		case "storm-core": return {
			mode: "storm-core",
			clarity: .92,
			fill: .16,
			ior: 1.26,
			viscosity: .35
		};
		default: return {
			mode: "solid",
			clarity: 0,
			fill: 0,
			ior: 1.5,
			viscosity: .5
		};
	}
}
function v(e) {
	switch (e) {
		case "blood-glass":
		case "mana-elixir":
		case "runestone":
		case "crystal":
		case "spectral":
		case "biolum-coral":
		case "faewild-spore":
		case "spider-web":
		case "sakura-glass":
		case "aurora-borealis":
		case "abyssal-jelly":
		case "deep-space": return "arcane-pulse";
		case "magma":
		case "sauron-eye":
		case "black-hole":
		case "dragon-heart":
		case "solar-eclipse":
		case "amber-fossil":
		case "widow-crimson":
		case "phoenix-feather": return "molten-ember";
		case "opal-prism":
		case "frost":
		case "starforged": return "prismatic-holo";
		case "storm-core":
		case "cyber-circuit":
		case "spectral-dagger":
		case "mercury-cyber": return "electric-arc";
		case "abyssal":
		case "shadow":
		case "venom-vial":
		case "ooze":
		case "wood": return "void-shimmer";
		default: return "none";
	}
}
var y = [
	"☀",
	"☠",
	"☽",
	"✦",
	"⚡",
	"◈",
	"❖",
	"☥",
	"❂",
	"✧",
	"✴",
	"⟐"
], b = [
	"👑",
	"💀",
	"🔥",
	"⚡",
	"🐉",
	"💎",
	"⚔️",
	"👁️",
	"🌙",
	"✨",
	"🩸",
	"🍀",
	"🛡️",
	"☄️",
	"🔮",
	"🦇",
	"🐍",
	"❄️",
	"🌋",
	"🌟"
];
function x(e, t, n, r, i, a, o) {
	let s = o?.[String(t)]?.trim();
	if (s) return {
		symbol: s,
		isCustomDecal: !0
	};
	if (a === "numerals") return {
		symbol: r,
		isCustomDecal: !1
	};
	let c = e === "d100" ? r === "00" : n === i, l = e === "d100" ? r === "10" : n === 1;
	return a === "crit-emblems" ? c ? {
		symbol: "👑",
		isCustomDecal: !0
	} : l && e !== "d4" ? {
		symbol: "💀",
		isCustomDecal: !0
	} : {
		symbol: r,
		isCustomDecal: !1
	} : a === "arcane-glyphs" ? c ? {
		symbol: "☀",
		isCustomDecal: !0
	} : l ? {
		symbol: "☠",
		isCustomDecal: !0
	} : t % 3 == 0 ? {
		symbol: y[t % y.length],
		isCustomDecal: !0
	} : {
		symbol: r,
		isCustomDecal: !1
	} : c ? {
		symbol: "👑",
		isCustomDecal: !0
	} : l ? {
		symbol: "💀",
		isCustomDecal: !0
	} : {
		symbol: b[(t + 2) % b.length],
		isCustomDecal: !0
	};
}
function S(e) {
	let t = e.trim().toLowerCase().replace(/\s+/g, "");
	if (!t) return {
		terms: [{
			type: "d20",
			count: 1
		}],
		modifier: 0,
		normalized: "1d20"
	};
	let n = /([+-]?)(\d*)d(\d+)(k[hl]\d+)?|([+-]?\d+)/g, r = [], i = 0, a, o = {
		4: "d4",
		6: "d6",
		8: "d8",
		10: "d10",
		12: "d12",
		20: "d20",
		100: "d100"
	};
	for (; (a = n.exec(t)) !== null;) if (a[3]) {
		let e = a[1] === "-" ? -1 : 1, t = a[2] ? parseInt(a[2], 10) : 1, n = o[parseInt(a[3], 10)];
		if (n && e > 0 && t > 0) {
			let e = Math.min(t, 12), i = a[4], o = {
				type: n,
				count: e
			};
			i && (o.keep = i.startsWith("kh") ? "kh" : "kl", o.keepCount = Math.max(1, parseInt(i.slice(2), 10) || 1)), r.push(o);
		}
	} else if (a[5]) {
		let e = parseInt(a[5], 10);
		Number.isFinite(e) && (i += e);
	}
	r.length === 0 && r.push({
		type: "d20",
		count: 1
	});
	let s = 0, c = [];
	for (let e of r) {
		if (s >= 16) break;
		let t = Math.min(e.count, 16 - s);
		c.push({
			...e,
			count: t
		}), s += t;
	}
	let l = c.map((e) => `${e.count}${e.type}${e.keep && e.keepCount ? `${e.keep}${e.keepCount}` : ""}`), u = i === 0 ? "" : i > 0 ? `+${i}` : `${i}`;
	return {
		terms: c,
		modifier: i,
		normalized: `${l.join("+")}${u}`
	};
}
function C(e) {
	let t = 0x811c9dc5;
	for (let n = 0; n < e.length; n++) t ^= e.charCodeAt(n), t = Math.imul(t, 16777619);
	return t >>> 0;
}
function w(e) {
	let { shape: t, skin: n, symbols: r, surface: i } = e;
	return [
		e.name,
		`${t.sides}|${t.model}|${t.manifest}`,
		`${n.textureId}|${n.texture}|${n.tint}|${n.accent}|${n.faceColors.join(",")}`,
		`${r.id}|${r.kind}|${r.atlas}|${r.columns}|${r.rows}|${r.color}|${r.outline}|${r.depth}`,
		`${i.metalness}|${i.roughness}|${i.transmission}|${i.ior}|${i.clearcoat}|${i.emissiveStrength}`,
		e.effects.map((e) => `${e.kind}:${e.color}:${e.intensity}:${e.params.join(".")}`).join(";"),
		`${e.flags}`
	].join(" ");
}
function T(e) {
	let t = w({
		...e,
		id: ""
	}), n = C(t), r = C(`${t} salt`);
	return `${n.toString(36)}${r.toString(36).padStart(7, "0")}`;
}
function E(e) {
	let t = e.materialOverride.surface ? {
		...e.materialOverride.surface,
		emissiveStrength: e.shader.surface.emissiveStrength
	} : { ...e.shader.surface }, n = [];
	e.shader.layer !== "" && n.push({
		kind: `surface:${e.shader.layer}`,
		color: e.glow,
		intensity: Number(e.intensity.toFixed(3)),
		params: e.params.map((e) => Number(e.toFixed(3)))
	});
	let r = e.interiorCore && e.interiorCore !== "auto" ? e.interiorCore : _(e.shader.layer).mode;
	r !== "solid" && n.push({
		kind: `interior:${r}`,
		color: e.glow,
		intensity: Number(e.intensity.toFixed(3)),
		params: [_(e.shader.layer).clarity, _(e.shader.layer).fill]
	});
	let a = e.decalStyle ? `numerals-${e.decalStyle}` : "numerals", o = e.faceOverrides && Object.keys(e.faceOverrides).length > 0, s = {
		id: "",
		name: `${e.shader.name} ${e.dieType.toUpperCase()}`,
		shape: {
			sides: i[e.dieType],
			model: `/board/dice/foundry/${e.dieType}-${e.profile}.glb`,
			manifest: `/board/dice/foundry/${e.dieType}-${e.profile}-faces.json`
		},
		skin: {
			textureId: e.shader.id,
			texture: `/board/dice/skins/${e.shader.id}.webp`,
			tint: e.tint,
			accent: e.accent,
			faceColors: []
		},
		symbols: {
			id: a,
			kind: 0,
			atlas: `/board/dice/symbols/${a}-5x4.webp`,
			columns: 5,
			rows: 4,
			color: e.numeralColor,
			outline: e.numeralOutline,
			depth: Number(e.numeralDepth.toFixed(2)),
			...e.labelVfx && e.labelVfx !== "none" ? { vfx: e.labelVfx } : {},
			...o ? { faceOverrides: { ...e.faceOverrides } } : {}
		},
		surface: t,
		effects: n,
		flags: 0,
		throwScale: Number(e.throwScale.toFixed(2)),
		sound: e.sound
	};
	return {
		...s,
		id: T(s)
	};
}
function D() {
	return "Extract OpenRollClient's 3D dice renderer, shader registry, and die specification engine into a standalone, framework-agnostic npm package named `@openrollclient/dice-kit` so external builders (like a Dice Foundry or studio web app) can import and run the exact production ORC dice front-end directly.\n\n### 1. Package Structure & Exports (`packages/dice-kit`)\nCreate a clean TypeScript ESM package with zero SvelteKit / app-shell dependencies (peer deps: `three` and our physics engine only):\n- `@openrollclient/dice-kit` (main entry):\n  - `createOrcDiceStage(container: HTMLElement, options: OrcStageOptions)` — mounts the Three.js dice tray, lighting, physics, and live preview/throw API (`throw(notation, specs)`, `inspect(spec)`, `updateSpec(spec)`, `setHighlight(crit)`, `dispose()`).\n  - `computeOrcDieId(spec)`, `serializeOrcDieSpec(spec)`, `parseDiceNotation(expr)` — deterministic ID & schema helpers (using `@openrollclient/flags` for die flags).\n- `@openrollclient/dice-kit/shaders`:\n  - Export the full `SURFACE_SHADERS` registry (all `surface:<layer>` shaders), `MATERIAL_PRESETS`, `CRIT_HIGHLIGHTS`, and `createOrcDieMaterial(spec, textures)` + `registerSurfaceShader(layerId, wgslChunk)` so external tools can prototype and hot-register new shaders at runtime.\n- `@openrollclient/dice-kit/models`:\n  - Export the die geometry / `faces.json` manifest loader, face-value reader (`readFaceUp(manifest, quat)`), and asset base URL resolver (`assetBaseUrl: 'https://cdn.openrollclient.com/board/dice'`).\n\n### 2. Asset & CORS Support\n- Serve `/board/dice/**/*.glb`, `faces.json`, skin textures, and symbol atlases from `https://cdn.openrollclient.com/board/dice/` with `Access-Control-Allow-Origin: *` and immutable cache headers, AND support passing a custom `assetBaseUrl` or in-memory `Blob` / `THREE.BufferGeometry` override for local prototyping.\n\n### 3. Build, Bundle & Publish Setup\n- Bundle with `tsup` (or Vite library mode) producing tree-shakeable ESM (`dist/index.js`), full `.d.ts` declarations, and side-effect-free exports in `package.json`.\n- Add a `verify` script that runs unit tests on die ID determinism, face-manifest reading, and shader compilation, then run `npm publish --access public` (or publish to GitHub Packages under `@OpenRollClient/dice-kit`).";
}
var O = [
	{
		id: "optical-vessel",
		index: 0,
		name: "Optical Glass Vessel",
		description: "Zero-noise Fresnel glass shell paired with swappable volumetric interiors (liquid, constellation, nebula, web, storm, diorama).",
		customizableKnobs: [
			"tint",
			"accent",
			"glow",
			"interiorCore",
			"glassClarity",
			"interiorFill",
			"ior"
		],
		layers: [
			"blood-glass",
			"ooze",
			"abyssal",
			"abyssal-veil",
			"black-hole",
			"storm-core",
			"dragon-heart",
			"mana-elixir",
			"venom-vial",
			"spider-web",
			"widow-crimson",
			"deep-space",
			"sakura-glass",
			"aurora-borealis",
			"phoenix-feather",
			"abyssal-jelly",
			"starforged"
		]
	},
	{
		id: "cellular-craft",
		index: 1,
		name: "Cellular & Seam Craft",
		description: "Voronoi cell/fissure generator parameterized for molten magma basalt, kintsugi gold seams, emerald spore webs, carved bone, and cathedral mullions.",
		customizableKnobs: [
			"tint",
			"accent",
			"glow",
			"cellScale (p0)",
			"seamWidth (p1)",
			"roughness",
			"metalness"
		],
		layers: [
			"crystal",
			"magma",
			"bone",
			"obsidian-gold",
			"biolum-coral",
			"faewild-spore",
			"stained-cathedral"
		]
	},
	{
		id: "forged-metal",
		index: 2,
		name: "Brushed & Forged Metal",
		description: "Anisotropic brushed/folded metal & horological bezels covering gilded brass, clockwork tourbillons, Damascus steel, rusted iron, and spectral steel.",
		customizableKnobs: [
			"tint",
			"accent",
			"glow",
			"grainScale (p0)",
			"patina/wear (p1)",
			"metalness",
			"roughness"
		],
		layers: [
			"gilded",
			"clockwork",
			"clockwork-atelier",
			"damascus-steel",
			"rust",
			"spectral-dagger"
		]
	},
	{
		id: "liquid-metal",
		index: 3,
		name: "Liquid Metal",
		description: "Animated wave-ripple chrome and neon-etched liquid mercury.",
		customizableKnobs: [
			"tint",
			"accent",
			"glow",
			"rippleFreq (p0)",
			"intensity",
			"labelVfx"
		],
		layers: ["liquid-mercury", "mercury-cyber"]
	},
	{
		id: "ethereal-smoke",
		index: 4,
		name: "Ethereal Smoke & Void",
		description: "Dual-flow shadow wisps and backlit eclipse rims covering Spectral, Shadow VFX, and Black Dice.",
		customizableKnobs: [
			"tint",
			"accent",
			"glow",
			"wispScale (p0)",
			"rimContrast (p1)"
		],
		layers: [
			"spectral",
			"shadow",
			"black-dice"
		]
	},
	{
		id: "veined-mineral",
		index: 5,
		name: "Veined Stone, Wood & Ceramic",
		description: "Domain-warped veining and organic matte relief covering Jade, Cobalt Porcelain, Blood Marble, Runestone, Corrupted Wood, Fungal, and Amber.",
		customizableKnobs: [
			"tint",
			"accent",
			"glow",
			"veinScale (p0)",
			"crackle/relief (p1)",
			"roughness",
			"clearcoat"
		],
		layers: [
			"",
			"runestone",
			"fungal",
			"wood",
			"jade-dragon",
			"amber-fossil",
			"porcelain-cobalt",
			"blood-marble"
		]
	},
	{
		id: "iridescent-prism",
		index: 6,
		name: "Iridescent & Glacial Prism",
		description: "View-angle thin-film rainbow dispersion and faceted ice refraction.",
		customizableKnobs: [
			"tint",
			"accent",
			"glow",
			"dispersionShift (p0)",
			"frostDensity (p1)"
		],
		layers: ["frost", "opal-prism"]
	},
	{
		id: "arcane-circuit",
		index: 7,
		name: "Arcane & Tech Circuit",
		description: "Geometric energy traces and high-contrast focal cores (Aether Circuit, Solar Eclipse, Eye of Sauron).",
		customizableKnobs: [
			"tint",
			"accent",
			"glow",
			"gridDensity (p0)",
			"pulseSpeed (p1)",
			"labelVfx"
		],
		layers: [
			"cyber-circuit",
			"solar-eclipse",
			"sauron-eye"
		]
	}
], k = /* @__PURE__ */ new Map();
for (let e of O) for (let t of e.layers) k.set(t, e);
function A(e) {
	return k.get(e) ?? O[5];
}
function ee(e) {
	return A(e).index;
}
// src/orc-dice-foundry/shaders/pbrShaders.ts
var te = {
	auto: 0,
	enamel: 1,
	gilded: 2,
	etched: 3,
	glowing: 4
}, ne = {
	solid: 0,
	liquid: 1,
	"nebula-gas": 2,
	"arcane-core": 3,
	clockwork: 4,
	"glacial-prism": 5,
	"molten-heart": 6,
	"biolum-spores": 7,
	"sauron-eye": 8,
	"black-hole": 9,
	"storm-core": 10,
	constellation: 11,
	"spider-web": 12,
	"dragon-heart": 13,
	"deep-space": 14,
	"sakura-petals": 15,
	aurora: 16,
	"phoenix-plume": 17,
	jellyfish: 18
}, re = {
	none: 0,
	"arcane-pulse": 1,
	"molten-ember": 2,
	"prismatic-holo": 3,
	"electric-arc": 4,
	"void-shimmer": 5
}, j = {
	"": 0,
	"blood-glass": 1,
	crystal: 2,
	frost: 3,
	spectral: 4,
	runestone: 5,
	"spectral-dagger": 6,
	shadow: 7,
	rust: 8,
	magma: 9,
	gilded: 10,
	clockwork: 11,
	ooze: 12,
	abyssal: 13,
	bone: 14,
	fungal: 15,
	wood: 16,
	starforged: 17,
	"obsidian-gold": 18,
	"opal-prism": 19,
	"liquid-mercury": 20,
	"jade-dragon": 21,
	"damascus-steel": 22,
	"biolum-coral": 23,
	"amber-fossil": 24,
	"porcelain-cobalt": 25,
	"cyber-circuit": 26,
	"blood-marble": 27,
	"solar-eclipse": 28,
	"sauron-eye": 29,
	"black-hole": 30,
	"storm-core": 31,
	"dragon-heart": 32,
	"mana-elixir": 33,
	"venom-vial": 34,
	"faewild-spore": 35,
	"spider-web": 36,
	"black-dice": 37,
	"clockwork-atelier": 38,
	"abyssal-veil": 39,
	"mercury-cyber": 40,
	"widow-crimson": 41,
	"deep-space": 42,
	"sakura-glass": 43,
	"aurora-borealis": 44,
	"phoenix-feather": 45,
	"abyssal-jelly": 46,
	"stained-cathedral": 47
}, ie = "\nstruct SceneUniforms {\n  viewProj: mat4x4<f32>,\n  cameraPosTime: vec4<f32>,\n  bgExposure: vec4<f32>,\n};\n\nstruct DieUniforms {\n  model: mat4x4<f32>,\n  tintIntensity: vec4<f32>,\n  accentLayer: vec4<f32>,\n  glowFinish: vec4<f32>,\n  params: vec4<f32>,\n  numColorDepth: vec4<f32>,\n  numOutlineCrit: vec4<f32>,\n  critColorMode: vec4<f32>,\n  surfacePbr: vec4<f32>,\n  interiorCtrl: vec4<f32>,     // x: mode (0..7), y: clarity (0..1), z: fill (-0.8..0.8), w: agitation (0..2)\n  localGravity: vec4<f32>,     // xyz: unit local gravity-up with slosh tilt, w: labelVfxMode (0..5)\n  worldCenterScale: vec4<f32>, // xyz: world center, w: dieScale\n  sloshOptics: vec4<f32>,      // x: sloshX, y: sloshZ, z: ior, w: dieSeed\n};\n\n@group(0) @binding(0) var<uniform> scene: SceneUniforms;\n@group(1) @binding(0) var<uniform> die: DieUniforms;\n@group(2) @binding(0) var decalSampler: sampler;\n@group(2) @binding(1) var decalTex: texture_2d<f32>;\n@group(2) @binding(2) var normalTex: texture_2d<f32>;\n\nstruct VertexIn {\n  @location(0) pos: vec3<f32>,\n  @location(1) normal: vec3<f32>,\n  @location(2) uv: vec2<f32>,\n  @location(3) edgeMask: f32,\n  @location(4) tangent: vec4<f32>,\n};\n\nstruct VertexOut {\n  @builtin(position) clipPos: vec4<f32>,\n  @location(0) worldPos: vec3<f32>,\n  @location(1) worldNormal: vec3<f32>,\n  @location(2) worldTangent: vec4<f32>,\n  @location(3) localPos: vec3<f32>,\n  @location(4) localNormal: vec3<f32>,\n  @location(5) uv: vec2<f32>,\n  @location(6) edgeMask: f32,\n};\n\n@vertex\nfn vs_main(v: VertexIn) -> VertexOut {\n  var out: VertexOut;\n  let wp = die.model * vec4<f32>(v.pos, 1.0);\n  out.clipPos = scene.viewProj * wp;\n  out.worldPos = wp.xyz;\n  let m3 = mat3x3<f32>(die.model[0].xyz, die.model[1].xyz, die.model[2].xyz);\n  out.worldNormal = normalize(m3 * v.normal);\n  out.worldTangent = vec4<f32>(normalize(m3 * v.tangent.xyz), v.tangent.w);\n  out.localPos = v.pos;\n  out.localNormal = v.normal;\n  out.uv = v.uv;\n  out.edgeMask = v.edgeMask;\n  return out;\n}\n\nfn orcHash31(pIn: vec3<f32>) -> f32 {\n  var p = fract(pIn * 0.1031);\n  p = p + dot(p, p.yzx + vec3<f32>(33.33));\n  return fract((p.x + p.y) * p.z);\n}\n\nfn orcHash33(pIn: vec3<f32>) -> vec3<f32> {\n  var p = fract(pIn * vec3<f32>(0.1031, 0.1030, 0.0973));\n  p = p + dot(p, p.yxz + vec3<f32>(33.33));\n  return fract((p.xxy + p.yxx) * p.zyx);\n}\n\nfn orcNoise3(x: vec3<f32>) -> f32 {\n  let i = floor(x);\n  var f = fract(x);\n  f = f * f * (vec3<f32>(3.0) - 2.0 * f);\n  return mix(\n    mix(\n      mix(orcHash31(i + vec3<f32>(0.0, 0.0, 0.0)), orcHash31(i + vec3<f32>(1.0, 0.0, 0.0)), f.x),\n      mix(orcHash31(i + vec3<f32>(0.0, 1.0, 0.0)), orcHash31(i + vec3<f32>(1.0, 1.0, 0.0)), f.x),\n      f.y\n    ),\n    mix(\n      mix(orcHash31(i + vec3<f32>(0.0, 0.0, 1.0)), orcHash31(i + vec3<f32>(1.0, 0.0, 1.0)), f.x),\n      mix(orcHash31(i + vec3<f32>(0.0, 1.0, 1.0)), orcHash31(i + vec3<f32>(1.0, 1.0, 1.0)), f.x),\n      f.y\n    ),\n    f.z\n  );\n}\n\nfn orcFbm(pIn: vec3<f32>) -> f32 {\n  var p = pIn;\n  var v = 0.0;\n  var a = 0.54;\n  for (var i = 0; i < 3; i = i + 1) {\n    v = v + a * orcNoise3(p);\n    p = p * 2.08 + vec3<f32>(13.7, -7.3, 5.1);\n    a = a * 0.48;\n  }\n  return v;\n}\n\nfn orcFbm2(pIn: vec3<f32>) -> f32 {\n  let n0 = orcNoise3(pIn);\n  let n1 = orcNoise3(pIn * 2.08 + vec3<f32>(13.7, -7.3, 5.1));\n  return n0 * 0.66 + n1 * 0.34;\n}\n\nfn blackbody(h: f32) -> vec3<f32> {\n  let x = clamp(h, 0.0, 1.0);\n  let c0 = vec3<f32>(0.16, 0.015, 0.005);\n  let c1 = vec3<f32>(0.88, 0.09, 0.01);\n  let c2 = vec3<f32>(1.35, 0.44, 0.03);\n  let c3 = vec3<f32>(1.65, 1.42, 0.72);\n  let a = mix(c0, c1, smoothstep(0.0, 0.36, x));\n  let b = mix(a, c2, smoothstep(0.32, 0.72, x));\n  return mix(b, c3, smoothstep(0.68, 1.0, x));\n}\n\n// @HELPER_VORONOI_START\nfn orcVoronoi3(x: vec3<f32>) -> vec2<f32> {\n  let n = floor(x - vec3<f32>(0.5));\n  let f = x - n;\n  var md1 = 8.0;\n  var md2 = 8.0;\n  for (var k = 0; k <= 1; k = k + 1) {\n    for (var j = 0; j <= 1; j = j + 1) {\n      for (var i = 0; i <= 1; i = i + 1) {\n        let g = vec3<f32>(f32(i), f32(j), f32(k));\n        let o = vec3<f32>(0.16) + 0.68 * orcHash33(n + g);\n        let r = g + o - f;\n        let d = dot(r, r);\n        if (d < md1) {\n          md2 = md1;\n          md1 = d;\n        } else if (d < md2) {\n          md2 = d;\n        }\n      }\n    }\n  }\n  let d1 = sqrt(md1);\n  return vec2<f32>(d1, sqrt(md2) - d1);\n}\n// @HELPER_VORONOI_END\n\nfn sq(x: f32) -> f32 {\n  return x * x;\n}\n\nfn rot2(p: vec2<f32>, a: f32) -> vec2<f32> {\n  let c = cos(a);\n  let s = sin(a);\n  return vec2<f32>(p.x * c - p.y * s, p.x * s + p.y * c);\n}\n\nfn evalStudioEnv(rDir: vec3<f32>, rough: f32) -> vec3<f32> {\n  let d = normalize(rDir);\n  let up = clamp(d.y * 0.5 + 0.5, 0.0, 1.0);\n  // High-contrast studio lightroom horizon + bright overhead softboxes so mirror chrome / Liquid Mercury looks unmistakably metallic!\n  let horizonBand = smoothstep(-0.08, 0.05, d.y);\n  let groundDark = mix(vec3<f32>(0.025, 0.028, 0.036), vec3<f32>(0.09, 0.10, 0.13), clamp(d.y + 1.0, 0.0, 1.0));\n  let skyGrad = mix(vec3<f32>(0.16, 0.20, 0.27), vec3<f32>(0.42, 0.47, 0.56), pow(max(d.y, 0.0), 0.7));\n  var env = mix(groundDark, skyGrad, mix(horizonBand, up, rough));\n  // Crisp overhead rectangular studio softbox strip (essential for mirror reflections!)\n  let stripMask = smoothstep(0.52, 0.86, d.y) * (1.0 - smoothstep(0.15, 0.65, abs(d.x))) * (1.0 - smoothstep(0.20, 0.75, abs(d.z)));\n  env = env + vec3<f32>(1.65, 1.62, 1.56) * stripMask * mix(1.0, 0.18, rough);\n  // Secondary cool side studio window reflection\n  let sideWin = smoothstep(0.55, 0.85, -d.x) * (1.0 - smoothstep(0.08, 0.45, abs(d.y - 0.30)));\n  env = env + vec3<f32>(0.82, 0.96, 1.25) * sideWin * mix(0.85, 0.16, rough);\n  let sharpness = mix(36.0, 2.2, rough * rough);\n  let keyDir = normalize(vec3<f32>(0.42, 0.82, 0.38));\n  let keySpec = pow(max(dot(d, keyDir), 0.0), sharpness);\n  env = env + vec3<f32>(1.45, 1.34, 1.18) * keySpec * mix(1.0, 0.22, rough);\n  let rimDir = normalize(vec3<f32>(-0.68, 0.48, -0.55));\n  let rimSpec = pow(max(dot(d, rimDir), 0.0), sharpness * 0.75);\n  env = env + vec3<f32>(0.58, 0.78, 1.15) * rimSpec * mix(0.80, 0.20, rough);\n  let bounceDir = normalize(vec3<f32>(0.55, 0.25, -0.78));\n  let bounceSpec = pow(max(dot(d, bounceDir), 0.0), sharpness * 0.6);\n  env = env + vec3<f32>(0.76, 0.60, 0.42) * bounceSpec * mix(0.45, 0.14, rough);\n  return env;\n}\n\n// Procedural backdrop seen refracted THROUGH transparent glass dice (felt + brass inlay + wood rim)\nfn sampleRefractedBackdrop(exitWorld: vec3<f32>, refrWorld: vec3<f32>) -> vec3<f32> {\n  if (refrWorld.y < -0.025) {\n    let tHit = max(0.0, -exitWorld.y / refrWorld.y);\n    let p = exitWorld.xz + refrWorld.xz * min(tHit, 18.0);\n    let r = length(p);\n    let grain = orcNoise3(vec3<f32>(p.x * 16.0, p.y * 16.0, 1.7));\n    var felt = mix(vec3<f32>(0.042, 0.052, 0.082), vec3<f32>(0.018, 0.022, 0.036), smoothstep(0.5, 5.6, r));\n    felt = felt * (0.88 + 0.26 * grain);\n    // Brass compass rings & 8-fold radial spokes matching trayGeometry.ts\n    let ring1 = 1.0 - smoothstep(0.03, 0.09, abs(r - 2.02));\n    let ring2 = 1.0 - smoothstep(0.03, 0.09, abs(r - 3.82));\n    let ang = atan2(p.y, p.x);\n    let spoke = (1.0 - smoothstep(0.012, 0.038, abs(sin(ang * 4.0)))) * smoothstep(1.9, 2.2, r) * (1.0 - smoothstep(4.8, 5.2, r));\n    let brass = max(max(ring1, ring2), spoke * 0.65);\n    felt = mix(felt, vec3<f32>(0.42, 0.30, 0.12), brass * 0.48);\n    // Mahogany wall reflection outside tray floor\n    let wallCol = vec3<f32>(0.11, 0.052, 0.028) * (0.85 + 0.3 * sin(r * 14.0));\n    return mix(felt, wallCol, smoothstep(5.2, 5.9, r));\n  }\n  return evalStudioEnv(refrWorld, 0.14) * 0.62;\n}\n\nstruct VolumetricResult {\n  radiance: vec3<f32>,\n  shellMix: f32, // 0 = opaque surface, 1 = full optical glass showing volumetric interior\n};\n\n// @HELPER_MAGMA_START\n// Sparse tectonic volcanic basalt fissures (~85% dark matte basalt rock, restrained deep cracks)\nfn evalMagmaBasalt(lp: vec3<f32>, scale: f32, t: f32) -> vec2<f32> {\n  let w = vec3<f32>(\n    orcFbm2(lp * 1.9 + vec3<f32>(1.3, 4.7, 2.9)),\n    orcFbm2(lp * 1.9 + vec3<f32>(8.2, 1.9, 5.1)),\n    orcFbm2(lp * 1.9 + vec3<f32>(3.7, 6.4, 9.2))\n  ) - vec3<f32>(0.5);\n  let p = lp * (scale * 0.64) + w * 0.62 + vec3<f32>(0.0, t * 0.012, 0.0);\n  let v1 = orcVoronoi3(p);\n  // Modulate fissure visibility so large solid basalt plates remain unbroken (no over-the-top glowing net!)\n  let plateGate = smoothstep(0.24, 0.66, orcFbm2(lp * 2.1 + vec3<f32>(2.4, -3.1, 1.7)));\n  let crackDist = mix(v1.y + 0.12, v1.y, plateGate);\n  return vec2<f32>(v1.x, crackDist);\n}\n// @HELPER_MAGMA_END\n\n// @HELPER_WOOD_START\n// Seamless 3D gnarled dark-oak heartwood rings + organic elongated Voronoi blight splits (ZERO periodic UV seams!)\nfn evalWoodGrain(lp: vec3<f32>, ln: vec3<f32>, scale: f32) -> vec3<f32> {\n  let warp = vec3<f32>(\n    orcFbm2(lp * 2.1 + vec3<f32>(1.4, -2.3, 0.8)) - 0.5,\n    orcFbm2(lp * 1.6 + vec3<f32>(-3.1, 1.7, 2.5)) - 0.5,\n    orcFbm2(lp * 2.1 + vec3<f32>(2.8, 0.9, -1.9)) - 0.5\n  );\n  // Continuous 3D concentric timber rings warped organically around tilted heartwood axis\n  let q = lp + warp * 0.42;\n  let ringR = length(vec2<f32>(q.x + 0.18 * q.y, q.z - 0.14 * q.y)) * (scale * 3.8);\n  let rings = 0.5 + 0.5 * sin(ringR + orcFbm2(q * 3.2) * 3.8);\n  let fineFiber = orcNoise3(vec3<f32>(q.x * 20.0, q.y * 4.5, q.z * 20.0));\n  // Organic elongated 3D Voronoi bark fissures (continuous across every face & bevel!)\n  let fissureP = vec3<f32>(q.x * 2.8, q.y * 1.15, q.z * 2.8) * (scale * 0.48);\n  let vor = orcVoronoi3(fissureP);\n  let blightGate = smoothstep(0.36, 0.72, orcFbm2(lp * 2.4 + vec3<f32>(3.1, -1.2, 2.4)));\n  let crack = (1.0 - smoothstep(0.014, 0.088, vor.y)) * blightGate;\n  return vec3<f32>(rings, fineFiber, crack);\n}\n// @HELPER_WOOD_END\n\n// @HELPER_FUNGAL_START\n// Bold Forest Fungal: mossy dark forest bark + lush emerald moss + glowing turquoise toadstool caps & cyan mycelium\nfn evalFungalSurface(lp: vec3<f32>, ln: vec3<f32>, scale: f32) -> vec4<f32> {\n  // 3D Voronoi mushroom cap clusters — completely seamless across edges & faces!\n  let capVor = orcVoronoi3(lp * (scale * 0.92) + vec3<f32>(1.3, -0.7, 2.1));\n  let capZone = smoothstep(0.38, 0.66, orcFbm2(lp * 2.6 + vec3<f32>(-2.1, 1.4, 0.9)));\n  // Bold domed glowing turquoise mushroom caps with darker rim collar\n  let capBody = (1.0 - smoothstep(0.14, 0.34, capVor.x)) * capZone;\n  let capSpot = (1.0 - smoothstep(0.03, 0.11, orcVoronoi3(lp * (scale * 3.4)).x)) * capBody;\n  let gills = smoothstep(0.28, 0.38, capVor.x) * (1.0 - smoothstep(0.38, 0.48, capVor.x)) * capZone;\n  // Lush velvety forest moss patches\n  let moss = smoothstep(0.40, 0.68, orcFbm2(lp * 3.6 + vec3<f32>(3.2, -1.5, 2.7))) * (1.0 - capBody * 0.85);\n  // Luminous cyan mycelium web creeping through the dark bark\n  let mycVor = orcVoronoi3(lp * (scale * 1.25));\n  let myc = (1.0 - smoothstep(0.010, 0.052, mycVor.y)) * smoothstep(0.34, 0.68, orcFbm2(lp * 2.8)) * (1.0 - capBody * 0.6);\n  return vec4<f32>(capBody, gills + capSpot * 0.5, moss, myc);\n}\n// @HELPER_FUNGAL_END\n\n// @VOL_SECTION_START\n// Minimum squared distance from a 3D ray (ro + rd * t, t >= 0) to a 3D line segment [a, b]\nfn raySegDistSq(ro: vec3<f32>, rd: vec3<f32>, a: vec3<f32>, b: vec3<f32>) -> f32 {\n  let ab = b - a;\n  let w0 = ro - a;\n  let cB = dot(rd, ab);\n  let cC = dot(ab, ab);\n  let cD = dot(rd, w0);\n  let cE = dot(ab, w0);\n  let denom = max(cC - cB * cB, 0.0001);\n  let sc = clamp((cB * cE - cC * cD) / denom, 0.0, 2.5);\n  let tc = clamp((cB * sc + cE) / max(cC, 0.0001), 0.0, 1.0);\n  let diff = w0 + rd * sc - ab * tc;\n  return dot(diff, diff);\n}\n\n// Exact analytical 2D watchmaker gear evaluator: returns vec2(alphaMask, bevelMetallicShade)\nfn evalClockGear2D(uv: vec2<f32>, rOuter: f32, rInner: f32, rHub: f32, teethCount: f32, spokeCount: f32, angleOff: f32) -> vec2<f32> {\n  let r = length(uv);\n  let a = atan2(uv.y, uv.x) + angleOff;\n  // Crisp involute-like trapezoidal gear teeth\n  let toothWave = smoothstep(0.08, 0.42, sin(a * teethCount));\n  let toothR = rOuter + toothWave * (rOuter * 0.145);\n  let outerMask = 1.0 - smoothstep(toothR - 0.008, toothR + 0.008, r);\n  let rimRing = smoothstep(rInner - 0.008, rInner + 0.008, r);\n  let hubMask = 1.0 - smoothstep(rHub - 0.008, rHub + 0.008, r);\n  let spokeMask = smoothstep(0.76, 0.92, abs(cos(a * spokeCount * 0.5))) * (1.0 - smoothstep(rInner + 0.01, rInner + 0.02, r));\n  let body = outerMask * max(rimRing, max(hubMask, spokeMask));\n  // Radial circular-brushed watchmaking bevel shading\n  let radialBrush = 0.72 + 0.28 * sin(r * 78.0 + a * 2.0);\n  let bevel = 0.55 + 0.45 * smoothstep(rInner * 0.85, rOuter, r);\n  return vec2<f32>(body, radialBrush * bevel);\n}\n\nfn evalVolumetricInterior(\n  mode: i32,\n  layerId: i32,\n  clarity: f32,\n  fillLevel: f32,\n  agitation: f32,\n  lp: vec3<f32>,\n  localN: vec3<f32>,\n  worldPos: vec3<f32>,\n  geoN: vec3<f32>,\n  V: vec3<f32>,\n  m3: mat3x3<f32>,\n  gravUpIn: vec3<f32>,\n  sloshPhase: f32,\n  viscosityIn: f32,\n  ior: f32,\n  seed: f32,\n  t: f32,\n  edgeMask: f32,\n  tint: vec3<f32>,\n  accent: vec3<f32>,\n  glow: vec3<f32>,\n  intensity: f32,\n  qualityTier: i32\n) -> VolumetricResult {\n  var out: VolumetricResult;\n  out.radiance = vec3<f32>(0.0);\n  out.shellMix = 0.0;\n  if (mode <= 0 || clarity <= 0.02) {\n    return out;\n  }\n\n  let gravUp = normalize(gravUpIn + vec3<f32>(0.0, 0.0001, 0.0));\n  let visc = clamp(viscosityIn, 0.08, 0.98);\n  let camDist = length(scene.cameraPosTime.xyz - worldPos);\n  let baseSteps = select(select(4i, 7i, qualityTier == 1i), 11i, qualityTier >= 2i);\n  let distCap = select(select(11i, 6i, camDist > 9.5), 4i, camDist > 15.5);\n  let steps = min(baseSteps, distCap);\n  let invSteps = 1.0 / (f32(steps) + 0.5);\n\n  // Transform world view vector into local die coordinates via transpose of rotation part of m3\n  let vLoc = normalize(vec3<f32>(dot(m3[0], V), dot(m3[1], V), dot(m3[2], V)));\n  var rdLoc = refract(-vLoc, localN, 1.0 / max(ior, 1.02));\n  if (dot(rdLoc, rdLoc) < 0.001) {\n    rdLoc = reflect(-vLoc, localN);\n  }\n  rdLoc = normalize(rdLoc);\n\n  var refrWorld = refract(-V, geoN, 1.0 / max(ior, 1.02));\n  if (dot(refrWorld, refrWorld) < 0.001) {\n    refrWorld = reflect(-V, geoN);\n  }\n  refrWorld = normalize(refrWorld);\n\n  let chordLen = clamp(-2.0 * dot(lp, rdLoc), 0.34, 1.95);\n  let exitWorld = worldPos + refrWorld * (chordLen * max(die.worldCenterScale.w, 0.5));\n  let bgCol = sampleRefractedBackdrop(exitWorld, refrWorld);\n  let fres = pow(1.0 - clamp(abs(dot(geoN, V)), 0.0, 1.0), 3.4);\n\n  let backGlassSpec = evalStudioEnv(reflect(refrWorld, -geoN), 0.06) * (0.08 + edgeMask * 0.16);\n  let chromaEdge = vec3<f32>(0.94, 0.97, 1.06) * (fres * 0.34 + smoothstep(0.68, 1.0, edgeMask) * 0.24);\n\n  // @VOL_BODY_START\n  if (mode == 1) {\n    // 1. CONTINUOUS-PHASE VISCOUS LIQUID CORE (World-XZ wave coords: zero 90-deg basis flips!)\n    let wFreq = mix(6.8, 2.3, visc);\n    let wAmp = (0.010 + min(agitation, 1.4) * 0.048) * mix(1.25, 0.32, visc);\n    let level = clamp(fillLevel, -0.58, 0.62);\n\n    // Subtle capillary rise near inner glass wall (thicker domed meniscus for high viscosity)\n    let rEntry = clamp(length(lp), 0.0, 1.15);\n    let capRise = smoothstep(0.45, 0.98, rEntry) * mix(0.022, 0.068, visc);\n    let p0w = m3 * lp;\n    let w0 = sin(p0w.x * wFreq + sloshPhase + seed) * cos(p0w.z * (wFreq * 0.92) - sloshPhase * 0.78 + seed * 0.7) * wAmp;\n    let hEntry = dot(lp, gravUp) - (level + w0 + capRise);\n\n    var liqAccum = vec3<f32>(0.0);\n    var liqDepth = 0.0;\n    var hitSurface = 0.0;\n    var surfHitPos = lp;\n    var bubbleGlow = 0.0;\n    var prevH = hEntry;\n    let stepLen = chordLen * invSteps;\n\n    // Viscosity-driven bubble size & buoyancy speed\n    let bScale = mix(6.8, 3.1, visc);\n    let bSpeed = mix(0.75, 0.12, visc);\n    let bRad = mix(0.11, 0.24, visc);\n\n    for (var i = 1; i <= steps; i = i + 1) {\n      let s = (f32(i) * invSteps) * chordLen;\n      let p = lp + rdLoc * s;\n      let pw = m3 * p;\n      let w = sin(pw.x * wFreq + sloshPhase + seed) * cos(pw.z * (wFreq * 0.92) - sloshPhase * 0.78 + seed * 0.7) * wAmp;\n      let h = dot(p, gravUp) - (level + w);\n\n      if (prevH > 0.0 && h <= 0.0 && hitSurface < 0.5) {\n        hitSurface = 1.0;\n        surfHitPos = p;\n      }\n\n      if (h < 0.0) {\n        liqDepth = liqDepth + stepLen;\n        let swirl = orcFbm2(p * mix(3.4, 2.2, visc) - gravUp * (sloshPhase * 0.14) + vec3<f32>(seed));\n        var bVorX = 1.0;\n        if (qualityTier > 0i || (i & 1i) == 1i) {\n          let bSpace = p * bScale - gravUp * (t * bSpeed + agitation * 0.25 + seed * 2.7);\n          let bVor = orcVoronoi3(bSpace);\n          bVorX = bVor.x;\n          let bubble = (1.0 - smoothstep(bRad * 0.35, bRad, bVorX)) * (0.45 + 0.55 * min(agitation + 0.35, 1.2));\n          bubbleGlow = bubbleGlow + bubble * stepLen * mix(1.6, 1.05, visc) * select(1.65, 1.0, qualityTier > 0i);\n        }\n        if (layerId == 12) {\n          // Necrotic Ooze: crystal-clear translucent deep-emerald ichor with swirling dark bile veins & pale jade bubbles!\n          let bile = select(swirl, orcFbm2(p * 4.2 + vec3<f32>(sin(t * 0.45), -t * 0.22, cos(t * 0.38))), qualityTier > 0i);\n          let tendril = smoothstep(0.34, 0.76, bile);\n          let sporeCore = 1.0 - smoothstep(0.04, 0.13, bVorX);\n          let deepEmerald = mix(vec3<f32>(0.012, 0.085, 0.045), vec3<f32>(0.08, 0.52, 0.24), tendril);\n          let necroLit = mix(deepEmerald, glow * 1.15, sporeCore * 0.65 + smoothstep(0.64, 0.92, swirl) * 0.42);\n          liqAccum = liqAccum + necroLit * stepLen;\n        } else {\n          let deepCol = mix(accent * 0.42, tint * 1.15, smoothstep(0.18, 0.82, swirl));\n          let coreLit = mix(deepCol, glow * 1.18, smoothstep(0.62, 0.94, swirl) * 0.42);\n          liqAccum = liqAccum + coreLit * stepLen;\n        }\n      }\n      prevH = h;\n    }\n\n    // Rich Beer-Lambert optical absorption (Necrotic Ooze stays vividly translucent emerald even looking straight down!)\n    let avgLiq = liqAccum / max(liqDepth, 0.001);\n    let absorb = select(vec3<f32>(3.4) - clamp(tint, vec3<f32>(0.02), vec3<f32>(0.92)) * 2.7, vec3<f32>(2.4, 0.95, 2.8), layerId == 12);\n    let liqTrans = exp(-liqDepth * absorb);\n    var col = bgCol * liqTrans;\n\n    let volScatter = avgLiq * (0.78 + 0.30 * intensity) * (1.0 - exp(-liqDepth * select(2.2, 1.55, layerId == 12)));\n    col = col + volScatter;\n    let bubTint = select(mix(glow * 1.25, vec3<f32>(1.0, 0.95, 0.92), 0.38), vec3<f32>(0.58, 1.0, 0.72), layerId == 12);\n    col = col + bubTint * min(bubbleGlow, 0.85) * select(0.52, 0.62, layerId == 12);\n\n    if (hitSurface > 0.5) {\n      let spw = m3 * surfHitPos;\n      let dWdx = cos(spw.x * wFreq + sloshPhase + seed) * wFreq * wAmp;\n      let dWdz = -sin(spw.z * (wFreq * 0.92) - sloshPhase * 0.78 + seed * 0.7) * (wFreq * 0.92) * wAmp;\n      let surfNWorld = normalize(normalize(m3 * gravUp) - vec3<f32>(dWdx, 0.0, dWdz));\n      let keyL = normalize(vec3<f32>(5.0, 11.5, 6.0));\n      let H = normalize(V + keyL);\n      let liqSpec = pow(max(dot(surfNWorld, H), 0.0), mix(72.0, 28.0, visc));\n      let surfFres = pow(1.0 - clamp(abs(dot(surfNWorld, V)), 0.0, 1.0), 3.0);\n      let surfEnv = evalStudioEnv(reflect(-V, surfNWorld), mix(0.08, 0.16, visc));\n      let oilSheen = select(mix(tint, glow, 0.36), mix(vec3<f32>(0.06, 0.44, 0.22), vec3<f32>(0.42, 0.95, 0.58), surfFres), layerId == 12);\n      col = col + oilSheen * (0.26 + surfFres * 0.58) + surfEnv * (0.18 + surfFres * 0.42) + vec3<f32>(1.25, 1.22, 1.15) * liqSpec * 0.85;\n    }\n\n    // Crisp capillary meniscus line hugging the glass wall\n    let mWidth = mix(0.055, 0.105, visc);\n    let meniscus = 1.0 - smoothstep(0.008, mWidth, abs(hEntry));\n    col = col + mix(glow * 1.15, vec3<f32>(0.96, 0.94, 0.90), 0.28) * meniscus * select(0.48 + 0.28 * intensity, 0.52 + 0.30 * intensity, layerId == 12);\n\n    let airMask = smoothstep(-0.02, 0.06, hEntry);\n    col = col + backGlassSpec * (0.48 + 0.62 * airMask) + chromaEdge * mix(vec3<f32>(0.92, 0.96, 1.0), glow, 0.22) * 0.36;\n\n    out.radiance = col;\n    out.shellMix = clarity;\n    return out;\n  }\n\n  if (mode == 2) {\n    // 2. SWIRLING VOLUMETRIC GAS / BLACK DICE (stealth) / LIVING SHADOW SMOKE VFX\n    let isBlackDice = layerId == 37;\n    let isShadowVfx = layerId == 7;\n    let swirlSpeed = select(0.45 + agitation * 0.65, 0.32 + agitation * 0.52, isShadowVfx || isBlackDice);\n    var accum = vec3<f32>(0.0);\n    var trans = 1.0;\n    let densityBoost = 0.82 + fillLevel * 0.6;\n\n    for (var i = 1; i <= steps; i = i + 1) {\n      let frac = f32(i) * invSteps;\n      let p = lp + rdLoc * (frac * chordLen);\n      let r = length(p);\n      let contain = 1.0 - smoothstep(0.28, 0.96, r);\n      let ang = t * swirlSpeed + r * 2.2 + seed;\n      let qxz = rot2(p.xz, ang);\n      let q = vec3<f32>(qxz.x, p.y - t * 0.14, qxz.y);\n      let n1 = orcFbm2(q * 2.5 + vec3<f32>(0.0, t * 0.12, seed));\n      let n2 = orcFbm2(q * 4.6 - vec3<f32>(t * 0.18, -t * 0.12, 0.0));\n      let wisp = smoothstep(0.32, 0.80, n1 * 0.62 + n2 * 0.48) * contain;\n\n      if (isBlackDice) {\n        // Preserved sleek stealth Black Dice dark interior\n        let dStep = wisp * (4.6 * invSteps) * densityBoost;\n        let smokeShade = mix(vec3<f32>(0.004, 0.005, 0.008), vec3<f32>(0.09, 0.10, 0.14), smoothstep(0.54, 0.88, n2) * fres);\n        accum = accum + trans * smokeShade * dStep * (0.7 + 0.3 * intensity);\n        trans = trans * exp(-dStep * 2.8);\n      } else if (isShadowVfx) {\n        // Dramatic 3D Billowing Shadow Smoke: reuses n1/n2 curl basis (~65% fewer noise taps per step)\n        let curlW = vec3<f32>(n1 - 0.5, n2 - 0.5, (n1 - n2) * 0.65);\n        let sqP = q * 2.9 + curlW * 1.75;\n        let warpf = orcFbm2(sqP - vec3<f32>(0.0, t * 0.26, 0.0));\n        let ribbon = 1.0 - smoothstep(0.06, 0.34, abs(warpf - 0.50));\n        let billow = smoothstep(0.34, 0.78, warpf * 0.62 + n2 * 0.42) * contain;\n        let plume = max(ribbon * 0.92, billow * 0.68) * contain;\n        let edgeSheen = smoothstep(0.32, 0.72, ribbon) * (1.0 - smoothstep(0.72, 0.96, ribbon));\n        var ash = 0.0;\n        if (qualityTier > 0i || (i & 1i) == 1i) {\n          let ashVor = orcVoronoi3(q * 6.5 - vec3<f32>(0.0, t * 0.42, 0.0) + vec3<f32>(seed));\n          ash = (1.0 - smoothstep(0.018, 0.07, ashVor.x)) * contain * (0.55 + 0.45 * sin(t * 3.2 + ashVor.y * 18.0));\n        }\n        let dStep = plume * (3.8 * invSteps) * densityBoost;\n        let coreInk = vec3<f32>(0.012, 0.014, 0.024);\n        let rimSmoke = mix(vec3<f32>(0.42, 0.48, 0.64), glow * 1.15, 0.55);\n        let sCol = mix(coreInk, rimSmoke, clamp(edgeSheen * 1.15 + smoothstep(0.62, 0.90, billow) * 0.42, 0.0, 1.0));\n        accum = accum + trans * (sCol * dStep * (0.85 + 0.35 * intensity) + vec3<f32>(0.78, 0.84, 0.98) * ash * (2.2 * invSteps));\n        trans = trans * exp(-dStep * 2.1);\n      } else {\n        let sp = orcVoronoi3(q * 5.6 + vec3<f32>(seed * 2.0));\n        let spark = (1.0 - smoothstep(0.025, 0.09, sp.x)) * contain * (0.5 + 0.5 * sin(t * 4.0 + sp.y * 25.0));\n        let dStep = wisp * (3.2 * invSteps) * densityBoost;\n        let gasCol = mix(mix(accent * 0.8, tint, n1), glow * 1.35, smoothstep(0.58, 0.92, n2) * 0.68);\n        accum = accum + trans * (gasCol * dStep * (0.85 + 0.35 * intensity) + mix(glow, vec3<f32>(1.0), 0.5) * spark * (3.6 * invSteps));\n        trans = trans * exp(-dStep * 1.9);\n      }\n    }\n\n    if (isBlackDice) {\n      let eclipseRim = pow(fres, 2.6) * vec3<f32>(0.34, 0.38, 0.48) * (0.55 + 0.45 * intensity);\n      out.radiance = vec3<f32>(0.004, 0.005, 0.008) + bgCol * (trans * 0.10) + accum + eclipseRim;\n    } else if (isShadowVfx) {\n      let smokeHalo = pow(fres, 1.65) * mix(vec3<f32>(0.34, 0.40, 0.56), glow, 0.55) * (0.52 + 0.32 * intensity);\n      out.radiance = vec3<f32>(0.010, 0.012, 0.022) + bgCol * (trans * 0.24) + accum + smokeHalo + backGlassSpec * 0.28;\n    } else {\n      let rimMist = pow(fres, 0.95) * mix(tint, glow, 0.55) * 0.42;\n      out.radiance = bgCol * (trans * 0.55) + accum + backGlassSpec * 0.48 + rimMist + chromaEdge * 0.22;\n    }\n    out.shellMix = clarity;\n    return out;\n  }\n\n  if (mode == 3) {\n    // 3. SPHERE-TRACED FACETED AMETHYST CRYSTAL HEART & ANALYTIC ORBITING RUNIC RINGS\n    let pulse = 0.90 + 0.12 * sin(t * 2.6 + seed);\n    let spin = t * (0.68 + agitation * 0.72);\n    let coreSize = 0.25 + fillLevel * 0.10;\n    let lightDir = normalize(vec3<f32>(0.52, 0.80, 0.36));\n\n    // Exact 16-step SDF sphere trace onto the rotating octahedron crystal (zero stair-stepping!)\n    var hitDist = 100.0;\n    var hitCol = vec3<f32>(0.0);\n    var tTrace = 0.02;\n    var haloGlow = 0.0;\n    let baseTrace = select(select(7i, 11i, qualityTier == 1i), 16i, qualityTier >= 2i);\n    let traceSteps = min(baseTrace, select(16i, 9i, camDist > 11.0));\n    for (var i = 0; i < traceSteps; i = i + 1) {\n      if (tTrace > chordLen) { break; }\n      let p = lp + rdLoc * tTrace;\n      let c1 = rot2(p.xz, spin * 1.1 + seed);\n      let cp = vec3<f32>(c1.x, p.y, c1.y);\n      let c2 = rot2(cp.xy, spin * 0.55);\n      let q = vec3<f32>(c2.x, c2.y, cp.z);\n      let d = (abs(q.x) + abs(q.y) + abs(q.z)) * 0.57735 - coreSize * pulse;\n      haloGlow = max(haloGlow, exp(-max(d, 0.0) * 14.0));\n      if (d < 0.008) {\n        hitDist = tTrace;\n        // Analytical octahedron facet normal + jewel facet lighting (deep royal amethyst, never flat white!)\n        let octN = normalize(sign(q) + vec3<f32>(0.0001));\n        let l1 = rot2(lightDir.xz, spin * 1.1 + seed);\n        let l1p = vec3<f32>(l1.x, lightDir.y, l1.y);\n        let l2 = rot2(l1p.xy, spin * 0.55);\n        let lRot = normalize(vec3<f32>(l2.x, l2.y, l1p.z));\n        let v1 = rot2((-rdLoc).xz, spin * 1.1 + seed);\n        let v1p = vec3<f32>(v1.x, -rdLoc.y, v1.y);\n        let v2 = rot2(v1p.xy, spin * 0.55);\n        let vRot = normalize(vec3<f32>(v2.x, v2.y, v1p.z));\n\n        let ndl = max(dot(octN, lRot), 0.0);\n        let ndv = clamp(abs(dot(octN, vRot)), 0.0, 1.0);\n        let cFres = pow(1.0 - ndv, 2.2);\n        let H = normalize(lRot + vRot);\n        let spec = pow(max(dot(octN, H), 0.0), 42.0);\n        // Facet ridge edge highlight where two octants meet\n        let aq = abs(q);\n        let minAxis = min(aq.x, min(aq.y, aq.z));\n        let ridge = 1.0 - smoothstep(0.0, 0.055, minAxis);\n\n        let jewelBase = mix(accent * 0.32, tint * 1.05, 0.25 + 0.75 * ndl);\n        hitCol = jewelBase + glow * (cFres * 0.95 + ridge * 0.85) + vec3<f32>(0.96, 0.88, 1.0) * spec * 1.1;\n        break;\n      }\n      tTrace = tTrace + max(d * 0.88, 0.018);\n    }\n\n    // Exact analytic ray-plane intersections for 2 razor-sharp counter-rotating runic rings!\n    var ringCol = vec3<f32>(0.0);\n    let r1N = normalize(vec3<f32>(sin(0.56 + spin * 0.32) * 0.45, cos(0.56 + spin * 0.32), sin(0.56 + spin * 0.32) * 0.88));\n    let denom1 = dot(rdLoc, r1N);\n    if (abs(denom1) > 0.02) {\n      let tr1 = -dot(lp, r1N) / denom1;\n      if (tr1 > 0.02 && tr1 < chordLen) {\n        let p1 = lp + rdLoc * tr1;\n        let rad1 = length(p1);\n        let band1 = exp(-sq((rad1 - 0.50) / 0.018));\n        let ang1 = atan2(p1.z, p1.x) + t * 2.0;\n        let glyph1 = 0.45 + 0.55 * smoothstep(-0.2, 0.6, sin(ang1 * 12.0));\n        let occ1 = select(1.0, 0.22, tr1 > hitDist);\n        ringCol = ringCol + mix(glow, vec3<f32>(1.0, 0.82, 1.0), 0.38) * band1 * glyph1 * 1.35 * occ1;\n      }\n    }\n\n    let r2N = normalize(vec3<f32>(cos(-0.82 - spin * 0.44), sin(-0.82 - spin * 0.44) * 0.85, 0.45));\n    let denom2 = dot(rdLoc, r2N);\n    if (abs(denom2) > 0.02) {\n      let tr2 = -dot(lp, r2N) / denom2;\n      if (tr2 > 0.02 && tr2 < chordLen) {\n        let p2 = lp + rdLoc * tr2;\n        let rad2 = length(p2);\n        let band2 = exp(-sq((rad2 - 0.58) / 0.016));\n        let ang2 = atan2(p2.y, p2.x) - t * 2.4;\n        let glyph2 = 0.45 + 0.55 * smoothstep(-0.2, 0.6, sin(ang2 * 14.0));\n        let occ2 = select(1.0, 0.22, tr2 > hitDist);\n        ringCol = ringCol + mix(glow, vec3<f32>(0.78, 0.55, 1.0), 0.35) * band2 * glyph2 * 1.15 * occ2;\n      }\n    }\n\n    // Deep dark royal amethyst chamber so faceted crystal & white numerals stay razor readable!\n    let chamber = mix(bgCol * (vec3<f32>(0.12) + tint * 0.42), accent * 0.45, 0.62);\n    let crystalLayer = select(chamber + glow * haloGlow * 0.32, hitCol, hitDist < 90.0);\n    out.radiance = crystalLayer + ringCol * (0.75 + 0.25 * intensity) + backGlassSpec * 0.45 + chromaEdge * mix(glow, vec3<f32>(0.82, 0.65, 1.0), 0.45) * 0.32;\n    out.shellMix = clarity;\n    return out;\n  }\n\n  if (mode == 4) {\n    // 4. HAUTE HORLOGERIE SWISS TOURBILLON (Standard Clockwork vs Dual-Depth Clockwork Atelier)\n    let isAtelier = layerId == 38;\n    let goldHi = select(vec3<f32>(1.04, 0.84, 0.36), vec3<f32>(1.12, 0.74, 0.44), isAtelier);\n    let goldLo = select(vec3<f32>(0.34, 0.22, 0.07), vec3<f32>(0.38, 0.18, 0.09), isAtelier);\n    let brassHi = vec3<f32>(0.98, 0.82, 0.38);\n    let brassLo = vec3<f32>(0.32, 0.22, 0.08);\n    let steelHi = vec3<f32>(0.80, 0.85, 0.92);\n    let steelLo = vec3<f32>(0.20, 0.23, 0.30);\n    let bluedHand = vec3<f32>(0.24, 0.56, 1.02);\n    let rubyJewel = vec3<f32>(1.65, 0.10, 0.24);\n\n    let watchFwd = vLoc;\n    let upRef = select(gravUp, vec3<f32>(0.0, 0.0, 1.0), abs(dot(gravUp, watchFwd)) > 0.92);\n    let watchRight = normalize(cross(upRef, watchFwd));\n    let watchUp = cross(watchFwd, watchRight);\n\n    let tMain = max(0.02, -dot(lp, watchFwd) / min(dot(rdLoc, watchFwd), -0.05));\n    let pMain = lp + rdLoc * min(tMain, chordLen * 0.72);\n    let uv = vec2<f32>(dot(pMain, watchRight), dot(pMain, watchUp));\n    let r = length(uv);\n    let a = atan2(uv.y, uv.x);\n\n    // Dial base: obsidian guilloche for standard, royal midnight-blue sunburst guilloche for Clockwork Atelier\n    let guilloche = 0.84 + 0.16 * sin(r * 62.0) * cos(a * 12.0);\n    var col = select(vec3<f32>(0.022, 0.024, 0.032), vec3<f32>(0.018, 0.032, 0.072), isAtelier) * guilloche;\n\n    if (isAtelier) {\n      // Deep parallax rear gear train at z = -0.14 (two cleanly meshing counter-rotating escapement wheels!)\n      let tDeep = max(0.02, (-0.14 - dot(lp, watchFwd)) / min(dot(rdLoc, watchFwd), -0.05));\n      let pDeep = lp + rdLoc * min(tDeep, chordLen * 0.88);\n      let uvD = vec2<f32>(dot(pDeep, watchRight), dot(pDeep, watchUp));\n      let gDrive = evalClockGear2D(uvD - vec2<f32>(-0.22, -0.18), 0.24, 0.175, 0.055, 16.0, 5.0, t * (0.85 + agitation * 0.9) + seed);\n      let gEscape = evalClockGear2D(uvD - vec2<f32>(0.21, 0.16), 0.20, 0.145, 0.050, 14.0, 4.0, -t * (0.98 + agitation * 1.05) + seed * 1.3);\n      col = mix(col, mix(brassLo, brassHi, 0.30 + 0.70 * gDrive.y) * 0.82, gDrive.x * 0.95);\n      col = mix(col, mix(steelLo, steelHi, 0.32 + 0.68 * gEscape.y) * 0.86, gEscape.x * 0.95);\n      // Secondary crimson jewel bearings on rear gears\n      let j1 = 1.0 - smoothstep(0.024, 0.030, length(uvD - vec2<f32>(-0.22, -0.18)));\n      let j2 = 1.0 - smoothstep(0.022, 0.028, length(uvD - vec2<f32>(0.21, 0.16)));\n      col = mix(col, rubyJewel * 0.95, max(j1, j2));\n    }\n\n    // 1. Subtle outer minute chapter track ticks + crisp golden chapter ring\n    let tickBand = smoothstep(0.42, 0.44, r) * (1.0 - smoothstep(0.49, 0.51, r));\n    let tickMark = smoothstep(0.86, 0.96, abs(cos(a * 12.0)));\n    col = mix(col, goldHi * 0.78, tickBand * tickMark * 0.88);\n    if (isAtelier) {\n      let chapRing = 1.0 - smoothstep(0.005, 0.013, abs(r - 0.415));\n      col = mix(col, goldHi * 0.85, chapRing * 0.72);\n    }\n\n    // 2. Hero reciprocating tourbillon balance wheel\n    let oscAngle = sin(t * (3.6 + agitation * 2.2) + seed) * 1.15;\n    let gBal = evalClockGear2D(uv, select(0.34, 0.31, isAtelier), select(0.265, 0.245, isAtelier), 0.072, 20.0, select(4.0, 3.0, isAtelier), oscAngle);\n    col = mix(col, mix(goldLo, goldHi, 0.35 + 0.65 * gBal.y), gBal.x);\n\n    // 3. Delicate concentric blued hairspring coil around hub\n    let springR = r - 0.10 - fract((a + oscAngle * 0.35) / 6.28318) * 0.032;\n    let hairspring = exp(-abs(sin(springR * 96.0)) * 9.0) * smoothstep(0.085, 0.105, r) * (1.0 - smoothstep(0.21, 0.23, r));\n    col = mix(col, bluedHand * 0.95, hairspring * 0.58);\n\n    // 4. Sleek satin-steel horizontal escapement bridge + 2 golden chaton screws\n    let bridgeH = 0.030 + 0.020 * exp(-uv.x * uv.x * 24.0);\n    let bridgeMask = (1.0 - smoothstep(bridgeH - 0.006, bridgeH + 0.006, abs(uv.y))) * (1.0 - smoothstep(0.41, 0.43, abs(uv.x)));\n    let bridgeShade = 0.45 + 0.55 * smoothstep(-bridgeH, bridgeH, uv.y);\n    col = mix(col, mix(steelLo, steelHi, bridgeShade), bridgeMask * 0.92);\n    let screwL = 1.0 - smoothstep(0.022, 0.028, length(uv - vec2<f32>(-0.34, 0.0)));\n    let screwR = 1.0 - smoothstep(0.022, 0.028, length(uv - vec2<f32>(0.34, 0.0)));\n    col = mix(col, goldHi, max(screwL, screwR));\n\n    // 5. Crisp ticking blued-steel sweep second hand\n    let tickStep = floor(t * 2.0 + seed) * 0.261799;\n    let hUv = rot2(uv, -tickStep);\n    let handMask = (1.0 - smoothstep(0.007, 0.012, abs(hUv.x))) * smoothstep(-0.08, -0.06, hUv.y) * (1.0 - smoothstep(0.38, 0.40, hUv.y));\n    col = mix(col, bluedHand * 1.25, handMask);\n\n    // 6. Central faceted crimson ruby pivot jewel\n    let jewelMask = 1.0 - smoothstep(0.048, 0.056, r);\n    let jewelGlint = 0.65 + 0.65 * (1.0 - smoothstep(0.005, 0.04, length(uv - vec2<f32>(0.014, 0.016))));\n    col = mix(col, rubyJewel * jewelGlint, jewelMask);\n\n    let frameMask = smoothstep(0.54, 0.76, edgeMask);\n    out.radiance = col + backGlassSpec * 0.16 + glow * fres * 0.10;\n    out.shellMix = clarity * (1.0 - frameMask);\n    return out;\n  }\n\n  if (mode == 5) {\n    // 5. GLACIAL PRISM — DEEP VOLUMETRIC ICE FRACTURES & IRIDESCENT CAUSTICS\n    var iceAccum = vec3<f32>(0.0);\n    var density = 0.0;\n    for (var i = 1; i <= steps; i = i + 1) {\n      let s = (f32(i) * invSteps) * chordLen;\n      let p = lp + rdLoc * s;\n      let vor = orcVoronoi3(p * (3.1 + fillLevel * 1.4) + vec3<f32>(seed));\n      let crackPlane = 1.0 - smoothstep(0.012, 0.082, vor.y);\n      let shift = fres * 4.5 + vor.x * 5.0 + t * 0.5 + f32(i) * 0.35;\n      let prism = vec3<f32>(0.62) + 0.38 * cos(vec3<f32>(shift) + vec3<f32>(0.0, 2.094, 4.188));\n      let shardCol = mix(mix(tint, glow, 0.55), prism, 0.30);\n      iceAccum = iceAccum + shardCol * (crackPlane * 2.4 + 0.35) * invSteps * (1.0 - f32(i) * invSteps * 0.42);\n      density = density + crackPlane * (1.3 * invSteps);\n    }\n    let frostRim = smoothstep(0.62, 0.96, edgeMask) * mix(vec3<f32>(0.78, 0.92, 1.0), glow, 0.42) * 0.44;\n    let transCol = mix(bgCol * mix(vec3<f32>(0.45), tint * 1.15, 0.48), tint * 0.52, clamp(density * 0.55, 0.0, 0.72));\n    out.radiance = transCol + iceAccum * (0.82 + 0.32 * intensity) + frostRim + backGlassSpec * 0.55;\n    out.shellMix = clarity;\n    return out;\n  }\n\n  if (mode == 6) {\n    // 6. VOLCANIC MOLTEN CHAMBER (Approved Magma — untouched!)\n    let mv = evalMagmaBasalt(lp, 2.8, t);\n    let crackEdge = 0.042 + fillLevel * 0.028;\n    let fissureMask = 1.0 - smoothstep(0.008, crackEdge, mv.y);\n    let centerHeat = 1.0 - smoothstep(0.003, crackEdge * 0.45, mv.y);\n    let heartbeat = 0.70 + 0.16 * sin(t * 1.6 + seed);\n\n    var magmaAccum = vec3<f32>(0.0);\n    if (fissureMask > 0.02) {\n      let mSteps = select(select(3i, 4i, qualityTier == 1i), 6i, qualityTier >= 2i);\n      let invM = 1.0 / (f32(mSteps) + 0.5);\n      for (var i = 1; i <= mSteps; i = i + 1) {\n        let s = (f32(i) * invM) * chordLen * 0.48;\n        let p = lp + rdLoc * s;\n        let conv = orcFbm2(p * 4.0 + vec3<f32>(0.0, -t * (0.28 + agitation * 0.35), seed));\n        let depthFade = 1.0 - (f32(i) * invM) * 0.55;\n        let heat = clamp((0.16 + conv * 0.36 + centerHeat * 0.28) * heartbeat, 0.06, 0.72);\n        let lava = blackbody(heat);\n        magmaAccum = magmaAccum + lava * depthFade * (1.25 * invM);\n      }\n    }\n    out.radiance = magmaAccum * (0.68 + 0.28 * intensity);\n    out.shellMix = clamp(fissureMask * (0.72 + clarity * 0.22), 0.0, 0.92);\n    return out;\n  }\n\n  if (mode == 7) {\n    // 7. BIOLUMINESCENT FLOATING SPORES & LIVING GEL\n    var sporeAccum = vec3<f32>(0.0);\n    for (var i = 1; i <= steps; i = i + 1) {\n      let s = (f32(i) * invSteps) * chordLen;\n      let p = lp + rdLoc * s;\n      let drift = p * (4.4 + fillLevel * 1.2) - gravUp * (t * (0.28 + agitation * 0.42)) + vec3<f32>(sin(t * 0.7 + p.y * 3.0) * 0.22, 0.0, cos(t * 0.6 + p.x * 3.0) * 0.22);\n      let vor = orcVoronoi3(drift + vec3<f32>(seed * 1.7));\n      let orb = 1.0 - smoothstep(0.05, 0.18, vor.x);\n      let halo = 1.0 - smoothstep(0.14, 0.40, vor.x);\n      let breathe = 0.6 + 0.4 * sin(t * 2.8 + vor.y * 18.0 + f32(i));\n      let sporeCol = mix(glow, vec3<f32>(0.75, 1.0, 0.92), 0.35 * orb);\n      sporeAccum = sporeAccum + (sporeCol * (orb * 5.2 + halo * 1.25) * invSteps * breathe) * (0.85 + 0.32 * intensity);\n    }\n    let gelTint = mix(bgCol * mix(vec3<f32>(0.28), tint * 1.15, 0.65), mix(accent, tint, 0.55) * 0.55, 0.46);\n    out.radiance = gelTint + sporeAccum + backGlassSpec * 0.38 + glow * fres * 0.24;\n    out.shellMix = clarity;\n    return out;\n  }\n\n  if (mode == 8) {\n    // 8. THE LIDLESS EYE OF SAURON (3D Camera-Tracking Burning Eye suspended in Mordor Obsidian!)\n    // Build orthonormal eye frame aligned to camera direction vLoc so the Eye tracks the viewer!\n    let eyeFwd = vLoc;\n    let upSeed = select(gravUp, vec3<f32>(0.0, 0.0, 1.0), abs(dot(gravUp, eyeFwd)) > 0.92);\n    let eyeRight = normalize(cross(upSeed, eyeFwd));\n    let eyeUp = cross(eyeFwd, eyeRight);\n\n    // Subtle sinister micro-saccade & pupil dilation with agitation\n    let saccadeX = sin(t * 0.65 + seed) * 0.035 + sin(t * 2.9) * 0.012;\n    let saccadeY = cos(t * 0.52 + seed * 1.3) * 0.025;\n    let slitHalfW = 0.048 + 0.028 * (0.5 + 0.5 * sin(t * 1.7 + seed)) + min(agitation, 1.2) * 0.025;\n\n    var eyeAccum = vec3<f32>(0.0);\n    var pupilMask = 0.0;\n\n    for (var i = 1; i <= steps; i = i + 1) {\n      let s = (f32(i) * invSteps) * chordLen;\n      let p = lp + rdLoc * s;\n      // Depth slab around origin along eyeFwd\n      let zPlane = dot(p, eyeFwd);\n      let slab = exp(-zPlane * zPlane * 16.0);\n      if (slab < 0.02) { continue; }\n\n      let ex = dot(p, eyeRight) - saccadeX;\n      let ey = dot(p, eyeUp) - saccadeY;\n      // Classic pointed-almond eye silhouette\n      let almondR = length(vec2<f32>(ex * 1.15, ey * 1.95 + abs(ex) * 0.38));\n      let ang = atan2(ey, ex);\n\n      // Whipping radial fire filaments licking outward from the iris\n      let flameNoise = orcFbm2(vec3<f32>(cos(ang) * 2.2, sin(ang) * 2.2, almondR * 4.5 - t * 2.4 + seed));\n      let radialStreaks = orcFbm2(vec3<f32>(ex * 7.5, ey * 4.2, t * 1.6 + zPlane * 4.0));\n      let warpedR = almondR + (flameNoise - 0.5) * 0.16;\n\n      // Vertical slit pupil (tapers to razor points at top and bottom!)\n      let slitLen = 0.30;\n      let yNorm = clamp(abs(ey) / slitLen, 0.0, 1.0);\n      let slitProfile = slitHalfW * (1.0 - yNorm * yNorm);\n      let inPupil = (1.0 - smoothstep(slitProfile * 0.65, slitProfile * 1.35, abs(ex))) * step(abs(ey), slitLen);\n      pupilMask = max(pupilMask, inPupil * smoothstep(0.3, 0.85, slab));\n\n      // Blazing golden-amber inner pupil rim + intricate radial fire iris (zero flat whiteout!)\n      let pupilRim = exp(-abs(abs(ex) - slitProfile * 1.42) * 32.0) * (1.0 - smoothstep(slitLen * 0.65, slitLen * 1.15, abs(ey)));\n\n      // Fiery iris + outer corona tongues with rich crimson -> fiery orange -> golden inner streaks\n      let irisRing = (1.0 - smoothstep(0.16, 0.66, warpedR)) * (1.0 - inPupil);\n      let corona = exp(-max(warpedR - 0.30, 0.0) * 5.6) * (0.42 + 0.72 * flameNoise);\n\n      let heat = clamp(irisRing * (0.28 + 0.54 * radialStreaks) + pupilRim * 0.88 + corona * 0.34, 0.0, 0.88);\n      let fireCol = blackbody(heat);\n      eyeAccum = eyeAccum + fireCol * (irisRing * 0.96 + pupilRim * 1.38 + corona * 0.68) * slab * (2.3 * invSteps);\n    }\n\n    // Dark smoky Mordor volcanic obsidian void around the Eye + subtle ember rim on bevels\n    let voidBg = vec3<f32>(0.020, 0.006, 0.004) + bgCol * 0.06;\n    let eyeLit = mix(voidBg + eyeAccum * (0.78 + 0.28 * intensity), vec3<f32>(0.003, 0.001, 0.001), pupilMask * 0.98);\n    let mordorBevel = smoothstep(0.70, 0.96, edgeMask);\n    out.radiance = eyeLit + backGlassSpec * 0.28 + vec3<f32>(1.05, 0.28, 0.04) * fres * 0.26;\n    out.shellMix = clarity * (1.0 - mordorBevel * 0.62);\n    return out;\n  }\n\n  if (mode == 9) {\n    // 9. GARGANTUA BLACK HOLE / SINGULARITY (Event Horizon + Warped Relativistic Accretion Disk + Photon Ring!)\n    var diskAccum = vec3<f32>(0.0);\n    var horizonHit = 0.0;\n    let tiltA = 0.34;\n    let spinT = t * (1.45 + agitation * 0.85) + seed;\n\n    // Slight gravitational ray deflection around the origin\n    let bVec = lp - rdLoc * dot(lp, rdLoc);\n    let impactParam = length(bVec);\n    let photonRing = exp(-sq((impactParam - 0.255) / 0.022));\n\n    for (var i = 1; i <= steps; i = i + 1) {\n      let s = (f32(i) * invSteps) * chordLen;\n      let p = lp + rdLoc * s;\n      // Rotate into tilted black hole disk plane\n      let pyz = rot2(p.yz, tiltA);\n      let q = vec3<f32>(p.x, pyz.x, pyz.y);\n      let r3 = length(q);\n      if (r3 < 0.225) {\n        horizonHit = 1.0;\n        break;\n      }\n\n      // Gravitational lensing warps rays passing over/under the singularity toward the disk plane\n      let rDisk = length(q.xz);\n      let lensPull = 0.14 / max(r3 * r3, 0.08);\n      let warpedY = abs(q.y) - smoothstep(0.24, 0.65, r3) * lensPull * 0.18;\n      let diskPlane = exp(-abs(warpedY) * 28.0) * smoothstep(0.23, 0.30, rDisk) * (1.0 - smoothstep(0.42, 0.84, rDisk));\n\n      // Upper & lower lensed halo arcs wrapping around the black shadow sphere\n      let lensedHalo = exp(-abs(r3 - 0.30) * 18.0) * smoothstep(0.08, 0.28, abs(q.y)) * 0.58;\n\n      let ang = atan2(q.z, q.x);\n      let spiral = orcFbm2(vec3<f32>(cos(ang * 2.0 - rDisk * 8.0 + spinT) * 1.8, sin(ang * 2.0 - rDisk * 8.0 + spinT) * 1.8, rDisk * 5.0));\n      // Relativistic Doppler beaming: brighter & hotter on approaching (+x) side!\n      let doppler = 0.72 + 0.52 * clamp(q.x / max(rDisk, 0.1), -1.0, 1.0);\n      let heat = clamp((0.35 + 0.65 * spiral) * doppler * (1.0 - smoothstep(0.26, 0.82, rDisk)), 0.0, 1.0);\n      let plasma = mix(blackbody(heat), glow * 1.25, 0.25);\n\n      diskAccum = diskAccum + plasma * (diskPlane * 2.6 + lensedHalo * 1.4) * (0.65 + 0.65 * spiral) * (2.2 * invSteps);\n    }\n\n    // Pinpoint deep-space starfield in the outer cosmos glass\n    let stVor = orcVoronoi3((lp + rdLoc * 0.85) * 8.5 + vec3<f32>(seed));\n    let stars = (1.0 - smoothstep(0.015, 0.065, stVor.x)) * (1.0 - horizonHit) * smoothstep(0.26, 0.42, impactParam);\n    let cosmosBg = vec3<f32>(0.008, 0.010, 0.022) + vec3<f32>(0.85, 0.90, 1.0) * stars * 1.35 + bgCol * 0.06;\n\n    let bhCol = mix(cosmosBg, vec3<f32>(0.0), horizonHit) + diskAccum * (0.85 + 0.35 * intensity) + vec3<f32>(1.6, 1.25, 0.75) * photonRing * 1.15;\n    out.radiance = bhCol + backGlassSpec * 0.42 + chromaEdge * vec3<f32>(1.0, 0.85, 0.65) * 0.26;\n    out.shellMix = clarity;\n    return out;\n  }\n\n  if (mode == 10) {\n    // 10. TEMPEST BOTTLE — VOLUMETRIC THUNDERCLOUDS & INTERNAL LIGHTNING\n    var cloudAccum = vec3<f32>(0.0);\n    var cloudTrans = 1.0;\n    let boltCycle = fract(t * 0.62 + seed * 0.37);\n    let flash1 = exp(-sq((boltCycle - 0.18) / 0.028));\n    let flash2 = exp(-sq((boltCycle - 0.25) / 0.018)) * 0.85;\n    let stormFlash = (flash1 + flash2) * (0.85 + min(agitation, 1.2) * 0.45);\n    let boltCenter = vec3<f32>(sin(floor(t * 0.62 + seed) * 3.1) * 0.22, 0.05, cos(floor(t * 0.62 + seed) * 2.7) * 0.22);\n\n    for (var i = 1; i <= steps; i = i + 1) {\n      let s = (f32(i) * invSteps) * chordLen;\n      let p = lp + rdLoc * s;\n      let r = length(p);\n      let contain = 1.0 - smoothstep(0.30, 0.95, r);\n      let qxz = rot2(p.xz, t * 0.38 + r * 1.6 + seed);\n      let q = vec3<f32>(qxz.x, p.y - t * 0.08, qxz.y);\n      let cNoise = orcFbm2(q * 2.9 + vec3<f32>(0.0, t * 0.14, seed));\n      let cloudD = smoothstep(0.32, 0.76, cNoise) * contain;\n\n      let dBoltCore = length(p - boltCenter);\n      let cloudIllum = exp(-dBoltCore * 3.2) * stormFlash;\n      let boltPath = abs(p.x - boltCenter.x + (orcNoise3(p * 10.0 + vec3<f32>(t * 14.0)) - 0.5) * 0.24);\n      let boltLine = exp(-boltPath * 34.0) * exp(-abs(p.z - boltCenter.z) * 10.0) * (1.0 - smoothstep(0.1, 0.65, abs(p.y))) * (0.28 + stormFlash * 2.4);\n\n      let dStep = cloudD * (3.6 * invSteps);\n      let baseCloud = mix(vec3<f32>(0.03, 0.05, 0.09), mix(accent, tint, 0.65), smoothstep(0.35, 0.82, cNoise));\n      let litCloud = baseCloud + mix(glow, vec3<f32>(0.82, 0.96, 1.0), 0.55) * (cloudIllum * 2.2 + 0.12);\n      let boltCol = mix(glow, vec3<f32>(0.92, 0.98, 1.0), 0.72) * boltLine * (2.6 * invSteps);\n      cloudAccum = cloudAccum + cloudTrans * (litCloud * dStep + boltCol);\n      cloudTrans = cloudTrans * exp(-dStep * 2.0);\n    }\n\n    out.radiance = bgCol * (cloudTrans * 0.38) + cloudAccum * (0.85 + 0.32 * intensity) + backGlassSpec * 0.36 + glow * fres * (0.20 + stormFlash * 0.32);\n    out.shellMix = clarity;\n    return out;\n  }\n\n  if (mode == 11) {\n    // 11. ABYSSAL DICE CONSTELLATION (Full Abyssal Void vs Subtle Gossamer Abyssal Veil)\n    let isVeil = layerId == 39;\n    let spin = t * select(0.38 + agitation * 0.55, 0.22 + agitation * 0.35, isVeil) + seed;\n    let rxz0 = rot2(lp.xz, spin);\n    let ro1 = vec3<f32>(rxz0.x, lp.y, rxz0.y);\n    let rxy0 = rot2(ro1.xy, spin * 0.46);\n    let roC = vec3<f32>(rxy0.x, rxy0.y, ro1.z);\n\n    let dxz0 = rot2(rdLoc.xz, spin);\n    let rd1 = vec3<f32>(dxz0.x, rdLoc.y, dxz0.y);\n    let dxy0 = rot2(rd1.xy, spin * 0.46);\n    let rdC = normalize(vec3<f32>(dxy0.x, dxy0.y, rd1.z));\n\n    let sc = select(0.42, 0.39, isVeil);\n    let v0 = vec3<f32>(0.0, sc, 0.0);\n    let v1 = vec3<f32>(0.0, -sc, 0.0);\n    let v2 = vec3<f32>(sc, 0.0, 0.0);\n    let v3 = vec3<f32>(-sc, 0.0, 0.0);\n    let v4 = vec3<f32>(0.0, 0.0, sc);\n    let v5 = vec3<f32>(0.0, 0.0, -sc);\n    let v6 = vec3<f32>(0.30, 0.30, 0.30);\n    let v7 = vec3<f32>(-0.30, -0.30, 0.30);\n    let v8 = vec3<f32>(-0.30, 0.30, -0.30);\n    let v9 = vec3<f32>(0.30, -0.30, -0.30);\n\n    let lineSharp = select(3200.0, 6200.0, isVeil);\n    var lineGlow = 0.0;\n    lineGlow = lineGlow + exp(-raySegDistSq(roC, rdC, v0, v2) * lineSharp);\n    lineGlow = lineGlow + exp(-raySegDistSq(roC, rdC, v0, v3) * lineSharp);\n    lineGlow = lineGlow + exp(-raySegDistSq(roC, rdC, v0, v4) * lineSharp);\n    lineGlow = lineGlow + exp(-raySegDistSq(roC, rdC, v0, v5) * lineSharp);\n    lineGlow = lineGlow + exp(-raySegDistSq(roC, rdC, v1, v2) * lineSharp);\n    lineGlow = lineGlow + exp(-raySegDistSq(roC, rdC, v1, v3) * lineSharp);\n    lineGlow = lineGlow + exp(-raySegDistSq(roC, rdC, v1, v4) * lineSharp);\n    lineGlow = lineGlow + exp(-raySegDistSq(roC, rdC, v1, v5) * lineSharp);\n    lineGlow = lineGlow + exp(-raySegDistSq(roC, rdC, v2, v4) * lineSharp);\n    lineGlow = lineGlow + exp(-raySegDistSq(roC, rdC, v4, v3) * lineSharp);\n    lineGlow = lineGlow + exp(-raySegDistSq(roC, rdC, v3, v5) * lineSharp);\n    lineGlow = lineGlow + exp(-raySegDistSq(roC, rdC, v5, v2) * lineSharp);\n    if (!isVeil) {\n      lineGlow = lineGlow + exp(-raySegDistSq(roC, rdC, v0, v6) * 3800.0) * 0.72;\n      lineGlow = lineGlow + exp(-raySegDistSq(roC, rdC, v6, v2) * 3800.0) * 0.72;\n      lineGlow = lineGlow + exp(-raySegDistSq(roC, rdC, v1, v7) * 3800.0) * 0.72;\n      lineGlow = lineGlow + exp(-raySegDistSq(roC, rdC, v0, v8) * 3800.0) * 0.72;\n      lineGlow = lineGlow + exp(-raySegDistSq(roC, rdC, v1, v9) * 3800.0) * 0.72;\n    }\n\n    var starNodes = 0.0;\n    var pts = array<vec3<f32>, 10>(v0, v1, v2, v3, v4, v5, v6, v7, v8, v9);\n    let nodeCount = select(10i, 6i, isVeil);\n    for (var k = 0; k < 10; k = k + 1) {\n      if (k >= nodeCount) { break; }\n      let pv = pts[k];\n      let dVec = (pv - roC) - rdC * max(dot(pv - roC, rdC), 0.0);\n      let d2 = dot(dVec, dVec);\n      let twk = 0.72 + 0.28 * sin(t * 2.4 + f32(k) * 1.9 + seed);\n      starNodes = starNodes + (exp(-d2 * select(1600.0, 2600.0, isVeil)) + exp(-d2 * 260.0) * select(0.28, 0.14, isVeil)) * twk;\n    }\n\n    let pFar = roC + rdC * 0.92;\n    let stVor = orcVoronoi3(pFar * 8.2 + vec3<f32>(seed));\n    let bgStars = (1.0 - smoothstep(0.015, 0.068, stVor.x)) * (0.6 + 0.4 * sin(t * 3.0 + stVor.y * 22.0));\n    let nebDust = orcFbm2(pFar * 2.6 + vec3<f32>(0.0, t * 0.06, 0.0));\n    let cosmosBg = vec3<f32>(0.008, 0.012, 0.028) + mix(accent * 0.32, tint * 0.75, nebDust) * select(0.45, 0.26, isVeil) + bgCol * 0.06;\n\n    let constGain = select(1.0, 0.48, isVeil);\n    let constCol = mix(glow, vec3<f32>(0.86, 0.95, 1.0), 0.55) * lineGlow * (0.95 * constGain)\n      + vec3<f32>(0.94, 0.98, 1.0) * starNodes * select(1.15, 0.72, isVeil)\n      + mix(glow, vec3<f32>(0.9, 0.94, 1.0), 0.65) * bgStars * select(1.1, 0.68, isVeil);\n\n    out.radiance = cosmosBg + constCol * (0.72 + 0.35 * intensity) + backGlassSpec * 0.36 + glow * fres * select(0.20, 0.12, isVeil);\n    out.shellMix = clarity;\n    return out;\n  }\n\n  if (mode == 12) {\n    // 12. WIDOW SILK — 3D SUSPENDED SILVER SPIDERWEB (+ Blood Sigil Crimson Variant!)\n    let isCrimson = layerId == 41;\n    let webFwd = vLoc;\n    let wUpRef = select(gravUp, vec3<f32>(0.0, 0.0, 1.0), abs(dot(gravUp, webFwd)) > 0.92);\n    let wRight = normalize(cross(wUpRef, webFwd));\n    let wUp = cross(webFwd, wRight);\n\n    var silkTotal = 0.0;\n    var dewTotal = 0.0;\n    var hourglassTotal = 0.0;\n    for (var layerIdx = 0; layerIdx < 2; layerIdx = layerIdx + 1) {\n      let zOff = select(-0.14, 0.08, layerIdx == 0);\n      let denomW = dot(rdLoc, webFwd);\n      if (abs(denomW) > 0.04) {\n        let tw = (zOff - dot(lp, webFwd)) / denomW;\n        if (tw > 0.02 && tw < chordLen) {\n          let p = lp + rdLoc * tw;\n          let rotAng = select(0.28 + seed * 0.5, -0.15 + seed * 0.3, layerIdx == 0);\n          let uvW = rot2(vec2<f32>(dot(p, wRight), dot(p, wUp)), rotAng);\n          let r = length(uvW);\n          if (r < 0.72) {\n            let a = atan2(uvW.y, uvW.x);\n            let spokesN = select(9.0, 12.0, layerIdx == 0);\n            let spokeAngle = abs(sin(a * spokesN * 0.5));\n            let spokeLine = exp(-spokeAngle * r * 145.0) * smoothstep(0.03, 0.12, r) * (1.0 - smoothstep(0.52, 0.72, r));\n\n            let sector = fract((a / 6.2831853) * spokesN);\n            let sag = 1.0 + 0.075 * sin(sector * 3.1415926);\n            let ringPhase = fract(r * sag * 8.5);\n            let ringDist = abs(ringPhase - 0.5);\n            let ringLine = exp(-ringDist * 42.0) * smoothstep(0.06, 0.14, r) * (1.0 - smoothstep(0.48, 0.70, r));\n\n            let nearNode = exp(-spokeAngle * r * 60.0) * exp(-ringDist * 30.0);\n            let dropHash = orcHash31(vec3<f32>(floor((a / 6.2831853) * spokesN), floor(r * sag * 8.5), f32(layerIdx) + seed));\n            let glint = 0.62 + 0.38 * sin(t * 2.8 + dropHash * 20.0 + fres * 6.0);\n            let dew = smoothstep(0.32, 0.78, nearNode) * step(0.54, dropHash) * glint;\n\n            let depthFade = select(0.55, 1.0, layerIdx == 0);\n            silkTotal = silkTotal + max(spokeLine * 0.92, ringLine * 0.85) * depthFade;\n            dewTotal = dewTotal + dew * depthFade;\n\n            if (isCrimson && layerIdx == 0) {\n              // Glowing ruby Black Widow hourglass suspended at the web's center\n              let hgY = abs(uvW.y);\n              let hgW = 0.015 + hgY * 0.68;\n              let hg = (1.0 - smoothstep(hgW * 0.75, hgW + 0.014, abs(uvW.x))) * (1.0 - smoothstep(0.14, 0.17, hgY));\n              hourglassTotal = max(hourglassTotal, hg);\n            }\n          }\n        }\n      }\n    }\n\n    let widowBg = vec3<f32>(0.010, 0.012, 0.020) + bgCol * 0.14;\n    let silkCol = mix(vec3<f32>(0.76, 0.84, 0.96), glow, select(0.42, 0.22, isCrimson)) * min(silkTotal, 1.4) * (0.72 + 0.35 * intensity);\n    let dewCol = select(vec3<f32>(1.35, 1.42, 1.55), vec3<f32>(1.65, 0.26, 0.34), isCrimson) * min(dewTotal, 1.2) * (0.85 + 0.4 * intensity);\n    let hgCol = vec3<f32>(1.85, 0.12, 0.16) * hourglassTotal * (0.75 + 0.25 * sin(t * 3.0)) * (0.8 + 0.3 * intensity);\n    out.radiance = widowBg + silkCol + dewCol + hgCol + backGlassSpec * 0.34 + glow * fres * 0.22;\n    out.shellMix = clarity;\n    return out;\n  }\n\n  if (mode == 13) {\n    // 13. DRAGON HEART — 3D SPHERE-TRACED BEATING MOLTEN DRAGON HEART + RADIATING ARTERIAL VEINS!\n    let beatCycle = fract(t * 0.95 + seed * 0.17);\n    let lub = exp(-sq((beatCycle - 0.14) / 0.055));\n    let dub = exp(-sq((beatCycle - 0.30) / 0.068)) * 0.74;\n    let pulse = lub + dub;\n    let heartScale = 0.30 + fillLevel * 0.08 + pulse * 0.062;\n\n    // Face heart silhouette upright toward viewer so its iconic beating core is unmistakable from any angle\n    let hFwd = vLoc;\n    let hUpRef = select(gravUp, vec3<f32>(0.0, 0.0, 1.0), abs(dot(gravUp, hFwd)) > 0.92);\n    let hRight = normalize(cross(hUpRef, hFwd));\n    let hUp = cross(hFwd, hRight);\n\n    var heartAccum = vec3<f32>(0.0);\n    var arteryAccum = vec3<f32>(0.0);\n    var coreHit = 0.0;\n    for (var i = 1; i <= steps; i = i + 1) {\n      let s = (f32(i) * invSteps) * chordLen;\n      let p = lp + rdLoc * s;\n      // Local upright cardioid-sculpted organic Dragon Heart SDF\n      let hx = dot(p, hRight);\n      let hy = dot(p, hUp) + 0.04;\n      let hz = dot(p, hFwd);\n      let qy = hy - sqrt(abs(hx) + 0.015) * 0.52;\n      let heartR = length(vec3<f32>(hx * 1.12, qy * 1.18, hz * 1.45));\n      let surfaceNoise = orcFbm2(p * 6.2 - vec3<f32>(0.0, t * 0.45, 0.0)) * 0.045;\n      let dHeart = heartR - (heartScale + surfaceNoise);\n\n      if (dHeart < 0.0) {\n        coreHit = 1.0;\n        let depthIn = clamp(-dHeart / max(heartScale, 0.1), 0.0, 1.0);\n        let magFlow = orcFbm2(p * 8.5 + vec3<f32>(0.0, -t * 1.1, seed));\n        let heat = clamp(0.28 + depthIn * 0.42 + magFlow * 0.25 + pulse * 0.34, 0.0, 1.0);\n        let coreCol = mix(vec3<f32>(1.15, 0.06, 0.02), blackbody(heat), 0.62);\n        heartAccum = heartAccum + coreCol * (2.6 * invSteps);\n      } else {\n        // Branching fiery arterial veins pulsing outward from the Dragon Heart through smoked obsidian!\n        let rOut = length(p);\n        let aura = exp(-dHeart * 9.5) * (0.45 + 0.85 * pulse);\n        let dirP = normalize(p + vec3<f32>(0.0001));\n        let veinVor = orcVoronoi3(dirP * 4.2 + vec3<f32>(rOut * 2.2 - t * 0.35, seed, 0.0));\n        let vein = (1.0 - smoothstep(0.015, 0.095, veinVor.y)) * exp(-max(dHeart, 0.0) * 3.8) * (0.42 + 0.78 * pulse);\n        let smoke = smoothstep(0.35, 0.82, orcFbm2(p * 3.6 + vec3<f32>(0.0, t * 0.16, seed))) * (1.0 - smoothstep(0.30, 0.95, rOut));\n        arteryAccum = arteryAccum + (vec3<f32>(1.35, 0.14, 0.04) * aura * 0.72 + blackbody(0.55 + 0.35 * pulse) * vein * 1.55 + vec3<f32>(0.05, 0.012, 0.010) * smoke) * (1.8 * invSteps);\n      }\n    }\n\n    let obsBg = vec3<f32>(0.014, 0.004, 0.005) + bgCol * 0.06;\n    let totalHeart = obsBg + (heartAccum + arteryAccum) * (0.76 + 0.32 * intensity);\n    out.radiance = totalHeart + backGlassSpec * 0.34 + vec3<f32>(1.15, 0.18, 0.06) * fres * (0.20 + 0.18 * pulse);\n    out.shellMix = clarity;\n    return out;\n  }\n\n  if (mode == 14) {\n    // 14. DEEP SPACE STARDUST — MULTI-DEPTH GALACTIC DUST LANES, MULTI-HUE STARS & GOLDEN STARDUST STREAMS!\n    var nebAccum = vec3<f32>(0.0);\n    var starAccum = vec3<f32>(0.0);\n    let drift = t * (0.14 + agitation * 0.32) + seed;\n    for (var i = 1; i <= steps; i = i + 1) {\n      let frac = f32(i) * invSteps;\n      let p = lp + rdLoc * (frac * chordLen);\n      let r = length(p);\n      let contain = 1.0 - smoothstep(0.32, 0.96, r);\n\n      // Tilted Milky Way galactic dust ribbon twisting slowly in 3D\n      let qxz = rot2(p.xz, drift * 0.55 + r * 1.4);\n      let q = vec3<f32>(qxz.x, p.y * 1.35 + sin(qxz.x * 3.0 + drift) * 0.14, qxz.y);\n      let band = exp(-abs(q.y) * 5.2) * contain;\n      let dust1 = orcFbm2(q * 3.0 + vec3<f32>(0.0, t * 0.05, seed));\n      let dust2 = orcFbm2(q * 5.8 - vec3<f32>(t * 0.06, 0.0, -seed));\n      let cloud = smoothstep(0.32, 0.80, dust1 * 0.65 + dust2 * 0.35) * (0.35 + 0.85 * band);\n\n      // Rich deep-space palette: royal cosmic indigo -> nebula magenta -> teal-cyan -> golden stardust core\n      let nebCol1 = mix(vec3<f32>(0.06, 0.10, 0.38), vec3<f32>(0.58, 0.14, 0.62), smoothstep(0.30, 0.78, dust1));\n      let nebCol2 = mix(nebCol1, vec3<f32>(0.12, 0.68, 0.92), smoothstep(0.55, 0.88, dust2) * 0.65);\n      let goldStream = smoothstep(0.54, 0.86, dust1 * dust2 * 2.1) * band;\n      let nebMix = mix(nebCol2, vec3<f32>(1.45, 1.08, 0.48), goldStream * 0.85);\n      nebAccum = nebAccum + nebMix * cloud * (1.85 * invSteps);\n\n      // Multi-depth twinkling pinpoint stars + fine golden stardust sparkles\n      let sp = p * (6.2 + frac * 3.8) + vec3<f32>(seed * 1.7, -t * 0.04, seed * 0.9);\n      let stVor = orcVoronoi3(sp);\n      let cellCol = orcHash33(floor(sp));\n      let twinkle = 0.52 + 0.48 * sin(t * (2.6 + cellCol.x * 3.2) + cellCol.y * 28.0);\n      let star = (1.0 - smoothstep(0.014, 0.072, stVor.x)) * twinkle * contain;\n      let starHue = mix(vec3<f32>(0.76, 0.90, 1.0), mix(vec3<f32>(1.0, 0.86, 0.58), vec3<f32>(1.0, 0.62, 0.85), cellCol.z), cellCol.y);\n      starAccum = starAccum + starHue * star * (4.2 * invSteps);\n    }\n\n    let deepBg = vec3<f32>(0.004, 0.006, 0.018) + bgCol * 0.05;\n    out.radiance = deepBg + (nebAccum + starAccum) * (0.78 + 0.35 * intensity) + backGlassSpec * 0.38 + mix(glow, vec3<f32>(0.78, 0.62, 1.0), 0.45) * fres * 0.24;\n    out.shellMix = clarity;\n    return out;\n  }\n\n  if (mode == 15) {\n    // 15. SAKURA BLOSSOM — TUMBLING 3D PINK CHERRY-BLOSSOM PETALS & GOLDEN POLLEN IN ROSE-QUARTZ CRYSTAL!\n    var petalAccum = vec3<f32>(0.0);\n    var petalAlpha = 0.0;\n    let fallT = t * (0.32 + agitation * 0.45);\n    for (var i = 1; i <= steps; i = i + 1) {\n      let s = (f32(i) * invSteps) * chordLen;\n      let p = lp + rdLoc * s;\n      let r = length(p);\n      let contain = 1.0 - smoothstep(0.36, 0.96, r);\n      // Gentle swirling spring breeze motion\n      let driftP = p * 3.4 + vec3<f32>(sin(t * 0.65 + p.y * 3.2) * 0.28, fallT, cos(t * 0.58 + p.x * 3.0) * 0.28) + vec3<f32>(seed);\n      let cell = floor(driftP);\n      let f = fract(driftP) - vec3<f32>(0.5);\n      let rnd = orcHash33(cell);\n      let center = (rnd - vec3<f32>(0.5)) * 0.44;\n      let d = f - center;\n      // Rotate each petal uniquely as it tumbles in 3D\n      let pRot = rot2(d.xy, t * (0.9 + rnd.x * 1.4) + rnd.z * 6.28);\n      let pTilt = rot2(vec2<f32>(pRot.y, d.z), t * (0.7 + rnd.y) + rnd.x * 6.28);\n      // Soft notched teardrop sakura petal silhouette\n      let px = pRot.x;\n      let py = pTilt.x;\n      let pz = pTilt.y;\n      let petal2D = length(vec2<f32>(px * 1.35, py * 0.92 + abs(px) * 0.25));\n      let thinDisk = 1.0 - smoothstep(0.025, 0.085, abs(pz));\n      let petalMask = (1.0 - smoothstep(0.11, 0.21, petal2D)) * thinDisk * step(0.32, rnd.z) * contain;\n      let petalCol = mix(vec3<f32>(1.0, 0.58, 0.74), vec3<f32>(1.0, 0.92, 0.96), smoothstep(0.02, 0.18, petal2D));\n      // Shimmering golden pollen motes\n      let pol = (1.0 - smoothstep(0.015, 0.055, length(d + vec3<f32>(0.18, -0.14, 0.12)))) * contain;\n      petalAccum = petalAccum + (petalCol * petalMask * 2.8 + vec3<f32>(1.25, 0.96, 0.45) * pol * 2.4) * invSteps;\n      petalAlpha = min(1.0, petalAlpha + petalMask * (1.8 * invSteps));\n    }\n\n    let roseGlass = mix(bgCol * vec3<f32>(0.42, 0.26, 0.34), vec3<f32>(0.24, 0.08, 0.15), 0.58);\n    out.radiance = roseGlass + petalAccum * (0.85 + 0.30 * intensity) + backGlassSpec * 0.48 + vec3<f32>(1.0, 0.72, 0.86) * fres * 0.28;\n    out.shellMix = clarity;\n    return out;\n  }\n\n  if (mode == 16) {\n    // 16. AURORA BOREALIS — UNDULATING 3D EMERALD / CYAN / VIOLET NORTHERN LIGHTS CURTAINS!\n    var aurAccum = vec3<f32>(0.0);\n    let flowT = t * (0.48 + agitation * 0.55) + seed;\n    for (var i = 1; i <= steps; i = i + 1) {\n      let s = (f32(i) * invSteps) * chordLen;\n      let p = lp + rdLoc * s;\n      let r = length(p);\n      let contain = 1.0 - smoothstep(0.32, 0.96, r);\n      // Two sinuous vertical aurora ribbon sheets waving horizontally\n      let wave1 = sin(p.x * 4.2 + flowT + orcFbm2(p * 2.4) * 2.6) * 0.26;\n      let wave2 = cos(p.z * 3.8 - flowT * 0.8 + p.x * 2.2) * 0.24;\n      let sheet1 = exp(-abs(p.z - wave1) * 10.5);\n      let sheet2 = exp(-abs(p.x - wave2) * 9.5) * 0.75;\n      let rays = 0.55 + 0.45 * sin((p.x + p.z) * 18.0 + flowT * 2.2 + orcNoise3(p * 7.0) * 4.0);\n      let vertFade = smoothstep(-0.62, -0.10, p.y) * (1.0 - smoothstep(0.18, 0.70, p.y));\n      let curtain = max(sheet1, sheet2) * rays * vertFade * contain;\n      // Classic Arctic spectral gradient: bright emerald base -> cyan mid -> royal violet crown\n      let hNorm = clamp((p.y + 0.55) / 1.1, 0.0, 1.0);\n      let cLow = vec3<f32>(0.10, 1.18, 0.58);\n      let cMid = vec3<f32>(0.14, 0.92, 1.15);\n      let cTop = vec3<f32>(0.68, 0.24, 1.12);\n      let aurCol = mix(mix(cLow, cMid, smoothstep(0.15, 0.58, hNorm)), cTop, smoothstep(0.52, 0.92, hNorm));\n      aurAccum = aurAccum + aurCol * curtain * (3.2 * invSteps);\n    }\n\n    let stVor = orcVoronoi3((lp + rdLoc * 0.85) * 9.0 + vec3<f32>(seed));\n    let arcticStars = (1.0 - smoothstep(0.015, 0.062, stVor.x)) * 0.95;\n    let nightBg = vec3<f32>(0.008, 0.016, 0.036) + vec3<f32>(0.82, 0.94, 1.0) * arcticStars + bgCol * 0.06;\n    out.radiance = nightBg + aurAccum * (0.78 + 0.34 * intensity) + backGlassSpec * 0.38 + vec3<f32>(0.24, 0.96, 0.78) * fres * 0.24;\n    out.shellMix = clarity;\n    return out;\n  }\n\n  if (mode == 17) {\n    // 17. PHOENIX PLUME — SWAYING 3D LUMINOUS GOLDEN-CRIMSON PHOENIX FEATHER + RISING EMBER ASH!\n    let pFwd = vLoc;\n    let pUpRef = select(gravUp, vec3<f32>(0.0, 0.0, 1.0), abs(dot(gravUp, pFwd)) > 0.92);\n    let pRight = normalize(cross(pUpRef, pFwd));\n    let pUp = cross(pFwd, pRight);\n\n    var plumeAccum = vec3<f32>(0.0);\n    for (var i = 1; i <= steps; i = i + 1) {\n      let s = (f32(i) * invSteps) * chordLen;\n      let p = lp + rdLoc * s;\n      let r = length(p);\n      let contain = 1.0 - smoothstep(0.36, 0.96, r);\n      let zP = dot(p, pFwd);\n      let slab = exp(-zP * zP * 20.0);\n\n      let fx0 = dot(p, pRight);\n      let fy = dot(p, pUp);\n      // Graceful swaying S-curve quill spine\n      let spineX = sin(fy * 4.4 - t * (1.8 + agitation * 1.4) + seed) * 0.085 * (fy + 0.5);\n      let dx = fx0 - spineX;\n      // Feather envelope: narrow quill at bottom, lush flared plume in middle, fiery tapered tip at top\n      let plumeW = 0.26 * smoothstep(-0.52, -0.05, fy) * (1.0 - smoothstep(0.08, 0.56, fy));\n      let insideEnv = 1.0 - smoothstep(plumeW * 0.55, plumeW + 0.04, abs(dx));\n      // Angled fine glowing feather barbs radiating upward from the central rachis\n      let barbCoord = (fy - abs(dx) * 1.65) * 44.0 + orcNoise3(p * 6.5 - vec3<f32>(0.0, t * 2.2, 0.0)) * 2.6;\n      let barbs = 0.42 + 0.58 * smoothstep(-0.15, 0.72, sin(barbCoord));\n      let quill = exp(-abs(dx) * 48.0) * smoothstep(-0.58, -0.45, fy) * (1.0 - smoothstep(0.38, 0.54, fy));\n      let feather = max(quill * 1.35, insideEnv * barbs) * slab * contain;\n\n      // Golden-white quill -> fiery amber-orange barbs -> crimson flame tips\n      let edgeNorm = clamp(abs(dx) / max(plumeW, 0.04), 0.0, 1.0);\n      let heat = clamp(0.92 - edgeNorm * 0.58 + quill * 0.35 + 0.12 * sin(t * 4.2 + fy * 6.0), 0.14, 1.0);\n      let featherCol = blackbody(heat);\n\n      // Rising golden phoenix ember sparks around the plume\n      let embVor = orcVoronoi3(p * 6.4 - gravUp * (t * 0.65) + vec3<f32>(seed));\n      let spark = (1.0 - smoothstep(0.02, 0.085, embVor.x)) * contain;\n      plumeAccum = plumeAccum + (featherCol * feather * 3.4 + vec3<f32>(1.5, 0.72, 0.18) * spark * 2.8) * invSteps;\n    }\n\n    let warmBg = vec3<f32>(0.024, 0.008, 0.006) + bgCol * 0.08;\n    out.radiance = warmBg + plumeAccum * (0.82 + 0.32 * intensity) + backGlassSpec * 0.36 + vec3<f32>(1.25, 0.48, 0.12) * fres * 0.25;\n    out.shellMix = clarity;\n    return out;\n  }\n\n  if (mode == 18) {\n    // 18. ABYSSAL JELLYFISH — PULSING TRANSLUCENT NEON-CYAN & MAGENTA DEEP-SEA MEDUSA WITH TRAILING TENTACLES!\n    let jFwd = vLoc;\n    let jUpRef = select(gravUp, vec3<f32>(0.0, 0.0, 1.0), abs(dot(gravUp, jFwd)) > 0.92);\n    let jRight = normalize(cross(jUpRef, jFwd));\n    let jUp = cross(jFwd, jRight);\n\n    let swimPhase = t * (2.1 + agitation * 1.4) + seed;\n    let contract = 0.5 + 0.5 * sin(swimPhase);\n    let bobY = sin(swimPhase - 0.8) * 0.065;\n\n    var jellyAccum = vec3<f32>(0.0);\n    for (var i = 1; i <= steps; i = i + 1) {\n      let s = (f32(i) * invSteps) * chordLen;\n      let p = lp + rdLoc * s;\n      let r = length(p);\n      let contain = 1.0 - smoothstep(0.40, 0.96, r);\n      let jx = dot(p, jRight);\n      let jy = dot(p, jUp) - bobY;\n      let jz = dot(p, jFwd);\n      let radXZ = length(vec2<f32>(jx, jz));\n      let ang = atan2(jz, jx);\n\n      // Translucent pulsing dome bell (expands & contracts gracefully!)\n      let bellW = 0.28 + 0.055 * contract;\n      let bellY = jy - 0.10;\n      let domeDist = abs(length(vec3<f32>(jx / bellW, max(bellY, -0.02) / 0.22, jz / bellW)) - 1.0);\n      let bellShell = exp(-domeDist * 14.0) * smoothstep(-0.04, 0.03, bellY) * (1.0 - smoothstep(0.24, 0.30, bellY));\n      let bellFrill = exp(-abs(bellY) * 26.0) * exp(-abs(radXZ - bellW) * 18.0);\n      let ribs = 0.55 + 0.45 * cos(ang * 8.0);\n      let bellCol = mix(vec3<f32>(0.08, 0.96, 1.25), vec3<f32>(1.22, 0.22, 0.96), smoothstep(0.0, 0.22, bellY) * 0.72 + (1.0 - ribs) * 0.3);\n\n      // Undulating trailing bioluminescent tentacles beneath the bell\n      let underBell = smoothstep(-0.56, -0.44, bellY) * (1.0 - smoothstep(-0.05, 0.06, bellY));\n      let swayX = sin(bellY * 9.0 + swimPhase) * 0.065;\n      let swayZ = cos(bellY * 8.0 + swimPhase * 0.9) * 0.055;\n      let tRad = length(vec2<f32>(jx - swayX, jz - swayZ));\n      let tAng = atan2(jz - swayZ, jx - swayX);\n      let tentRing = exp(-abs(tRad - (0.14 - max(-bellY, 0.0) * 0.12)) * 24.0);\n      let tentStrands = pow(0.5 + 0.5 * cos(tAng * 7.0 + bellY * 5.0), 4.0);\n      let tentacles = tentRing * tentStrands * underBell;\n      let tentCol = mix(vec3<f32>(0.18, 0.92, 1.28), vec3<f32>(1.28, 0.32, 0.88), clamp(-bellY * 2.0, 0.0, 1.0));\n\n      // Tiny deep-sea bioluminescent plankton motes\n      let plkVor = orcVoronoi3(p * 7.5 + vec3<f32>(0.0, t * 0.25, seed));\n      let plankton = (1.0 - smoothstep(0.015, 0.065, plkVor.x)) * contain;\n\n      jellyAccum = jellyAccum + (bellCol * (bellShell * (0.75 + 0.45 * ribs) + bellFrill * 1.2) * 2.6 + tentCol * tentacles * 3.1 + vec3<f32>(0.35, 1.0, 1.15) * plankton * 1.4) * contain * invSteps;\n    }\n\n    let abyssBg = vec3<f32>(0.005, 0.014, 0.032) + bgCol * 0.06;\n    out.radiance = abyssBg + jellyAccum * (0.82 + 0.34 * intensity) + backGlassSpec * 0.38 + vec3<f32>(0.16, 0.85, 1.15) * fres * 0.24;\n    out.shellMix = clarity;\n    return out;\n  }\n  // @VOL_BODY_END\n\n  return out;\n}\n// @VOL_SECTION_END\n\nstruct LabelVfxResult {\n  albedoOverride: vec3<f32>,\n  albedoMix: f32,\n  emissiveAdd: vec3<f32>,\n};\n\nfn evalLabelVfx(\n  vfxMode: i32,\n  numFill: f32,\n  cavityAO: f32,\n  ornMask: f32,\n  chiselLip: f32,\n  lp: vec3<f32>,\n  gravUp: vec3<f32>,\n  fresnel: f32,\n  t: f32,\n  numColor: vec3<f32>,\n  glowColor: vec3<f32>,\n  intensity: f32\n) -> LabelVfxResult {\n  var res: LabelVfxResult;\n  res.albedoOverride = numColor;\n  res.albedoMix = 0.0;\n  res.emissiveAdd = vec3<f32>(0.0);\n\n  let glyphMask = clamp(numFill + ornMask * 0.55, 0.0, 1.0);\n  if (vfxMode <= 0 || (glyphMask + chiselLip) < 0.01) {\n    return res;\n  }\n\n  // Keep Label VFX tightly locked to crisp carved glyphs & bevel lips (zero outer cavity fog!)\n  let boost = clamp(intensity * 0.62, 0.35, 0.95);\n\n  if (vfxMode == 1) {\n    // 1. ARCANE PULSE — clean traveling etheric sheen inside carved strokes\n    let sweep = 0.5 + 0.5 * sin(dot(lp, vec3<f32>(5.5, 4.2, -3.8)) - t * 3.4);\n    let breath = 0.74 + 0.26 * sin(t * 2.2);\n    let magicCol = mix(numColor, glowColor, 0.52);\n    let highlight = mix(magicCol, vec3<f32>(1.0, 0.97, 0.94), pow(sweep, 5.0) * 0.45);\n    res.emissiveAdd = highlight * (numFill * (0.38 + 0.52 * sweep) + ornMask * 0.32 + chiselLip * 0.16) * breath * boost;\n  } else if (vfxMode == 2) {\n    // 2. MOLTEN EMBER — blackbody magma heat gradient inside carved numerals\n    let upCoord = dot(lp, gravUp);\n    let emberNoise = orcFbm2(lp * 7.0 - gravUp * (t * 1.4));\n    let heat = clamp(0.42 + 0.58 * emberNoise - upCoord * 0.22, 0.0, 1.0);\n    let emberCol = blackbody(heat);\n    let flicker = 0.84 + 0.16 * sin(t * 8.5 + lp.x * 12.0);\n    res.albedoOverride = emberCol;\n    res.albedoMix = numFill * 0.58;\n    res.emissiveAdd = emberCol * (numFill * 0.82 + ornMask * 0.32 + chiselLip * 0.18) * flicker * boost;\n  } else if (vfxMode == 3) {\n    // 3. PRISMATIC HOLO — view-reactive iridescent foil shift\n    let phase = fresnel * 6.5 + dot(lp, vec3<f32>(4.2, 3.1, 2.7)) + t * 1.25;\n    let holo = vec3<f32>(0.55) + 0.45 * cos(vec3<f32>(phase) + vec3<f32>(0.0, 2.094, 4.188));\n    let shimmer = 0.75 + 0.25 * sin(dot(lp, vec3<f32>(12.0, -9.0, 7.0)) - t * 3.8);\n    res.albedoOverride = mix(numColor, holo, 0.74);\n    res.albedoMix = glyphMask * 0.82;\n    res.emissiveAdd = holo * (numFill * 0.42 + chiselLip * 0.32 + ornMask * 0.28) * shimmer * boost;\n  } else if (vfxMode == 4) {\n    // 4. LIGHTNING ARC — crisp plasma surges snapping inside glyph channels\n    let nBolt = orcNoise3(lp * 11.0 + vec3<f32>(t * 6.2, -t * 5.0, t * 3.9));\n    let arc = pow(1.0 - smoothstep(0.0, 0.20, abs(nBolt - 0.5)), 2.5);\n    let surge = smoothstep(0.48, 0.95, sin(t * 7.2 + lp.y * 8.0) * 0.5 + 0.5);\n    let boltCol = mix(vec3<f32>(0.32, 0.84, 1.0), vec3<f32>(0.96, 0.99, 1.0), arc);\n    res.emissiveAdd = mix(glowColor, boltCol, 0.75) * (numFill * (0.28 + 1.25 * arc * surge) + chiselLip * 0.45 * arc) * boost;\n  } else if (vfxMode == 5) {\n    // 5. VOID SHIMMER — sleek ultraviolet abyssal pulse strictly inside glyphs\n    let ripple = sin(length(lp.xy) * 14.0 - t * 3.2 + orcFbm2(lp * 4.8) * 4.5) * 0.5 + 0.5;\n    let voidOuter = mix(vec3<f32>(0.58, 0.14, 1.0), glowColor, 0.52);\n    let voidCore = vec3<f32>(0.10, 0.03, 0.22);\n    res.albedoOverride = mix(voidCore, voidOuter, ripple * 0.65);\n    res.albedoMix = numFill * 0.48;\n    res.emissiveAdd = voidOuter * (numFill * (0.34 + 0.62 * ripple) + chiselLip * 0.38 + ornMask * 0.32) * boost;\n  }\n\n  return res;\n}\n\nstruct OrcSurfaceResult {\n  albedo: vec3<f32>,\n  emissive: vec3<f32>,\n  roughDelta: f32,\n  metalDelta: f32,\n  inkGlowWeight: f32,\n  inkMetalHint: f32,\n};\n\nfn evalOrcSurfaceLayer(\n  layerId: i32,\n  lp: vec3<f32>,\n  ln: vec3<f32>,\n  edgeMask: f32,\n  fresnel: f32,\n  t: f32,\n  tint: vec3<f32>,\n  accent: vec3<f32>,\n  glow: vec3<f32>,\n  intensity: f32,\n  params: vec4<f32>\n) -> OrcSurfaceResult {\n  var res: OrcSurfaceResult;\n  res.albedo = tint;\n  res.emissive = vec3<f32>(0.0);\n  res.roughDelta = 0.0;\n  res.metalDelta = 0.0;\n  res.inkGlowWeight = 0.0;\n  res.inkMetalHint = 0.15;\n\n  let p0 = max(params.x, 0.25);\n  let p1 = params.y;\n  let fr = max(fresnel, 0.0001);\n\n  // @SURF_BODY_START\n  if (layerId == 0) {\n    let grain = orcFbm(lp * 5.0);\n    res.albedo = mix(tint, accent, grain * 0.25 + edgeMask * 0.16);\n  } else if (layerId == 1) {\n    let n1 = orcFbm(lp * p0 + vec3<f32>(0.0, t * (0.16 + p1 * 0.35), 0.0));\n    let artery = 1.0 - smoothstep(0.02, 0.14, abs(n1 - 0.5));\n    let pulse = 0.72 + 0.28 * sin(t * 2.1 + lp.y * 3.5);\n    res.albedo = mix(accent * 0.45, tint * 0.72, smoothstep(0.22, 0.85, n1));\n    res.emissive = glow * (artery * 0.52 + pow(fr, 2.4) * 0.25) * pulse * intensity * 0.45;\n    res.inkMetalHint = 0.72;\n    res.inkGlowWeight = 0.22;\n  } else if (layerId == 2) {\n    let vor = orcVoronoi3(lp * p0);\n    let facetEdge = 1.0 - smoothstep(0.015, 0.09, vor.y);\n    let shimmer = 0.5 + 0.5 * sin(t * 1.8 + vor.x * 12.0 + lp.x * 4.0);\n    res.albedo = mix(accent * 0.5, tint * 0.78, smoothstep(0.1, 0.8, vor.x));\n    res.emissive = glow * (facetEdge * 0.68 + pow(fr, 2.2) * 0.42 + shimmer * 0.1) * intensity * 0.5;\n    res.inkMetalHint = 0.62;\n    res.inkGlowWeight = 0.32;\n  } else if (layerId == 3) {\n    let rime = orcFbm(lp * p0 + vec3<f32>(t * 0.04));\n    let frostEdge = smoothstep(0.32, 0.88, edgeMask * 0.72 + rime * 0.45);\n    res.albedo = mix(tint * 0.72, accent * 0.92, frostEdge);\n    res.roughDelta = frostEdge * 0.35;\n    res.emissive = glow * (pow(fr, 2.0) * 0.45 + (1.0 - frostEdge) * 0.14) * intensity * 0.4;\n    res.inkMetalHint = 0.25;\n  } else if (layerId == 4) {\n    let w1 = orcFbm(lp * 3.2 + vec3<f32>(t * 0.35, -t * 0.28, t * 0.22));\n    let w2 = orcFbm(lp * 5.8 - vec3<f32>(t * 0.2, t * 0.4, -t * 0.15));\n    let wisp = smoothstep(0.35, 0.78, w1 * 0.6 + w2 * 0.4 + p0 * 0.18);\n    res.albedo = mix(accent * 0.55, tint * 0.72, wisp);\n    res.emissive = glow * (pow(fr, 1.9) * 0.72 + wisp * 0.25) * intensity * 0.5;\n    res.inkGlowWeight = 0.35;\n  } else if (layerId == 5) {\n    // RUNESTONE — Clean matte carved Norse temple slate with warm mineral strata & crisp hairline face frame (ZERO polka-dots!)\n    let slate = orcFbm(lp * 6.4);\n    let strata = orcFbm2(vec3<f32>(lp.x * 2.8, lp.y * 10.5, lp.z * 2.8));\n    let microPore = orcNoise3(lp * 18.0);\n    let frameLine = 1.0 - smoothstep(0.008, 0.032, abs(edgeMask - 0.40));\n    let bevelWear = smoothstep(0.55, 0.94, edgeMask);\n    let stoneBase = mix(accent * 0.72, tint * 0.96, slate * 0.62 + strata * 0.26 + microPore * 0.12);\n    let warmMineral = mix(stoneBase, vec3<f32>(0.38, 0.34, 0.28), smoothstep(0.62, 0.88, strata) * 0.24);\n    res.albedo = mix(warmMineral, warmMineral * 1.16, bevelWear * 0.28);\n    res.albedo = mix(res.albedo, accent * 0.38, frameLine * 0.72);\n    res.roughDelta = -frameLine * 0.18;\n    let charge = 0.76 + 0.24 * sin(t * 1.7 + lp.y * 2.2);\n    res.emissive = glow * frameLine * charge * intensity * 0.58;\n    res.inkGlowWeight = 0.78;\n  } else if (layerId == 6) {\n    let ripple = sin(lp.x * p0 * 3.5 + orcFbm(lp * 3.0) * 6.0 + t * 0.7) * 0.5 + 0.5;\n    res.albedo = mix(accent * 0.65, tint * 0.85, ripple);\n    res.emissive = glow * (pow(fr, 2.1) * 0.8 + edgeMask * 0.26) * intensity * 0.52;\n    res.inkMetalHint = 0.5;\n  } else if (layerId == 7) {\n    // SHADOW — Smoked translucent obsidian prism framing billowing 3D curl-smoke VFX\n    let smoke = orcFbm2(lp * 3.2 + vec3<f32>(t * 0.22, -t * 0.18, -t * 0.14));\n    res.albedo = mix(vec3<f32>(0.014, 0.018, 0.030), accent * 0.72, smoothstep(0.28, 0.78, smoke));\n    res.emissive = glow * pow(fr, 2.2) * (0.35 + 0.35 * smoke) * intensity * 0.55;\n    res.inkGlowWeight = 0.32;\n  } else if (layerId == 8) {\n    // RUSTED IRON — High-contrast brushed forged gunmetal steel vs broad organic asymmetric matte terracotta rust oxidation\n    let brush = orcNoise3(vec3<f32>(lp.x * 16.0, lp.y * 3.2, lp.z * 16.0));\n    let forge = orcFbm2(lp * 4.5);\n    let rustPatch = orcFbm2(lp * (p0 * 0.46) + vec3<f32>(2.4, -1.7, 3.1));\n    let pitVor = orcVoronoi3(lp * (p0 * 0.62));\n    // Edge corrosion only appears where oxidation patches already reach the bevel (zero uniform orange edge outlines!)\n    let edgeRust = smoothstep(0.58, 0.96, edgeMask) * 0.20 * smoothstep(0.34, 0.74, rustPatch);\n    let rustField = rustPatch * 0.74 + (1.0 - pitVor.x) * 0.26 + edgeRust;\n    let rustMask = smoothstep(0.49, 0.65, rustField);\n    let steelCol = mix(vec3<f32>(0.24, 0.27, 0.32), vec3<f32>(0.54, 0.58, 0.64), brush * 0.42 + forge * 0.58);\n    let rustCol = mix(vec3<f32>(0.32, 0.10, 0.03), vec3<f32>(0.74, 0.27, 0.06), orcFbm2(lp * 7.5));\n    res.albedo = mix(steelCol, rustCol, rustMask);\n    res.metalDelta = mix(0.06, -0.94, rustMask);\n    res.roughDelta = mix(-0.04, 0.70, rustMask);\n    res.inkMetalHint = 0.18;\n  } else if (layerId == 9) {\n    // MAGMA — ~85% realistic dark porous matte volcanic basalt + sparse deep recessed ember fissures (APPROVED)\n    let vor = evalMagmaBasalt(lp, p0, t);\n    let crackW = mix(0.022, 0.048, clamp(p1, 0.0, 1.0));\n    let crack = 1.0 - smoothstep(0.006, crackW, vor.y);\n    let hotCore = 1.0 - smoothstep(0.002, crackW * 0.42, vor.y);\n    let basalt = orcFbm(lp * 7.5);\n    let pores = orcNoise3(lp * 14.0);\n    let charCol = mix(vec3<f32>(0.024, 0.022, 0.024), mix(accent * 0.42, tint * 0.68, basalt), 0.78);\n    res.albedo = mix(charCol, charCol * 1.32, pores * 0.28 + smoothstep(0.62, 1.0, edgeMask) * 0.14);\n    res.roughDelta = mix(0.06, -0.32, crack);\n    let flow = 0.76 + 0.24 * sin(t * 1.5 + vor.x * 8.0 + lp.y * 2.5);\n    let lavaTemp = clamp(0.16 + hotCore * 0.56 * flow, 0.0, 0.74);\n    res.emissive = blackbody(lavaTemp) * crack * (0.62 + 0.28 * intensity);\n    res.inkGlowWeight = 0.52;\n  } else if (layerId == 10) {\n    // GILDED — Pure solid satin-brushed 24k royal bullion gold with subtle antique-bronze bevel patina (ZERO blotchy UV artifacts!)\n    let satinBrush = orcNoise3(vec3<f32>(lp.x * 24.0, lp.y * 5.0, lp.z * 24.0));\n    let castHammer = orcFbm2(lp * (p0 * 1.2));\n    let patinaMask = smoothstep(0.42, 0.85, edgeMask) * 0.26 + (1.0 - castHammer) * 0.14;\n    let pureGold = mix(vec3<f32>(0.90, 0.68, 0.22), vec3<f32>(1.04, 0.86, 0.42), satinBrush * 0.45 + castHammer * 0.55);\n    let antiqueBronze = mix(accent * 1.15, vec3<f32>(0.48, 0.30, 0.08), 0.55);\n    res.albedo = mix(pureGold, antiqueBronze, clamp(patinaMask, 0.0, 0.42));\n    res.metalDelta = 0.02;\n    res.roughDelta = (satinBrush - 0.5) * 0.05 + patinaMask * 0.08;\n    res.emissive = glow * pow(fr, 3.2) * 0.10 * intensity;\n    res.inkMetalHint = 0.08;\n  } else if (layerId == 11) {\n    // GILDED CLOCKWORK — Clean brushed champagne-brass horological watch bezel\n    let brush = orcNoise3(vec3<f32>(lp.x * 28.0, lp.y * 5.0, lp.z * 28.0));\n    let bezelGold = mix(vec3<f32>(0.42, 0.30, 0.12), tint * 1.08, 0.48 + 0.52 * brush);\n    let darkBezel = mix(vec3<f32>(0.08, 0.09, 0.11), bezelGold, smoothstep(0.46, 0.78, edgeMask));\n    res.albedo = darkBezel;\n    res.roughDelta = (brush - 0.5) * 0.10;\n    res.emissive = glow * smoothstep(0.68, 0.98, edgeMask) * fr * 0.16 * intensity;\n    res.inkMetalHint = 0.88;\n  } else if (layerId == 12) {\n    // NECROTIC OOZE — Crystal-clear glass vial rim with subtle emerald reflection\n    let oil = orcFbm2(lp * p0 + vec3<f32>(0.0, -t * 0.18, 0.0));\n    res.albedo = mix(vec3<f32>(0.04, 0.12, 0.06), tint * 0.92, 0.35 + 0.55 * oil);\n    res.emissive = glow * pow(fr, 2.8) * 0.24 * intensity;\n    res.inkGlowWeight = 0.35;\n  } else if (layerId == 13) {\n    // ABYSSAL VOID — Deep midnight-indigo cosmic glass shell framing the 3D dice constellation\n    let cosmic = orcFbm2(lp * 4.5 + vec3<f32>(t * 0.05, 0.0, -t * 0.05));\n    res.albedo = mix(tint, accent * 0.75, cosmic * 0.45 + edgeMask * 0.25);\n    res.emissive = glow * (pow(fr, 2.8) * 0.32 + smoothstep(0.76, 1.0, edgeMask) * 0.16) * intensity * 0.55;\n    res.inkGlowWeight = 0.48;\n  } else if (layerId == 14) {\n    // ANTIQUE BONE — High-contrast bleached skeletal ivory vs deep dark-umber marrow patina + crisp branching Voronoi fractures!\n    let grain = orcFbm2(vec3<f32>(lp.x * 4.2, lp.y * (p0 * 1.15), lp.z * 4.2));\n    let marrowPore = smoothstep(0.68, 0.90, orcNoise3(lp * 22.0));\n    let jointPatina = smoothstep(0.44, 0.92, edgeMask) * (0.52 + 0.48 * orcFbm2(lp * 5.2));\n    // Crisp dark branching Voronoi skeletal stress cracks\n    let vorC = orcVoronoi3(lp * (p0 * 0.58) + vec3<f32>(1.4, -2.2, 0.9));\n    let crackGate = smoothstep(0.38, 0.72, orcFbm2(lp * 2.2 + vec3<f32>(3.7, 1.1, -2.4)));\n    let fracture = (1.0 - smoothstep(0.008, 0.042, vorC.y)) * crackGate;\n    let ivory = mix(vec3<f32>(0.86, 0.80, 0.67), vec3<f32>(0.97, 0.94, 0.85), grain * 0.78 + 0.22);\n    let umber = mix(vec3<f32>(0.24, 0.16, 0.09), accent * 0.88, 0.45);\n    var col = mix(ivory, umber, clamp(jointPatina * 0.72 + marrowPore * 0.24, 0.0, 0.82));\n    col = mix(col, vec3<f32>(0.11, 0.07, 0.04), fracture * 0.88);\n    res.albedo = col;\n    res.roughDelta = fracture * 0.18 + jointPatina * 0.12 + marrowPore * 0.10;\n    res.inkMetalHint = 0.04;\n  } else if (layerId == 15) {\n    // FOREST FUNGAL — Bold dark mossy bark + lush emerald moss + glowing turquoise toadstool caps & luminous cyan mycelium!\n    let fg = evalFungalSurface(lp, ln, p0);\n    let capBody = fg.x;\n    let gillsSpot = fg.y;\n    let moss = fg.z;\n    let myc = fg.w;\n    let barkN = orcFbm2(lp * 8.5);\n    let barkCol = mix(vec3<f32>(0.08, 0.06, 0.045), tint * 0.95, barkN);\n    let mossCol = mix(vec3<f32>(0.06, 0.22, 0.08), vec3<f32>(0.14, 0.38, 0.14), orcNoise3(lp * 14.0));\n    let capCol = mix(vec3<f32>(0.06, 0.56, 0.58), vec3<f32>(0.32, 0.96, 0.90), clamp(capBody + gillsSpot * 0.4, 0.0, 1.0));\n    var col = mix(barkCol, mossCol, moss * 0.88);\n    col = mix(col, vec3<f32>(0.03, 0.20, 0.22), clamp(gillsSpot, 0.0, 1.0) * 0.55);\n    col = mix(col, capCol, clamp(capBody * 0.95, 0.0, 1.0));\n    res.albedo = col;\n    res.roughDelta = mix(0.06, -0.24, capBody);\n    let breathe = 0.76 + 0.24 * sin(t * 1.9 + lp.y * 3.0);\n    res.emissive = mix(glow, vec3<f32>(0.18, 0.96, 0.92), 0.5) * (capBody * 0.62 + myc * 0.95) * breathe * intensity * 0.82;\n    res.inkGlowWeight = 0.55;\n  } else if (layerId == 16) {\n    // CORRUPTED WOOD — Seamless 3D gnarled dark oak rings + organic elongated violet-glowing bark fissures!\n    let wg = evalWoodGrain(lp, ln, p0);\n    let rings = wg.x;\n    let fiber = wg.y;\n    let crack = wg.z;\n    let darkOak = mix(vec3<f32>(0.065, 0.042, 0.026), mix(tint * 1.15, vec3<f32>(0.26, 0.17, 0.10), 0.45), rings * 0.72 + fiber * 0.28);\n    res.albedo = mix(darkOak, accent * 0.58, crack * 0.85);\n    res.roughDelta = mix(0.04, -0.26, crack);\n    let seep = 0.78 + 0.22 * sin(t * 2.1 + lp.y * 3.6);\n    res.emissive = glow * crack * seep * intensity * 1.08;\n    res.inkGlowWeight = 0.52;\n  } else if (layerId == 17) {\n    let starPos = lp * (p0 * 2.2) + ln * (p1 * 0.6);\n    let nNeb = orcFbm(lp * 2.8 + vec3<f32>(t * 0.08, -t * 0.05, 0.0));\n    let cellId = floor(starPos);\n    let cellF = fract(starPos) - vec3<f32>(0.5);\n    let rnd = orcHash33(cellId);\n    let starD = length(cellF - (rnd - vec3<f32>(0.5)) * 0.55);\n    let twinkle = 0.55 + 0.45 * sin(t * 3.5 + rnd.x * 24.0);\n    let star = (1.0 - smoothstep(0.04, 0.14, starD)) * step(0.68, rnd.z) * twinkle;\n    res.albedo = mix(tint, accent, nNeb);\n    res.emissive = (accent * nNeb * 0.55 + glow * (star * 2.3 + fr * 0.6)) * intensity * 0.78;\n    res.inkMetalHint = 0.88;\n  } else if (layerId == 18) {\n    let vor = orcVoronoi3(lp * p0);\n    let seam = 1.0 - smoothstep(0.015, max(0.05, p1 * 0.32), vor.y);\n    let flake = orcFbm(lp * 10.0);\n    res.albedo = mix(mix(tint, accent, flake * 0.35), glow, seam);\n    res.roughDelta = -seam * 0.16;\n    res.metalDelta = seam * 0.55;\n    res.emissive = glow * (seam * 0.48 + edgeMask * 0.08) * intensity;\n    res.inkMetalHint = 0.92;\n  } else if (layerId == 19) {\n    // OPAL PRISM — Precious Australian crystal-black opal with vivid 3D cellular silica diffraction fire blazing on the TOP face!\n    let warp = vec3<f32>(orcFbm2(lp * 2.4), orcFbm2(lp * 2.4 + vec3<f32>(3.7, 1.2, 2.9)), orcFbm2(lp * 2.4 + vec3<f32>(1.1, 4.8, 2.3))) - vec3<f32>(0.5);\n    let q = lp * (p0 * 0.88) + warp * 0.85;\n    let cellId = floor(q);\n    let cellHash = orcHash33(cellId);\n    let vor = orcVoronoi3(q);\n    // Broad overlapping organic diffraction flakes (zero dark web lines!)\n    let flake = (1.0 - smoothstep(0.16, 0.66, vor.x)) * (0.58 + 0.42 * smoothstep(0.20, 0.74, orcFbm2(lp * 3.8 + vec3<f32>(0.0, t * 0.14, 0.0))));\n    let phase = cellHash.x * 6.28318 + dot(lp, vec3<f32>(2.4, 3.1, 1.9)) + fr * 4.2 + t * 0.42;\n    let rawFire = vec3<f32>(0.50) + 0.50 * cos(vec3<f32>(phase) + vec3<f32>(0.0, 2.094, 4.188));\n    let opalFire = clamp((rawFire - vec3<f32>(0.18)) * 1.35, vec3<f32>(0.0), vec3<f32>(1.0));\n    let opalBody = mix(tint * 0.72, vec3<f32>(0.26, 0.38, 0.52), 0.30 + fr * 0.24);\n    let playStrength = clamp(flake * (0.78 + 0.22 * p1), 0.0, 1.0);\n    res.albedo = mix(opalBody, opalFire * 1.10, playStrength * 0.88);\n    res.emissive = opalFire * (playStrength * 0.86 + pow(fr, 2.2) * 0.26) * intensity * 0.78;\n    res.inkMetalHint = 0.24;\n  } else if (layerId == 20 || layerId == 40) {\n    // LIQUID MERCURY & NEON QUICKSILVER — Ultra-reflective mirror-chrome quicksilver with animated fluid wave sheen!\n    let w1 = sin(lp.x * p0 * 2.1 + lp.z * p0 * 1.5 - t * 2.4) * 0.5 + 0.5;\n    let w2 = cos(lp.y * p0 * 1.8 - lp.x * p0 * 1.4 + t * 1.9) * 0.5 + 0.5;\n    let flow = mix(w1, w2, 0.5);\n    res.albedo = mix(vec3<f32>(0.78, 0.83, 0.90), vec3<f32>(0.97, 0.98, 1.0), 0.55 + 0.45 * flow);\n    res.roughDelta = -0.015 + (1.0 - flow) * 0.022;\n    res.metalDelta = 0.0;\n    res.emissive = select(vec3<f32>(0.0), glow * pow(fr, 3.0) * 0.18 * intensity, layerId == 40);\n    res.inkMetalHint = select(0.06, 0.45, layerId == 40);\n    res.inkGlowWeight = select(0.0, 0.52, layerId == 40);\n  } else if (layerId == 21) {\n    let cloud = orcFbm(lp * p0 + vec3<f32>(0.4, -0.2, 0.7));\n    let vein = 1.0 - smoothstep(0.03, 0.16, abs(orcFbm(lp * (p0 * 1.5)) - 0.52));\n    let paleJade = mix(tint, vec3<f32>(0.74, 0.93, 0.82), 0.55);\n    res.albedo = mix(accent, mix(tint, paleJade, vein * 0.65), 0.35 + 0.65 * cloud);\n    res.roughDelta = vein * 0.08;\n    res.emissive = glow * (pow(fr, 1.8) * 0.52 + (1.0 - cloud) * 0.16) * p1 * intensity;\n    res.inkMetalHint = 0.88;\n  } else if (layerId == 22) {\n    let warp = orcFbm(lp * 3.2) * 1.65;\n    let bands = sin((lp.x * 2.2 + lp.y * 1.5 + lp.z * 1.8 + warp) * p0) * 0.5 + 0.5;\n    let sharpBand = smoothstep(0.22, 0.78, bands);\n    res.albedo = mix(accent, tint, mix(0.25, 1.0, sharpBand * p1 + (1.0 - p1) * 0.5));\n    res.roughDelta = (1.0 - sharpBand) * 0.18;\n    res.metalDelta = (sharpBand - 0.5) * 0.14;\n    res.emissive = glow * pow(fr, 2.5) * 0.35 * intensity;\n    res.inkMetalHint = 0.82;\n  } else if (layerId == 23) {\n    let polyp = orcVoronoi3(lp * p0);\n    let ring = smoothstep(0.18, 0.42, polyp.x) * (1.0 - smoothstep(0.42, 0.62, polyp.x));\n    let rock = orcFbm(lp * 7.0);\n    let pulse = 0.62 + 0.38 * sin(t * 2.2 + polyp.x * 9.0 + lp.y * 4.0);\n    let cyanTint = vec3<f32>(0.12, 0.92, 0.88);\n    let coralCol = mix(glow, cyanTint, smoothstep(0.35, 0.72, rock));\n    res.albedo = mix(accent, tint, rock * 0.85);\n    res.roughDelta = -ring * 0.35;\n    res.emissive = coralCol * (ring * 1.1 + pow(fr, 2.4) * 0.3) * pulse * p1 * intensity;\n    res.inkGlowWeight = 0.72;\n  } else if (layerId == 24) {\n    let depthN = orcFbm(lp * p0 + vec3<f32>(0.0, t * 0.04, 0.0));\n    let incl = orcVoronoi3(lp * (p0 * 1.4));\n    let fleck = 1.0 - smoothstep(0.05, 0.18, incl.x);\n    res.albedo = mix(accent * 0.6, tint * 0.92, smoothstep(0.18, 0.85, depthN)) * (1.0 - fleck * 0.65);\n    res.emissive = glow * (pow(max(1.0 - fr, 0.001), 1.4) * 0.35 + depthN * 0.25 + fr * 0.32) * (1.0 - fleck * 0.75) * p1 * intensity;\n    res.inkMetalHint = 0.65;\n  } else if (layerId == 25) {\n    let swirl = orcFbm(lp * p0 + vec3<f32>(orcFbm(lp * 2.1)));\n    let cobaltBand = smoothstep(0.56, 0.78, swirl);\n    let craze = orcVoronoi3(lp * (p0 * 1.9));\n    let crackle = (1.0 - smoothstep(0.01, 0.05, craze.y)) * p1;\n    res.albedo = mix(tint, accent, cobaltBand * 0.85);\n    res.albedo = mix(res.albedo, accent * 0.55, crackle * 0.42);\n    res.roughDelta = crackle * 0.24;\n    res.inkMetalHint = 0.1;\n  } else if (layerId == 26) {\n    let g = abs(fract(lp * (p0 * 0.55) + vec3<f32>(0.5)) - vec3<f32>(0.5));\n    let traceX = 1.0 - smoothstep(0.015, 0.042, min(g.x, g.y));\n    let traceZ = 1.0 - smoothstep(0.015, 0.042, min(g.y, g.z));\n    let trace = max(traceX, traceZ) * smoothstep(0.36, 0.64, orcFbm(lp * 2.4));\n    let packet = 0.55 + 0.45 * sin((lp.x + lp.y + lp.z) * 10.0 - t * (3.5 + p1 * 3.0));\n    let carbon = orcFbm(lp * 12.0);\n    res.albedo = mix(accent, tint, 0.4 + 0.6 * carbon);\n    res.roughDelta = -trace * 0.25;\n    res.emissive = glow * (trace * (0.65 + 0.75 * packet) + edgeMask * 0.12) * intensity * 0.8;\n    res.inkGlowWeight = 0.82;\n  } else if (layerId == 27) {\n    let w = orcFbm(lp * p0) * 2.4;\n    let v1 = abs(sin((lp.x * 1.9 + lp.y * 1.1 + w) * 2.2));\n    let slateVein = 1.0 - smoothstep(0.02, 0.22, v1);\n    let v2 = abs(sin((lp.z * 2.3 - lp.y * 1.4 + w * 1.2) * 2.6));\n    let crimsonVein = (1.0 - smoothstep(0.01, 0.12, v2)) * p1;\n    res.albedo = mix(tint, tint * 0.68, slateVein * 0.42);\n    res.albedo = mix(res.albedo, accent, crimsonVein * 0.92);\n    res.roughDelta = crimsonVein * 0.08;\n    res.inkMetalHint = 0.15;\n  } else if (layerId == 28) {\n    let flame = orcFbm(lp * p0 + vec3<f32>(0.0, t * 0.45, t * 0.25));\n    let corona = pow(fr, 1.55) * (0.65 + 0.55 * flame);\n    res.albedo = mix(tint, accent, flame * 0.45 + edgeMask * 0.2);\n    let plasma = mix(glow, vec3<f32>(1.0, 0.9, 0.52), smoothstep(0.45, 0.92, corona));\n    res.emissive = plasma * (corona * 1.35 + edgeMask * 0.24 * flame) * p1 * intensity;\n    res.inkGlowWeight = 0.55;\n    res.inkMetalHint = 0.85;\n  } else if (layerId == 29) {\n    // 29. EYE OF SAURON — Mordor forged obsidian frame + subtle fiery Black Speech bevel rim\n    let forge = orcFbm2(lp * 11.0);\n    let rimFire = smoothstep(0.72, 0.99, edgeMask) * (0.55 + 0.45 * sin(t * 3.0 + lp.y * 8.0 + forge * 6.0));\n    res.albedo = mix(accent * 0.28, tint * 0.52, forge * 0.75 + edgeMask * 0.25);\n    res.roughDelta = (1.0 - edgeMask) * 0.10;\n    res.emissive = blackbody(0.38 + 0.34 * rimFire) * rimFire * 0.58 * intensity;\n    res.inkGlowWeight = 0.62;\n    res.inkMetalHint = 0.78;\n  } else if (layerId == 30) {\n    // 30. SINGULARITY (BLACK HOLE) — Deep-space dark optical prism with golden photon rim\n    let dust = orcFbm2(lp * 7.5 + vec3<f32>(t * 0.08, 0.0, -t * 0.06));\n    res.albedo = mix(accent * 0.4, tint * 0.75, dust * 0.6 + edgeMask * 0.3);\n    res.emissive = glow * (smoothstep(0.76, 1.0, edgeMask) * 0.42 + pow(fr, 2.8) * 0.35) * intensity;\n    res.inkMetalHint = 0.85;\n    res.inkGlowWeight = 0.38;\n  } else if (layerId == 31) {\n    // 31. TEMPEST BOTTLE (STORM CORE) — 100% seamless smoked storm-glass (ZERO bevel-only teal streaks!)\n    res.albedo = mix(accent * 0.55, tint * 0.78, 0.48);\n    res.emissive = glow * pow(fr, 2.6) * 0.16 * intensity;\n    res.inkGlowWeight = 0.48;\n    res.inkMetalHint = 0.42;\n  } else if (layerId == 32) {\n    // 32. DRAGON HEART — Sleek smoked volcanic obsidian glass shell framing the beating 3D Dragon Heart!\n    res.albedo = mix(accent * 0.45, tint * 0.78, 0.52);\n    res.emissive = glow * pow(fr, 2.8) * 0.22 * intensity;\n    res.inkGlowWeight = 0.48;\n    res.inkMetalHint = 0.78;\n  } else if (layerId == 33) {\n    // 33. MANA ELIXIR — Crystal-clear watery cobalt alchemy glass\n    let rim = smoothstep(0.68, 0.98, edgeMask);\n    res.albedo = mix(accent * 0.45, tint * 0.85, 0.55 + rim * 0.35);\n    res.emissive = glow * (pow(fr, 2.6) * 0.38 + rim * 0.22) * intensity;\n    res.inkGlowWeight = 0.35;\n    res.inkMetalHint = 0.65;\n  } else if (layerId == 34) {\n    // 34. VENOM VIAL — Heavy syrupy neon-acid alchemy glass\n    let rim = smoothstep(0.66, 0.98, edgeMask);\n    let toxin = orcFbm2(lp * 4.5 - vec3<f32>(0.0, t * 0.25, 0.0));\n    res.albedo = mix(accent * 0.42, tint * 0.75, 0.45 + toxin * 0.35);\n    res.emissive = glow * (pow(fr, 2.3) * 0.44 + rim * 0.28) * intensity;\n    res.inkGlowWeight = 0.55;\n    res.inkMetalHint = 0.32;\n  } else if (layerId == 35) {\n    // 35. FAEWILD SPORE — Luminous emerald-teal mist glass (APPROVED — untouched!)\n    let moss = orcFbm(lp * 5.0);\n    let myc = orcVoronoi3(lp * p0);\n    let web = 1.0 - smoothstep(0.02, 0.11, myc.y);\n    let breathe = 0.68 + 0.32 * sin(t * 1.9 + lp.x * 3.0);\n    res.albedo = mix(accent, tint, moss);\n    res.emissive = glow * (web * 0.88 + pow(fr, 2.3) * 0.25) * breathe * intensity * 0.85;\n    res.inkGlowWeight = 0.58;\n  } else if (layerId == 36 || layerId == 41) {\n    // 36. WIDOW SILK & 41. WIDOW SILK: BLOOD SIGIL — Smoked midnight obsidian glass shell\n    let silk = orcFbm2(lp * 7.5);\n    res.albedo = mix(accent * 0.55, tint * 0.85, silk * 0.45 + 0.25);\n    res.emissive = glow * pow(fr, 2.8) * 0.24 * intensity;\n    res.inkMetalHint = select(0.75, 0.55, layerId == 41);\n    res.inkGlowWeight = select(0.28, 0.52, layerId == 41);\n  } else if (layerId == 37) {\n    // 37. BLACK DICE — Preserved sleek light-eating obsidian stealth die with crisp silver eclipse rim\n    let smoke = orcFbm(lp * (2.6 + p0 * 0.25) + vec3<f32>(t * 0.18, t * 0.24, -t * 0.16));\n    res.albedo = mix(vec3<f32>(0.008, 0.009, 0.012), accent * 0.42, smoothstep(0.32, 0.82, smoke));\n    res.roughDelta = 0.12;\n    res.emissive = glow * pow(fr, 3.0) * (0.28 + 0.24 * smoke) * intensity * 0.45;\n    res.inkGlowWeight = 0.18;\n  } else if (layerId == 38) {\n    // 38. CLOCKWORK ATELIER — Satin rose-gold horological watch bezel framing the dual-depth tourbillon\n    let brush = orcNoise3(vec3<f32>(lp.x * 28.0, lp.y * 5.0, lp.z * 28.0));\n    let roseGold = mix(vec3<f32>(0.48, 0.28, 0.18), tint * 1.12, 0.48 + 0.52 * brush);\n    res.albedo = mix(vec3<f32>(0.05, 0.07, 0.13), roseGold, smoothstep(0.46, 0.78, edgeMask));\n    res.roughDelta = (brush - 0.5) * 0.08;\n    res.emissive = glow * smoothstep(0.68, 0.98, edgeMask) * fr * 0.14 * intensity;\n    res.inkMetalHint = 0.90;\n  } else if (layerId == 39) {\n    // 39. ABYSSAL VEIL — Whisper-calm deep twilight crystal shell for subtle constellation variant\n    res.albedo = mix(tint, accent * 0.78, 0.45);\n    res.emissive = glow * pow(fr, 3.0) * 0.18 * intensity;\n    res.inkGlowWeight = 0.24;\n  } else if (layerId == 42 || layerId == 43 || layerId == 44 || layerId == 45 || layerId == 46) {\n    // 42..46. NEW VOLUMETRIC CRYSTAL SHELLS (Deep Space, Sakura, Aurora, Phoenix, Jellyfish) — 100% seamless optical crystal!\n    res.albedo = mix(accent * 0.55, tint * 0.85, 0.50);\n    res.emissive = glow * pow(fr, 2.6) * 0.22 * intensity;\n    res.inkGlowWeight = 0.42;\n    res.inkMetalHint = 0.55;\n  } else if (layerId == 47) {\n    // 47. CATHEDRAL GLASS — Deep Gothic forged iron lead-came lattice framing rich translucent ruby, sapphire, emerald & antique-gold stained glass!\n    let vor = orcVoronoi3(lp * (p0 * 0.92));\n    let leadCame = 1.0 - smoothstep(0.032, 0.094, vor.y);\n    let paneShadow = smoothstep(0.06, 0.30, vor.y);\n    let cellId = floor(lp * (p0 * 0.92) - vec3<f32>(0.5));\n    let h = orcHash33(cellId + vec3<f32>(floor(vor.x * 3.0)));\n    // Authentic rich Gothic cathedral jewel palette (deep saturated glass, never neon pastel)\n    let ruby = vec3<f32>(0.56, 0.04, 0.09);\n    let sapphire = vec3<f32>(0.05, 0.15, 0.60);\n    let emerald = vec3<f32>(0.04, 0.42, 0.18);\n    let amber = vec3<f32>(0.68, 0.38, 0.04);\n    let paneA = mix(ruby, sapphire, step(0.5, h.x));\n    let paneB = mix(emerald, amber, step(0.5, h.y));\n    let jewelPane = mix(paneA, paneB, step(0.5, h.z));\n    let glassRipple = (0.62 + 0.38 * orcFbm2(lp * 9.0)) * (0.42 + 0.58 * paneShadow);\n    let leadCol = vec3<f32>(0.035, 0.038, 0.048);\n    res.albedo = mix(jewelPane * glassRipple, leadCol, leadCame);\n    res.metalDelta = mix(-0.22, 0.68, leadCame);\n    res.roughDelta = mix(-0.04, 0.44, leadCame);\n    // Warm sunlit backlight concentrated toward pane centers, leaving forged iron mullions pitch-dark\n    res.emissive = jewelPane * (1.0 - leadCame) * (0.14 + 0.46 * paneShadow + pow(fr, 2.4) * 0.18) * intensity * 0.62;\n    res.inkMetalHint = 0.72;\n    res.inkGlowWeight = 0.22;\n  }\n  // @SURF_BODY_END\n\n  return res;\n}\n\n// @RELIEF_FN_START\n// Procedural 3D surface heightfield for physical normal-map relief on matte, carved, & liquid-metal materials\nfn evalSurfaceHeight(layerId: i32, lp: vec3<f32>, ln: vec3<f32>, p0: f32, t: f32) -> f32 {\n  // @RELIEF_BODY_START\n  if (layerId == 9) {\n    let v = evalMagmaBasalt(lp, p0, 0.0);\n    return smoothstep(0.008, 0.095, v.y) * 0.72 + orcFbm2(lp * 7.5) * 0.28;\n  } else if (layerId == 5) {\n    return orcFbm2(vec3<f32>(lp.x * 4.5, lp.y * 9.5, lp.z * 4.5)) * 0.75 + orcNoise3(lp * 11.0) * 0.25;\n  } else if (layerId == 8) {\n    let rustPatch = orcFbm2(lp * (p0 * 0.52) + vec3<f32>(2.4, -1.7, 3.1));\n    let pit = orcVoronoi3(lp * (p0 * 0.65)).x;\n    return rustPatch * 0.60 + pit * 0.40;\n  } else if (layerId == 10) {\n    return orcFbm2(lp * (p0 * 1.2)) * 0.35 + orcNoise3(vec3<f32>(lp.x * 24.0, lp.y * 5.0, lp.z * 24.0)) * 0.12;\n  } else if (layerId == 14) {\n    let vorC = orcVoronoi3(lp * (p0 * 0.58) + vec3<f32>(1.4, -2.2, 0.9));\n    let crack = 1.0 - smoothstep(0.008, 0.042, vorC.y);\n    return orcFbm2(vec3<f32>(lp.x * 4.2, lp.y * 10.0, lp.z * 4.2)) * 0.68 - crack * 0.65;\n  } else if (layerId == 15) {\n    let fg = evalFungalSurface(lp, ln, p0);\n    return fg.x * 0.82 + fg.z * 0.24 - fg.w * 0.22;\n  } else if (layerId == 16) {\n    let wg = evalWoodGrain(lp, ln, p0);\n    return wg.x * 0.42 + wg.y * 0.26 - wg.z * 0.75;\n  } else if (layerId == 20 || layerId == 40) {\n    let w1 = sin(lp.x * p0 * 2.2 + lp.z * p0 * 1.8 - t * 2.2);\n    let w2 = cos(lp.y * p0 * 1.9 - lp.z * p0 * 1.6 + t * 1.7);\n    let w3 = sin((lp.x - lp.y) * p0 * 2.7 + t * 2.5) * 0.45;\n    return (w1 + w2 + w3) * 0.20;\n  } else if (layerId == 29) {\n    return orcFbm2(lp * 8.0) * 0.32;\n  } else if (layerId == 47) {\n    let vor = orcVoronoi3(lp * (p0 * 0.92));\n    return (1.0 - smoothstep(0.024, 0.078, vor.y)) * 0.72 + orcFbm2(lp * 8.0) * 0.14;\n  }\n  // @RELIEF_BODY_END\n  return 0.0;\n}\n\nfn surfaceReliefStrength(layerId: i32) -> f32 {\n  if (layerId == 9) { return 0.32; }\n  if (layerId == 15) { return 0.28; }\n  if (layerId == 16) { return 0.24; }\n  if (layerId == 8 || layerId == 47) { return 0.22; }\n  if (layerId == 5 || layerId == 14) { return 0.18; }\n  if (layerId == 20 || layerId == 40) { return 0.16; }\n  if (layerId == 29) { return 0.08; }\n  if (layerId == 10) { return 0.05; }\n  return 0.0;\n}\n// @RELIEF_FN_END\n\nfn evalLightGGX(\n  N: vec3<f32>,\n  V: vec3<f32>,\n  L: vec3<f32>,\n  radiance: vec3<f32>,\n  albedo: vec3<f32>,\n  metalness: f32,\n  roughness: f32,\n  clearcoat: f32\n) -> vec3<f32> {\n  let NdotL = max(dot(N, L), 0.0);\n  if (NdotL <= 0.0) { return vec3<f32>(0.0); }\n  let NdotV = max(dot(N, V), 0.001);\n  let H = normalize(V + L);\n  let NdotH = max(dot(N, H), 0.0);\n  let VdotH = max(dot(V, H), 0.0);\n\n  let a = roughness * roughness;\n  let a2 = max(a * a, 0.0004);\n  let denom = NdotH * NdotH * (a2 - 1.0) + 1.0;\n  let D = a2 / (3.14159265 * denom * denom);\n\n  let k = (roughness + 1.0) * (roughness + 1.0) * 0.125;\n  let Gv = NdotV / (NdotV * (1.0 - k) + k);\n  let Gl = NdotL / (NdotL * (1.0 - k) + k);\n  let G = Gv * Gl;\n\n  let F0 = mix(vec3<f32>(0.04), albedo, metalness);\n  let F = F0 + (vec3<f32>(1.0) - F0) * pow(clamp(1.0 - VdotH, 0.0, 1.0), 5.0);\n\n  let spec = (D * G * F) / max(4.0 * NdotV * NdotL, 0.001);\n  let kD = (vec3<f32>(1.0) - F) * (1.0 - metalness);\n  var out = (kD * albedo * 0.31830989 + spec) * radiance * NdotL;\n\n  if (clearcoat > 0.01) {\n    let ccRough = max(0.08, roughness * 0.45);\n    let ca2 = ccRough * ccRough * ccRough * ccRough;\n    let cd = NdotH * NdotH * (ca2 - 1.0) + 1.0;\n    let cD = ca2 / (3.14159265 * cd * cd);\n    let cF = 0.04 + 0.96 * pow(clamp(1.0 - VdotH, 0.0, 1.0), 5.0);\n    out = out + vec3<f32>(cD * cF * 0.32 * clearcoat) * radiance * NdotL;\n  }\n  return out;\n}\n\nfn acesToneMap(x: vec3<f32>) -> vec3<f32> {\n  let a = 2.51;\n  let b = 0.03;\n  let c = 2.43;\n  let d = 0.59;\n  let e = 0.14;\n  return clamp((x * (a * x + vec3<f32>(b))) / (x * (c * x + vec3<f32>(d)) + vec3<f32>(e)), vec3<f32>(0.0), vec3<f32>(1.0));\n}\n\n@fragment\nfn fs_main(in: VertexOut) -> @location(0) vec4<f32> {\n  let decal = textureSample(decalTex, decalSampler, in.uv);\n  let nMap = textureSample(normalTex, decalSampler, in.uv).xyz * 2.0 - vec3<f32>(1.0);\n\n  let camDelta = scene.cameraPosTime.xyz - in.worldPos;\n  let camDist = length(camDelta);\n  let V = camDelta / max(camDist, 0.0001);\n  let baseQuality = i32(scene.bgExposure.z + 0.5);\n  let qualityTier = select(select(max(baseQuality - 1i, 0i), baseQuality, camDist < 13.5), 0i, camDist > 21.0);\n  let m3 = mat3x3<f32>(die.model[0].xyz, die.model[1].xyz, die.model[2].xyz);\n  let edgeSoft = clamp(die.params.w, 0.0, 1.0);\n  let edgeBlend = smoothstep(0.42, 1.0, in.edgeMask) * edgeSoft * 0.62;\n  let locRadN = normalize(in.localPos + vec3<f32>(0.0001));\n  let locN = normalize(mix(normalize(in.localNormal), locRadN, edgeBlend));\n  let geoN = normalize(mix(normalize(in.worldNormal), normalize(m3 * locRadN), edgeBlend));\n  let T = normalize(in.worldTangent.xyz - geoN * dot(geoN, in.worldTangent.xyz));\n  let B = cross(geoN, T) * in.worldTangent.w;\n\n  let numDepth = die.numColorDepth.a;\n  // Strictly isolate face decals/carving from bevel edges so bevels NEVER bleed UV edges!\n  let faceMask = 1.0 - smoothstep(0.46, 0.52, in.edgeMask);\n  let nScale = 0.95 * numDepth * faceMask;\n  var N = normalize(T * (nMap.x * nScale) + B * (nMap.y * nScale) + geoN * max(nMap.z, 0.1));\n\n  let layerId = i32(die.accentLayer.a + 0.5);\n  let inkFinish = i32(die.glowFinish.a + 0.5);\n  let interiorMode = i32(die.interiorCtrl.x + 0.5);\n  let labelVfxMode = i32(die.localGravity.w + 0.5);\n  let t = scene.cameraPosTime.w;\n\n  let numFill = smoothstep(0.18, 0.72, decal.r) * faceMask;\n  let cavityAO = decal.g * faceMask;\n  let ornMask = smoothstep(0.2, 0.75, decal.b) * faceMask * (1.0 - numFill);\n  let chiselLip = decal.a * faceMask;\n\n  // @RELIEF_CALL_START\n  // Uniform-guarded 1-tap Mikkelsen surface-gradient bump mapping (3x faster than 3-tap finite diff & 100% WGSL uniformity-safe)\n  let baseRelief = surfaceReliefStrength(layerId);\n  if (baseRelief > 0.001) {\n    let p0Surf = max(die.params.x, 0.25);\n    let hC = evalSurfaceHeight(layerId, in.localPos, locN, p0Surf, t);\n    let dPdx = dpdx(in.worldPos);\n    let dPdy = dpdy(in.worldPos);\n    let dhdx = dpdx(hC);\n    let dhdy = dpdy(hC);\n    let reliefFade = 1.0 - smoothstep(14.0, 26.0, camDist);\n    let reliefStr = baseRelief * (1.0 - numFill * 0.72) * reliefFade;\n    if (reliefStr > 0.008 && (qualityTier > 0i || camDist < 7.2)) {\n      let r1 = cross(dPdy, N);\n      let r2 = cross(N, dPdx);\n      let det = dot(dPdx, r1);\n      let absDet = abs(det);\n      if (absDet > 1e-6) {\n        let surfGrad = (r1 * dhdx + r2 * dhdy) * (sign(det) / absDet);\n        let gLen = length(surfGrad);\n        let clampedGrad = surfGrad * (min(gLen, 2.2) / max(gLen, 1e-5));\n        N = normalize(N - clampedGrad * (reliefStr * 0.52));\n      }\n    }\n  }\n  // @RELIEF_CALL_END\n\n  let fresnel = pow(1.0 - clamp(abs(dot(N, V)), 0.0, 1.0), 2.2);\n\n  let orcRes = evalOrcSurfaceLayer(\n    layerId,\n    in.localPos,\n    locN,\n    in.edgeMask,\n    fresnel,\n    t,\n    die.tintIntensity.rgb,\n    die.accentLayer.rgb,\n    die.glowFinish.rgb,\n    die.tintIntensity.a,\n    die.params\n  );\n\n  // Only sample high-frequency patina grain on engraved ink pixels (~90% pixel ALU skip!)\n  var patina = 0.98;\n  if (numFill > 0.01) {\n    patina = 0.86 + 0.24 * orcNoise3(in.localPos * 28.0);\n  }\n\n  var bodyColor = orcRes.albedo;\n  bodyColor = mix(bodyColor, bodyColor * 1.08 + vec3<f32>(0.012), smoothstep(0.74, 1.0, in.edgeMask) * 0.20);\n\n  let numColor = die.numColorDepth.rgb;\n  let numOutline = die.numOutlineCrit.rgb;\n\n  // Skip Label VFX completely on non-numeral pixels or static labels\n  var vfx: LabelVfxResult;\n  vfx.albedoOverride = numColor;\n  vfx.albedoMix = 0.0;\n  vfx.emissiveAdd = vec3<f32>(0.0);\n  if (labelVfxMode > 0i && (numFill + cavityAO + ornMask + chiselLip) > 0.01) {\n    vfx = evalLabelVfx(\n      labelVfxMode,\n      numFill,\n      cavityAO,\n      ornMask,\n      chiselLip,\n      in.localPos,\n      normalize(die.localGravity.xyz + vec3<f32>(0.0, 0.0001, 0.0)),\n      fresnel,\n      t,\n      numColor,\n      die.glowFinish.rgb,\n      die.tintIntensity.a\n    );\n  }\n\n  let ornColor = mix(bodyColor * 0.65, numColor, 0.36);\n  bodyColor = mix(bodyColor, ornColor, ornMask * (0.28 + 0.32 * numDepth));\n\n  let grooveShade = clamp(cavityAO * (0.45 + 0.55 * numDepth), 0.0, 0.85);\n  bodyColor = mix(bodyColor, mix(bodyColor * 0.32, numOutline * 0.55, 0.5), grooveShade * 0.78);\n\n  let bodyLum = dot(orcRes.albedo, vec3<f32>(0.299, 0.587, 0.114));\n  var organicInk = mix(numColor * patina, vfx.albedoOverride * patina, vfx.albedoMix);\n  organicInk = mix(organicInk, organicInk * (0.76 + 0.38 * bodyLum) + orcRes.albedo * 0.22, 0.20);\n  let wallShadow = clamp(cavityAO * 0.55, 0.0, 0.45);\n  organicInk = organicInk * mix(1.0, 0.82, wallShadow * (1.0 - numFill * 0.55));\n\n  if (inkFinish == 3) {\n    let frosted = mix(bodyColor * 1.28 + vec3<f32>(0.08), numColor, 0.22);\n    bodyColor = mix(bodyColor, frosted * patina, numFill * 0.78);\n  } else {\n    let inkOpacity = mix(0.86, 0.96, numDepth);\n    bodyColor = mix(bodyColor, organicInk, numFill * inkOpacity);\n  }\n\n  bodyColor = bodyColor + (bodyColor * 0.24 + vec3<f32>(0.035)) * chiselLip * numDepth * 0.55;\n\n  var roughness = clamp(die.surfacePbr.y + orcRes.roughDelta, 0.04, 0.98);\n  var targetInkRough = 0.42;\n  if (inkFinish == 2) { targetInkRough = 0.24; }\n  else if (inkFinish == 3) { targetInkRough = 0.84; }\n  else if (inkFinish == 4) { targetInkRough = 0.32; }\n  else if (inkFinish == 0) { targetInkRough = mix(0.44, 0.24, orcRes.inkMetalHint); }\n  roughness = mix(roughness, targetInkRough, numFill * 0.82);\n  roughness = mix(roughness, clamp(roughness + 0.18, 0.1, 0.95), ornMask * 0.5);\n\n  var metalness = clamp(die.surfacePbr.x + orcRes.metalDelta, 0.0, 1.0);\n  var targetInkMetal = 0.12;\n  if (inkFinish == 2) { targetInkMetal = 0.88; }\n  else if (inkFinish == 3) { targetInkMetal = metalness * 0.35; }\n  else if (inkFinish == 0) { targetInkMetal = mix(0.14, 0.84, orcRes.inkMetalHint); }\n  metalness = mix(metalness, targetInkMetal, numFill * 0.82);\n\n  // Strict matte discipline: matte rock/bone/wood/magma/dragon-scales NEVER receive glossy glass clearcoat!\n  let isOpticalGlass = interiorMode > 0 && interiorMode != 6;\n  let glassCoat = select(0.0, die.interiorCtrl.y * 0.82, isOpticalGlass);\n  let matteCoatDamp = select(1.0 - smoothstep(0.44, 0.76, roughness), 1.0, isOpticalGlass);\n  let clearcoat = min(max(die.surfacePbr.z * matteCoatDamp, glassCoat), 0.90) * (1.0 - numFill * 0.72);\n\n  let keyL = vec3<f32>(0.360041, 0.828095, 0.432049);\n  let fillL = vec3<f32>(-0.669534, 0.618031, 0.412021);\n  let rimL = vec3<f32>(-0.435714, 0.532539, -0.726190);\n\n  var lo = evalLightGGX(N, V, keyL, vec3<f32>(2.45, 2.34, 2.16), bodyColor, metalness, roughness, clearcoat);\n  lo = lo + evalLightGGX(N, V, fillL, vec3<f32>(0.78, 0.86, 1.05), bodyColor, metalness, roughness, clearcoat * 0.5);\n  if (qualityTier > 0i) {\n    lo = lo + evalLightGGX(N, V, rimL, vec3<f32>(0.92, 1.04, 1.32), bodyColor, metalness, roughness, clearcoat * 0.6);\n  } else {\n    let rimWrap = max(dot(N, rimL), 0.0);\n    lo = lo + bodyColor * (1.0 - metalness) * vec3<f32>(0.28, 0.32, 0.42) * rimWrap;\n  }\n\n  let trans = die.surfacePbr.w;\n  if (trans > 0.05) {\n    let backScatter = pow(clamp(dot(V, -keyL), 0.0, 1.0), 2.5) * 0.35 + (1.0 - abs(dot(N, V))) * 0.25;\n    lo = lo + bodyColor * backScatter * trans * 0.65;\n  }\n\n  let R = reflect(-V, N);\n  let envSpec = evalStudioEnv(R, roughness);\n  let envDiff = select(\n    mix(vec3<f32>(0.08, 0.085, 0.105), vec3<f32>(0.34, 0.36, 0.42), N.y * 0.5 + 0.5),\n    evalStudioEnv(N, 0.92),\n    qualityTier > 0i\n  );\n  let F0 = mix(vec3<f32>(0.04), bodyColor, metalness);\n  let Fenv = F0 + (max(vec3<f32>(1.0 - roughness), F0) - F0) * pow(clamp(1.0 - max(dot(N, V), 0.0), 0.0, 1.0), 5.0);\n  // Rough matte surfaces suppress specular environment sheen so basalt/stone/bone/wood look authentically matte\n  let matteEnvDamp = mix(0.62, 0.08, smoothstep(0.32, 0.88, roughness));\n  let envGain = select(matteEnvDamp, 1.05, metalness > 0.55);\n  let ambient = ((vec3<f32>(1.0) - Fenv) * (1.0 - metalness) * bodyColor * envDiff * 1.05 + Fenv * envSpec * envGain) * (1.0 - cavityAO * 0.42);\n\n  // Volumetric 3D Interior Raymarch — skipped completely on solid dice or opaque numeral ink pixels!\n  var vol: VolumetricResult;\n  vol.radiance = vec3<f32>(0.0);\n  vol.shellMix = 0.0;\n  // @VOL_CALL_START\n  if (interiorMode > 0 && die.interiorCtrl.y > 0.02 && numFill < 0.94) {\n    vol = evalVolumetricInterior(\n      interiorMode,\n      layerId,\n      die.interiorCtrl.y,\n      die.interiorCtrl.z,\n      die.interiorCtrl.w,\n      in.localPos,\n      locN,\n      in.worldPos,\n      geoN,\n      V,\n      m3,\n      die.localGravity.xyz,\n      die.sloshOptics.x,\n      die.sloshOptics.y,\n      die.sloshOptics.z,\n      die.sloshOptics.w,\n      t,\n      in.edgeMask,\n      die.tintIntensity.rgb,\n      die.accentLayer.rgb,\n      die.glowFinish.rgb,\n      die.tintIntensity.a,\n      qualityTier\n    );\n  }\n  // @VOL_CALL_END\n\n  // Keep carved numerals & groove ink sharply legible on top of transparent glass!\n  let glassWindow = vol.shellMix * (1.0 - clamp(numFill * 0.95 + cavityAO * 0.52 + ornMask * 0.45, 0.0, 0.96));\n  var glassSpecShell = vec3<f32>(0.0);\n  if (isOpticalGlass && glassWindow > 0.01) {\n    let ndvGlass = clamp(abs(dot(N, V)), 0.0, 1.0);\n    let glassFres = 0.03 + 0.56 * pow(1.0 - ndvGlass, 4.5);\n    glassSpecShell = envSpec * glassFres + evalLightGGX(N, V, keyL, vec3<f32>(2.1, 2.0, 1.9), vec3<f32>(0.015), 0.0, 0.055, 0.85) * 0.52;\n  }\n  let opaqueLit = ambient + lo;\n  let combinedLit = mix(opaqueLit, vol.radiance + glassSpecShell, glassWindow);\n\n  // Emissive + carved rune glow + Label VFX + crit highlight VFX (suppress outer surface emissive bleed on clear glass windows)\n  let windowSuppress = select(glassWindow * 0.65, glassWindow * 0.92, isOpticalGlass);\n  var emissive = orcRes.emissive * (1.0 - numFill * 0.55) * (1.0 - windowSuppress);\n  var glowStrength = 0.0;\n  if (inkFinish == 4) { glowStrength = 0.92; }\n  else if (inkFinish == 0) { glowStrength = orcRes.inkGlowWeight * 0.48; }\n  else if (inkFinish == 1 || inkFinish == 2) { glowStrength = clamp(die.tintIntensity.a * 0.08, 0.0, 0.12); }\n\n  if (glowStrength > 0.005) {\n    let channelGlow = mix(numColor, die.glowFinish.rgb, 0.42);\n    emissive = emissive + channelGlow * (numFill * 0.85 + cavityAO * 0.25 + ornMask * 0.22) * glowStrength * max(0.35, die.tintIntensity.a * 0.72);\n  }\n  emissive = emissive + vfx.emissiveAdd;\n\n  let critStrength = die.numOutlineCrit.a;\n  if (critStrength > 0.01) {\n    let critPulse = 0.7 + 0.3 * sin(t * 5.2);\n    let critMode = i32(die.critColorMode.a + 0.5);\n    if (critMode == 0) {\n      emissive = emissive + die.critColorMode.rgb * (numFill * 2.0 + cavityAO * 0.75 + ornMask * 0.65 + fresnel * 0.32) * critStrength * critPulse;\n    } else {\n      emissive = emissive + die.critColorMode.rgb * (pow(max(fresnel, 0.0001), 1.5) * 2.0 + in.edgeMask * 0.88 + numFill * 0.68) * critStrength * critPulse;\n    }\n  }\n\n  let hdr = (combinedLit + emissive) * scene.bgExposure.w;\n  let mapped = acesToneMap(hdr);\n  let srgb = pow(mapped, vec3<f32>(1.0 / 2.2));\n  return vec4<f32>(srgb, 1.0);\n}\n", ae = "\nstruct SceneUniforms {\n  viewProj: mat4x4<f32>,\n  cameraPosTime: vec4<f32>,\n  bgExposure: vec4<f32>,\n};\n\nstruct TrayUniforms {\n  colorMetal: vec4<f32>,\n  roughUseTex: vec4<f32>,\n};\n\n@group(0) @binding(0) var<uniform> scene: SceneUniforms;\n@group(1) @binding(0) var<uniform> mat: TrayUniforms;\n@group(1) @binding(1) var texSamp: sampler;\n@group(1) @binding(2) var texMap: texture_2d<f32>;\n\nstruct VIn {\n  @location(0) pos: vec3<f32>,\n  @location(1) normal: vec3<f32>,\n  @location(2) uv: vec2<f32>,\n};\n\nstruct VOut {\n  @builtin(position) clipPos: vec4<f32>,\n  @location(0) worldPos: vec3<f32>,\n  @location(1) worldNormal: vec3<f32>,\n  @location(2) uv: vec2<f32>,\n};\n\n@vertex\nfn vs_main(v: VIn) -> VOut {\n  var o: VOut;\n  o.clipPos = scene.viewProj * vec4<f32>(v.pos, 1.0);\n  o.worldPos = v.pos;\n  o.worldNormal = normalize(v.normal);\n  o.uv = v.uv;\n  return o;\n}\n\n@fragment\nfn fs_main(in: VOut) -> @location(0) vec4<f32> {\n  let texCol = textureSample(texMap, texSamp, in.uv).rgb;\n  let texLin = pow(texCol, vec3<f32>(2.2));\n  let albedo = mix(mat.colorMetal.rgb, texLin * mat.colorMetal.rgb, mat.roughUseTex.y);\n  let metal = mat.colorMetal.a;\n  let rough = mat.roughUseTex.x;\n\n  let N = normalize(in.worldNormal);\n  let V = normalize(scene.cameraPosTime.xyz - in.worldPos);\n  let keyL = normalize(vec3<f32>(5.0, 11.5, 6.0));\n  let rimL = normalize(vec3<f32>(-4.5, 5.5, -7.5));\n\n  let NdotL1 = max(dot(N, keyL), 0.0);\n  let NdotL2 = max(dot(N, rimL), 0.0);\n  let H1 = normalize(V + keyL);\n  let spec1 = pow(max(dot(N, H1), 0.0), mix(96.0, 8.0, rough)) * mix(0.45, 0.04, rough);\n\n  let F0 = mix(vec3<f32>(0.04), albedo, metal);\n  let diff = albedo * (1.0 - metal * 0.85) * (0.28 + NdotL1 * 1.15 + NdotL2 * 0.25);\n  let spec = F0 * spec1 * 2.2 * NdotL1;\n  let hemi = mix(vec3<f32>(0.04, 0.04, 0.05), vec3<f32>(0.15, 0.16, 0.2), N.y * 0.5 + 0.5) * albedo;\n\n  let rDist = length(in.worldPos.xz);\n  let vig = mix(1.0, 0.78, smoothstep(4.2, 6.8, rDist));\n\n  let hdr = (diff + spec + hemi) * vig * scene.bgExposure.w;\n  let mapped = clamp((hdr * (2.51 * hdr + vec3<f32>(0.03))) / (hdr * (2.43 * hdr + vec3<f32>(0.59)) + vec3<f32>(0.14)), vec3<f32>(0.0), vec3<f32>(1.0));\n  return vec4<f32>(pow(mapped, vec3<f32>(1.0 / 2.2)), 1.0);\n}\n", oe = "\nstruct SceneUniforms {\n  viewProj: mat4x4<f32>,\n  cameraPosTime: vec4<f32>,\n  bgExposure: vec4<f32>,\n};\n\nstruct ShadowUniforms {\n  posScale: vec4<f32>,\n  alphaPad: vec4<f32>,\n  glowAlpha: vec4<f32>,\n};\n\n@group(0) @binding(0) var<uniform> scene: SceneUniforms;\n@group(1) @binding(0) var<uniform> sh: ShadowUniforms;\n\nstruct VOut {\n  @builtin(position) clipPos: vec4<f32>,\n  @location(0) uv: vec2<f32>,\n};\n\n@vertex\nfn vs_main(@location(0) pos: vec3<f32>, @location(2) uv: vec2<f32>) -> VOut {\n  var o: VOut;\n  let wp = vec3<f32>(\n    sh.posScale.x + pos.x * sh.posScale.w * 1.45,\n    sh.posScale.y,\n    sh.posScale.z + pos.z * sh.posScale.w * 1.45\n  );\n  o.clipPos = scene.viewProj * vec4<f32>(wp, 1.0);\n  o.uv = uv;\n  return o;\n}\n\n@fragment\nfn fs_main(in: VOut) -> @location(0) vec4<f32> {\n  let d = length(in.uv - vec2<f32>(0.5)) * 2.0;\n  let coreShadow = 1.0 - smoothstep(0.08, 0.72, d);\n  let darkA = coreShadow * coreShadow * sh.alphaPad.x;\n  let causticRing = (1.0 - smoothstep(0.44, 1.0, d)) * smoothstep(0.18, 0.56, d);\n  let glowA = causticRing * sh.glowAlpha.a;\n  let totalA = clamp(darkA + glowA, 0.0, 0.92);\n  let col = mix(vec3<f32>(0.01, 0.012, 0.02), sh.glowAlpha.rgb, clamp(glowA / max(totalA, 0.001), 0.0, 1.0));\n  return vec4<f32>(col, totalA);\n}\n", se = "\nstruct SceneUniforms {\n  viewProj: mat4x4<f32>,\n  cameraPosTime: vec4<f32>,\n  bgExposure: vec4<f32>,\n};\n\nstruct DieUniforms {\n  model: mat4x4<f32>,\n  tintIntensity: vec4<f32>,\n  accentLayer: vec4<f32>,\n  glowFinish: vec4<f32>,\n  params: vec4<f32>,\n  numColorDepth: vec4<f32>,\n  numOutlineCrit: vec4<f32>,\n  critColorMode: vec4<f32>,\n  surfacePbr: vec4<f32>,\n  interiorCtrl: vec4<f32>,\n  localGravity: vec4<f32>,\n  worldCenterScale: vec4<f32>,\n  sloshOptics: vec4<f32>,\n};\n\n@group(0) @binding(0) var<uniform> scene: SceneUniforms;\n@group(1) @binding(0) var<uniform> die: DieUniforms;\n\n@vertex\nfn vs_main(@location(0) pos: vec3<f32>) -> @builtin(position) vec4<f32> {\n  let wp = die.model * vec4<f32>(pos * 1.004, 1.0);\n  return scene.viewProj * wp;\n}\n\n@fragment\nfn fs_main() -> @location(0) vec4<f32> {\n  return vec4<f32>(0.96, 0.80, 0.36, 0.85);\n}\n", ce = [
	[0, 0],
	[1, 4],
	[5, 9],
	[10, 13],
	[14, 18]
];
function le(e) {
	let t = Math.round(e);
	return t <= 0 ? 0 : t <= 4 ? 1 : t <= 9 ? 2 : t <= 13 ? 3 : 4;
}
var ue = /* @__PURE__ */ new Set([
	5,
	8,
	10,
	14,
	15,
	16,
	18,
	19,
	20,
	22,
	25,
	27,
	40,
	47
]), de = [
	[0, 0],
	[1, 13],
	[14, 16],
	[17, 28],
	[29, 47]
];
function fe(e) {
	let t = Math.round(e);
	return t <= 0 ? 0 : t <= 13 ? 1 : t <= 16 ? 2 : t <= 28 ? 3 : 4;
}
function M(e, t, n, r) {
	let i = e.indexOf(t), a = e.indexOf(n);
	return i < 0 || a < 0 || a <= i ? e : e.slice(0, i) + r + e.slice(a + n.length);
}
function pe(e, t, n) {
	let r = e.indexOf(t), i = e.indexOf(n);
	return r < 0 || i < 0 || i <= r ? "" : e.slice(r + t.length, i);
}
function me(e) {
	let t = [], n = /layerId\s*==\s*(\d+)/g, r;
	for (; (r = n.exec(e)) !== null;) t.push(Number(r[1]));
	return t;
}
function he(e, t) {
	let n = e.trim();
	if (!n) return {
		code: "",
		keptCount: 0
	};
	let r = n.split(/\n\s*\}\s*else\s+if\s*\(/), i = [];
	for (let e = 0; e < r.length; e++) {
		let n = r[e].trim(), a;
		a = e === 0 ? n.replace(/^if\s*\(/, "") : n, e === r.length - 1 && a.endsWith("}") && (a = a.slice(0, -1).trimEnd());
		let o = a.indexOf(")");
		o < 0 || me(a.slice(0, o)).some(t) && i.push(`(${a}`);
	}
	return i.length === 0 ? {
		code: "",
		keptCount: 0
	} : {
		code: i.map((e, t) => t === 0 ? `  if ${e}\n  }` : ` else if ${e}\n  }`).join(""),
		keptCount: i.length
	};
}
function ge(e, t, n) {
	let r = e.split(/\n\s*if\s*\(mode\s*==\s*(\d+)\)\s*\{/), i = [];
	for (let e = 1; e + 1 < r.length; e += 2) {
		let a = Number(r[e]);
		a >= t && a <= n && i.push(`  if (mode == ${a}) {${r[e + 1]}`);
	}
	return i.join("\n");
}
function _e(e, t, n, r) {
	let i = M(e, n, r, "");
	return i.includes(`${t}(`) ? e : i;
}
var ve = /* @__PURE__ */ new Map();
function ye(e = 1, t = 18, n = 0, r = 47, i = !1) {
	let a = `${e}:${t}:${n}:${r}:${+!!i}`, o = ve.get(a);
	if (o) return o;
	let s = ie;
	if (!(t >= 1 && e <= t)) s = M(s, "// @VOL_SECTION_START", "// @VOL_SECTION_END", ""), s = M(s, "// @VOL_CALL_START", "// @VOL_CALL_END", "");
	else {
		let n = ge(pe(s, "// @VOL_BODY_START", "// @VOL_BODY_END"), e, t);
		s = M(s, "// @VOL_BODY_START", "// @VOL_BODY_END", `\n${n}\n`);
	}
	let c = (e) => e === 0 ? n <= 0 : !(e < n || e > r || i && ue.has(e)), l = he(pe(s, "// @SURF_BODY_START", "// @SURF_BODY_END"), c);
	s = M(s, "// @SURF_BODY_START", "// @SURF_BODY_END", `\n${l.code}\n`);
	let u = he(pe(s, "// @RELIEF_BODY_START", "// @RELIEF_BODY_END"), c);
	return u.keptCount === 0 ? (s = M(s, "// @RELIEF_FN_START", "// @RELIEF_FN_END", ""), s = M(s, "// @RELIEF_CALL_START", "// @RELIEF_CALL_END", "")) : s = M(s, "// @RELIEF_BODY_START", "// @RELIEF_BODY_END", `\n${u.code}\n`), s = _e(s, "evalMagmaBasalt", "// @HELPER_MAGMA_START", "// @HELPER_MAGMA_END"), s = _e(s, "evalWoodGrain", "// @HELPER_WOOD_START", "// @HELPER_WOOD_END"), s = _e(s, "evalFungalSurface", "// @HELPER_FUNGAL_START", "// @HELPER_FUNGAL_END"), s = _e(s, "orcVoronoi3", "// @HELPER_VORONOI_START", "// @HELPER_VORONOI_END"), ve.set(a, s), s;
}
var be = "\nstruct SceneUniforms {\n  viewProj: mat4x4<f32>,\n  cameraPosTime: vec4<f32>,\n  bgExposure: vec4<f32>,\n};\n\nstruct DieUniforms {\n  model: mat4x4<f32>,\n  tintIntensity: vec4<f32>,\n  accentLayer: vec4<f32>,\n  glowFinish: vec4<f32>,\n  params: vec4<f32>,\n  numColorDepth: vec4<f32>,\n  numOutlineCrit: vec4<f32>,\n  critColorMode: vec4<f32>,\n  surfacePbr: vec4<f32>,\n  interiorCtrl: vec4<f32>,\n  localGravity: vec4<f32>,\n  worldCenterScale: vec4<f32>,\n  sloshOptics: vec4<f32>,\n};\n\n@group(0) @binding(0) var<uniform> scene: SceneUniforms;\n@group(1) @binding(0) var<uniform> die: DieUniforms;\n@group(2) @binding(0) var decalSampler: sampler;\n@group(2) @binding(1) var decalTex: texture_2d<f32>;\n@group(2) @binding(2) var normalTex: texture_2d<f32>;\n\nstruct VertexIn {\n  @location(0) pos: vec3<f32>,\n  @location(1) normal: vec3<f32>,\n  @location(2) uv: vec2<f32>,\n  @location(3) edgeMask: f32,\n  @location(4) tangent: vec4<f32>,\n};\n\nstruct VertexOut {\n  @builtin(position) clipPos: vec4<f32>,\n  @location(0) worldPos: vec3<f32>,\n  @location(1) worldNormal: vec3<f32>,\n  @location(2) worldTangent: vec4<f32>,\n  @location(3) localPos: vec3<f32>,\n  @location(4) localNormal: vec3<f32>,\n  @location(5) uv: vec2<f32>,\n  @location(6) edgeMask: f32,\n};\n\n@vertex\nfn vs_main(v: VertexIn) -> VertexOut {\n  var out: VertexOut;\n  let wp = die.model * vec4<f32>(v.pos, 1.0);\n  out.clipPos = scene.viewProj * wp;\n  out.worldPos = wp.xyz;\n  let m3 = mat3x3<f32>(die.model[0].xyz, die.model[1].xyz, die.model[2].xyz);\n  out.worldNormal = normalize(m3 * v.normal);\n  out.worldTangent = vec4<f32>(normalize(m3 * v.tangent.xyz), v.tangent.w);\n  out.localPos = v.pos;\n  out.localNormal = v.normal;\n  out.uv = v.uv;\n  out.edgeMask = v.edgeMask;\n  return out;\n}\n\n@fragment\nfn fs_main(in: VertexOut) -> @location(0) vec4<f32> {\n  let decal = textureSample(decalTex, decalSampler, in.uv);\n  let nMap = textureSample(normalTex, decalSampler, in.uv).xyz * 2.0 - vec3<f32>(1.0);\n  let V = normalize(scene.cameraPosTime.xyz - in.worldPos);\n  let geoN = normalize(in.worldNormal);\n  let T = normalize(in.worldTangent.xyz - geoN * dot(geoN, in.worldTangent.xyz));\n  let B = cross(geoN, T) * in.worldTangent.w;\n  let faceMask = 1.0 - smoothstep(0.46, 0.52, in.edgeMask);\n  let nScale = 0.85 * die.numColorDepth.a * faceMask;\n  let N = normalize(T * (nMap.x * nScale) + B * (nMap.y * nScale) + geoN * max(nMap.z, 0.1));\n  let numFill = smoothstep(0.18, 0.72, decal.r) * faceMask;\n  let cavityAO = decal.g * faceMask;\n  let baseCol = mix(die.tintIntensity.rgb, die.accentLayer.rgb, in.edgeMask * 0.25);\n  let albedo = mix(baseCol * (1.0 - cavityAO * 0.45), die.numColorDepth.rgb, numFill * 0.92);\n  let keyL = vec3<f32>(0.360041, 0.828095, 0.432049);\n  let NdotL = max(dot(N, keyL), 0.0);\n  let NdotV = max(dot(N, V), 0.001);\n  let H = normalize(V + keyL);\n  let rough = clamp(die.surfacePbr.y, 0.08, 0.96);\n  let metal = clamp(die.surfacePbr.x, 0.0, 1.0);\n  let spec = pow(max(dot(N, H), 0.0), mix(96.0, 8.0, rough)) * mix(1.0, 0.12, rough);\n  let F0 = mix(vec3<f32>(0.04), albedo, metal);\n  let fres = pow(1.0 - NdotV, 4.0);\n  let hemi = mix(vec3<f32>(0.08, 0.09, 0.12), vec3<f32>(0.36, 0.40, 0.48), N.y * 0.5 + 0.5);\n  let lit = albedo * (1.0 - metal * 0.85) * (hemi + vec3<f32>(2.1, 2.0, 1.85) * NdotL * 0.42)\n    + (F0 + (vec3<f32>(1.0) - F0) * fres) * (spec * 1.45 * NdotL + hemi * 0.45)\n    + die.glowFinish.rgb * fres * 0.22 * die.tintIntensity.a;\n  let hdr = lit * scene.bgExposure.w;\n  let mapped = clamp((hdr * (2.51 * hdr + vec3<f32>(0.03))) / (hdr * (2.43 * hdr + vec3<f32>(0.59)) + vec3<f32>(0.14)), vec3<f32>(0.0), vec3<f32>(1.0));\n  return vec4<f32>(pow(mapped, vec3<f32>(1.0 / 2.2)), 1.0);\n}\n";
function xe(e, t, n, r, i, a) {
	let o = e.layer || "art";
	return `// OpenRollClient (ORC) Surface + Volumetric Interior Shader — surface:${o}
// Pure Direct WebGPU (WGSL) — @orc/dice-foundry
export const ORC_SHADER_ENTRY = {
  id: '${e.id}',
  name: '${e.name}',
  layer: '${o}',
  layerIndex: ${j[e.layer] ?? 0},
  sound: '${e.sound}',
  animated: true,
  tint: '${t}',
  accent: '${n}',
  glow: '${r}',
  intensity: ${i.toFixed(2)},
  surface: ${JSON.stringify(e.surface)},
  params: [${a.map((e) => Number(e.toFixed(2))).join(", ")}],
} as const;

// Direct WebGPU WGSL Uniform Block (256-byte aligned dynamic offset per die):
//   struct DieUniforms {
//     model:            mat4x4<f32>,
//     tintIntensity:    vec4<f32>, // (${t}, ${i.toFixed(2)})
//     accentLayer:      vec4<f32>, // (${n}, ${j[e.layer] ?? 0})
//     glowFinish:       vec4<f32>, // (${r}, inkFinish)
//     params:           vec4<f32>, // (${a.map((e) => Number(e.toFixed(2))).join(", ")})
//     numColorDepth:    vec4<f32>, // (numeralColor, carveDepth)
//     numOutlineCrit:   vec4<f32>, // (cavityColor, critStrength)
//     critColorMode:    vec4<f32>, // (critColor, critMode)
//     surfacePbr:       vec4<f32>, // (metalness, roughness, clearcoat, transmission)
//     interiorCtrl:     vec4<f32>, // (interiorMode, glassClarity, fillLevel, agitation)
//     localGravity:     vec4<f32>, // (localGravityUp.xyz, labelVfxMode)
//     worldCenterScale: vec4<f32>, // (worldCenter.xyz, dieScale)
//     sloshOptics:      vec4<f32>, // (sloshX, sloshZ, ior, dieSeed)
//   };
`;
}
// src/orc-dice-foundry/data/recipes.ts
function Se(e, t, n) {
	if (e === "solid") return n === "iridescent-prism" || n === "liquid-metal" ? 10 : n === "forged-metal" ? 8 : t ? 6 : 4;
	switch (e) {
		case "dragon-heart":
		case "black-hole":
		case "sauron-eye":
		case "jellyfish":
		case "phoenix-plume":
		case "deep-space": return 28;
		case "storm-core":
		case "aurora":
		case "sakura-petals":
		case "constellation":
		case "spider-web": return 24;
		case "liquid":
		case "clockwork":
		case "arcane-core":
		case "molten-heart": return 20;
		case "glacial-prism":
		case "nebula-gas":
		case "biolum-spores": return 16;
		default: return 12;
	}
}
var N = o.map((e) => {
	let t = A(e.layer), n = _(e.layer), r = v(e.layer), i = le(ne[n.mode] ?? 0), a = Se(n.mode, e.animated, t.id);
	return {
		id: `surface.${e.id}`,
		presetId: e.id,
		layer: e.layer,
		archetype: t.id,
		archetypeIndex: t.index,
		category: e.category,
		animated: e.animated,
		featured: !!e.featured,
		defaultProfile: "soft-blend",
		defaultDecalStyle: "serif",
		defaultInkFinish: "auto",
		interiorMode: n.mode,
		volumetricBucket: i,
		glassClarity: n.clarity,
		interiorFill: n.fill,
		ior: n.ior,
		viscosity: n.viscosity,
		labelVfx: r,
		tint: e.tint,
		accent: e.accent,
		glow: e.glow,
		numeralColor: e.numeralColor,
		numeralOutline: e.numeralOutline,
		intensity: e.intensity,
		params: [
			e.params[0] ?? 3,
			e.params[1] ?? .4,
			e.params[2] ?? 0
		],
		paramLabels: [...e.paramLabels],
		surface: { ...e.surface },
		cost: a,
		recommendedSound: e.sound
	};
}), P = new Map(N.map((e) => [e.id, e])), Ce = new Map(N.map((e) => [e.presetId, e])), F = e, we = {
	"blood-glass": {
		name: {
			en: "Blood Glass",
			es: "Vidrio Sangriento",
			de: "Blutglas",
			fr: "Verre de Sang",
			zh: "血琉璃",
			jp: "ブラッドグラス"
		},
		desc: {
			en: "Optical glass filled with sloshing ruby blood and rising micro-bubbles.",
			es: "Vidrio óptico lleno de sangre rubí en movimiento y microburbujas ascendentes.",
			de: "Klares Glas gefüllt mit schwappendem Rubinblut und feinen Luftblasen.",
			fr: "Verre optique empli de sang rubis ondoyant et de microbulles montantes.",
			zh: "晶莹剔透的光学玻璃，内蕴流动的红宝石鲜血与升腾气泡。",
			jp: "揺らめく深紅の液体と微細な気泡を封じた透明ガラス。"
		},
		flags: F.Shadow | F.Volumetric
	},
	crystal: {
		name: {
			en: "Cursed Crystal",
			es: "Cristal Maldito",
			de: "Verfluchter Kristall",
			fr: "Cristal Maudit",
			zh: "诅咒水晶",
			jp: "呪われし水晶"
		},
		desc: {
			en: "Royal amethyst prism enclosing a levitating octahedral heart and runic rings.",
			es: "Prisma de amatista real con un corazón octaédrico levitante y anillos rúnicos.",
			de: "Amethystprisma mit schwebendem Oktaederkern und kreisenden Runenringen.",
			fr: "Prisme d’améthyste royale renfermant un cœur octaédrique et des anneaux runiques.",
			zh: "深邃紫晶棱体，悬浮八面体晶核与环绕符文光环。",
			jp: "浮遊する八面体コアとルーンの環を宿す深紫の水晶。"
		},
		flags: F.Arcane | F.Shadow | F.Volumetric
	},
	magma: {
		name: {
			en: "Magma",
			es: "Magma",
			de: "Magma",
			fr: "Magma",
			zh: "熔岩",
			jp: "マグマ"
		},
		desc: {
			en: "Matte volcanic basalt split by deep glowing ember fissures.",
			es: "Basalto volcánico mate hendido por profundas fisuras de brasas ardientes.",
			de: "Matter Vulkanbasalt durchzogen von tiefen glühenden Glutrissen.",
			fr: "Basalte volcanique mat fendu par de profondes crevasses incandescentes.",
			zh: "深色多孔火山玄武岩，裂隙深处透出炽热熔岩微光。",
			jp: "暗い火山玄武岩の深い亀裂から熾火が覗く溶岩ダイス。"
		},
		flags: F.Fire | F.Stone | F.Volumetric
	},
	runestone: {
		name: {
			en: "Runestone",
			es: "Piedra Rúnica",
			de: "Runenstein",
			fr: "Pierre Runique",
			zh: "符文石",
			jp: "ルーンストーン"
		},
		desc: {
			en: "Carved temple slate bordered with recessed geometry and glowing cyan runes.",
			es: "Pizarra de templo tallada con marcos geométricos y runas cian luminosas.",
			de: "Behauener Tempelschiefer mit vertieften Rahmen und leuchtenden Cyan-Runen.",
			fr: "Ardoise de temple sculptée ornée de bordures gravées et de runes cyan lumineuses.",
			zh: "神殿雕琢灰石板，饰以凹刻纹框与幽蓝发光符文。",
			jp: "幾何学模様と青白く光るルーンを刻んだ神殿のスレート石。"
		},
		flags: F.Arcane | F.Stone
	},
	gilded: {
		name: {
			en: "Gilded",
			es: "Dorado Real",
			de: "Vergoldet",
			fr: "Dorure Royale",
			zh: "鎏金",
			jp: "純金仕上げ"
		},
		desc: {
			en: "Solid brushed 24k bullion gold with bronze crevice patina and dark-lacquer numerals.",
			es: "Oro macizo cepillado de 24 quilates con pátina de bronce y números lacados.",
			de: "Gebürstetes 24-Karat-Gold mit antiker Bronzepatina und dunklen Lackziffern.",
			fr: "Or massif brossé 24 carats patiné de bronze avec chiffres laqués sombres.",
			zh: "拉丝24K纯金质感，缝隙点缀古铜包浆与深漆数字。",
			jp: "サテン仕上げの24金塊に古銅の風合いと黒漆の数字を配したダイス。"
		},
		flags: F.Light | F.Metal
	},
	clockwork: {
		name: {
			en: "Gilded Clockwork",
			es: "Relojería Dorada",
			de: "Goldenes Uhrwerk",
			fr: "Horlogerie Dorée",
			zh: "鎏金发条",
			jp: "黄金の時計仕掛け"
		},
		desc: {
			en: "Skeleton tourbillon under flat crystal with golden balance wheel and ruby pivot.",
			es: "Tourbillon esqueletizado bajo cristal plano con volante dorado y pivote de rubí.",
			de: "Skelett-Tourbillon unter flachem Glas mit goldener Unruh und Rubinlager.",
			fr: "Tourbillon squelette sous cristal plat avec balancier doré et pivot en rubis.",
			zh: "镂空陀飞轮机芯置于平晶之下，配金色摆轮与红宝石轴心。",
			jp: "平面クリスタル越しに金のテンプとルビー軸受けが動くスケルトン機構。"
		},
		flags: F.Metal | F.Light | F.Volumetric
	},
	frost: {
		name: {
			en: "Frost",
			es: "Escarcha",
			de: "Frost",
			fr: "Givre",
			zh: "寒霜",
			jp: "フロスト"
		},
		desc: {
			en: "Glacial ice core with crisp frosted rime edges and cold blue luminescence.",
			es: "Núcleo de hielo glaciar con bordes escarchados y luminiscencia azul helada.",
			de: "Gletschereiskern mit bereiften Kanten und kühlem blauem Schimmer.",
			fr: "Cœur de glace glaciaire aux arêtes givrées et à la lueur bleu polaire.",
			zh: "极地冰川晶核，棱边凝霜并泛出幽冷冰蓝微光。",
			jp: "凍てつく縁と冷たい青の光を宿す氷河のクリスタル。"
		},
		flags: F.Frost | F.Volumetric
	},
	spectral: {
		name: {
			en: "Spectral",
			es: "Espectral",
			de: "Spektral",
			fr: "Spectral",
			zh: "幽灵",
			jp: "スペクトラル"
		},
		desc: {
			en: "Translucent ectoplasmic turquoise veil with drifting ethereal wisps.",
			es: "Velo ectoplasmático turquesa translúcido con volutas etéreas flotantes.",
			de: "Durchscheinender türkiser Ektoplasmaschleier mit treibenden Geisterschwaden.",
			fr: "Voile ectoplasmique turquoise translucide parcouru de volutes éthérées.",
			zh: "半透明青绿灵质薄雾，内部飘荡幽幽魂火微缕。",
			jp: "淡い青緑の霊気が揺蕩う半透明のスペクトルダイス。"
		},
		flags: F.Shadow | F.Arcane | F.Volumetric
	},
	"spectral-dagger": {
		name: {
			en: "Spectral Dagger",
			es: "Daga Espectral",
			de: "Spektralklinge",
			fr: "Dague Spectrale",
			zh: "幽影短刃",
			jp: "霊刃鋼"
		},
		desc: {
			en: "Quenched astral steel etched with Damascus ripples and bright edge sheen.",
			es: "Acero astral templado con vetas de Damasco y brillo cortante en las aristas.",
			de: "Gehärteter Astralstahl mit Damastwellen und scharfem Kantenlicht.",
			fr: "Acier astral trempé gravé d’ondes damassées aux arêtes lumineuses.",
			zh: "淬火星界大马士革钢，刃缘泛起锐利冷冽的灵光。",
			jp: "ダマスカス波紋と鋭いエッジ光を宿す星界鋼。"
		},
		flags: F.Metal | F.Arcane | F.Volumetric
	},
	abyssal: {
		name: {
			en: "Abyssal Void",
			es: "Vacío Abisal",
			de: "Abgrundleere",
			fr: "Vide Abyssal",
			zh: "深渊虚空",
			jp: "深淵の虚空"
		},
		desc: {
			en: "Cosmic indigo glass enclosing a rotating 3D constellation of polyhedral star filaments.",
			es: "Vidrio índigo cósmico que encierra una constelación 3D giratoria de filamentos estelares.",
			de: "Kosmisch-indigoblaues Glas mit rotierender 3D-Sternenkonstellation im Inneren.",
			fr: "Verre indigo cosmique renfermant une constellation 3D tournoyante de filaments stellaires.",
			zh: "深邃宇宙靛蓝玻璃，内含旋转的三维多面体星图脉络。",
			jp: "回転する多面体の星座フィラメントを封じた深藍の虚空ガラス。"
		},
		flags: F.Shadow | F.Arcane | F.Volumetric
	},
	"black-dice": {
		name: {
			en: "Black Dice",
			es: "Dado Negro",
			de: "Schwarzwürfel",
			fr: "Dé Noir",
			zh: "黑曜幽骰",
			jp: "ブラックダイス"
		},
		desc: {
			en: "Sleek pitch-black obsidian stealth finish with subtle charcoal depth and silver numerals.",
			es: "Obsidiana negro azabache con sutil profundidad carbón y números plateados.",
			de: "Tiefschwarzes Obsidian-Finish mit subtiler Tiefe und dezenten Silberziffern.",
			fr: "Finition obsidienne noir jais au relief subtil et aux chiffres argentés discrets.",
			zh: "深黑隐秘黑曜石质感，泛起低调炭影与冷银数字。",
			jp: "漆黒の黒曜石に控えめな銀数字を刻んだステルス仕上げ。"
		},
		flags: F.Shadow | F.Stone | F.Volumetric
	},
	shadow: {
		name: {
			en: "Shadow",
			es: "Sombra",
			de: "Schatten",
			fr: "Ombre",
			zh: "暗影",
			jp: "シャドウ"
		},
		desc: {
			en: "Billowing shadow ink smoke writhing inside smoked glass with drifting ash motes.",
			es: "Humo de tinta sombría arremolinado en vidrio ahumado con motas de ceniza.",
			de: "Wogender Schattenrauch in Rauchglas mit treibenden Aschefunken.",
			fr: "Fumée d’encre ténébreuse tournoyant dans du verre fumé avec des cendres dérivantes.",
			zh: "烟熏玻璃中翻涌盘旋的暗影墨烟与飘零灰烬。",
			jp: "スモークガラスの奥でうねる暗黒の墨煙と舞い散る灰。"
		},
		flags: F.Shadow | F.Volumetric
	},
	rust: {
		name: {
			en: "Rusted Iron",
			es: "Hierro Oxidado",
			de: "Rostiges Eisen",
			fr: "Fer Rouillé",
			zh: "锈蚀铁块",
			jp: "錆びた鉄"
		},
		desc: {
			en: "Heavy brushed gunmetal steel contrasted with matte terracotta rust blooms in recesses.",
			es: "Acero pavonado cepillado en contraste con manchas de óxido terracota mate.",
			de: "Schwerer gebürsteter Stahl im Kontrast zu matten Rostblüten in den Vertiefungen.",
			fr: "Acier canon brossé contrastant avec des plaques de rouille terre cuite mate.",
			zh: "厚重枪灰锻钢表面与凹陷处哑光铁锈形成鲜明质感反差。",
			jp: "無骨なガンメタル鋼と窪みに広がる赤錆の質感。"
		},
		flags: F.Metal
	},
	ooze: {
		name: {
			en: "Necrotic Ooze",
			es: "Cieno Necrótico",
			de: "Nekrotischer Schleim",
			fr: "Vase Nécrotique",
			zh: "死灵黏液",
			jp: "ネクロティックウーズ"
		},
		desc: {
			en: "Blown glass half-filled with translucent emerald necrotic slime and rising spores.",
			es: "Vidrio soplado medio lleno de baba necrótica esmeralda y esporas ascendentes.",
			de: "Mundgeblasenes Glas halb gefüllt mit smaragdgrünem nekrotischem Schleim.",
			fr: "Verre soufflé à demi rempli de vase nécrotique émeraude et de spores montantes.",
			zh: "吹制玻璃半盛半透明翠绿死灵黏液与翻涌毒孢。",
			jp: "半透明の深緑スライムと胞子が揺れる吹きガラス容器。"
		},
		flags: F.Nature | F.Shadow | F.Volumetric
	},
	bone: {
		name: {
			en: "Antique Bone",
			es: "Hueso Antiguo",
			de: "Antiker Knochen",
			fr: "Os Antique",
			zh: "古象牙骨",
			jp: "アンティークボーン"
		},
		desc: {
			en: "Carved bleached skeletal ivory with dark-umber patina and fine stress fractures.",
			es: "Marfil óseo tallado y blanqueado con pátina oscura y finas grietas antiguas.",
			de: "Geschnitztes gebleichtes Knochenbein mit dunkler Patina und feinen Haarrissen.",
			fr: "Ivoire osseux sculpté et blanchi, patiné d’ombre foncée et parcouru de fines fissures.",
			zh: "雕琢泛白古骨，棱缝沉淀暗褐髓垢并带细密风化裂纹。",
			jp: "深褐色の古色と微細なひび割れが刻まれた彫刻骨ダイス。"
		},
		flags: F.Stone | F.Shadow
	},
	fungal: {
		name: {
			en: "Forest Fungal",
			es: "Hongo del Bosque",
			de: "Waldpilz",
			fr: "Fongique Forestier",
			zh: "幽林蕈苔",
			jp: "森の菌糸"
		},
		desc: {
			en: "Moss-draped dark bark overgrown with glowing turquoise caps and mycelium veins.",
			es: "Corteza oscura cubierta de musgo, setas turquesa luminosas y venas de micelio.",
			de: "Moosbewachsene Rinde mit leuchtend türkisen Pilzkappen und Myzeladern.",
			fr: "Écorce sombre couverte de mousse, de champignons turquoise lumineux et de mycélium.",
			zh: "覆满翠绿绒苔的暗色林木，滋生发光青绿蘑菇与菌丝脉络。",
			jp: "苔むした樹皮に青緑の発光キノコと菌糸が這う森のダイス。"
		},
		flags: F.Nature
	},
	wood: {
		name: {
			en: "Corrupted Wood",
			es: "Madera Corrupta",
			de: "Verderbtes Holz",
			fr: "Bois Corrompu",
			zh: "腐化古木",
			jp: "蝕まれし古木"
		},
		desc: {
			en: "Seamless charred-oak heartwood rings split by arcane violet blight fissures.",
			es: "Anillos de roble carbonizado hendidos por fisuras de plaga violeta arcana.",
			de: "Verkohlte Eichenjahresringe durchzogen von violett glühenden Verderbnisrissen.",
			fr: "Cernes de chêne calciné fendus par des crevasses violettes de fléau arcanique.",
			zh: "无缝三维焦黑橡木年轮，裂隙间渗出幽紫奥术腐光。",
			jp: "炭化した樫の年輪に紫の魔力枯れが走る古木ダイス。"
		},
		flags: F.Nature | F.Shadow
	},
	art: {
		name: {
			en: "Pack Art (Clean PBR)",
			es: "Arte Base (PBR Limpio)",
			de: "Basis-PBR",
			fr: "Art de Base (PBR Pur)",
			zh: "标准纯净材质",
			jp: "クリーンPBR"
		},
		desc: {
			en: "Clean ORC baseline PBR resin finish ready for custom face art and decals.",
			es: "Acabado base de resina PBR listo para arte personalizado y emblemas.",
			de: "Klares ORC-Basis-PBR-Harz bereit für eigene Motive und Gravuren.",
			fr: "Finition résine PBR de base prête pour des motifs et décalcomanies sur mesure.",
			zh: "纯净标准ORC物理树脂基底，适合定制面纹与徽记。",
			jp: "カスタム模様やデカールに適したクリーンな標準PBRレジン。"
		},
		flags: F.None
	},
	starforged: {
		name: {
			en: "Starforged Nebula",
			es: "Nebulosa Estelar",
			de: "Sternennebel",
			fr: "Nébuleuse Stellaire",
			zh: "星铸星云",
			jp: "星雲の鍛造"
		},
		desc: {
			en: "Parallax cosmic nebula suspended inside polished astral glass with inlaid gold.",
			es: "Nebulosa cósmica con paralaje suspendida en vidrio astral con oro incrustado.",
			de: "Kosmischer Nebel mit Tiefenparallaxe in poliertem Astralglas mit Goldeinlagen.",
			fr: "Nébuleuse cosmique en parallaxe suspendue dans un verre astral incrusté d’or.",
			zh: "抛光星辰玻璃中悬浮视差深空星云，缀以描金数字。",
			jp: "磨かれた星界ガラスに奥行きある星雲と金象嵌を封じたダイス。"
		},
		flags: F.Arcane | F.Light | F.Volumetric
	},
	"obsidian-gold": {
		name: {
			en: "Kintsugi Obsidian",
			es: "Obsidiana Kintsugi",
			de: "Kintsugi-Obsidian",
			fr: "Obsidienne Kintsugi",
			zh: "金缮黑曜",
			jp: "金継ぎ黒曜石"
		},
		desc: {
			en: "Volcanic black glass mended with raised liquid-gold kintsugi seams.",
			es: "Vidrio volcánico negro reparado con vetas elevadas de oro líquido kintsugi.",
			de: "Schwarzes Vulkanglas geflickt mit erhabenen Kintsugi-Goldnähten.",
			fr: "Verre volcanique noir réparé par des veines d’or liquide kintsugi en relief.",
			zh: "漆黑火山黑曜石以凸起流动金缮纹路匠心修补。",
			jp: "漆黒の黒曜石を艶やかな金の継ぎ目で修復した金継ぎ意匠。"
		},
		flags: F.Stone | F.Metal | F.Light
	},
	"opal-prism": {
		name: {
			en: "Opal Prism",
			es: "Prisma de Ópalo",
			de: "Opalprisma",
			fr: "Prisme d’Opale",
			zh: "欧泊棱彩",
			jp: "オパールプリズム"
		},
		desc: {
			en: "Precious crystal opal with vivid 3D cellular silica play-of-color from every angle.",
			es: "Ópalo cristalino precioso con destellos celulares multicolores desde todo ángulo.",
			de: "Edler Kristallopal mit lebhaftem zellulärem Farbenspiel aus jedem Blickwinkel.",
			fr: "Opale cristalline précieuse aux feux cellulaires irisés visibles sous tout angle.",
			zh: "珍稀澳洲水晶欧泊，任意视角皆呈现灵动游彩火光。",
			jp: "あらゆる角度から鮮烈な遊色効果が煌めく結晶オパール。"
		},
		flags: F.Light | F.Arcane
	},
	"liquid-mercury": {
		name: {
			en: "Liquid Mercury",
			es: "Mercurio Líquido",
			de: "Flüssiges Quecksilber",
			fr: "Mercure Liquide",
			zh: "流银水银",
			jp: "液体水銀"
		},
		desc: {
			en: "Mirror-chrome quicksilver with laser-etched obsidian numerals and fluid ripples.",
			es: "Azogue cromado espejo con números grabados en obsidiana y ondas líquidas.",
			de: "Spiegelblankes Quecksilber mit dunklen Gravurziffern und fließenden Wellen.",
			fr: "Vif-argent chromé miroir aux chiffres gravés obsidienne et ondulations fluides.",
			zh: "镜面液态水银泛起柔波，配以深黑激光蚀刻数字。",
			jp: "波打つ鏡面クロームの液体水銀に漆黒の刻印数字。"
		},
		flags: F.Metal
	},
	"jade-dragon": {
		name: {
			en: "Imperial Jade",
			es: "Jade Imperial",
			de: "Kaiserjade",
			fr: "Jade Impérial",
			zh: "御翠龙玉",
			jp: "翡翠龍玉"
		},
		desc: {
			en: "Carved translucent celadon nephrite jade with misty veins and gilded carving.",
			es: "Jade nefrita celadón translúcido con vetas brumosas y tallado dorado.",
			de: "Durchscheinende Seladon-Jade mit wolkigen Adern und vergoldeten Ziffern.",
			fr: "Jade néphrite céladon translucide veiné de brume et gravé à l’or.",
			zh: "温润青白和田翡翠，玉脉如雾并饰描金精雕。",
			jp: "柔らかな雲脈と金彫りを備えた半透明の翡翠ダイス。"
		},
		flags: F.Nature | F.Stone | F.Volumetric
	},
	"damascus-steel": {
		name: {
			en: "Damascus Forge",
			es: "Forja de Damasco",
			de: "Damastschmiede",
			fr: "Forge de Damas",
			zh: "大马士革锻钢",
			jp: "ダマスカス鍛鋼"
		},
		desc: {
			en: "Pattern-welded folded carbon and nickel steel with blued temper bevel sheen.",
			es: "Acero plegado al carbono y níquel con brillo templado azulado en biseles.",
			de: "Gefalteter Damaststahl aus Kohlenstoff- und Nickelstahl mit gebläuten Kanten.",
			fr: "Acier damassé forgé au carbone et nickel aux biseaux bleu-trempé.",
			zh: "折叠锻打碳镍大马士革钢，棱角带回火蓝钢光泽。",
			jp: "折り重ね鍛造の波紋と焼き入れ青光りが映えるダマスカス鋼。"
		},
		flags: F.Metal
	},
	"biolum-coral": {
		name: {
			en: "Abyssal Reef",
			es: "Arrecife Abisal",
			de: "Tiefseeriff",
			fr: "Récif Abyssal",
			zh: "深海珊瑚",
			jp: "深海珊瑚礁"
		},
		desc: {
			en: "Deep ocean basalt encrusted with pulsing magenta and cyan bioluminescent coral.",
			es: "Basalto oceánico incrustado de coral bioluminiscente magenta y cian palpitante.",
			de: "Tiefseebasalt bewachsen mit pulsierenden magenta- und cyanfarbenen Korallen.",
			fr: "Basalte océanique incrusté de coraux bioluminescents magenta et cyan palpitants.",
			zh: "深海玄武岩覆满脉动洋红与青蓝荧光珊瑚。",
			jp: "深海の玄武岩に鮮やかな発光珊瑚が息づくダイス。"
		},
		flags: F.Nature | F.Volumetric
	},
	"amber-fossil": {
		name: {
			en: "Fossilized Amber",
			es: "Ámbar Fosilizado",
			de: "Fossiler Bernstein",
			fr: "Ambre Fossilisé",
			zh: "远古琥珀",
			jp: "化石琥珀"
		},
		desc: {
			en: "Warm translucent Baltic amber with suspended ancient organic inclusions.",
			es: "Ámbar báltico cálido translúcido con antiguas inclusiones orgánicas suspendidas.",
			de: "Warmer durchscheinender Ostseebernstein mit schwebenden urzeitlichen Einschlüssen.",
			fr: "Ambre baltique chaud et translucide renfermant d’anciennes inclusions organiques.",
			zh: "温润澄澈波罗的海琥珀，封存远古自然内含物。",
			jp: "温かな透明感と古代の内包物を閉じ込めたバルト琥珀。"
		},
		flags: F.Nature | F.Light | F.Volumetric
	},
	"porcelain-cobalt": {
		name: {
			en: "Porcelain & Cobalt",
			es: "Porcelana y Cobalto",
			de: "Kobaltporzellan",
			fr: "Porcelaine & Cobalt",
			zh: "青花瓷韵",
			jp: "染付白磁"
		},
		desc: {
			en: "Kiln-fired bone porcelain glazed with cobalt brushwork and fine hairline crackle.",
			es: "Porcelana fina horneada con pinceladas de cobalto y delicado craquelado.",
			de: "Gebranntes Knochenporzellan mit Kobaltmalerei und feinem Glasurkrakelee.",
			fr: "Porcelaine fine émaillée au pinceau bleu cobalt et finement craquelée.",
			zh: "窑烧骨瓷釉面，绘以青花钴蓝笔意与开片冰裂纹。",
			jp: "白磁に呉須の筆致と繊細な貫入を焼き付けた染付意匠。"
		},
		flags: F.Light | F.Stone
	},
	"cyber-circuit": {
		name: {
			en: "Aether Circuit",
			es: "Circuito Etéreo",
			de: "Ätherschaltkreis",
			fr: "Circuit Éthéré",
			zh: "以太回路",
			jp: "エーテル回路"
		},
		desc: {
			en: "Machined carbon-titanium housing inlaid with pulsing orthogonal circuit traces.",
			es: "Carcasa de carbono-titanio mecanizada con pistas de circuito ortogonales pulsantes.",
			de: "Gefrästes Karbon-Titan-Gehäuse mit pulsierenden orthogonalen Leiterbahnen.",
			fr: "Boîtier carbone-titane usiné incrusté de pistes de circuit lumineuses pulsantes.",
			zh: "精密碳钛外壳，嵌刻律动发光的正交魔导电路。",
			jp: "カーボンチタン筐体に脈打つ回路パターンを刻んだ魔導工学ダイス。"
		},
		flags: F.Arcane | F.Metal | F.Storm | F.Volumetric
	},
	"blood-marble": {
		name: {
			en: "Carrara & Crimson",
			es: "Carrara y Carmesí",
			de: "Carrara & Karmin",
			fr: "Carrare & Cramoisi",
			zh: "绯脉白玉石",
			jp: "深紅大理石"
		},
		desc: {
			en: "Honed ivory Carrara marble streaked with smoky slate and deep burgundy veins.",
			es: "Mármol de Carrara marfil pulido con vetas gris humo y borgoña profundo.",
			de: "Geschliffener elfenbeinfarbener Carrara-Marmor mit Schiefer- und Weinrotadern.",
			fr: "Marbre de Carrare ivoire adouci parcouru de veines ardoise et bordeaux profond.",
			zh: "温润象牙白卡拉拉大理石，交织烟灰与深绯纹理。",
			jp: "象牙色のカラーラ大理石に煙灰と深紅の脈が走る石材。"
		},
		flags: F.Stone
	},
	"solar-eclipse": {
		name: {
			en: "Solar Eclipse",
			es: "Eclipse Solar",
			de: "Sonnenfinsternis",
			fr: "Éclipse Solaire",
			zh: "日冕蚀影",
			jp: "皆既日食"
		},
		desc: {
			en: "Umbral matte black core encircled by a blazing golden solar-corona rim.",
			es: "Núcleo negro umbral mate rodeado por un aro ardiente de corona solar dorada.",
			de: "Tiefschwarzer Kern umgeben von einem glühenden goldenen Sonnenkorona-Rand.",
			fr: "Cœur noir d’ombre mat ceint d’un halo brûlant de couronne solaire dorée.",
			zh: "哑光本影黑核，外缘环绕炽烈鎏金日冕光环。",
			jp: "漆黒の本影を黄金のコロナ光輪が縁取る日食ダイス。"
		},
		flags: F.Fire | F.Light | F.Shadow | F.Volumetric
	},
	"sauron-eye": {
		name: {
			en: "Eye of Sauron",
			es: "Ojo Ardiente",
			de: "Flammendes Auge",
			fr: "Œil Ardent",
			zh: "魔君烈瞳",
			jp: "炎の魔眼"
		},
		desc: {
			en: "Charred obsidian housing a lidless 3D burning eye that tracks the viewer.",
			es: "Obsidiana carbonizada con un ojo ardiente 3D sin párpado que sigue la mirada.",
			de: "Verkohlter Obsidian mit einem lidlosen brennenden 3D-Auge, das dem Blick folgt.",
			fr: "Obsidienne calcinée renfermant un œil de feu 3D sans paupière qui suit le regard.",
			zh: "焦黑黑曜石中悬嵌追随视线的三维炽焰竖瞳。",
			jp: "見る者を追う瞼なき立体炎眼を封じた黒曜石ダイス。"
		},
		flags: F.Fire | F.Shadow | F.Volumetric
	},
	"black-hole": {
		name: {
			en: "Singularity",
			es: "Singularidad",
			de: "Singularität",
			fr: "Singularité",
			zh: "黑洞奇点",
			jp: "特異点"
		},
		desc: {
			en: "Optical prism suspending a 3D event horizon with warped golden accretion disk.",
			es: "Prisma óptico que suspende un horizonte de sucesos 3D con disco de acreción dorado.",
			de: "Optisches Prisma mit 3D-Ereignishorizont und gekrümmter goldener Akkretionsscheibe.",
			fr: "Prisme optique suspendant un horizon des événements 3D et son disque d’accrétion doré.",
			zh: "深空棱镜封存三维黑洞视界与引力弯折金色吸积盘。",
			jp: "重力で歪む黄金の降着円盤と事象の地平面を宿す光学プリズム。"
		},
		flags: F.Shadow | F.Arcane | F.Light | F.Volumetric
	},
	"storm-core": {
		name: {
			en: "Tempest Bottle",
			es: "Botella de Tempestad",
			de: "Sturmflasche",
			fr: "Flacon de Tempête",
			zh: "瓶中雷暴",
			jp: "封じられた嵐"
		},
		desc: {
			en: "Smoked storm-glass trapping churning dark thunderclouds and violet-white lightning.",
			es: "Vidrio ahumado de tormenta que atrapa nubarrones oscuros y relámpagos violeta.",
			de: "Rauchiges Sturmglas mit wirbelnden Gewitterwolken und violett-weißen Blitzen.",
			fr: "Verre d’orage fumé emprisonnant des nuages tourmentés et des éclairs violet-blanc.",
			zh: "烟灰风暴玻璃封存翻滚雷云与紫白电弧闪光。",
			jp: "スモークガラスの中で雷雲と紫白の稲妻が渦巻く嵐の瓶。"
		},
		flags: F.Storm | F.Volumetric
	},
	"dragon-heart": {
		name: {
			en: "Dragon Heart",
			es: "Corazón de Dragón",
			de: "Drachenherz",
			fr: "Cœur de Dragon",
			zh: "真龙之心",
			jp: "竜の心臓"
		},
		desc: {
			en: "Volcanic obsidian glass suspending a living beating 3D fiery dragon heart.",
			es: "Vidrio de obsidiana volcánica con un corazón de dragón 3D ardiente y palpitante.",
			de: "Vulkanisches Obsidianglas mit einem schlagenden feurigen 3D-Drachenherz.",
			fr: "Verre d’obsidienne volcanique renfermant un cœur de dragon 3D brûlant et palpitant.",
			zh: "火山黑曜玻璃中悬跳着脉动熔火动脉的三维龙心。",
			jp: "溶岩の脈を打つ生きた立体竜心を封じた火山黒曜ガラス。"
		},
		flags: F.Fire | F.Volumetric
	},
	"mana-elixir": {
		name: {
			en: "Mana Elixir",
			es: "Elixir de Maná",
			de: "Mana-Elixier",
			fr: "Élixir de Mana",
			zh: "魔力灵药",
			jp: "マナエリクサー"
		},
		desc: {
			en: "Low-viscosity sapphire mana potion sloshing briskly inside clear crystal.",
			es: "Poción de maná zafiro fluida que se agita vivamente dentro de cristal puro.",
			de: "Dünnflüssiger Saphir-Manatrank, der lebhaft in klarem Kristall schwappt.",
			fr: "Potion de mana saphir fluide ondoyant vivement dans un cristal limpide.",
			zh: "清澈水晶中轻盈晃动的湛蓝魔力药剂与细密灵泡。",
			jp: "透明結晶の中で軽やかに揺らぐ蒼いマナポーション。"
		},
		flags: F.Arcane | F.Volumetric
	},
	"venom-vial": {
		name: {
			en: "Venom Vial",
			es: "Frasco de Veneno",
			de: "Giftphiole",
			fr: "Fiole de Venin",
			zh: "剧毒药瓶",
			jp: "毒液の瓶"
		},
		desc: {
			en: "High-viscosity syrupy alchemical venom with heavy slow waves and toxic globules.",
			es: "Veneno alquímico espeso con olas lentas pesadas y glóbulos tóxicos flotantes.",
			de: "Zähflüssiges alchemistisches Gift mit trägen Wellen und schwebenden Tropfen.",
			fr: "Venin alchimique sirupeux aux vagues lentes et lourdes chargées de globules toxiques.",
			zh: "粘稠炼金毒液缓缓翻涌，伴随厚重液面与悬浮毒珠。",
			jp: "重く粘性のある錬金毒液と毒の雫がゆっくり揺れる小瓶。"
		},
		flags: F.Nature | F.Shadow | F.Volumetric
	},
	"faewild-spore": {
		name: {
			en: "Faewild Spore",
			es: "Espora Feérica",
			de: "Feenwild-Spore",
			fr: "Spore Féerique",
			zh: "妖境灵孢",
			jp: "妖精界の胞子"
		},
		desc: {
			en: "Emerald-teal glass suspending drifting bioluminescent mint spores and tendrils.",
			es: "Vidrio esmeralda que suspende esporas menta bioluminiscentes y zarcillos etéreos.",
			de: "Smaragdblaues Glas mit schwebenden biolumineszenten Minzsporen und Ranken.",
			fr: "Verre émeraude renfermant des spores menthe bioluminescentes et des vrilles lumineuses.",
			zh: "翠青玻璃中悬浮闪烁薄荷荧光的妖境孢子与纤丝。",
			jp: "翠緑のガラスに発光ミント胞子と光の蔓が漂う妖精ダイス。"
		},
		flags: F.Nature | F.Arcane | F.Volumetric
	},
	"spider-web": {
		name: {
			en: "Widow Silk",
			es: "Seda de Viuda",
			de: "Witwenseide",
			fr: "Soie de Veuve",
			zh: "寡妇银丝",
			jp: "黒後家の銀糸"
		},
		desc: {
			en: "Midnight obsidian glass suspending crisp 3D silver spiderweb strands and dewdrops.",
			es: "Vidrio obsidiana nocturno con finas hebras de telaraña plateada 3D y gotas de rocío.",
			de: "Mitternachtsglas mit feinen silbernen 3D-Spinnenfäden und glitzernden Tautropfen.",
			fr: "Verre obsidienne nocturne suspendant une toile d’araignée 3D argentée et sa rosée.",
			zh: "午夜黑曜玻璃内悬织精致三维银色蛛网与晶莹露珠。",
			jp: "漆黒ガラスの中に繊細な立体銀糸の蜘蛛の巣と露を封じたダイス。"
		},
		flags: F.Shadow | F.Volumetric
	},
	"clockwork-atelier": {
		name: {
			en: "Clockwork Atelier",
			es: "Atelier de Relojería",
			de: "Uhrmacher-Atelier",
			fr: "Atelier Horloger",
			zh: "精工钟表坊",
			jp: "時計工房"
		},
		desc: {
			en: "Openworked skeleton tourbillon with dual-depth rose-gold and brass gear trains.",
			es: "Tourbillon abierto con trenes de engranajes de oro rosa y latón a doble profundidad.",
			de: "Offenes Skelett-Tourbillon mit zweilagigem Rotgold- und Messingräderwerk.",
			fr: "Tourbillon ajouré à double profondeur d’engrenages en or rose et laiton.",
			zh: "双层景深玫瑰金与黄铜啮合齿轮组，配午夜蓝玑镂表盘。",
			jp: "二重深度のローズゴールドと真鍮歯車が噛み合う高級時計機構。"
		},
		flags: F.Metal | F.Light | F.Volumetric
	},
	"abyssal-veil": {
		name: {
			en: "Abyssal Veil",
			es: "Velo Abisal",
			de: "Abgrundschleier",
			fr: "Voile Abyssal",
			zh: "深渊轻纱",
			jp: "深淵のヴェール"
		},
		desc: {
			en: "Refined subtle Abyssal Void variant with whisper-thin silver-violet star filaments.",
			es: "Variante sutil del Vacío Abisal con finísimos filamentos estelares plata-violeta.",
			de: "Feinere Variante der Abgrundleere mit hauchdünnen silber-violetten Sternfäden.",
			fr: "Variante subtile du Vide Abyssal aux filaments stellaires argent-violet très fins.",
			zh: "深渊虚空雅致变体，银紫星丝纤细柔和且读数清晰。",
			jp: "銀紫の極細星座フィラメントが静かに瞬く深淵の繊細版。"
		},
		flags: F.Shadow | F.Arcane | F.Volumetric
	},
	"mercury-cyber": {
		name: {
			en: "Neon Quicksilver",
			es: "Azogue Neón",
			de: "Neon-Quecksilber",
			fr: "Vif-Argent Néon",
			zh: "霓虹流银",
			jp: "ネオン水銀"
		},
		desc: {
			en: "Mirror-chrome liquid mercury paired with glowing electric ice-cyan carved numerals.",
			es: "Mercurio líquido espejo combinado con números tallados en cian eléctrico brillante.",
			de: "Spiegelndes Quecksilber kombiniert mit elektrisch leuchtenden eisblauen Ziffern.",
			fr: "Mercure liquide chromé miroir rehaussé de chiffres gravés cyan électrique.",
			zh: "镜面流银融合电光冰蓝发光蚀刻数字，科幻感十足。",
			jp: "鏡面の液体水銀に電光シアンの発光数字を組み合わせた変種。"
		},
		flags: F.Metal | F.Storm
	},
	"widow-crimson": {
		name: {
			en: "Widow Silk: Blood Sigil",
			es: "Seda de Viuda: Sello Sangre",
			de: "Witwenseide: Blutsiegel",
			fr: "Soie de Veuve : Sceau Sang",
			zh: "寡妇银丝·赤印",
			jp: "黒後家の銀糸・紅印"
		},
		desc: {
			en: "Widow Silk variant pairing the 3D silver web with glowing blood-crimson numerals.",
			es: "Variante de Seda de Viuda que une la telaraña plateada 3D con números carmesí ardientes.",
			de: "Variante der Witwenseide mit silbernem 3D-Netz und glühend blutroten Ziffern.",
			fr: "Variante de Soie de Veuve associant la toile argentée 3D à des chiffres cramoisis ardents.",
			zh: "寡妇银丝绯红变体，三维银网搭配灼亮血红沙漏数字。",
			jp: "立体の銀蜘蛛の巣に灼熱の深紅数字を合わせた特別変種。"
		},
		flags: F.Shadow | F.Fire | F.Volumetric
	},
	"deep-space": {
		name: {
			en: "Deep Space Stardust",
			es: "Polvo Estelar Profundo",
			de: "Tiefraum-Sternenstaub",
			fr: "Poussière d’Étoiles",
			zh: "深空星尘",
			jp: "深宇宙スターダスト"
		},
		desc: {
			en: "Multi-depth cosmic void with violet-teal galactic dust lanes and golden stardust.",
			es: "Vacío cósmico profundo con franjas galácticas violeta-turquesa y polvo estelar dorado.",
			de: "Tiefenräumliche Kosmosleere mit violett-türkisen Galaxienbändern und Goldstaub.",
			fr: "Vide cosmique profond traversé de nuées galactiques violet-sarcelle et de poussière d’or.",
			zh: "多景深浩瀚深空，紫青星系尘带与流金星屑璀璨闪烁。",
			jp: "紫青の銀河塵と黄金の星屑が奥深く煌めく深宇宙ガラス。"
		},
		flags: F.Arcane | F.Shadow | F.Light | F.Volumetric
	},
	"sakura-glass": {
		name: {
			en: "Sakura Blossom",
			es: "Flor de Cerezo",
			de: "Kirschblüte",
			fr: "Fleur de Cerisier",
			zh: "落樱水晶",
			jp: "桜花ガラス"
		},
		desc: {
			en: "Clear rose-quartz glass suspending tumbling 3D cherry-blossom petals and gold pollen.",
			es: "Vidrio cuarzo rosa claro con pétalos de cerezo 3D flotantes y polen dorado.",
			de: "Klares Rosenquarzglas mit schwebenden 3D-Kirschblütenblättern und Goldpollen.",
			fr: "Verre quartz rose limpide renfermant des pétales de cerisier 3D et du pollen doré.",
			zh: "澄澈粉晶玻璃内悬浮轻舞的三维樱花花瓣与点点金粉。",
			jp: "淡紅の水晶ガラスに舞う立体桜花びらと金色の花粉。"
		},
		flags: F.Nature | F.Light | F.Volumetric
	},
	"aurora-borealis": {
		name: {
			en: "Aurora Borealis",
			es: "Aurora Boreal",
			de: "Nordlicht",
			fr: "Aurore Boréale",
			zh: "北极极光",
			jp: "オーロラ"
		},
		desc: {
			en: "Arctic night-sky crystal encapsulating undulating 3D emerald and violet aurora curtains.",
			es: "Cristal nocturno ártico que encapsula cortinas ondulantes de aurora esmeralda y violeta.",
			de: "Arktischer Nachtkristall mit wogenden smaragdgrünen und violetten Nordlichtschleiern.",
			fr: "Cristal nocturne arctique renfermant des voiles ondulants d’aurore émeraude et violette.",
			zh: "极夜水晶中流转着三维翡翠、青蓝与紫罗兰极光帷幕。",
			jp: "極夜の結晶に揺らめく翠と紫の立体オーロラカーテン。"
		},
		flags: F.Frost | F.Light | F.Storm | F.Volumetric
	},
	"phoenix-feather": {
		name: {
			en: "Phoenix Plume",
			es: "Pluma de Fénix",
			de: "Phönixfeder",
			fr: "Plume de Phénix",
			zh: "凤凰火羽",
			jp: "不死鳥の羽根"
		},
		desc: {
			en: "Smoked amber crystal suspending a swaying luminous golden-scarlet 3D flame feather.",
			es: "Cristal ámbar ahumado que suspende una pluma de fuego 3D dorada y escarlata.",
			de: "Rauchiger Bernsteinkristall mit einer schwebenden gold-scharlachroten 3D-Flammenfeder.",
			fr: "Cristal ambré fumé suspendant une plume de flamme 3D or et écarlate ondoyante.",
			zh: "烟琥珀水晶中轻曳着流光赤金三维凤凰火羽与余烬。",
			jp: "燻し琥珀の中に揺れる金紅の不死鳥の炎羽と舞う火の粉。"
		},
		flags: F.Fire | F.Light | F.Volumetric
	},
	"abyssal-jelly": {
		name: {
			en: "Abyssal Jellyfish",
			es: "Medusa Abisal",
			de: "Tiefseequalle",
			fr: "Méduse Abyssale",
			zh: "深海萤母",
			jp: "深海クラゲ"
		},
		desc: {
			en: "Midnight-ocean glass enclosing a pulsing bioluminescent cyan-magenta jellyfish.",
			es: "Vidrio marino nocturno con una medusa bioluminiscente cian y magenta palpitante.",
			de: "Tiefseeglas mit einer pulsierenden biolumineszenten Cyan-Magenta-Qualle.",
			fr: "Verre d’océan nocturne renfermant une méduse bioluminescente cyan et magenta.",
			zh: "午夜深海玻璃中游弋着脉动青紫荧光触须的水母。",
			jp: "漆黒の海ガラスに青紫の発光クラゲが脈打つ幻想ダイス。"
		},
		flags: F.Nature | F.Arcane | F.Volumetric
	},
	"stained-cathedral": {
		name: {
			en: "Cathedral Glass",
			es: "Vitral de Catedral",
			de: "Kathedralglas",
			fr: "Vitrail de Cathédrale",
			zh: "圣堂彩窗",
			jp: "大聖堂ステンドグラス"
		},
		desc: {
			en: "Forged lead-came stained glass holding sunlit ruby, sapphire, emerald, and gold panes.",
			es: "Vitral emplomado forjado con paneles luminosos de rubí, zafiro, esmeralda y oro.",
			de: "Bleigefasstes Buntglas mit leuchtenden Rubin-, Saphir-, Smaragd- und Goldfeldern.",
			fr: "Vitrail serti de plomb aux verres rubis, saphir, émeraude et or baignés de soleil.",
			zh: "锻造铅框镶嵌红蓝绿金瑰丽圣堂彩绘宝石玻璃。",
			jp: "鉛枠に紅・蒼・翠・金の宝石ガラスを嵌めた大聖堂のステンドグラス。"
		},
		flags: F.Light | F.Metal
	}
};
function Te(e, t) {
	return t === "solid" ? `Original procedural WGSL PBR surface (${e} archetype, solid pass).` : `Original procedural WGSL PBR + volumetric interior (${e} archetype, core: ${t}).`;
}
var I = N.map((e) => {
	let t = we[e.presetId];
	if (!t) throw Error(`Missing localized entry copy for preset "${e.presetId}"`);
	let n = e.featured ? 80 : e.category === "orc-official" ? 65 : 50;
	return {
		slug: `dice.${e.id}`,
		pack: "orc-dice-foundry",
		recipeId: e.id,
		presetId: e.presetId,
		layer: e.layer,
		category: e.category,
		name: t.name,
		desc: t.desc,
		contents: Te(e.archetype, e.interiorMode),
		archetype: e.archetype,
		interiorMode: e.interiorMode,
		labelVfx: e.labelVfx,
		cost: e.cost,
		priority: n,
		preload: e.featured || e.category === "orc-official",
		flags: t.flags,
		recommendedSound: e.recommendedSound
	};
}), Ee = new Map(I.map((e) => [e.slug, e])), De = [
	{
		legacySlug: "blood-glass",
		recommendedRecipeId: "surface.blood-glass",
		variantRecipeIds: ["surface.mana-elixir", "surface.venom-vial"],
		notes: "Direct volumetric sloshing ruby liquid vessel; mana-elixir and venom-vial provide distinct viscosity variants."
	},
	{
		legacySlug: "crystal",
		recommendedRecipeId: "surface.crystal",
		variantRecipeIds: ["surface.opal-prism", "surface.stained-cathedral"],
		notes: "Amethyst crystal heart with orbiting runic rings."
	},
	{
		legacySlug: "magma",
		recommendedRecipeId: "surface.magma",
		variantRecipeIds: ["surface.dragon-heart", "surface.phoenix-feather"],
		notes: "Approved porous basalt magma shell with deep ember fissures."
	},
	{
		legacySlug: "runestone",
		recommendedRecipeId: "surface.runestone",
		variantRecipeIds: ["surface.cyber-circuit", "surface.solar-eclipse"],
		notes: "Reworked clean Norse slate with glowing cyan carved runes."
	},
	{
		legacySlug: "gilded",
		recommendedRecipeId: "surface.gilded",
		variantRecipeIds: ["surface.obsidian-gold", "surface.clockwork"],
		notes: "Reworked 24k satin-brushed solid bullion gold with antique patina."
	},
	{
		legacySlug: "clockwork",
		recommendedRecipeId: "surface.clockwork",
		variantRecipeIds: ["surface.clockwork-atelier"],
		notes: "Haute-horlogerie skeleton tourbillon; clockwork-atelier adds dual-depth meshing rose-gold gears."
	},
	{
		legacySlug: "frost",
		recommendedRecipeId: "surface.frost",
		variantRecipeIds: ["surface.aurora-borealis", "surface.opal-prism"],
		notes: "Glacial refractive prism with frosted rime bevels."
	},
	{
		legacySlug: "spectral",
		recommendedRecipeId: "surface.spectral",
		variantRecipeIds: ["surface.spectral-dagger", "surface.abyssal-jelly"],
		notes: "Translucent ectoplasmic veil with drifting volumetric wisps."
	},
	{
		legacySlug: "spectral-dagger",
		recommendedRecipeId: "surface.spectral-dagger",
		variantRecipeIds: ["surface.damascus-steel", "surface.liquid-mercury"],
		notes: "Quenched astral Damascus steel with Fresnel edge shimmer."
	},
	{
		legacySlug: "abyssal",
		recommendedRecipeId: "surface.abyssal",
		variantRecipeIds: [
			"surface.abyssal-veil",
			"surface.deep-space",
			"surface.black-hole"
		],
		notes: "3D polyhedral constellation interior; abyssal-veil provides the subtler gossamer variant."
	},
	{
		legacySlug: "black-dice",
		recommendedRecipeId: "surface.black-dice",
		variantRecipeIds: ["surface.shadow", "surface.obsidian-gold"],
		notes: "Preserves the sleek stealth obsidian look separated from living Shadow smoke VFX."
	},
	{
		legacySlug: "shadow",
		recommendedRecipeId: "surface.shadow",
		variantRecipeIds: ["surface.black-dice", "surface.abyssal-veil"],
		notes: "Dedicated curl-warped billowing ink smoke VFX inside smoked glass."
	},
	{
		legacySlug: "rust",
		recommendedRecipeId: "surface.rust",
		variantRecipeIds: ["surface.damascus-steel"],
		notes: "Reworked brushed gunmetal steel contrasted against matte terracotta rust pools."
	},
	{
		legacySlug: "ooze",
		recommendedRecipeId: "surface.ooze",
		variantRecipeIds: ["surface.venom-vial", "surface.faewild-spore"],
		notes: "Blown optical glass half-filled with sloshing emerald necrotic slime."
	},
	{
		legacySlug: "bone",
		recommendedRecipeId: "surface.bone",
		variantRecipeIds: ["surface.blood-marble", "surface.porcelain-cobalt"],
		notes: "Reworked carved skeletal ivory with umber marrow patina and hairline fractures."
	},
	{
		legacySlug: "fungal",
		recommendedRecipeId: "surface.fungal",
		variantRecipeIds: ["surface.faewild-spore", "surface.jade-dragon"],
		notes: "Reworked woodland moss & turquoise toadstools; faewild-spore retains the luminous mint spore glass."
	},
	{
		legacySlug: "wood",
		recommendedRecipeId: "surface.wood",
		variantRecipeIds: ["surface.amber-fossil"],
		notes: "Seamless 3D charred-oak heartwood rings split by arcane violet blight fissures."
	},
	{
		legacySlug: "art",
		recommendedRecipeId: "surface.art",
		variantRecipeIds: ["surface.porcelain-cobalt", "surface.blood-marble"],
		notes: "Clean ORC baseline PBR resin finish ready for custom face art and decals."
	}
];
function Oe(e) {
	return De.find((t) => t.legacySlug === e);
}
// src/orc-dice-foundry/shaders/instancedShaders.ts
var ke = 64, Ae = 6, je = 24, Me = 1536, Ne = 12, Pe = 48, Fe = 8192, Ie = "\nstruct SceneUniforms {\n  viewProj: mat4x4<f32>,\n  cameraPosTime: vec4<f32>,\n  bgExposure: vec4<f32>,\n};\n\nstruct PaletteUniforms {\n  entries: array<vec4<f32>, 384>, // 64 presets * 6 vec4\n};\n\n@group(0) @binding(0) var<uniform> scene: SceneUniforms;\n@group(1) @binding(0) var<uniform> palette: PaletteUniforms;\n@group(2) @binding(0) var decalSampler: sampler;\n@group(2) @binding(1) var decalTex: texture_2d<f32>;\n@group(2) @binding(2) var normalTex: texture_2d<f32>;\n\nstruct VertexIn {\n  @location(0) pos: vec3<f32>,\n  @location(1) normal: vec3<f32>,\n  @location(2) uv: vec2<f32>,\n  @location(3) edgeMask: f32,\n  @location(4) tangent: vec4<f32>,\n  @location(5) iPosScale: vec4<f32>, // xyz: world pos, w: uniform scale\n  @location(6) iQuat: vec4<f32>,     // xyzw: unit quaternion\n  @location(7) iMeta: vec4<f32>,     // x: presetIdx, y: seed, z: highlight (0..1), w: edgeSoftness\n};\n\nstruct VertexOut {\n  @builtin(position) clipPos: vec4<f32>,\n  @location(0) worldPos: vec3<f32>,\n  @location(1) worldNormal: vec3<f32>,\n  @location(2) worldTangent: vec4<f32>,\n  @location(3) localPos: vec3<f32>,\n  @location(4) uv: vec2<f32>,\n  @location(5) edgeMask: f32,\n  @location(6) instMeta: vec4<f32>,\n};\n\nfn rotateByQuat(v: vec3<f32>, q: vec4<f32>) -> vec3<f32> {\n  let t = 2.0 * cross(q.xyz, v);\n  return v + q.w * t + cross(q.xyz, t);\n}\n\n@vertex\nfn vs_main(v: VertexIn) -> VertexOut {\n  var out: VertexOut;\n  let wp = rotateByQuat(v.pos * v.iPosScale.w, v.iQuat) + v.iPosScale.xyz;\n  out.clipPos = scene.viewProj * vec4<f32>(wp, 1.0);\n  out.worldPos = wp;\n  out.worldNormal = normalize(rotateByQuat(v.normal, v.iQuat));\n  out.worldTangent = vec4<f32>(normalize(rotateByQuat(v.tangent.xyz, v.iQuat)), v.tangent.w);\n  out.localPos = v.pos;\n  out.uv = v.uv;\n  out.edgeMask = v.edgeMask;\n  out.instMeta = v.iMeta;\n  return out;\n}\n\nfn fastHash31(p: vec3<f32>) -> f32 {\n  var q = fract(p * 0.1031);\n  q = q + vec3<f32>(dot(q, q.yzx + vec3<f32>(33.33)));\n  return fract((q.x + q.y) * q.z);\n}\n\nfn fastNoise3(p: vec3<f32>) -> f32 {\n  let i = floor(p);\n  let f = fract(p);\n  let u = f * f * (3.0 - 2.0 * f);\n  let n00 = mix(fastHash31(i), fastHash31(i + vec3<f32>(1.0, 0.0, 0.0)), u.x);\n  let n10 = mix(fastHash31(i + vec3<f32>(0.0, 1.0, 0.0)), fastHash31(i + vec3<f32>(1.0, 1.0, 0.0)), u.x);\n  let n01 = mix(fastHash31(i + vec3<f32>(0.0, 0.0, 1.0)), fastHash31(i + vec3<f32>(1.0, 0.0, 1.0)), u.x);\n  let n11 = mix(fastHash31(i + vec3<f32>(0.0, 1.0, 1.0)), fastHash31(i + vec3<f32>(1.0, 1.0, 1.0)), u.x);\n  return mix(mix(n00, n10, u.y), mix(n01, n11, u.y), u.z);\n}\n\nfn acesFast(x: vec3<f32>) -> vec3<f32> {\n  return clamp((x * (2.51 * x + vec3<f32>(0.03))) / (x * (2.43 * x + vec3<f32>(0.59)) + vec3<f32>(0.14)), vec3<f32>(0.0), vec3<f32>(1.0));\n}\n\n@fragment\nfn fs_main(in: VertexOut) -> @location(0) vec4<f32> {\n  let pid = clamp(i32(in.instMeta.x + 0.5), 0, 63);\n  let baseIdx = pid * 6;\n  let v0 = palette.entries[baseIdx + 0]; // tint.rgb, intensity\n  let v1 = palette.entries[baseIdx + 1]; // accent.rgb, archetypeId\n  let v2 = palette.entries[baseIdx + 2]; // glow.rgb, inkFinish\n  let v3 = palette.entries[baseIdx + 3]; // numColor.rgb, interiorMode\n  let v4 = palette.entries[baseIdx + 4]; // metal, rough, clearcoat, clarity\n  let v5 = palette.entries[baseIdx + 5]; // p0, p1, labelVfxMode, emissiveStr\n\n  let tint = v0.rgb;\n  let intensity = v0.a;\n  let accent = v1.rgb;\n  let archetype = i32(v1.a + 0.5);\n  let glow = v2.rgb;\n  let numColor = v3.rgb;\n  let metalBase = v4.x;\n  let roughBase = v4.y;\n  let clearcoat = v4.z;\n  let clarity = v4.w;\n  let p0 = v5.x;\n  let p1 = v5.y;\n  let labelVfx = i32(v5.z + 0.5);\n  let emissiveStr = v5.w;\n  let t = scene.cameraPosTime.w;\n  let seed = in.instMeta.y;\n\n  let toCam = scene.cameraPosTime.xyz - in.worldPos;\n  let camDist = length(toCam);\n  let V = toCam / max(camDist, 1e-4);\n\n  var N = normalize(in.worldNormal);\n  let decal = textureSample(decalTex, decalSampler, in.uv);\n  let inkMask = decal.r;\n  let cavityMask = decal.g;\n  let lipMask = decal.a;\n\n  // Distance-adaptive normal mapping: crisp V-carve bevel normals up close, zero texture tap far away\n  if (camDist < 24.0 && (cavityMask > 0.02 || lipMask > 0.02)) {\n    let nMap = textureSampleLevel(normalTex, decalSampler, in.uv, 0.0).xyz * 2.0 - vec3<f32>(1.0);\n    let T = normalize(in.worldTangent.xyz);\n    let B = cross(N, T) * in.worldTangent.w;\n    let fade = 1.0 - smoothstep(16.0, 24.0, camDist);\n    N = normalize(mix(N, normalize(T * nMap.x + B * nMap.y + N * nMap.z), fade * 0.85));\n  }\n\n  let NdotV = max(dot(N, V), 0.001);\n  let invNdotV = 1.0 - NdotV;\n  let inv2 = invNdotV * invNdotV;\n  let fr = inv2 * invNdotV;\n  let edgeSoft = in.instMeta.w;\n  let rim = smoothstep(0.32, 0.92, in.edgeMask) * (1.0 - edgeSoft * 0.45);\n  let lp = in.localPos;\n  let nearDetail = camDist < 26.0;\n\n  var albedo = tint;\n  var metal = metalBase;\n  var rough = roughBase;\n  var emissive = vec3<f32>(0.0);\n\n  // 8 Reusable Modular Shader Archetypes (zero 48-way branch explosion, distance-LOD noise skip)\n  switch archetype {\n    case 0: {\n      let coreDot = NdotV * sqrt(NdotV);\n      let swirl = 0.5 + 0.5 * sin(lp.y * 5.2 + lp.x * 3.1 + t * 1.4 + seed);\n      albedo = mix(accent * 0.42, tint * 0.88, 0.35 + coreDot * 0.65);\n      let innerCore = mix(tint, glow * 1.35, 0.45 + 0.45 * swirl) * coreDot * (0.42 + clarity * 0.52);\n      emissive = innerCore * (0.55 + intensity * 0.48) + glow * (fr * 0.68 + rim * 0.25) * intensity;\n      rough = min(rough, 0.14);\n    }\n    case 1: {\n      var n = 0.5 + 0.35 * sin(lp.x * 4.5 + lp.y * 3.8 + seed);\n      if (nearDetail) {\n        n = fastNoise3(lp * max(2.2, p0) + vec3<f32>(seed * 0.13));\n      }\n      let seam = 1.0 - smoothstep(0.0, 0.22 + p1 * 0.12, abs(n - 0.5));\n      albedo = mix(accent, tint, smoothstep(0.2, 0.8, n));\n      albedo = mix(albedo, glow * 0.85, seam * 0.55);\n      emissive = glow * seam * (0.55 + emissiveStr * 0.95) * intensity;\n      rough = mix(rough, max(0.18, rough * 0.55), seam);\n    }\n    case 2: {\n      var grain = 0.52;\n      if (nearDetail) {\n        grain = fastNoise3(vec3<f32>(lp.x * 9.0, lp.y * 2.4, lp.z * 9.0) + vec3<f32>(seed * 0.17));\n      }\n      albedo = mix(accent, tint, 0.45 + grain * 0.55);\n      albedo = mix(albedo, tint * 1.18, rim * 0.4);\n      emissive = glow * (rim * 0.18 + fr * 0.12) * emissiveStr * intensity;\n      rough = clamp(rough + (grain - 0.5) * 0.18, 0.12, 0.85);\n    }\n    case 3: {\n      let wave = 0.5 + 0.5 * sin(lp.x * 6.5 + lp.z * 5.2 + t * 2.0 + seed);\n      albedo = mix(accent, tint, 0.5 + 0.5 * wave);\n      metal = max(metal, 0.94);\n      rough = clamp(0.08 + wave * 0.08, 0.06, 0.22);\n      emissive = glow * (fr * 0.26 + wave * 0.08) * emissiveStr * intensity;\n    }\n    case 4: {\n      var smoke = 0.5 + 0.35 * sin(lp.y * 3.2 - t * 0.9 + seed);\n      if (nearDetail) {\n        smoke = fastNoise3(lp * 2.8 + vec3<f32>(t * 0.45, -t * 0.35, seed * 0.2));\n      }\n      albedo = mix(accent * 0.35, tint, smoke * 0.72);\n      emissive = glow * (inv2 * 0.85 + smoke * 0.22) * intensity;\n    }\n    case 5: {\n      var warp = 0.5;\n      if (nearDetail) {\n        warp = fastNoise3(lp * max(2.0, p0 * 0.75) + vec3<f32>(seed * 0.21));\n      }\n      let band = 0.5 + 0.5 * sin((lp.x + lp.y * 0.7 + warp * 2.4) * 5.0);\n      albedo = mix(accent, tint, smoothstep(0.18, 0.82, band));\n      emissive = glow * smoothstep(0.75, 0.96, band) * emissiveStr * 0.45 * intensity;\n    }\n    case 6: {\n      let phase = NdotV * 5.5 + lp.y * 2.2 + seed * 0.3;\n      let irid = vec3<f32>(0.5 + 0.5 * cos(phase), 0.5 + 0.5 * cos(phase + 2.094), 0.5 + 0.5 * cos(phase + 4.188));\n      albedo = mix(tint, mix(accent, irid, 0.65), 0.42 + fr * 0.48);\n      emissive = mix(glow, irid, 0.55) * (fr * 0.52 + 0.14) * intensity;\n      rough = min(rough, 0.16);\n    }\n    default: {\n      let g = abs(fract(lp * 3.2) - vec3<f32>(0.5));\n      let line = 1.0 - smoothstep(0.03, 0.10, min(min(g.x, g.y), g.z));\n      let pulse = 0.72 + 0.28 * sin(t * 2.4 + seed);\n      albedo = mix(accent, tint, 0.45 + 0.55 * NdotV);\n      emissive = glow * (line * 0.78 * pulse + fr * 0.42) * intensity;\n    }\n  }\n\n  // Carved numeral ink & optional animated label VFX\n  var finalInk = numColor;\n  var inkEmit = vec3<f32>(0.0);\n  if (inkMask > 0.02) {\n    if (labelVfx > 0) {\n      let pulse = 0.72 + 0.28 * sin(t * 2.6 + seed);\n      inkEmit = mix(numColor, glow, 0.55) * (0.75 * pulse);\n    }\n    albedo = mix(albedo, finalInk, inkMask * 0.92);\n    metal = mix(metal, 0.35, inkMask * 0.6);\n    rough = mix(rough, 0.28, inkMask * 0.7);\n    emissive = mix(emissive, inkEmit, inkMask * 0.85);\n  }\n  albedo = albedo * (1.0 - cavityMask * 0.32);\n\n  // Fast pre-normalized 2-light Studio PBR + analytical softbox reflection\n  let keyL = vec3<f32>(0.37139, 0.81706, 0.44567);\n  let rimL = vec3<f32>(-0.46424, 0.52614, -0.71183);\n\n  let NdotL1 = max(dot(N, keyL), 0.0);\n  let NdotL2 = max(dot(N, rimL), 0.0);\n  let H1 = normalize(V + keyL);\n  let NdotH1 = max(dot(N, H1), 0.0);\n  let specPow = mix(96.0, 10.0, rough);\n  let spec1 = pow(NdotH1, specPow) * mix(1.15, 0.12, rough);\n\n  let R = reflect(-V, N);\n  let softbox = smoothstep(0.55, 0.92, R.y) * 0.65 + smoothstep(0.65, 0.96, dot(R, keyL)) * 0.95;\n  let envCol = mix(vec3<f32>(0.08, 0.09, 0.12), vec3<f32>(0.38, 0.42, 0.50), R.y * 0.5 + 0.5) + vec3<f32>(softbox);\n\n  let F0 = mix(vec3<f32>(0.04), albedo, metal);\n  let F = F0 + (vec3<f32>(1.0) - F0) * (inv2 * inv2);\n  let kD = (vec3<f32>(1.0) - F) * (1.0 - metal);\n\n  let hemi = mix(vec3<f32>(0.08, 0.09, 0.11), vec3<f32>(0.34, 0.37, 0.44), N.y * 0.5 + 0.5);\n  let diff = kD * albedo * (hemi + vec3<f32>(1.08, 1.04, 0.98) * NdotL1 * 1.12 + vec3<f32>(0.68, 0.78, 0.95) * NdotL2 * 0.42);\n  let spec = F * (spec1 * 1.65 * NdotL1 + envCol * mix(0.95, 0.22, rough));\n  let coatDot = NdotH1 * NdotH1;\n  let coat4 = coatDot * coatDot;\n  let coat16 = coat4 * coat4 * coat4 * coat4;\n  let coat = vec3<f32>(1.0) * clearcoat * (coat16 * coat16 * coat4) * 0.65 * NdotL1;\n\n  // Pick / hover gold highlight rim\n  let pickHl = in.instMeta.z;\n  let pickRim = vec3<f32>(1.0, 0.84, 0.36) * (fr * 1.35 + 0.18) * pickHl;\n\n  let hdr = (diff + spec + coat + emissive + pickRim) * scene.bgExposure.w;\n  let mapped = acesFast(hdr);\n  return vec4<f32>(sqrt(mapped), 1.0);\n}\n", Le = "\nstruct SceneUniforms {\n  viewProj: mat4x4<f32>,\n  cameraPosTime: vec4<f32>,\n  bgExposure: vec4<f32>,\n};\n\n@group(0) @binding(0) var<uniform> scene: SceneUniforms;\n\nstruct VOut {\n  @builtin(position) clipPos: vec4<f32>,\n  @location(0) uv: vec2<f32>,\n  @location(1) alpha: f32,\n};\n\n@vertex\nfn vs_main(\n  @location(0) pos: vec3<f32>,\n  @location(2) uv: vec2<f32>,\n  @location(5) iPosScale: vec4<f32>,\n) -> VOut {\n  var o: VOut;\n  let hFade = clamp(1.0 - max(0.0, iPosScale.y - 0.55) * 0.16, 0.12, 1.0);\n  let s = iPosScale.w * (1.38 + max(0.0, iPosScale.y - 0.55) * 0.14);\n  let wp = vec3<f32>(iPosScale.x + pos.x * s, 0.014, iPosScale.z + pos.z * s);\n  o.clipPos = scene.viewProj * vec4<f32>(wp, 1.0);\n  o.uv = uv;\n  o.alpha = 0.42 * hFade;\n  return o;\n}\n\n@fragment\nfn fs_main(in: VOut) -> @location(0) vec4<f32> {\n  let d = length(in.uv - vec2<f32>(0.5)) * 2.0;\n  let a = (1.0 - smoothstep(0.10, 0.82, d));\n  return vec4<f32>(0.01, 0.012, 0.02, a * a * in.alpha);\n}\n", L = [
	{
		slug: "blood-glass",
		pack: "orc-official",
		layer: "blood-glass",
		name: "Blood Glass",
		sound: "glass",
		animated: !0,
		description: "Crystal-clear optical glass filled with deep ruby sloshing blood, crisp meniscus, and rising micro-bubbles."
	},
	{
		slug: "crystal",
		pack: "orc-official",
		layer: "crystal",
		name: "Cursed Crystal",
		sound: "glass",
		animated: !0,
		description: "Deep royal amethyst prism housing a sharp levitating octahedral crystal heart and orbiting runic rings."
	},
	{
		slug: "magma",
		pack: "orc-official",
		layer: "magma",
		name: "Magma",
		sound: "stone",
		animated: !0,
		description: "Grounded porous matte volcanic basalt (85% solid dark rock) split by sparse, deep-recessed glowing ember fissures."
	},
	{
		slug: "runestone",
		pack: "orc-official",
		layer: "runestone",
		name: "Runestone",
		sound: "stone",
		animated: !0,
		description: "Clean carved Norse temple slate with warm dusty mineral strata, recessed geometric face borders, and crisp glowing cyan runic numerals."
	},
	{
		slug: "gilded",
		pack: "orc-official",
		layer: "gilded",
		name: "Gilded",
		sound: "metal",
		animated: !1,
		description: "Solid 24k royal bullion gold with directional satin-brushed luster, subtle antique-bronze crevice patina, and deep dark-lacquer numerals."
	},
	{
		slug: "clockwork",
		pack: "orc-official",
		layer: "clockwork",
		name: "Gilded Clockwork",
		sound: "metal",
		animated: !0,
		description: "Haute-horlogerie skeleton tourbillon in a brushed brass bezel with one precision golden balance wheel, ruby pivot, and sweep hand."
	},
	{
		slug: "frost",
		pack: "orc-official",
		layer: "frost",
		name: "Frost",
		sound: "glass",
		animated: !0,
		description: "Glacial ice core with crisp frosted rime edges and sub-surface blue luminescence."
	},
	{
		slug: "spectral",
		pack: "orc-official",
		layer: "spectral",
		name: "Spectral",
		sound: "glass",
		animated: !0,
		description: "Translucent ectoplasmic turquoise veil with drifting ethereal wisps."
	},
	{
		slug: "spectral-dagger",
		pack: "orc-official",
		layer: "spectral-dagger",
		name: "Spectral Dagger",
		sound: "metal",
		animated: !0,
		description: "Quenched astral steel etched with Damascus ripples and razor-bright Fresnel edges."
	},
	{
		slug: "abyssal",
		pack: "orc-official",
		layer: "abyssal",
		name: "Abyssal Void",
		sound: "glass",
		animated: !0,
		description: "Deep cosmic indigo glass enclosing a rotating 3D constellation of glowing star nodes and polyhedral dice filaments."
	},
	{
		slug: "black-dice",
		pack: "orc-official",
		layer: "black-dice",
		name: "Black Dice",
		sound: "stone",
		animated: !0,
		description: "Sleek pitch-black obsidian stealth dice with subtle dark-charcoal depth and quiet silver-slate numerals."
	},
	{
		slug: "shadow",
		pack: "orc-official",
		layer: "shadow",
		name: "Shadow",
		sound: "glass",
		animated: !0,
		description: "Living billowing shadow smoke writhing inside smoked glass with backlit dark-indigo ink tendrils, drifting ash motes, and spectral eclipse rim."
	},
	{
		slug: "rust",
		pack: "orc-official",
		layer: "rust",
		name: "Rusted Iron",
		sound: "metal",
		animated: !1,
		description: "Brushed heavy gunmetal forged steel contrasted starkly against broad matte terracotta-orange rust blooms pooling in pits and edges."
	},
	{
		slug: "ooze",
		pack: "orc-official",
		layer: "ooze",
		name: "Necrotic Ooze",
		sound: "glass",
		animated: !0,
		description: "Crystal-clear blown glass half-filled with translucent dark-emerald necrotic slime, glowing caustic meniscus, and rising toxic spores."
	},
	{
		slug: "bone",
		pack: "orc-official",
		layer: "bone",
		name: "Antique Bone",
		sound: "stone",
		animated: !1,
		description: "Bleached carved skeletal ivory with deep dark-umber marrow patina along joints, branching dark stress fractures, and porous bone edges."
	},
	{
		slug: "fungal",
		pack: "orc-official",
		layer: "fungal",
		name: "Forest Fungal",
		sound: "stone",
		animated: !0,
		description: "Moss-draped dark forest bark overgrown with bold glowing turquoise mushroom caps, velvety emerald moss patches, and luminous mycelium veins."
	},
	{
		slug: "wood",
		pack: "orc-official",
		layer: "wood",
		name: "Corrupted Wood",
		sound: "resin",
		animated: !0,
		description: "Seamless 3D gnarled charred-oak heartwood rings split by organic branching bark fissures pulsing with deep arcane violet blight."
	},
	{
		slug: "art",
		pack: "orc-official",
		layer: "",
		name: "Pack Art (Clean PBR)",
		sound: "resin",
		animated: !1,
		description: "Clean ORC baseline PBR resin finish ready for custom painted layers and decals."
	}
], Re = "orc-dice-foundry", ze = "@orc/dice-foundry", R = "1.0.0", Be = L, Ve = {
	maxHeroCost: 1440,
	maxHeroInstances: 256,
	maxInstancedDice: 5e3,
	paletteCapacity: 64,
	paletteBytes: Me * 4
};
function z(e) {
	return Ee.get(e);
}
function He(e) {
	return P.get(e);
}
function Ue(e) {
	let t = Ee.get(e);
	return t ? P.get(t.recipeId) : P.get(e) || Ce.get(e);
}
function We(e) {
	let t = Ue(e)?.presetId ?? e;
	return o.find((e) => e.id === t) ?? o[0];
}
function Ge(e) {
	return I.filter((t) => t.archetype === e);
}
function Ke(e) {
	return e === 0 ? [...I] : I.filter((t) => (t.flags & e) !== 0);
}
function qe() {
	return I.filter((e) => e.interiorMode !== "solid");
}
function Je() {
	return N.filter((e) => e.featured);
}
function Ye() {
	let e = [], t = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Set(), r = /* @__PURE__ */ new Set();
	for (let t of N) n.has(t.id) && e.push(`Duplicate recipe id: ${t.id}`), n.add(t.id), r.has(t.layer) && e.push(`Duplicate shader layer: ${t.layer}`), r.add(t.layer), t.cost <= 0 && e.push(`Non-positive visual cost for ${t.id}`);
	for (let n of I) {
		t.has(n.slug) && e.push(`Duplicate entry slug: ${n.slug}`), t.add(n.slug), P.has(n.recipeId) || e.push(`Entry ${n.slug} references missing recipe ${n.recipeId}`), n.pack !== "orc-dice-foundry" && e.push(`Entry ${n.slug} has wrong pack "${n.pack}"`);
		for (let t of [
			"en",
			"es",
			"de",
			"fr",
			"zh",
			"jp"
		]) n.name[t]?.trim() || e.push(`Entry ${n.slug} missing name.${t}`), n.desc[t]?.trim() || e.push(`Entry ${n.slug} missing desc.${t}`);
	}
	for (let t of De) {
		P.has(t.recommendedRecipeId) || e.push(`Compatibility mapping ${t.legacySlug} points to missing recipe ${t.recommendedRecipeId}`);
		for (let n of t.variantRecipeIds) P.has(n) || e.push(`Compatibility mapping ${t.legacySlug} variant ${n} not found`);
	}
	return {
		valid: e.length === 0,
		errors: e
	};
}
function Xe() {
	return {
		packId: Re,
		packageName: ze,
		version: R,
		engine: "webgpu-wasm",
		counts: {
			polyhedra: r.length,
			modelProfiles: l.length,
			presets: o.length,
			entries: I.length,
			recipes: N.length,
			officialSnapshotEntries: Be.length,
			compatibilityMappings: De.length,
			archetypes: O.length,
			volumetricInteriors: p.filter((e) => e.id !== "auto").length,
			volumetricShaderBuckets: ce.length,
			labelVfxPresets: m.filter((e) => e.id !== "auto").length,
			decalStyles: u.length,
			inkFinishes: d.length,
			symbolPacks: h.length,
			locales: 6
		},
		budgets: { ...Ve },
		dependencies: {},
		peerDependencies: { "@webgpu/types": "^0.1.74" },
		recommendedFamilyEnumExpansions: [
			"Cosmic (for Starforged, Deep Space Stardust, Singularity, Abyssal Void)",
			"Horology / Clockwork (for Gilded Clockwork, Clockwork Atelier)",
			"Prismatic / Glass (for Opal Prism, Cathedral Glass, Sakura Blossom)",
			"Necrotic / Acid (for Necrotic Ooze, Venom Vial)"
		],
		recipes: N.map((e) => e.id)
	};
}
// src/orc-dice-foundry/math/mat4.ts
function Ze(e, t, n, r, i, a) {
	let o = 1 / Math.tan(t * .5);
	if (e.fill(0), e[0] = o / n, e[5] = o, e[11] = -1, a) {
		let t = 1 / (r - i);
		e[10] = i * t, e[14] = i * r * t;
	} else {
		let t = 1 / (r - i);
		e[10] = (i + r) * t, e[14] = 2 * i * r * t;
	}
	return e;
}
function Qe(e, t, n, r, i, a, o, s = 0, c = 1, l = 0) {
	let u = t - i, d = n - a, f = r - o, p = Math.hypot(u, d, f) || 1;
	u /= p, d /= p, f /= p;
	let m = c * f - l * d, h = l * u - s * f, g = s * d - c * u;
	p = Math.hypot(m, h, g), p < 1e-6 ? (m = 1, h = 0, g = 0) : (m /= p, h /= p, g /= p);
	let _ = d * g - f * h, v = f * m - u * g, y = u * h - d * m;
	return e[0] = m, e[1] = _, e[2] = u, e[3] = 0, e[4] = h, e[5] = v, e[6] = d, e[7] = 0, e[8] = g, e[9] = y, e[10] = f, e[11] = 0, e[12] = -(m * t + h * n + g * r), e[13] = -(_ * t + v * n + y * r), e[14] = -(u * t + d * n + f * r), e[15] = 1, e;
}
function $e(e, t, n) {
	let r = t[0], i = t[1], a = t[2], o = t[3], s = t[4], c = t[5], l = t[6], u = t[7], d = t[8], f = t[9], p = t[10], m = t[11], h = t[12], g = t[13], _ = t[14], v = t[15];
	for (let t = 0; t < 4; t++) {
		let y = t * 4, b = n[y], x = n[y + 1], S = n[y + 2], C = n[y + 3];
		e[y] = b * r + x * s + S * d + C * h, e[y + 1] = b * i + x * c + S * f + C * g, e[y + 2] = b * a + x * l + S * p + C * _, e[y + 3] = b * o + x * u + S * m + C * v;
	}
	return e;
}
function B(e) {
	let t = Math.hypot(e.x, e.y, e.z, e.w) || 1;
	return {
		x: e.x / t,
		y: e.y / t,
		z: e.z / t,
		w: e.w / t
	};
}
function et(e, t) {
	return {
		x: e.w * t.x + e.x * t.w + e.y * t.z - e.z * t.y,
		y: e.w * t.y - e.x * t.z + e.y * t.w + e.z * t.x,
		z: e.w * t.z + e.x * t.y - e.y * t.x + e.z * t.w,
		w: e.w * t.w - e.x * t.x - e.y * t.y - e.z * t.z
	};
}
function tt(e, t, n, r) {
	let i = r * .5, a = Math.sin(i), o = Math.hypot(e, t, n) || 1;
	return {
		x: e / o * a,
		y: t / o * a,
		z: n / o * a,
		w: Math.cos(i)
	};
}
function nt(e, t, n) {
	let r = Math.cos(e * .5), i = Math.sin(e * .5), a = Math.cos(t * .5), o = Math.sin(t * .5), s = Math.cos(n * .5), c = Math.sin(n * .5);
	return {
		x: i * a * s + r * o * c,
		y: r * o * s - i * a * c,
		z: r * a * c + i * o * s,
		w: r * a * s - i * o * c
	};
}
function V(e, t) {
	let n = e[0] * t[0] + e[1] * t[1] + e[2] * t[2] + 1;
	return n < 1e-6 ? Math.abs(e[0]) > Math.abs(e[2]) ? B({
		x: -e[1],
		y: e[0],
		z: 0,
		w: 0
	}) : B({
		x: 0,
		y: -e[2],
		z: e[1],
		w: 0
	}) : B({
		x: e[1] * t[2] - e[2] * t[1],
		y: e[2] * t[0] - e[0] * t[2],
		z: e[0] * t[1] - e[1] * t[0],
		w: n
	});
}
function H(e, t) {
	let n = t[0], r = t[1], i = t[2], a = e.x, o = e.y, s = e.z, c = e.w, l = c * n + o * i - s * r, u = c * r + s * n - a * i, d = c * i + a * r - o * n, f = -a * n - o * r - s * i;
	return [
		l * c + f * -a + u * -s - d * -o,
		u * c + f * -o + d * -a - l * -s,
		d * c + f * -s + l * -o - u * -a
	];
}
function rt(e, t, n) {
	let r = t.x, i = t.y, a = t.z, o = t.w, s = e.x * r + e.y * i + e.z * a + e.w * o;
	if (s < 0 && (s = -s, r = -r, i = -i, a = -a, o = -o), s >= .9995) return B({
		x: e.x + (r - e.x) * n,
		y: e.y + (i - e.y) * n,
		z: e.z + (a - e.z) * n,
		w: e.w + (o - e.w) * n
	});
	let c = Math.acos(Math.min(1, s)), l = Math.sqrt(1 - s * s), u = Math.sin((1 - n) * c) / l, d = Math.sin(n * c) / l;
	return {
		x: e.x * u + r * d,
		y: e.y * u + i * d,
		z: e.z * u + a * d,
		w: e.w * u + o * d
	};
}
function it(e) {
	let t = e.replace("#", ""), n = t.length === 3 ? t[0] + t[0] + t[1] + t[1] + t[2] + t[2] : t.padEnd(6, "0"), r = parseInt(n.slice(0, 2), 16) / 255, i = parseInt(n.slice(2, 4), 16) / 255, a = parseInt(n.slice(4, 6), 16) / 255, o = (e) => e <= .04045 ? e / 12.92 : ((e + .055) / 1.055) ** 2.4;
	return [
		o(r),
		o(i),
		o(a)
	];
}
function at(e, t) {
	let n = t[0], r = t[1], i = t[2], a = t[3], o = t[4], s = t[5], c = t[6], l = t[7], u = t[8], d = t[9], f = t[10], p = t[11], m = t[12], h = t[13], g = t[14], _ = t[15], v = n * s - r * o, y = n * c - i * o, b = n * l - a * o, x = r * c - i * s, S = r * l - a * s, C = i * l - a * c, w = u * h - d * m, T = u * g - f * m, E = u * _ - p * m, D = d * g - f * h, O = d * _ - p * h, k = f * _ - p * g, A = v * k - y * O + b * D + x * E - S * T + C * w;
	return Math.abs(A) < 1e-12 ? !1 : (A = 1 / A, e[0] = (s * k - c * O + l * D) * A, e[1] = (i * O - r * k - a * D) * A, e[2] = (h * C - g * S + _ * x) * A, e[3] = (f * S - d * C - p * x) * A, e[4] = (c * E - o * k - l * T) * A, e[5] = (n * k - i * E + a * T) * A, e[6] = (g * b - m * C - _ * y) * A, e[7] = (u * C - f * b + p * y) * A, e[8] = (o * O - s * E + l * w) * A, e[9] = (r * E - n * O - a * w) * A, e[10] = (m * S - h * b + _ * v) * A, e[11] = (d * b - u * S - p * v) * A, e[12] = (s * T - o * D - c * w) * A, e[13] = (n * D - r * T + i * w) * A, e[14] = (h * y - m * x - g * v) * A, e[15] = (u * x - d * y + f * v) * A, !0);
}
function ot(e, t, n, r, i, a) {
	let o = r ? 0 : -1, s = e, c = s[0] * t + s[4] * n + s[8] * o + s[12], l = s[1] * t + s[5] * n + s[9] * o + s[13], u = s[2] * t + s[6] * n + s[10] * o + s[14], d = s[3] * t + s[7] * n + s[11] * o + s[15] || 1, f = s[0] * t + s[4] * n + s[8] * 1 + s[12], p = s[1] * t + s[5] * n + s[9] * 1 + s[13], m = s[2] * t + s[6] * n + s[10] * 1 + s[14], h = s[3] * t + s[7] * n + s[11] * 1 + s[15] || 1, g = c / d, _ = l / d, v = u / d, y = f / h - g, b = p / h - _, x = m / h - v, S = Math.hypot(y, b, x) || 1;
	y /= S, b /= S, x /= S, i[0] = g, i[1] = _, i[2] = v, a[0] = y, a[1] = b, a[2] = x;
}
function st(e, t, n, r, i, a, o, s, c, l) {
	let u = e - o, d = t - s, f = n - c, p = u * r + d * i + f * a, m = u * u + d * d + f * f - l * l, h = p * p - m;
	if (h < 0) return -1;
	let g = Math.sqrt(h), _ = -p - g;
	if (_ >= 0) return _;
	let v = -p + g;
	return v >= 0 ? v : -1;
}
function ct(e, t, n, r, i, a, o, s) {
	if (Math.abs(i) < 1e-5) return !1;
	let c = (o - t) / i;
	return c <= 0 || c > 400 ? !1 : (s[0] = e + r * c, s[1] = o, s[2] = n + a * c, !0);
}
function lt(e, t, n) {
	let r = (e, t, r, i, a) => {
		let o = 1 / (Math.hypot(t, r, i) || 1), s = e * 4;
		n[s] = t * o, n[s + 1] = r * o, n[s + 2] = i * o, n[s + 3] = a * o;
	}, i = e[0], a = e[4], o = e[8], s = e[12], c = e[1], l = e[5], u = e[9], d = e[13], f = e[2], p = e[6], m = e[10], h = e[14], g = e[3], _ = e[7], v = e[11], y = e[15];
	r(0, g + i, _ + a, v + o, y + s), r(1, g - i, _ - a, v - o, y - s), r(2, g + c, _ + l, v + u, y + d), r(3, g - c, _ - l, v - u, y - d), t ? r(4, f, p, m, h) : r(4, g + f, _ + p, v + m, y + h), r(5, g - f, _ - p, v - m, y - h);
}
function ut(e, t, n, r, i) {
	for (let a = 0; a < 6; a++) {
		let o = a * 4;
		if (e[o] * t + e[o + 1] * n + e[o + 2] * r + e[o + 3] < -i) return !1;
	}
	return !0;
}
// src/orc-dice-foundry/geometry/polyhedra.ts
var dt = 13, ft = 52;
function U(e, t) {
	return [
		e[0] - t[0],
		e[1] - t[1],
		e[2] - t[2]
	];
}
function W(e, t) {
	return [
		e[0] + t[0],
		e[1] + t[1],
		e[2] + t[2]
	];
}
function G(e, t) {
	return [
		e[0] * t,
		e[1] * t,
		e[2] * t
	];
}
function K(e, t) {
	return e[0] * t[0] + e[1] * t[1] + e[2] * t[2];
}
function q(e, t) {
	return [
		e[1] * t[2] - e[2] * t[1],
		e[2] * t[0] - e[0] * t[2],
		e[0] * t[1] - e[1] * t[0]
	];
}
function pt(e) {
	return Math.hypot(e[0], e[1], e[2]);
}
function J(e) {
	let t = pt(e) || 1;
	return [
		e[0] / t,
		e[1] / t,
		e[2] / t
	];
}
function mt(e, t) {
	return e.map((e) => G(J(e), t));
}
function ht(e, t) {
	let n = new Float32Array(t.length * 3);
	for (let e = 0; e < t.length; e++) n[e * 3] = t[e].normal[0], n[e * 3 + 1] = t[e].normal[1], n[e * 3 + 2] = t[e].normal[2];
	let r = new Float32Array(e.length * 3);
	for (let t = 0; t < e.length; t++) r[t * 3] = e[t][0], r[t * 3 + 1] = e[t][1], r[t * 3 + 2] = e[t][2];
	return {
		packedFaceNormals: n,
		convexHullVertices: r
	};
}
function gt(e, t, n, r) {
	let i = 0, a = 0, o = 0;
	for (let n of t) i += e[n][0], a += e[n][1], o += e[n][2];
	let s = [
		i / t.length,
		a / t.length,
		o / t.length
	], c = e[t[0]], l = e[t[1]], u = e[t[2]], d = J(q(U(l, c), U(u, c))), f = [...t];
	K(d, s) < 0 && (f = [...t].reverse(), d = G(d, -1));
	let p = U(e[f[0]], s), m = J(U(p, G(d, K(p, d))));
	return {
		vertices: f,
		value: n,
		label: r,
		normal: d,
		center: s,
		up: m
	};
}
function _t(e) {
	let t = mt([
		[
			1,
			1,
			1
		],
		[
			-1,
			-1,
			1
		],
		[
			-1,
			1,
			-1
		],
		[
			1,
			-1,
			-1
		]
	], e * 1.12), n = [
		[
			1,
			2,
			3
		],
		[
			0,
			3,
			2
		],
		[
			0,
			1,
			3
		],
		[
			0,
			2,
			1
		]
	], r = [
		1,
		2,
		3,
		4
	], i = n.map((e, n) => gt(t, e, r[n], String(r[n])));
	return {
		dieType: "d4",
		sides: 4,
		radius: e * 1.12,
		readMode: "apex-up",
		vertices: t,
		faces: i,
		...ht(t, i)
	};
}
function vt(e) {
	let t = e * .72, n = [
		[
			-t,
			-t,
			-t
		],
		[
			t,
			-t,
			-t
		],
		[
			t,
			t,
			-t
		],
		[
			-t,
			t,
			-t
		],
		[
			-t,
			-t,
			t
		],
		[
			t,
			-t,
			t
		],
		[
			t,
			t,
			t
		],
		[
			-t,
			t,
			t
		]
	], r = [
		[[
			3,
			2,
			6,
			7
		], 6],
		[[
			0,
			4,
			5,
			1
		], 1],
		[[
			4,
			7,
			6,
			5
		], 2],
		[[
			0,
			1,
			2,
			3
		], 5],
		[[
			1,
			5,
			6,
			2
		], 3],
		[[
			0,
			3,
			7,
			4
		], 4]
	].map(([e, t]) => gt(n, e, t, String(t)));
	return {
		dieType: "d6",
		sides: 6,
		radius: e,
		readMode: "top-face",
		vertices: n,
		faces: r,
		...ht(n, r)
	};
}
function yt(e) {
	let t = mt([
		[
			1,
			0,
			0
		],
		[
			-1,
			0,
			0
		],
		[
			0,
			1,
			0
		],
		[
			0,
			-1,
			0
		],
		[
			0,
			0,
			1
		],
		[
			0,
			0,
			-1
		]
	], e * 1.05), n = [
		[[
			2,
			4,
			0
		], 1],
		[[
			3,
			1,
			5
		], 8],
		[[
			2,
			0,
			5
		], 3],
		[[
			3,
			4,
			1
		], 6],
		[[
			2,
			5,
			1
		], 5],
		[[
			3,
			0,
			4
		], 4],
		[[
			2,
			1,
			4
		], 7],
		[[
			3,
			5,
			0
		], 2]
	].map(([e, n]) => gt(t, e, n, String(n)));
	return {
		dieType: "d8",
		sides: 8,
		radius: e * 1.05,
		readMode: "top-face",
		vertices: t,
		faces: n,
		...ht(t, n)
	};
}
function bt(e, t) {
	let n = t * .98, r = n * 1.06, i = Math.cos(Math.PI / 5), a = r * ((1 - i) / (1 + i)), o = n * .98, s = [[
		0,
		r,
		0
	], [
		0,
		-r,
		0
	]];
	for (let e = 0; e < 5; e++) {
		let t = e * 2 * Math.PI / 5;
		s.push([
			Math.cos(t) * o,
			a,
			Math.sin(t) * o
		]);
	}
	for (let e = 0; e < 5; e++) {
		let t = (e + .5) * 2 * Math.PI / 5;
		s.push([
			Math.cos(t) * o,
			-a,
			Math.sin(t) * o
		]);
	}
	let c = [
		1,
		3,
		5,
		7,
		9
	], l = [
		8,
		0,
		2,
		4,
		6
	], u = [];
	for (let t = 0; t < 5; t++) {
		let n = 2 + t, r = 2 + (t + 1) % 5, i = 7 + t, a = c[t], o = e === "d100" ? a * 10 : a === 0 ? 10 : a, l = e === "d100" ? String(a * 10).padStart(2, "0") : String(a);
		u.push(gt(s, [
			0,
			r,
			i,
			n
		], o, l));
	}
	for (let t = 0; t < 5; t++) {
		let n = 7 + t, r = 7 + (t + 1) % 5, i = 2 + (t + 1) % 5, a = l[t], o = e === "d100" ? a * 10 : a === 0 ? 10 : a, c = e === "d100" ? String(a * 10).padStart(2, "0") : String(a);
		u.push(gt(s, [
			1,
			n,
			i,
			r
		], o, c));
	}
	return {
		dieType: e,
		sides: 10,
		radius: n,
		readMode: "top-face",
		vertices: s,
		faces: u,
		...ht(s, u)
	};
}
function xt(e) {
	let t = (1 + Math.sqrt(5)) / 2, n = 1 / t, r = mt([
		[
			-1,
			-1,
			-1
		],
		[
			-1,
			-1,
			1
		],
		[
			-1,
			1,
			-1
		],
		[
			-1,
			1,
			1
		],
		[
			1,
			-1,
			-1
		],
		[
			1,
			-1,
			1
		],
		[
			1,
			1,
			-1
		],
		[
			1,
			1,
			1
		],
		[
			0,
			-n,
			-t
		],
		[
			0,
			-n,
			t
		],
		[
			0,
			n,
			-t
		],
		[
			0,
			n,
			t
		],
		[
			-n,
			-t,
			0
		],
		[
			-n,
			t,
			0
		],
		[
			n,
			-t,
			0
		],
		[
			n,
			t,
			0
		],
		[
			-t,
			0,
			-n
		],
		[
			-t,
			0,
			n
		],
		[
			t,
			0,
			-n
		],
		[
			t,
			0,
			n
		]
	], e * 1.02), i = [
		[
			0,
			t,
			1
		],
		[
			0,
			-t,
			-1
		],
		[
			0,
			t,
			-1
		],
		[
			0,
			-t,
			1
		],
		[
			t,
			1,
			0
		],
		[
			-t,
			-1,
			0
		],
		[
			t,
			-1,
			0
		],
		[
			-t,
			1,
			0
		],
		[
			1,
			0,
			t
		],
		[
			-1,
			0,
			-t
		],
		[
			-1,
			0,
			t
		],
		[
			1,
			0,
			-t
		]
	].map(J), a = [
		1,
		12,
		2,
		11,
		3,
		10,
		4,
		9,
		5,
		8,
		6,
		7
	], o = i.map((e, t) => {
		let n = r.map((t, n) => ({
			idx: n,
			d: K(t, e)
		})).sort((e, t) => t.d - e.d).slice(0, 5).map((e) => e.idx), i = 0, o = 0, s = 0;
		for (let e of n) i += r[e][0], o += r[e][1], s += r[e][2];
		let c = [
			i / 5,
			o / 5,
			s / 5
		], l = J(q(Math.abs(e[1]) < .9 ? [
			0,
			1,
			0
		] : [
			1,
			0,
			0
		], e)), u = J(q(e, l));
		n.sort((e, t) => {
			let n = U(r[e], c), i = U(r[t], c);
			return Math.atan2(K(n, u), K(n, l)) - Math.atan2(K(i, u), K(i, l));
		});
		let d = a[t];
		return gt(r, n, d, String(d));
	});
	return {
		dieType: "d12",
		sides: 12,
		radius: e * 1.02,
		readMode: "top-face",
		vertices: r,
		faces: o,
		...ht(r, o)
	};
}
function St(e) {
	let t = (1 + Math.sqrt(5)) / 2, n = mt([
		[
			-1,
			t,
			0
		],
		[
			1,
			t,
			0
		],
		[
			-1,
			-t,
			0
		],
		[
			1,
			-t,
			0
		],
		[
			0,
			-1,
			t
		],
		[
			0,
			1,
			t
		],
		[
			0,
			-1,
			-t
		],
		[
			0,
			1,
			-t
		],
		[
			t,
			0,
			-1
		],
		[
			t,
			0,
			1
		],
		[
			-t,
			0,
			-1
		],
		[
			-t,
			0,
			1
		]
	], e * 1.04), r = [
		[
			0,
			11,
			5
		],
		[
			3,
			8,
			6
		],
		[
			0,
			5,
			1
		],
		[
			3,
			6,
			2
		],
		[
			0,
			1,
			7
		],
		[
			3,
			2,
			4
		],
		[
			0,
			7,
			10
		],
		[
			3,
			4,
			9
		],
		[
			0,
			10,
			11
		],
		[
			3,
			9,
			8
		],
		[
			1,
			5,
			9
		],
		[
			2,
			6,
			10
		],
		[
			5,
			11,
			4
		],
		[
			6,
			8,
			7
		],
		[
			11,
			10,
			2
		],
		[
			8,
			9,
			1
		],
		[
			10,
			7,
			6
		],
		[
			9,
			4,
			5
		],
		[
			7,
			1,
			8
		],
		[
			4,
			2,
			11
		]
	], i = [
		20,
		1,
		2,
		19,
		12,
		9,
		18,
		3,
		8,
		13,
		14,
		7,
		16,
		5,
		6,
		15,
		4,
		17,
		10,
		11
	], a = r.map((e, t) => gt(n, e, i[t], String(i[t])));
	return {
		dieType: "d20",
		sides: 20,
		radius: e * 1.04,
		readMode: "top-face",
		vertices: n,
		faces: a,
		...ht(n, a)
	};
}
var Ct = /* @__PURE__ */ new Map();
function Y(e, t = 1) {
	let n = `${e}:${t.toFixed(3)}`, r = Ct.get(n);
	if (r) return r;
	let i;
	switch (e) {
		case "d4":
			i = _t(t);
			break;
		case "d6":
			i = vt(t);
			break;
		case "d8":
			i = yt(t);
			break;
		case "d10":
			i = bt("d10", t);
			break;
		case "d100":
			i = bt("d100", t);
			break;
		case "d12":
			i = xt(t);
			break;
		case "d20": i = St(t);
	}
	return Ct.set(n, i), i;
}
function wt(e, t = "standard", n = 1) {
	let r = Y(e, n), i = r.faces.map((e, t) => ({
		index: t,
		value: e.value,
		label: e.label,
		normal: [
			Number(e.normal[0].toFixed(6)),
			Number(e.normal[1].toFixed(6)),
			Number(e.normal[2].toFixed(6))
		],
		center: [
			Number(e.center[0].toFixed(6)),
			Number(e.center[1].toFixed(6)),
			Number(e.center[2].toFixed(6))
		],
		up: [
			Number(e.up[0].toFixed(6)),
			Number(e.up[1].toFixed(6)),
			Number(e.up[2].toFixed(6))
		]
	}));
	return {
		version: 1,
		die: e,
		sides: r.sides,
		profile: t,
		radius: Number(r.radius.toFixed(4)),
		readMode: r.readMode,
		faces: i
	};
}
function Tt(e, t) {
	let n = Y(e), r = 0, i = -1e400;
	for (let e = 0; e < n.faces.length; e++) {
		let a = H(t, n.faces[e].normal), o = n.readMode === "apex-up" ? -a[1] : a[1];
		o > i && (i = o, r = e);
	}
	return {
		value: n.faces[r].value,
		label: n.faces[r].label,
		faceIndex: r
	};
}
function Et(e, t) {
	let n = Y(e), r = Math.max(0, Math.min(n.faces.length - 1, t)), i = n.faces[r], a = V(J(i.normal), n.readMode === "apex-up" ? [
		0,
		-1,
		0
	] : [
		0,
		1,
		0
	]), o = H(a, i.up), s = Math.hypot(o[0], o[2]);
	return s > 1e-4 && (a = et(V([
		o[0] / s,
		0,
		o[2] / s
	], [
		0,
		0,
		-1
	]), a)), a;
}
var Dt = 5, Ot = 4;
function kt(e, t = "standard", n = 1) {
	let r = Y(e, n), i = l.find((e) => e.id === t) ?? l[0], a = i.bevelInset, o = i.edgeDrop, s = i.faceRecess, c = [], u = 1e400, d = 1e400, f = 1e400, p = -1e400, m = -1e400, h = -1e400, g = (e, t, n, r, i) => {
		c.push(e[0], e[1], e[2], t[0], t[1], t[2], n[0], n[1], r, i[0], i[1], i[2], i[3]), e[0] < u && (u = e[0]), e[1] < d && (d = e[1]), e[2] < f && (f = e[2]), e[0] > p && (p = e[0]), e[1] > m && (m = e[1]), e[2] > h && (h = e[2]);
	}, _ = (e) => {
		let t = J(q(Math.abs(e[1]) < .9 ? [
			0,
			1,
			0
		] : [
			1,
			0,
			0
		], e));
		return [
			t[0],
			t[1],
			t[2],
			1
		];
	}, v = (e, t, n, r, i, a, o, s, c, l, u, d, f) => {
		let p = f ?? _(r), m = f ?? _(i), h = f ?? _(a);
		g(e, r, o, l, p), g(t, i, s, u, m), g(n, a, c, d, h);
	}, y = [], b = /* @__PURE__ */ new Map(), x = /* @__PURE__ */ new Map();
	for (let e = 0; e < r.faces.length; e++) {
		let t = r.faces[e], n = t.vertices, i = n.map((e) => G(W(G(r.vertices[e], 1 - a), G(t.center, a)), 1 - o * .25));
		y.push(i);
		for (let e = 0; e < n.length; e++) {
			let r = n[e];
			x.has(r) || x.set(r, []), x.get(r).push({
				pt: i[e],
				normal: t.normal
			});
		}
		for (let r = 0; r < n.length; r++) {
			let a = (r + 1) % n.length, o = n[r], s = n[a], c = o < s ? `${o}:${s}` : `${s}:${o}`;
			b.has(c) || b.set(c, []), b.get(c).push({
				faceIdx: e,
				vA: o,
				vB: s,
				insetA: i[r],
				insetB: i[a],
				normal: t.normal
			});
		}
	}
	let S = [.002, .002], C = Math.max(1, Math.min(3, i.bevelSteps ?? 1)), w = i.faceDome ?? 0, T = (e, t) => {
		if (i.splitBevelNormals) return t;
		let n = J(e), r = w > 0 ? .26 : C >= 3 ? .16 : .08;
		return J(W(G(t, 1 - r), G(n, r)));
	};
	for (let e = 0; e < r.faces.length; e++) {
		let t = r.faces[e], n = y[e], i = t.normal, a = t.up, c = J(q(a, i)), l = [
			c[0],
			c[1],
			c[2],
			-1
		], u = e % 5, d = Math.floor(e / 5), f = u / 5, p = d / 4, m = G(t.center, 1 - o * .25), h = s > 0 ? n.map((e) => U(W(G(e, .86), G(m, .14)), G(i, s))) : n, g = s > 0 ? U(m, G(i, s)) : w > 0 ? W(m, G(i, w)) : m, _ = .001;
		for (let e of h) {
			let t = U(e, g);
			_ = Math.max(_, Math.hypot(K(t, c), K(t, a)));
		}
		let b = h.length === 3 ? .36 : h.length === 4 ? .41 : .43, x = (e) => {
			let t = U(e, g), n = b / _, r = .5 + K(t, c) * n, i = .5 - K(t, a) * n;
			return [f + r * .2, p + i * .25];
		}, S = x(g), C = s > 0 ? .34 : .5;
		if (w > 0 && s === 0) {
			let e = h.map((e) => W(W(G(g, .46), G(e, .54)), G(i, w * .48)));
			for (let t = 0; t < h.length; t++) {
				let n = (t + 1) % h.length, r = e[t], a = e[n], o = h[t], s = h[n], c = J(W(G(i, .9), G(J(r), .1))), u = J(W(G(i, .9), G(J(a), .1))), d = T(o, i), f = T(s, i);
				v(g, r, a, i, c, u, S, x(r), x(a), 0, .24, .24, l), v(r, o, s, c, d, f, x(r), x(o), x(s), .24, C, C, l), v(r, s, a, c, f, u, x(r), x(s), x(a), .24, C, .24, l);
			}
		} else for (let e = 0; e < h.length; e++) {
			let t = (e + 1) % h.length, n = h[e], r = h[t];
			v(g, n, r, i, s > 0 ? i : T(n, i), s > 0 ? i : T(r, i), S, x(n), x(r), 0, C, C, l);
		}
	}
	let E = c.length / 13;
	if (s > 0) for (let e = 0; e < r.faces.length; e++) {
		let t = r.faces[e], n = y[e], i = t.normal, a = G(t.center, 1 - o * .25), c = n.map((e) => U(W(G(e, .86), G(a, .14)), G(i, s)));
		for (let e = 0; e < n.length; e++) {
			let t = (e + 1) % n.length, r = n[e], a = n[t], o = c[e], s = c[t], l = J(q(U(a, r), U(o, r))), u = K(l, i) >= 0 ? l : G(l, -1);
			v(r, a, s, u, u, u, S, S, S, .88, .88, .66), v(r, s, o, u, u, u, S, S, S, .88, .66, .66);
		}
	}
	for (let e of b.values()) {
		if (e.length !== 2) continue;
		let t = e[0], n = e[1], r = t.insetA, a = t.insetB, s = n.vA === t.vA ? n.insetA : n.insetB, c = n.vB === t.vB ? n.insetB : n.insetA, l = J(W(t.normal, n.normal)), u = q(U(s, r), U(c, r)), d = K(u, G(W(W(r, a), W(s, c)), .25)) >= 0;
		if (i.splitBevelNormals || C === 1) {
			let e = i.splitBevelNormals ? d ? J(u) : G(J(u), -1) : l, o = i.splitBevelNormals ? e : T(r, t.normal), f = i.splitBevelNormals ? e : T(a, t.normal), p = i.splitBevelNormals ? e : T(s, n.normal), m = i.splitBevelNormals ? e : T(c, n.normal), h = i.splitBevelNormals ? .96 : .5;
			d ? (v(r, s, c, o, p, m, S, S, S, h, h, h), v(r, c, a, o, m, f, S, S, S, h, h, h)) : (v(r, c, s, o, m, p, S, S, S, h, h, h), v(r, a, c, o, f, m, S, S, S, h, h, h));
		} else {
			let e = o * (C >= 3 ? .42 : .24), i = T(r, t.normal), u = T(a, t.normal), f = T(s, n.normal), p = T(c, n.normal), m = [], h = [], g = [], _ = [], y = [];
			for (let t = 0; t <= C; t++) {
				let n = t / C, o = Math.sin(n * Math.PI), d = W(G(r, 1 - n), G(s, n)), v = W(G(a, 1 - n), G(c, n)), b = W(d, G(l, o * e)), x = W(v, G(l, o * e));
				m.push(b), h.push(x);
				let S = J(W(G(i, 1 - n), G(f, n))), w = J(W(G(u, 1 - n), G(p, n)));
				g.push(S), _.push(w), y.push(.5 + o * .5);
			}
			for (let e = 0; e < C; e++) {
				let t = m[e], n = h[e], r = m[e + 1], i = h[e + 1], a = g[e], o = _[e], s = g[e + 1], c = _[e + 1], l = y[e], u = y[e + 1];
				d ? (v(t, r, i, a, s, c, S, S, S, l, u, u), v(t, i, n, a, c, o, S, S, S, l, u, l)) : (v(t, i, r, a, c, s, S, S, S, l, u, u), v(t, n, i, a, o, c, S, S, S, l, l, u));
			}
		}
	}
	for (let [e, n] of x.entries()) {
		if (n.length < 3) continue;
		let a = r.vertices[e], s = J(a), c = J(q(Math.abs(s[1]) < .9 ? [
			0,
			1,
			0
		] : [
			1,
			0,
			0
		], s)), l = J(q(s, c)), u = [...n].sort((e, t) => {
			let n = U(e.pt, a), r = U(t.pt, a);
			return Math.atan2(K(n, l), K(n, c)) - Math.atan2(K(r, l), K(r, c));
		}), d = 0, f = 0, p = 0;
		for (let e of u) d += e.pt[0], f += e.pt[1], p += e.pt[2];
		let m = [
			d / u.length,
			f / u.length,
			p / u.length
		], h = !i.splitBevelNormals && C > 1, g = o * (C >= 3 ? .42 : .24), _ = h ? W(m, G(s, g * 1.18)) : G(m, 1 + o * (t === "tumbled" ? .24 : .14)), y = (e) => i.splitBevelNormals ? s : T(e.pt, e.normal);
		for (let e = 0; e < u.length; e++) {
			let t = (e + 1) % u.length, n = u[e], r = u[t], a = n.pt, o = r.pt, c = y(n), l = y(r);
			if (h) {
				let e = J(W(n.normal, r.normal)), t = [], i = [], u = [];
				for (let n = 0; n <= C; n++) {
					let r = n / C, s = Math.sin(r * Math.PI), d = W(G(a, 1 - r), G(o, r));
					t.push(W(d, G(e, s * g))), i.push(J(W(G(c, 1 - r), G(l, r)))), u.push(.5 + s * .5);
				}
				for (let e = 0; e < C; e++) {
					let n = t[e], r = t[e + 1], a = i[e], o = i[e + 1], c = u[e], l = u[e + 1];
					K(q(U(n, _), U(r, _)), _) >= 0 ? v(_, n, r, s, a, o, S, S, S, 1, c, l) : v(_, r, n, s, o, a, S, S, S, 1, l, c);
				}
			} else {
				let e = i.splitBevelNormals ? .96 : .5;
				K(q(U(a, _), U(o, _)), _) >= 0 ? v(_, a, o, s, c, l, S, S, S, 1, e, e) : v(_, o, a, s, l, c, S, S, S, 1, e, e);
			}
		}
	}
	let D = c.length / 13, O = D - E, k = Math.floor(D / 3), A = new Uint16Array(k * 6);
	for (let e = 0; e < k; e++) {
		let t = e * 3, n = e * 6;
		A[n] = t, A[n + 1] = t + 1, A[n + 2] = t + 1, A[n + 3] = t + 2, A[n + 4] = t + 2, A[n + 5] = t;
	}
	return {
		dieType: e,
		profile: t,
		vertices: new Float32Array(c),
		vertexCount: D,
		faceVertexCount: E,
		bevelVertexCount: O,
		wireIndices: A,
		boundsMin: [
			u,
			d,
			f
		],
		boundsMax: [
			p,
			m,
			h
		]
	};
}
function At(e, t = 1) {
	let n = Y(e, t), r = [], i = 1e400, a = 1e400, o = 1e400, s = -1e400, c = -1e400, l = -1e400, u = (e, t, n, u, d) => {
		r.push(e[0], e[1], e[2], t[0], t[1], t[2], n[0], n[1], u, d[0], d[1], d[2], d[3]), e[0] < i && (i = e[0]), e[1] < a && (a = e[1]), e[2] < o && (o = e[2]), e[0] > s && (s = e[0]), e[1] > c && (c = e[1]), e[2] > l && (l = e[2]);
	};
	for (let e = 0; e < n.faces.length; e++) {
		let t = n.faces[e], r = t.normal, i = t.up, a = J(q(i, r)), o = [
			a[0],
			a[1],
			a[2],
			-1
		], s = e % 5, c = Math.floor(e / 5), l = s / 5, d = c / 4, f = t.vertices.map((e) => n.vertices[e]), p = .001;
		for (let e of f) {
			let n = U(e, t.center);
			p = Math.max(p, Math.hypot(K(n, a), K(n, i)));
		}
		let m = f.length === 3 ? .36 : f.length === 4 ? .41 : .43, h = (e) => {
			let n = U(e, t.center), r = m / p, o = .5 + K(n, a) * r, s = .5 - K(n, i) * r;
			return [l + o * .2, d + s * .25];
		}, g = (e) => {
			let t = J(e);
			return J(W(G(r, .84), G(t, .16)));
		}, _ = f[0], v = g(_), y = h(_);
		for (let e = 1; e < f.length - 1; e++) {
			let t = f[e], n = f[e + 1];
			u(_, v, y, .72, o), u(t, g(t), h(t), .72, o), u(n, g(n), h(n), .72, o);
		}
	}
	let d = r.length / 13, f = Math.floor(d / 3), p = new Uint16Array(f * 6);
	for (let e = 0; e < f; e++) {
		let t = e * 3, n = e * 6;
		p[n] = t, p[n + 1] = t + 1, p[n + 2] = t + 1, p[n + 3] = t + 2, p[n + 4] = t + 2, p[n + 5] = t;
	}
	return {
		dieType: e,
		profile: "sharp",
		vertices: new Float32Array(r),
		vertexCount: d,
		faceVertexCount: d,
		bevelVertexCount: 0,
		wireIndices: p,
		boundsMin: [
			i,
			a,
			o
		],
		boundsMax: [
			s,
			c,
			l
		]
	};
}
// src/orc-dice-foundry/geometry/tray.ts
var jt = 5.4, Mt = 1.65, Nt = 8, Pt = 8, Ft = 32;
function It(e, t, n, r, i, a, o = 1, s = 1) {
	e.push(t[0], t[1], t[2], a[0], a[1], a[2], 0, 0), e.push(n[0], n[1], n[2], a[0], a[1], a[2], o, 0), e.push(r[0], r[1], r[2], a[0], a[1], a[2], o, s), e.push(t[0], t[1], t[2], a[0], a[1], a[2], 0, 0), e.push(r[0], r[1], r[2], a[0], a[1], a[2], o, s), e.push(i[0], i[1], i[2], a[0], a[1], a[2], 0, s);
}
function Lt(e, t, n, r, i, a, o, s) {
	let c = t * .5, l = n * .5, u = r * .5, d = Math.cos(s), f = Math.sin(s), p = (e, t, n) => [
		i + e * d + n * f,
		a + t,
		o - e * f + n * d
	], m = (e, t, n) => [
		e * d + n * f,
		t,
		-e * f + n * d
	];
	It(e, p(-c, l, u), p(c, l, u), p(c, l, -u), p(-c, l, -u), m(0, 1, 0), t * .3, r * .3), It(e, p(-c, -l, -u), p(c, -l, -u), p(c, -l, u), p(-c, -l, u), m(0, -1, 0)), It(e, p(-c, -l, u), p(c, -l, u), p(c, l, u), p(-c, l, u), m(0, 0, 1), t * .3, n * .3), It(e, p(c, -l, -u), p(-c, -l, -u), p(-c, l, -u), p(c, l, -u), m(0, 0, -1), t * .3, n * .3), It(e, p(c, -l, u), p(c, -l, -u), p(c, l, -u), p(c, l, u), m(1, 0, 0)), It(e, p(-c, -l, -u), p(-c, -l, u), p(-c, l, u), p(-c, l, -u), m(-1, 0, 0));
}
function Rt() {
	let e = document.createElement("canvas");
	e.width = 512, e.height = 512;
	let t = e.getContext("2d", { willReadFrequently: !0 }), n = t.createRadialGradient(256, 256, 25.6, 256, 256, 266.24);
	n.addColorStop(0, "#2a2e38"), n.addColorStop(.55, "#1d2028"), n.addColorStop(1, "#12141a"), t.fillStyle = n, t.fillRect(0, 0, 512, 512);
	let r = t.getImageData(0, 0, 512, 512), i = r.data, a = 1337;
	for (let e = 0; e < i.length; e += 4) {
		a = a * 1664525 + 0x3c6ef35f >>> 0;
		let t = ((a >>> 24) / 255 - .5) * 16;
		i[e] = Math.max(0, Math.min(255, i[e] + t)), i[e + 1] = Math.max(0, Math.min(255, i[e + 1] + t)), i[e + 2] = Math.max(0, Math.min(255, i[e + 2] + t));
	}
	t.putImageData(r, 0, 0), t.strokeStyle = "rgba(217, 178, 99, 0.24)", t.lineWidth = 1.5;
	for (let e of [
		.18,
		.34,
		.45
	]) t.beginPath(), t.arc(256, 256, 512 * e, 0, Math.PI * 2), t.stroke();
	t.strokeStyle = "rgba(217, 178, 99, 0.16)", t.lineWidth = 1;
	for (let e = 0; e < 8; e++) {
		let n = e * Math.PI / 4;
		t.beginPath(), t.moveTo(256 + Math.cos(n) * 512 * .18, 256 + Math.sin(n) * 512 * .18), t.lineTo(256 + Math.cos(n) * 512 * .46, 256 + Math.sin(n) * 512 * .46), t.stroke();
	}
	t.strokeStyle = "rgba(217, 178, 99, 0.28)", t.lineWidth = 2, t.beginPath();
	for (let e = 0; e < 8; e++) {
		let n = e * Math.PI / 4 + Math.PI / 8, r = 256 + Math.cos(n) * 512 * .44, i = 256 + Math.sin(n) * 512 * .44;
		e === 0 ? t.moveTo(r, i) : t.lineTo(r, i);
	}
	t.closePath(), t.stroke();
	let o = t.getImageData(0, 0, 512, 512).data;
	return {
		width: 512,
		height: 512,
		rgba: new Uint8Array(o)
	};
}
function zt() {
	let e = document.createElement("canvas");
	e.width = 256, e.height = 256;
	let t = e.getContext("2d", { willReadFrequently: !0 });
	t.fillStyle = "#332017", t.fillRect(0, 0, 256, 256);
	for (let e = 0; e < 256; e++) {
		let n = Math.sin(e * .22) * .5 + .5, r = Math.sin(e * .65 + n * 3) * 14;
		t.fillStyle = `rgb(${Math.max(0, Math.min(255, Math.round(58 + r)))},${Math.max(0, Math.min(255, Math.round(36 + r * .65)))},${Math.max(0, Math.min(255, Math.round(26 + r * .45)))})`, t.fillRect(0, e, 256, 1);
	}
	let n = t.getImageData(0, 0, 256, 256).data;
	return {
		width: 256,
		height: 256,
		rgba: new Uint8Array(n)
	};
}
function Bt() {
	let e = [], t = jt * 1.12;
	for (let n = 0; n < 8; n++) {
		let r = n * Math.PI * 2 / 8 + Math.PI / 8, i = (n + 1) * Math.PI * 2 / 8 + Math.PI / 8, a = Math.cos(r) * t, o = Math.sin(r) * t, s = Math.cos(i) * t, c = Math.sin(i) * t;
		e.push(0, 0, 0, 0, 1, 0, .5, .5), e.push(s, 0, c, 0, 1, 0, .5 + Math.cos(i) * .48, .5 + Math.sin(i) * .48), e.push(a, 0, o, 0, 1, 0, .5 + Math.cos(r) * .48, .5 + Math.sin(r) * .48);
	}
	let n = [], r = [], i = jt * Math.cos(Math.PI / 8), a = 2 * jt * Math.sin(Math.PI / 8), o = .72;
	for (let e = 0; e < 8; e++) {
		let t = e * Math.PI * 2 / 8, s = Math.cos(t), c = Math.sin(t), l = -t + Math.PI / 2, u = i + o * .48;
		Lt(n, a + o * .96, Mt, o, s * u, Mt * .48, c * u, l);
		let d = i + o * .48;
		Lt(r, a + o * .55, .045, .11, s * d, Mt * .985, c * d, l);
		let f = t + Math.PI / 8, p = 5.8464;
		Lt(r, .26, .08, .26, Math.cos(f) * p, Mt * .99, Math.sin(f) * p, -f);
	}
	let s = [], c = 1.15;
	return It(s, [
		-1.15,
		0,
		c
	], [
		c,
		0,
		c
	], [
		c,
		0,
		-1.15
	], [
		-1.15,
		0,
		-1.15
	], [
		0,
		1,
		0
	], 1, 1), {
		feltMesh: {
			vertices: new Float32Array(e),
			vertexCount: e.length / 8
		},
		woodMesh: {
			vertices: new Float32Array(n),
			vertexCount: n.length / 8
		},
		brassMesh: {
			vertices: new Float32Array(r),
			vertexCount: r.length / 8
		},
		shadowDiscMesh: {
			vertices: new Float32Array(s),
			vertexCount: s.length / 8
		},
		feltTexture: Rt(),
		woodTexture: zt()
	};
}
// src/orc-dice-foundry/geometry/numeralAtlas.ts
var X = 160, Vt = null, Ht = null, Ut = null;
function Wt(e, t, n) {
	if (e) return e.width !== t && (e.width = t), e.height !== n && (e.height = n), e;
	if (typeof OffscreenCanvas < "u") return new OffscreenCanvas(t, n);
	let r = document.createElement("canvas");
	return r.width = t, r.height = n, r;
}
function Gt(e) {
	let t = e.getContext("2d", { willReadFrequently: !0 });
	if (!t) throw Error("ORC Dice Foundry failed to acquire 2D canvas context for numeral atlas baking.");
	return t;
}
function Kt(e, t, n, r, i, a) {
	e.beginPath();
	for (let o = 0; o < r; o++) {
		let s = a + o * Math.PI * 2 / r, c = t + Math.cos(s) * i, l = n + Math.sin(s) * i;
		o === 0 ? e.moveTo(c, l) : e.lineTo(c, l);
	}
	e.closePath();
}
function qt(e, t, n, r, i, a, o, s, c) {
	if (o === "minimal") return;
	e.save(), e.strokeStyle = s, e.fillStyle = s, e.lineWidth = c, e.lineJoin = "round", e.lineCap = "round";
	let l = i === 3 ? X * .36 : i === 4 ? X * .38 : X * .39, u = -Math.PI / 2;
	if (o === "runic") {
		Kt(e, t, n, i, l, u), e.setLineDash([8, 10]), e.stroke(), e.setLineDash([]);
		for (let r = 0; r < i; r++) {
			let a = u + r * Math.PI * 2 / i, o = t + Math.cos(a) * (l - 5), s = n + Math.sin(a) * (l - 5);
			e.beginPath(), e.arc(o, s, c * .85, 0, Math.PI * 2), e.fill();
		}
	} else o === "deco" && (Kt(e, t, n, i, l * .96, u), e.stroke());
	if (a && r !== "d4") {
		let r = i === 3 ? X * .27 : X * .305;
		e.lineWidth = c * .85;
		for (let i = 0; i < 8; i++) {
			let a = i * Math.PI / 4, o = r, s = r + (i % 2 == 0 ? 6 : 3.5);
			e.beginPath(), e.moveTo(t + Math.cos(a) * o, n + Math.sin(a) * o), e.lineTo(t + Math.cos(a) * s, n + Math.sin(a) * s), e.stroke();
		}
	}
	e.restore();
}
function Jt(e, t, n, r, i, a) {
	let o = t.replace(/\uFE0F/g, ""), s = () => {
		a === "stroke" ? e.stroke() : e.fill();
	};
	e.save(), e.translate(n, r);
	let c = i;
	if (o === "👑" || o === "♛") {
		e.beginPath(), e.moveTo(-c * .78, c * .52), e.lineTo(-c * .88, -c * .34), e.lineTo(-c * .36, c * .08), e.lineTo(0, -c * .68), e.lineTo(c * .36, c * .08), e.lineTo(c * .88, -c * .34), e.lineTo(c * .78, c * .52), e.closePath(), s(), e.beginPath(), e.roundRect(-c * .8, c * .56, c * 1.6, c * .22, c * .08), s();
		for (let [t, n] of [
			[-c * .88, -c * .44],
			[0, -c * .8],
			[c * .88, -c * .44]
		]) e.beginPath(), e.arc(t, n, c * .12, 0, Math.PI * 2), s();
		return e.restore(), !0;
	}
	if (o === "💀" || o === "☠") {
		if (e.beginPath(), e.arc(0, -c * .14, c * .66, Math.PI * .85, Math.PI * .15, !1), e.lineTo(c * .44, c * .44), e.lineTo(c * .34, c * .72), e.lineTo(-c * .34, c * .72), e.lineTo(-c * .44, c * .44), e.closePath(), s(), a === "fill") {
			e.save(), e.globalCompositeOperation = "destination-out", e.beginPath(), e.arc(-c * .25, -c * .06, c * .17, 0, Math.PI * 2), e.arc(c * .25, -c * .06, c * .17, 0, Math.PI * 2), e.fill(), e.beginPath(), e.moveTo(0, c * .08), e.lineTo(c * .11, c * .3), e.lineTo(-c * .11, c * .3), e.closePath(), e.fill();
			for (let t of [
				-c * .16,
				0,
				c * .16
			]) e.fillRect(t - c * .035, c * .48, c * .07, c * .26);
			e.restore();
		}
		return e.restore(), !0;
	}
	if (o === "🔥") return e.beginPath(), e.moveTo(0, -c * .88), e.bezierCurveTo(c * .52, -c * .35, c * .85, c * .18, c * .42, c * .74), e.bezierCurveTo(c * .18, c * .92, -c * .28, c * .92, -c * .48, c * .68), e.bezierCurveTo(-c * .84, c * .22, -c * .56, -c * .3, -c * .18, -c * .54), e.bezierCurveTo(-c * .24, -c * .24, -c * .04, -c * .12, 0, -c * .88), e.closePath(), s(), a === "fill" && (e.save(), e.globalCompositeOperation = "destination-out", e.beginPath(), e.moveTo(0, c * .05), e.bezierCurveTo(c * .24, c * .32, c * .22, c * .68, 0, c * .72), e.bezierCurveTo(-c * .22, c * .68, -c * .24, c * .32, 0, c * .05), e.fill(), e.restore()), e.restore(), !0;
	if (o === "⚡") return e.beginPath(), e.moveTo(c * .18, -c * .88), e.lineTo(-c * .54, c * .06), e.lineTo(-c * .04, c * .06), e.lineTo(-c * .24, c * .88), e.lineTo(c * .56, -c * .12), e.lineTo(c * .04, -c * .12), e.closePath(), s(), e.restore(), !0;
	if (o === "🐉") return e.beginPath(), e.moveTo(-c * .62, c * .66), e.quadraticCurveTo(-c * .72, -c * .12, -c * .24, -c * .52), e.lineTo(-c * .58, -c * .82), e.lineTo(-c * .02, -c * .58), e.lineTo(c * .38, -c * .78), e.lineTo(c * .26, -c * .36), e.lineTo(c * .82, -c * .18), e.lineTo(c * .66, c * .12), e.lineTo(c * .26, c * .08), e.lineTo(c * .62, c * .36), e.lineTo(c * .12, c * .44), e.quadraticCurveTo(-c * .14, c * .62, -c * .62, c * .66), e.closePath(), s(), e.restore(), !0;
	if (o === "💎" || o === "◈") return e.beginPath(), e.moveTo(-c * .46, -c * .68), e.lineTo(c * .46, -c * .68), e.lineTo(c * .84, -c * .18), e.lineTo(0, c * .84), e.lineTo(-c * .84, -c * .18), e.closePath(), s(), a === "fill" && (e.save(), e.globalCompositeOperation = "destination-out", e.lineWidth = Math.max(2.5, c * .09), e.beginPath(), e.moveTo(-c * .78, -c * .18), e.lineTo(c * .78, -c * .18), e.moveTo(-c * .32, -c * .66), e.lineTo(-c * .24, -c * .18), e.lineTo(0, c * .76), e.lineTo(c * .24, -c * .18), e.lineTo(c * .32, -c * .66), e.stroke(), e.restore()), e.restore(), !0;
	if (o === "⚔") {
		for (let t of [-1, 1]) e.save(), e.rotate(t * Math.PI * .24), e.beginPath(), e.moveTo(0, -c * .86), e.lineTo(c * .13, -c * .56), e.lineTo(c * .11, c * .34), e.lineTo(c * .34, c * .34), e.lineTo(c * .34, c * .46), e.lineTo(c * .08, c * .46), e.lineTo(c * .08, c * .82), e.lineTo(-c * .08, c * .82), e.lineTo(-c * .08, c * .46), e.lineTo(-c * .34, c * .46), e.lineTo(-c * .34, c * .34), e.lineTo(-c * .11, c * .34), e.lineTo(-c * .13, -c * .56), e.closePath(), s(), e.restore();
		return e.restore(), !0;
	}
	if (o === "👁") return e.beginPath(), e.moveTo(-c * .86, 0), e.quadraticCurveTo(0, -c * .78, c * .86, 0), e.quadraticCurveTo(0, c * .78, -c * .86, 0), e.closePath(), s(), a === "fill" && (e.save(), e.globalCompositeOperation = "destination-out", e.beginPath(), e.arc(0, 0, c * .32, 0, Math.PI * 2), e.fill(), e.restore(), e.beginPath(), e.ellipse(0, 0, c * .11, c * .25, 0, 0, Math.PI * 2), e.fill()), e.restore(), !0;
	if (o === "🌙" || o === "☽") return e.beginPath(), e.arc(0, 0, c * .76, -Math.PI * .38, Math.PI * .42, !0), e.quadraticCurveTo(-c * .16, 0, Math.cos(-Math.PI * .38) * c * .76, Math.sin(-Math.PI * .38) * c * .76), e.closePath(), s(), e.restore(), !0;
	if (o === "✨" || o === "✦" || o === "★" || o === "☀" || o === "🌟") {
		let t = o === "☀" ? 8 : 4;
		e.beginPath();
		for (let n = 0; n < t * 2; n++) {
			let r = -Math.PI / 2 + n * Math.PI / t, i = n % 2 == 0 ? c * .86 : c * (o === "☀" ? .42 : .24), a = Math.cos(r) * i, s = Math.sin(r) * i;
			n === 0 ? e.moveTo(a, s) : e.lineTo(a, s);
		}
		return e.closePath(), s(), e.restore(), !0;
	}
	if (o === "🩸") return e.beginPath(), e.moveTo(0, -c * .86), e.bezierCurveTo(c * .72, -c * .02, c * .74, c * .82, 0, c * .82), e.bezierCurveTo(-c * .74, c * .82, -c * .72, -c * .02, 0, -c * .86), e.closePath(), s(), e.restore(), !0;
	if (o === "🍀") {
		for (let t = 0; t < 4; t++) {
			let n = t * Math.PI / 2 + Math.PI / 4;
			e.beginPath(), e.arc(Math.cos(n) * c * .36, Math.sin(n) * c * .36, c * .34, 0, Math.PI * 2), s();
		}
		return e.restore(), !0;
	}
	return e.restore(), !1;
}
function Yt(e, t, n, r, i, a, o, s, c) {
	if (n && Jt(e, t, r, i, a * .62, c)) return;
	let l = s === "serif" || s === "runic" ? 2 : 1;
	if (c === "stroke" ? e.strokeText(t, r, i + l) : e.fillText(t, r, i + l), o && !n) {
		let t = i + a * .49;
		if (s === "serif" || s === "runic") {
			let n = Math.max(3, a * .068);
			e.beginPath(), e.moveTo(r, t - n), e.lineTo(r + n * 1.25, t), e.lineTo(r, t + n), e.lineTo(r - n * 1.25, t), e.closePath(), c === "stroke" ? e.stroke() : e.fill();
		} else if (s === "deco") {
			let n = a * .26;
			e.beginPath(), e.moveTo(r - n, t - 1), e.quadraticCurveTo(r, t + 3.5, r + n, t - 1), c === "stroke" || (e.lineWidth = Math.max(2.5, a * .065), e.strokeStyle = e.fillStyle), e.stroke();
		} else {
			let n = a * .42, i = Math.max(3.5, Math.round(a * .075));
			c === "stroke" ? (e.beginPath(), e.moveTo(r - n * .5, t), e.lineTo(r + n * .5, t), e.stroke()) : e.fillRect(r - n * .5, t - i * .5, n, i);
		}
	}
}
function Xt(e, t, n) {
	if (n) return `700 ${Math.round(t * 1.04)}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", "Cinzel", sans-serif`;
	switch (e) {
		case "serif": return `700 ${t}px "Cinzel", Georgia, "Times New Roman", serif`;
		case "runic": return `800 ${Math.round(t * .96)}px "Cinzel", Georgia, serif`;
		case "deco": return `600 ${Math.round(t * .98)}px "Cinzel", "Outfit", sans-serif`;
		case "minimal": return `700 ${t}px "Outfit", system-ui, sans-serif`;
	}
}
function Zt(e, t, n, r, i = "numerals", a) {
	let o = Y(t), s = l.find((e) => e.id === n) ?? l[0], c = 5 * X, u = 4 * X;
	Vt = Wt(Vt, c, u), Ht = Wt(Ht, c, u), Ut = Wt(Ut, c, u);
	let d = Gt(Vt), f = Gt(Ht), p = Gt(Ut);
	d.filter = "none", d.fillStyle = "#e0e0e0", d.fillRect(0, 0, c, u), f.fillStyle = "#000000", f.fillRect(0, 0, c, u), p.fillStyle = "#000000", p.fillRect(0, 0, c, u);
	let m = Math.round((t === "d20" ? 42 : t === "d100" ? 36 : t === "d12" ? 52 : t === "d10" ? 45 : t === "d8" ? 48 : t === "d4" ? 46 : 66) * (s.numeralScale / .62)), h = t === "d100" ? 0 : Math.max(...o.faces.map((e) => e.value));
	for (let e = 0; e < o.faces.length; e++) {
		let n = o.faces[e], s = e % 5, c = Math.floor(e / 5), l = s * X + X * .5, u = c * X + X * .5, g = x(t, e, n.value, n.label, h, i, a), _ = g.symbol, v = g.isCustomDecal, y = !v && (t === "d10" || t === "d12" || t === "d20") && (_ === "6" || _ === "9"), b = t === "d100" ? n.label === "00" : n.value === h, S = v && _.length > 2 ? Math.round(m * .72) : m, C = Xt(r, S, v);
		qt(d, l, u, t, n.vertices.length, b, r, "#a8a8a8", 2), qt(f, l, u, t, n.vertices.length, b, r, "#ffffff", 2);
		let w = s * X, T = c * X;
		d.save(), d.beginPath(), d.rect(w, T, X, X), d.clip(), d.font = C, d.textAlign = "center", d.textBaseline = "middle", d.lineJoin = "round", d.lineCap = "round", d.filter = "blur(2.2px)", d.strokeStyle = "#929292", d.lineWidth = Math.max(4.5, Math.round(S * .13)), Yt(d, _, v, l, u, S, y, r, "stroke"), d.filter = "blur(0.9px)", d.strokeStyle = "#4e4e4e", d.lineWidth = Math.max(2, Math.round(S * .05)), Yt(d, _, v, l, u, S, y, r, "stroke"), d.fillStyle = "#404040", Yt(d, _, v, l, u, S, y, r, "fill"), d.filter = "none", d.fillStyle = "#181818", Yt(d, _, v, l, u, S, y, r, "fill"), d.restore(), p.save(), p.beginPath(), p.rect(w, T, X, X), p.clip(), p.font = C, p.textAlign = "center", p.textBaseline = "middle", p.lineJoin = "round", p.lineCap = "round", p.fillStyle = "#ffffff", Yt(p, _, v, l, u, S, y, r, "fill"), p.restore();
	}
	let g = d.getImageData(0, 0, c, u).data, _ = p.getImageData(0, 0, c, u).data, v = f.getImageData(0, 0, c, u).data;
	for (let e = 0; e < g.length; e += 4) {
		if (g[e + 3] < 250) {
			let t = g[e + 3] / 255;
			g[e] = Math.round(g[e] * t + 224 * (1 - t));
		}
		_[e + 3] < 250 ? _[e] = Math.round(_[e] * (_[e + 3] / 255)) : _[e] === 0 && (_[e + 1] > 0 || _[e + 2] > 0) && (_[e] = Math.max(_[e], _[e + 1], _[e + 2]));
	}
	let { decalRgba: y, normalRgba: b } = e.bakeVCarveAtlas(c, u, g, _, v, 2.35);
	return {
		width: c,
		height: u,
		decalRgba: y,
		normalRgba: b
	};
}
// src/orc-dice-foundry/geometry/glbExporter.ts
function Qt(e, t) {
	let n = e.vertexCount, r = new Float32Array(n * 3), i = new Float32Array(n * 3), a = new Float32Array(n * 2), o = new Float32Array(n * 4), s = e.vertices;
	for (let e = 0; e < n; e++) {
		let t = e * 13;
		r[e * 3] = s[t], r[e * 3 + 1] = s[t + 1], r[e * 3 + 2] = s[t + 2], i[e * 3] = s[t + 3], i[e * 3 + 1] = s[t + 4], i[e * 3 + 2] = s[t + 5], a[e * 2] = s[t + 6], a[e * 2 + 1] = s[t + 7], o[e * 4] = s[t + 9], o[e * 4 + 1] = s[t + 10], o[e * 4 + 2] = s[t + 11], o[e * 4 + 3] = s[t + 12];
	}
	let c = r.byteLength, l = i.byteLength, u = a.byteLength, d = o.byteLength, f = c + l + u + d + 3 & -4, p = new Uint8Array(f), m = 0;
	p.set(new Uint8Array(r.buffer), m);
	let h = m;
	m += c, p.set(new Uint8Array(i.buffer), m);
	let g = m;
	m += l, p.set(new Uint8Array(a.buffer), m);
	let _ = m;
	m += u, p.set(new Uint8Array(o.buffer), m);
	let v = m, y = {
		asset: {
			version: "2.0",
			generator: "ORC Dice Foundry (Direct WebGPU/WASM)"
		},
		scene: 0,
		scenes: [{ nodes: [0] }],
		nodes: [{
			name: `${e.dieType}_${e.profile}`,
			mesh: 0
		}],
		materials: [{
			name: "orc_die_surface",
			pbrMetallicRoughness: {
				baseColorFactor: [
					t.baseColorRgb[0],
					t.baseColorRgb[1],
					t.baseColorRgb[2],
					1
				],
				metallicFactor: Number(t.metallic.toFixed(3)),
				roughnessFactor: Number(t.roughness.toFixed(3))
			}
		}],
		meshes: [{
			name: `${e.dieType}_${e.profile}`,
			primitives: [{
				attributes: {
					POSITION: 0,
					NORMAL: 1,
					TEXCOORD_0: 2,
					TANGENT: 3
				},
				material: 0,
				mode: 4
			}]
		}],
		buffers: [{ byteLength: f }],
		bufferViews: [
			{
				buffer: 0,
				byteOffset: h,
				byteLength: c,
				target: 34962
			},
			{
				buffer: 0,
				byteOffset: g,
				byteLength: l,
				target: 34962
			},
			{
				buffer: 0,
				byteOffset: _,
				byteLength: u,
				target: 34962
			},
			{
				buffer: 0,
				byteOffset: v,
				byteLength: d,
				target: 34962
			}
		],
		accessors: [
			{
				bufferView: 0,
				componentType: 5126,
				count: n,
				type: "VEC3",
				min: e.boundsMin,
				max: e.boundsMax
			},
			{
				bufferView: 1,
				componentType: 5126,
				count: n,
				type: "VEC3"
			},
			{
				bufferView: 2,
				componentType: 5126,
				count: n,
				type: "VEC2"
			},
			{
				bufferView: 3,
				componentType: 5126,
				count: n,
				type: "VEC4"
			}
		]
	}, b = new TextEncoder().encode(JSON.stringify(y)), x = b.length + 3 & -4, S = 20 + x + 8 + f, C = new ArrayBuffer(S), w = new DataView(C), T = new Uint8Array(C);
	w.setUint32(0, 0x46546c67, !0), w.setUint32(4, 2, !0), w.setUint32(8, S, !0), w.setUint32(12, x, !0), w.setUint32(16, 0x4e4f534a, !0), T.set(b, 20);
	for (let e = b.length; e < x; e++) T[20 + e] = 32;
	let E = 20 + x;
	return w.setUint32(E, f, !0), w.setUint32(E + 4, 5130562, !0), T.set(p, E + 8), C;
}
// src/orc-dice-foundry/math/orientation.ts
function $t(e, t, n, r) {
	let i = 2 * (r.y * n - r.z * t), a = 2 * (r.z * e - r.x * n), o = 2 * (r.x * t - r.y * e);
	return [
		e + r.w * i + (r.y * o - r.z * a),
		t + r.w * a + (r.z * i - r.x * o),
		n + r.w * o + (r.x * a - r.y * i)
	];
}
function en(e) {
	let t = Math.hypot(e[0], e[1], e[2]);
	return t < 1e-8 ? [
		0,
		1,
		0
	] : [
		e[0] / t,
		e[1] / t,
		e[2] / t
	];
}
function tn(e, t) {
	let n = Y(e, 1), r = Math.max(0, Math.min(n.faces.length - 1, t)), i = n.faces[r].normal;
	return n.readMode === "apex-up" ? [
		-i[0],
		-i[1],
		-i[2]
	] : [
		i[0],
		i[1],
		i[2]
	];
}
function nn(e, t) {
	let n = Y(e, 1), r = e === "d100" && t === 100 ? 0 : e === "d10" && t === 0 ? 10 : t;
	return n.faces.findIndex((e) => e.value === r);
}
function rn(e, t, n = 0) {
	let r = Et(e, t);
	return Math.abs(n) < 1e-6 ? r : B(et(tt(0, 1, 0, n), r));
}
function an(e, t, n = 0) {
	let r = nn(e, t);
	return rn(e, r >= 0 ? r : 0, n);
}
function on(e, t, n) {
	return B(V(tn(e, t), en(n)));
}
function sn(e, t, n) {
	let r = nn(e, t);
	return on(e, r >= 0 ? r : 0, n);
}
function cn(e, t, n = [
	0,
	1,
	0
]) {
	let r = Y(e, 1), i = en(n), a = B(t), o = r.readMode === "apex-up" ? -1 : 1, s = 0, c = -1e400;
	for (let e = 0; e < r.faces.length; e++) {
		let t = r.faces[e].normal, [n, l, u] = $t(t[0] * o, t[1] * o, t[2] * o, a), d = n * i[0] + l * i[1] + u * i[2];
		d > c && (c = d, s = e);
	}
	let l = r.faces[s];
	return {
		faceIndex: s,
		value: l.value,
		label: l.label,
		alignmentDot: c
	};
}
function ln(e, t) {
	return cn(e, t, [
		0,
		1,
		0
	]);
}
function un(e, t, n, r = [
	0,
	1,
	0
]) {
	let i = nn(e, n), a = i >= 0 ? i : 0, o = B(t), s = tn(e, a), [c, l, u] = $t(s[0], s[1], s[2], o), d = en(r), f = B(V([
		c,
		l,
		u
	], d)), p = B(et(f, o)), m = Math.max(-1, Math.min(1, c * d[0] + l * d[1] + u * d[2]));
	return {
		faceIndex: a,
		correctionQuat: f,
		targetQuat: p,
		angleRadians: Math.acos(m)
	};
}
function dn(e, t, n, r, i = [
	0,
	1,
	0
]) {
	let a = Math.max(0, Math.min(1, r));
	if (a <= 0) return B(t);
	let { targetQuat: o } = un(e, t, n, i);
	return a >= 1 ? o : rt(B(t), o, a);
}
function fn(e, t, n, r = /* @__PURE__ */ new Float32Array(16)) {
	let i = t.x, a = t.y, o = t.z, s = t.w, c = i + i, l = a + a, u = o + o, d = i * c, f = i * l, p = i * u, m = a * l, h = a * u, g = o * u, _ = s * c, v = s * l, y = s * u;
	return r[0] = (1 - (m + g)) * n, r[1] = (f + y) * n, r[2] = (p - v) * n, r[3] = 0, r[4] = (f - y) * n, r[5] = (1 - (d + g)) * n, r[6] = (h + _) * n, r[7] = 0, r[8] = (p + v) * n, r[9] = (h - _) * n, r[10] = (1 - (d + m)) * n, r[11] = 0, r[12] = e[0], r[13] = e[1], r[14] = e[2], r[15] = 1, r;
}
// src/orc-dice-foundry/math/wasmKernel.ts
var Z = {
	block: 2,
	loop: 3,
	if: 4,
	else: 5,
	end: 11,
	br: 12,
	br_if: 13,
	local_get: 32,
	local_set: 33,
	local_tee: 34,
	f32_load: 42,
	i32_load8_u: 45,
	i32_store: 54,
	f32_store: 56,
	i32_store8: 58,
	i32_const: 65,
	f32_const: 67,
	i32_eq: 70,
	i32_lt_s: 72,
	i32_gt_s: 74,
	i32_ge_s: 78,
	f32_lt: 93,
	f32_gt: 94,
	f32_le: 95,
	f32_ge: 96,
	i32_add: 106,
	i32_sub: 107,
	i32_mul: 108,
	i32_and: 113,
	i32_shl: 116,
	f32_neg: 140,
	f32_nearest: 144,
	f32_sqrt: 145,
	f32_add: 146,
	f32_sub: 147,
	f32_mul: 148,
	f32_div: 149,
	f32_min: 150,
	f32_max: 151,
	i32_trunc_f32_s: 168,
	f32_convert_i32_s: 178
}, Q = {
	i32: 127,
	f32: 125,
	void: 64
};
function $(e) {
	let t = [], n = e >>> 0;
	do {
		let e = n & 127;
		n >>>= 7, n !== 0 && (e |= 128), t.push(e);
	} while (n !== 0);
	return t;
}
function pn(e) {
	let t = [], n = e | 0, r = !0;
	for (; r;) {
		let e = n & 127;
		n >>= 7, n === 0 && !(e & 64) || n === -1 && e & 64 ? r = !1 : e |= 128, t.push(e);
	}
	return t;
}
var mn = /* @__PURE__ */ new ArrayBuffer(4), hn = new Float32Array(mn), gn = new Uint8Array(mn);
function _n(e) {
	return hn[0] = e, [
		gn[0],
		gn[1],
		gn[2],
		gn[3]
	];
}
function vn(e) {
	let t = [];
	for (let n = 0; n < e.length; n++) t.push(e.charCodeAt(n));
	return [...$(t.length), ...t];
}
function yn(e, t) {
	return [
		e,
		...$(t.length),
		...t
	];
}
function bn(e) {
	let t = $(e.length);
	for (let n of e) for (let e = 0; e < n.length; e++) t.push(n[e]);
	return t;
}
function xn(e, t) {
	return [
		96,
		...$(e.length),
		...e,
		...$(t.length),
		...t
	];
}
function Sn(e, t) {
	let n = [...$(e.length)];
	for (let [t, r] of e) n.push(...$(t), r);
	for (let e = 0; e < t.length; e++) n.push(t[e]);
	return n.push(Z.end), [...$(n.length), ...n];
}
var Cn = class {
	constructor() {
		this.b = [];
	}
	op(e) {
		this.b.push(e);
	}
	i32(e) {
		this.b.push(Z.i32_const, ...pn(e));
	}
	f32(e) {
		this.b.push(Z.f32_const, ..._n(e));
	}
	get(e) {
		this.b.push(Z.local_get, ...$(e));
	}
	set(e) {
		this.b.push(Z.local_set, ...$(e));
	}
	tee(e) {
		this.b.push(Z.local_tee, ...$(e));
	}
	block() {
		this.b.push(Z.block, Q.void);
	}
	loop() {
		this.b.push(Z.loop, Q.void);
	}
	ifVoid() {
		this.b.push(Z.if, Q.void);
	}
	elseOp() {
		this.b.push(Z.else);
	}
	end() {
		this.b.push(Z.end);
	}
	br(e) {
		this.b.push(Z.br, ...$(e));
	}
	brIf(e) {
		this.b.push(Z.br_if, ...$(e));
	}
	loadU8(e = 0) {
		this.b.push(Z.i32_load8_u, 0, ...$(e));
	}
	loadF32(e = 0) {
		this.b.push(Z.f32_load, 2, ...$(e));
	}
	storeI32(e = 0) {
		this.b.push(Z.i32_store, 2, ...$(e));
	}
	storeU8(e = 0) {
		this.b.push(Z.i32_store8, 0, ...$(e));
	}
	storeF32(e = 0) {
		this.b.push(Z.f32_store, 2, ...$(e));
	}
};
function wn() {
	let e = new Cn(), t = {
		px: 0,
		py: 1,
		pz: 2,
		qx: 3,
		qy: 4,
		qz: 5,
		qw: 6,
		s: 7,
		out: 8
	}, n = {
		x2: 9,
		y2: 10,
		z2: 11,
		xx: 12,
		xy: 13,
		xz: 14,
		yy: 15,
		yz: 16,
		zz: 17,
		wx: 18,
		wy: 19,
		wz: 20
	}, r = (t, n) => {
		e.get(t), e.get(t), e.op(Z.f32_add), e.set(n);
	};
	r(t.qx, n.x2), r(t.qy, n.y2), r(t.qz, n.z2);
	let i = (t, n, r) => {
		e.get(t), e.get(n), e.op(Z.f32_mul), e.set(r);
	};
	i(t.qx, n.x2, n.xx), i(t.qx, n.y2, n.xy), i(t.qx, n.z2, n.xz), i(t.qy, n.y2, n.yy), i(t.qy, n.z2, n.yz), i(t.qz, n.z2, n.zz), i(t.qw, n.x2, n.wx), i(t.qw, n.y2, n.wy), i(t.qw, n.z2, n.wz);
	let a = (n, r) => {
		e.get(t.out), r(), e.storeF32(n * 4);
	};
	return a(0, () => {
		e.f32(1), e.get(n.yy), e.get(n.zz), e.op(Z.f32_add), e.op(Z.f32_sub), e.get(t.s), e.op(Z.f32_mul);
	}), a(1, () => {
		e.get(n.xy), e.get(n.wz), e.op(Z.f32_add), e.get(t.s), e.op(Z.f32_mul);
	}), a(2, () => {
		e.get(n.xz), e.get(n.wy), e.op(Z.f32_sub), e.get(t.s), e.op(Z.f32_mul);
	}), a(3, () => e.f32(0)), a(4, () => {
		e.get(n.xy), e.get(n.wz), e.op(Z.f32_sub), e.get(t.s), e.op(Z.f32_mul);
	}), a(5, () => {
		e.f32(1), e.get(n.xx), e.get(n.zz), e.op(Z.f32_add), e.op(Z.f32_sub), e.get(t.s), e.op(Z.f32_mul);
	}), a(6, () => {
		e.get(n.yz), e.get(n.wx), e.op(Z.f32_add), e.get(t.s), e.op(Z.f32_mul);
	}), a(7, () => e.f32(0)), a(8, () => {
		e.get(n.xz), e.get(n.wy), e.op(Z.f32_add), e.get(t.s), e.op(Z.f32_mul);
	}), a(9, () => {
		e.get(n.yz), e.get(n.wx), e.op(Z.f32_sub), e.get(t.s), e.op(Z.f32_mul);
	}), a(10, () => {
		e.f32(1), e.get(n.xx), e.get(n.yy), e.op(Z.f32_add), e.op(Z.f32_sub), e.get(t.s), e.op(Z.f32_mul);
	}), a(11, () => e.f32(0)), a(12, () => e.get(t.px)), a(13, () => e.get(t.py)), a(14, () => e.get(t.pz)), a(15, () => e.f32(1)), Sn([[12, Q.f32]], e.b);
}
function Tn() {
	let e = new Cn(), t = {
		count: 0,
		ptr: 1,
		qx: 2,
		qy: 3,
		qz: 4,
		qw: 5,
		apexUp: 6
	}, n = {
		i: 7,
		bestIdx: 8,
		addr: 9,
		r1x: 10,
		r1y: 11,
		r1z: 12,
		bestScore: 13,
		score: 14
	};
	return e.f32(2), e.get(t.qx), e.get(t.qy), e.op(Z.f32_mul), e.get(t.qw), e.get(t.qz), e.op(Z.f32_mul), e.op(Z.f32_add), e.op(Z.f32_mul), e.set(n.r1x), e.f32(1), e.f32(2), e.get(t.qx), e.get(t.qx), e.op(Z.f32_mul), e.get(t.qz), e.get(t.qz), e.op(Z.f32_mul), e.op(Z.f32_add), e.op(Z.f32_mul), e.op(Z.f32_sub), e.set(n.r1y), e.f32(2), e.get(t.qy), e.get(t.qz), e.op(Z.f32_mul), e.get(t.qw), e.get(t.qx), e.op(Z.f32_mul), e.op(Z.f32_sub), e.op(Z.f32_mul), e.set(n.r1z), e.get(t.apexUp), e.ifVoid(), e.get(n.r1x), e.op(Z.f32_neg), e.set(n.r1x), e.get(n.r1y), e.op(Z.f32_neg), e.set(n.r1y), e.get(n.r1z), e.op(Z.f32_neg), e.set(n.r1z), e.end(), e.f32(-1e9), e.set(n.bestScore), e.i32(0), e.set(n.bestIdx), e.i32(0), e.set(n.i), e.block(), e.loop(), e.get(n.i), e.get(t.count), e.op(Z.i32_ge_s), e.brIf(1), e.get(t.ptr), e.get(n.i), e.i32(12), e.op(Z.i32_mul), e.op(Z.i32_add), e.set(n.addr), e.get(n.r1x), e.get(n.addr), e.loadF32(0), e.op(Z.f32_mul), e.get(n.r1y), e.get(n.addr), e.loadF32(4), e.op(Z.f32_mul), e.op(Z.f32_add), e.get(n.r1z), e.get(n.addr), e.loadF32(8), e.op(Z.f32_mul), e.op(Z.f32_add), e.tee(n.score), e.get(n.bestScore), e.op(Z.f32_gt), e.ifVoid(), e.get(n.score), e.set(n.bestScore), e.get(n.i), e.set(n.bestIdx), e.end(), e.get(n.i), e.i32(1), e.op(Z.i32_add), e.set(n.i), e.br(0), e.end(), e.end(), e.get(n.bestIdx), Sn([[3, Q.i32], [5, Q.f32]], e.b);
}
function En() {
	let e = new Cn(), t = {
		w: 0,
		h: 1,
		hPtr: 2,
		iPtr: 3,
		oPtr: 4,
		dOut: 5,
		nOut: 6,
		str: 7
	}, n = {
		y: 8,
		x: 9,
		ym1: 10,
		yp1: 11,
		xm1: 12,
		xp1: 13,
		rowOff: 14,
		rowUp: 15,
		rowDn: 16,
		idx4: 17,
		hC: 18,
		hT: 19,
		hB: 20,
		hL: 21,
		hR: 22,
		ink: 23,
		orn: 24,
		tmpI: 25,
		gx: 26,
		gy: 27,
		nx: 28,
		ny: 29,
		invLen: 30,
		inv255: 31,
		gradMag: 32,
		tmpF: 33
	};
	e.f32(1 / 255), e.set(n.inv255);
	let r = (n, r) => {
		e.get(t.hPtr), e.get(n), e.get(r), e.op(Z.i32_add), e.i32(2), e.op(Z.i32_shl), e.op(Z.i32_add), e.loadU8(0);
	}, i = () => {
		e.f32(0), e.op(Z.f32_max), e.f32(255), e.op(Z.f32_min), e.op(Z.f32_nearest), e.op(Z.i32_trunc_f32_s);
	};
	return e.i32(0), e.set(n.y), e.block(), e.loop(), e.get(n.y), e.get(t.h), e.op(Z.i32_ge_s), e.brIf(1), e.get(n.y), e.i32(0), e.op(Z.i32_gt_s), e.ifVoid(), e.get(n.y), e.i32(1), e.op(Z.i32_sub), e.set(n.ym1), e.elseOp(), e.i32(0), e.set(n.ym1), e.end(), e.get(n.y), e.get(t.h), e.i32(1), e.op(Z.i32_sub), e.tee(n.tmpI), e.op(Z.i32_lt_s), e.ifVoid(), e.get(n.y), e.i32(1), e.op(Z.i32_add), e.set(n.yp1), e.elseOp(), e.get(n.tmpI), e.set(n.yp1), e.end(), e.get(n.y), e.get(t.w), e.op(Z.i32_mul), e.set(n.rowOff), e.get(n.ym1), e.get(t.w), e.op(Z.i32_mul), e.set(n.rowUp), e.get(n.yp1), e.get(t.w), e.op(Z.i32_mul), e.set(n.rowDn), e.i32(0), e.set(n.x), e.block(), e.loop(), e.get(n.x), e.get(t.w), e.op(Z.i32_ge_s), e.brIf(1), e.get(n.rowOff), e.get(n.x), e.op(Z.i32_add), e.i32(2), e.op(Z.i32_shl), e.set(n.idx4), e.get(n.x), e.i32(0), e.op(Z.i32_gt_s), e.ifVoid(), e.get(n.x), e.i32(1), e.op(Z.i32_sub), e.set(n.xm1), e.elseOp(), e.i32(0), e.set(n.xm1), e.end(), e.get(n.x), e.get(t.w), e.i32(1), e.op(Z.i32_sub), e.tee(n.tmpI), e.op(Z.i32_lt_s), e.ifVoid(), e.get(n.x), e.i32(1), e.op(Z.i32_add), e.set(n.xp1), e.elseOp(), e.get(n.tmpI), e.set(n.xp1), e.end(), e.get(t.hPtr), e.get(n.idx4), e.op(Z.i32_add), e.loadU8(0), e.set(n.hC), r(n.rowUp, n.x), e.set(n.hT), r(n.rowDn, n.x), e.set(n.hB), r(n.rowOff, n.xm1), e.set(n.hL), r(n.rowOff, n.xp1), e.set(n.hR), e.get(t.iPtr), e.get(n.idx4), e.op(Z.i32_add), e.loadU8(0), e.set(n.ink), e.get(t.oPtr), e.get(n.idx4), e.op(Z.i32_add), e.loadU8(0), e.set(n.orn), e.get(n.hC), e.i32(224), e.op(Z.i32_eq), e.get(n.hT), e.i32(224), e.op(Z.i32_eq), e.op(Z.i32_and), e.get(n.hB), e.i32(224), e.op(Z.i32_eq), e.op(Z.i32_and), e.get(n.hL), e.i32(224), e.op(Z.i32_eq), e.op(Z.i32_and), e.get(n.hR), e.i32(224), e.op(Z.i32_eq), e.op(Z.i32_and), e.get(n.ink), e.i32(0), e.op(Z.i32_eq), e.op(Z.i32_and), e.get(n.orn), e.i32(0), e.op(Z.i32_eq), e.op(Z.i32_and), e.ifVoid(), e.get(t.nOut), e.get(n.idx4), e.op(Z.i32_add), e.i32(-32640), e.storeI32(0), e.get(t.dOut), e.get(n.idx4), e.op(Z.i32_add), e.i32(0), e.storeI32(0), e.elseOp(), r(n.rowUp, n.xp1), e.get(n.hR), e.i32(1), e.op(Z.i32_shl), e.op(Z.i32_add), r(n.rowDn, n.xp1), e.op(Z.i32_add), r(n.rowUp, n.xm1), e.get(n.hL), e.i32(1), e.op(Z.i32_shl), e.op(Z.i32_add), r(n.rowDn, n.xm1), e.op(Z.i32_add), e.op(Z.i32_sub), e.op(Z.f32_convert_i32_s), e.get(n.inv255), e.op(Z.f32_mul), e.set(n.gx), r(n.rowDn, n.xm1), e.get(n.hB), e.i32(1), e.op(Z.i32_shl), e.op(Z.i32_add), r(n.rowDn, n.xp1), e.op(Z.i32_add), r(n.rowUp, n.xm1), e.get(n.hT), e.i32(1), e.op(Z.i32_shl), e.op(Z.i32_add), r(n.rowUp, n.xp1), e.op(Z.i32_add), e.op(Z.i32_sub), e.op(Z.f32_convert_i32_s), e.get(n.inv255), e.op(Z.f32_mul), e.set(n.gy), e.get(n.gx), e.op(Z.f32_neg), e.get(t.str), e.op(Z.f32_mul), e.set(n.nx), e.get(n.gy), e.get(t.str), e.op(Z.f32_mul), e.set(n.ny), e.f32(1), e.get(n.nx), e.get(n.nx), e.op(Z.f32_mul), e.get(n.ny), e.get(n.ny), e.op(Z.f32_mul), e.op(Z.f32_add), e.f32(1), e.op(Z.f32_add), e.op(Z.f32_sqrt), e.op(Z.f32_div), e.set(n.invLen), e.get(t.nOut), e.get(n.idx4), e.op(Z.i32_add), e.set(n.tmpI), e.get(n.tmpI), e.get(n.nx), e.get(n.invLen), e.op(Z.f32_mul), e.f32(.5), e.op(Z.f32_mul), e.f32(.5), e.op(Z.f32_add), e.f32(255), e.op(Z.f32_mul), i(), e.storeU8(0), e.get(n.tmpI), e.get(n.ny), e.get(n.invLen), e.op(Z.f32_mul), e.f32(.5), e.op(Z.f32_mul), e.f32(.5), e.op(Z.f32_add), e.f32(255), e.op(Z.f32_mul), i(), e.storeU8(1), e.get(n.tmpI), e.get(n.invLen), e.f32(.5), e.op(Z.f32_mul), e.f32(.5), e.op(Z.f32_add), e.f32(255), e.op(Z.f32_mul), i(), e.storeU8(2), e.get(n.tmpI), e.i32(255), e.storeU8(3), e.get(t.dOut), e.get(n.idx4), e.op(Z.i32_add), e.set(n.tmpI), e.get(n.tmpI), e.get(n.ink), e.storeU8(0), e.get(n.tmpI), e.f32(.875), e.get(n.hC), e.op(Z.f32_convert_i32_s), e.get(n.inv255), e.op(Z.f32_mul), e.op(Z.f32_sub), e.f32(326.923065), e.op(Z.f32_mul), i(), e.storeU8(1), e.get(n.tmpI), e.get(n.orn), e.storeU8(2), e.get(n.gx), e.get(n.gx), e.op(Z.f32_mul), e.get(n.gy), e.get(n.gy), e.op(Z.f32_mul), e.op(Z.f32_add), e.op(Z.f32_sqrt), e.set(n.gradMag), e.get(n.tmpI), e.get(n.gradMag), e.f32(195), e.op(Z.f32_mul), e.f32(1), e.get(n.ink), e.op(Z.f32_convert_i32_s), e.get(n.inv255), e.op(Z.f32_mul), e.op(Z.f32_sub), e.op(Z.f32_mul), i(), e.storeU8(3), e.end(), e.get(n.x), e.i32(1), e.op(Z.i32_add), e.set(n.x), e.br(0), e.end(), e.end(), e.get(n.y), e.i32(1), e.op(Z.i32_add), e.set(n.y), e.br(0), e.end(), e.end(), Sn([[18, Q.i32], [8, Q.f32]], e.b);
}
function Dn() {
	let e = new Cn(), t = {
		count: 0,
		ptr: 1,
		dt: 2,
		grav: 3,
		bound: 4,
		rest: 5,
		fric: 6
	}, n = {
		i: 7,
		addr: 8,
		awakeCount: 9,
		px: 10,
		py: 11,
		pz: 12,
		qx: 13,
		qy: 14,
		qz: 15,
		qw: 16,
		vx: 17,
		vy: 18,
		vz: 19,
		rad: 20,
		wx: 21,
		wy: 22,
		wz: 23,
		minY: 24,
		linDrag: 25,
		angDrag: 26,
		halfDt: 27,
		nqx: 28,
		nqy: 29,
		nqz: 30,
		nqw: 31,
		invQ: 32,
		negBound: 33
	};
	e.f32(1), e.f32(.35), e.get(t.dt), e.op(Z.f32_mul), e.op(Z.f32_sub), e.f32(.5), e.op(Z.f32_max), e.set(n.linDrag), e.f32(1), e.f32(.55), e.get(t.dt), e.op(Z.f32_mul), e.op(Z.f32_sub), e.f32(.5), e.op(Z.f32_max), e.set(n.angDrag), e.f32(.5), e.get(t.dt), e.op(Z.f32_mul), e.set(n.halfDt), e.get(t.bound), e.op(Z.f32_neg), e.set(n.negBound), e.i32(0), e.set(n.awakeCount), e.i32(0), e.set(n.i), e.block(), e.loop(), e.get(n.i), e.get(t.count), e.op(Z.i32_ge_s), e.brIf(1), e.get(t.ptr), e.get(n.i), e.i32(6), e.op(Z.i32_shl), e.op(Z.i32_add), e.set(n.addr), e.get(n.addr), e.loadF32(60), e.f32(.5), e.op(Z.f32_gt), e.ifVoid();
	let r = (t, r) => {
		e.get(n.addr), e.loadF32(t), e.set(r);
	}, i = (t, r) => {
		e.get(n.addr), e.get(r), e.storeF32(t);
	};
	r(0, n.px), r(4, n.py), r(8, n.pz), r(16, n.qx), r(20, n.qy), r(24, n.qz), r(28, n.qw), r(32, n.vx), r(36, n.vy), r(40, n.vz), r(44, n.rad), r(48, n.wx), r(52, n.wy), r(56, n.wz), e.get(n.vy), e.get(t.grav), e.get(t.dt), e.op(Z.f32_mul), e.op(Z.f32_add), e.set(n.vy);
	for (let t of [
		n.vx,
		n.vy,
		n.vz
	]) e.get(t), e.get(n.linDrag), e.op(Z.f32_mul), e.set(t);
	for (let t of [
		n.wx,
		n.wy,
		n.wz
	]) e.get(t), e.get(n.angDrag), e.op(Z.f32_mul), e.set(t);
	let a = (n, r) => {
		e.get(n), e.get(r), e.get(t.dt), e.op(Z.f32_mul), e.op(Z.f32_add), e.set(n);
	};
	a(n.px, n.vx), a(n.py, n.vy), a(n.pz, n.vz), e.get(n.rad), e.f32(.78), e.op(Z.f32_mul), e.set(n.minY), e.get(n.py), e.get(n.minY), e.op(Z.f32_lt), e.ifVoid(), e.get(n.minY), e.set(n.py), e.get(n.vy), e.f32(-.45), e.op(Z.f32_lt), e.ifVoid(), e.get(n.vy), e.op(Z.f32_neg), e.get(t.rest), e.op(Z.f32_mul), e.set(n.vy), e.elseOp(), e.f32(0), e.set(n.vy), e.end(), e.get(n.vx), e.get(t.fric), e.op(Z.f32_mul), e.set(n.vx), e.get(n.vz), e.get(t.fric), e.op(Z.f32_mul), e.set(n.vz), e.get(n.wx), e.f32(.55), e.op(Z.f32_mul), e.get(n.vz), e.f32(.65), e.op(Z.f32_mul), e.op(Z.f32_add), e.set(n.wx), e.get(n.wz), e.f32(.55), e.op(Z.f32_mul), e.get(n.vx), e.f32(.65), e.op(Z.f32_mul), e.op(Z.f32_sub), e.set(n.wz), e.get(n.wy), e.f32(.88), e.op(Z.f32_mul), e.set(n.wy), e.end(), e.get(n.px), e.get(t.bound), e.op(Z.f32_gt), e.ifVoid(), e.get(t.bound), e.set(n.px), e.get(n.vx), e.op(Z.f32_neg), e.get(t.rest), e.op(Z.f32_mul), e.set(n.vx), e.end(), e.get(n.px), e.get(n.negBound), e.op(Z.f32_lt), e.ifVoid(), e.get(n.negBound), e.set(n.px), e.get(n.vx), e.op(Z.f32_neg), e.get(t.rest), e.op(Z.f32_mul), e.set(n.vx), e.end(), e.get(n.pz), e.get(t.bound), e.op(Z.f32_gt), e.ifVoid(), e.get(t.bound), e.set(n.pz), e.get(n.vz), e.op(Z.f32_neg), e.get(t.rest), e.op(Z.f32_mul), e.set(n.vz), e.end(), e.get(n.pz), e.get(n.negBound), e.op(Z.f32_lt), e.ifVoid(), e.get(n.negBound), e.set(n.pz), e.get(n.vz), e.op(Z.f32_neg), e.get(t.rest), e.op(Z.f32_mul), e.set(n.vz), e.end(), e.get(n.qx), e.get(n.halfDt), e.get(n.wx), e.get(n.qw), e.op(Z.f32_mul), e.get(n.wy), e.get(n.qz), e.op(Z.f32_mul), e.op(Z.f32_add), e.get(n.wz), e.get(n.qy), e.op(Z.f32_mul), e.op(Z.f32_sub), e.op(Z.f32_mul), e.op(Z.f32_add), e.set(n.nqx), e.get(n.qy), e.get(n.halfDt), e.get(n.wy), e.get(n.qw), e.op(Z.f32_mul), e.get(n.wz), e.get(n.qx), e.op(Z.f32_mul), e.op(Z.f32_add), e.get(n.wx), e.get(n.qz), e.op(Z.f32_mul), e.op(Z.f32_sub), e.op(Z.f32_mul), e.op(Z.f32_add), e.set(n.nqy), e.get(n.qz), e.get(n.halfDt), e.get(n.wz), e.get(n.qw), e.op(Z.f32_mul), e.get(n.wx), e.get(n.qy), e.op(Z.f32_mul), e.op(Z.f32_add), e.get(n.wy), e.get(n.qx), e.op(Z.f32_mul), e.op(Z.f32_sub), e.op(Z.f32_mul), e.op(Z.f32_add), e.set(n.nqz), e.get(n.qw), e.get(n.halfDt), e.get(n.wx), e.get(n.qx), e.op(Z.f32_mul), e.get(n.wy), e.get(n.qy), e.op(Z.f32_mul), e.op(Z.f32_add), e.get(n.wz), e.get(n.qz), e.op(Z.f32_mul), e.op(Z.f32_add), e.op(Z.f32_neg), e.op(Z.f32_mul), e.op(Z.f32_add), e.set(n.nqw), e.f32(1), e.get(n.nqx), e.get(n.nqx), e.op(Z.f32_mul), e.get(n.nqy), e.get(n.nqy), e.op(Z.f32_mul), e.op(Z.f32_add), e.get(n.nqz), e.get(n.nqz), e.op(Z.f32_mul), e.op(Z.f32_add), e.get(n.nqw), e.get(n.nqw), e.op(Z.f32_mul), e.op(Z.f32_add), e.f32(1e-8), e.op(Z.f32_max), e.op(Z.f32_sqrt), e.op(Z.f32_div), e.set(n.invQ);
	for (let [t, r] of [
		[n.nqx, n.qx],
		[n.nqy, n.qy],
		[n.nqz, n.qz],
		[n.nqw, n.qw]
	]) e.get(t), e.get(n.invQ), e.op(Z.f32_mul), e.set(r);
	return e.get(n.py), e.get(n.minY), e.f32(.03), e.op(Z.f32_add), e.op(Z.f32_le), e.ifVoid(), e.get(n.vx), e.get(n.vx), e.op(Z.f32_mul), e.get(n.vy), e.get(n.vy), e.op(Z.f32_mul), e.op(Z.f32_add), e.get(n.vz), e.get(n.vz), e.op(Z.f32_mul), e.op(Z.f32_add), e.f32(.25), e.get(n.wx), e.get(n.wx), e.op(Z.f32_mul), e.get(n.wy), e.get(n.wy), e.op(Z.f32_mul), e.op(Z.f32_add), e.get(n.wz), e.get(n.wz), e.op(Z.f32_mul), e.op(Z.f32_add), e.op(Z.f32_mul), e.op(Z.f32_add), e.f32(.045), e.op(Z.f32_lt), e.ifVoid(), e.f32(0), e.set(n.vx), e.f32(0), e.set(n.vy), e.f32(0), e.set(n.vz), e.f32(0), e.set(n.wx), e.f32(0), e.set(n.wy), e.f32(0), e.set(n.wz), e.get(n.addr), e.f32(0), e.storeF32(60), e.elseOp(), e.get(n.awakeCount), e.i32(1), e.op(Z.i32_add), e.set(n.awakeCount), e.end(), e.elseOp(), e.get(n.awakeCount), e.i32(1), e.op(Z.i32_add), e.set(n.awakeCount), e.end(), i(0, n.px), i(4, n.py), i(8, n.pz), i(16, n.qx), i(20, n.qy), i(24, n.qz), i(28, n.qw), i(32, n.vx), i(36, n.vy), i(40, n.vz), i(48, n.wx), i(52, n.wy), i(56, n.wz), e.end(), e.get(n.i), e.i32(1), e.op(Z.i32_add), e.set(n.i), e.br(0), e.end(), e.end(), e.get(n.awakeCount), Sn([[3, Q.i32], [24, Q.f32]], e.b);
}
function On() {
	let e = bn([
		xn([
			Q.f32,
			Q.f32,
			Q.f32,
			Q.f32,
			Q.f32,
			Q.f32,
			Q.f32,
			Q.f32,
			Q.i32
		], []),
		xn([
			Q.i32,
			Q.i32,
			Q.f32,
			Q.f32,
			Q.f32,
			Q.f32,
			Q.i32
		], [Q.i32]),
		xn([
			Q.i32,
			Q.i32,
			Q.i32,
			Q.i32,
			Q.i32,
			Q.i32,
			Q.i32,
			Q.f32
		], []),
		xn([
			Q.i32,
			Q.i32,
			Q.f32,
			Q.f32,
			Q.f32,
			Q.f32,
			Q.f32
		], [Q.i32])
	]), t = bn([
		[0],
		[1],
		[2],
		[3]
	]), n = bn([[
		1,
		...$(192),
		...$(256)
	]]), r = bn([
		[
			...vn("memory"),
			2,
			0
		],
		[
			...vn("quatToMat4"),
			0,
			0
		],
		[
			...vn("findBestFace"),
			0,
			1
		],
		[
			...vn("bakeVCarveAtlas"),
			0,
			2
		],
		[
			...vn("stepSwarmBodies"),
			0,
			3
		]
	]), i = bn([
		wn(),
		Tn(),
		En(),
		Dn()
	]), a = [
		0,
		97,
		115,
		109,
		1,
		0,
		0,
		0,
		...yn(1, e),
		...yn(3, t),
		...yn(5, n),
		...yn(7, r),
		...yn(10, i)
	];
	return new Uint8Array(a);
}
var kn = 0, An = 256, jn = 65536, Mn = 16, Nn = 8192, Pn = 0xa00000, Fn = null;
function In(e) {
	return e.memory instanceof WebAssembly.Memory && typeof e.quatToMat4 == "function" && typeof e.findBestFace == "function" && typeof e.bakeVCarveAtlas == "function" && typeof e.stepSwarmBodies == "function";
}
function Ln() {
	return Fn ||= (async () => {
		let e = On(), t = new ArrayBuffer(e.byteLength);
		new Uint8Array(t).set(e);
		let n = await WebAssembly.compile(t), r = await WebAssembly.instantiate(n);
		if (!In(r.exports)) throw Error("ORC Dice Foundry WASM kernel exports failed validation.");
		let i = r.exports, a = i.memory, o = new Uint8Array(a.buffer), s = new Float32Array(a.buffer), c = new Float32Array(a.buffer, Pn, Nn * 16);
		return {
			memoryBytes: a.buffer.byteLength,
			swarmBodies: c,
			writeModelMatrix(e, t, n, r, a, o, c, l, u, d = 0) {
				i.quatToMat4(e, t, n, r, a, o, c, l, kn);
				for (let e = 0; e < 16; e++) u[d + e] = s[e];
			},
			findBestFaceIndex(e, t, n, r, a, o, c) {
				return s.set(e, 64), i.findBestFace(t, An, n, r, a, o, +!!c);
			},
			bakeVCarveAtlas(e, t, n, r, a, s = 2.35) {
				let c = e * t * 4, l = jn, u = l + c, d = u + c, f = d + c, p = f + c;
				return o.set(n, l), o.set(r, u), o.set(a, d), i.bakeVCarveAtlas(e, t, l, u, d, f, p, s), {
					decalRgba: o.slice(f, f + c),
					normalRgba: o.slice(p, p + c)
				};
			},
			stepSwarmBodies(e, t, n, r, a, o) {
				let s = Math.min(e, Nn);
				return i.stepSwarmBodies(s, Pn, t, n, r, a, o);
			}
		};
	})();
}
// src/orc-dice-foundry/shaders/palette.ts
function Rn(e, t) {
	let n = typeof e == "string" ? o.find((t) => t.id === e) ?? o[0] : e;
	return {
		...n,
		...t,
		params: t.params ? [...t.params] : [...n.params],
		surface: {
			...n.surface,
			...t.surface ?? {}
		}
	};
}
function zn(e, t = {}) {
	let n = _(e.layer), r = t.materialOverride?.surface ?? e.surface, i = t.interiorCoreOverride && t.interiorCoreOverride !== "auto", a = i ? t.interiorCoreOverride : n.mode, o = ne[a] ?? 0, s = a === "solid" ? 0 : i && t.glassClarityOverride !== void 0 ? t.glassClarityOverride : n.clarity, c = re[t.labelVfxOverride && t.labelVfxOverride !== "auto" ? t.labelVfxOverride : v(e.layer)] ?? 0, l = te[t.inkFinish ?? "auto"] ?? 0;
	return {
		layerId: j[e.layer] ?? 0,
		archetypeIndex: ee(e.layer),
		tintLinear: it(e.tint),
		accentLinear: it(e.accent),
		glowLinear: it(e.glow),
		numeralColorLinear: it(e.numeralColor),
		numeralOutlineLinear: it(e.numeralOutline),
		surface: r,
		interiorModeId: o,
		glassClarity: s,
		interiorFill: n.fill,
		ior: n.ior,
		viscosity: n.viscosity,
		labelVfxId: c,
		inkFinishId: l,
		params: [
			e.params[0] ?? 3,
			e.params[1] ?? .4,
			e.params[2] ?? 0
		],
		intensity: e.intensity * (t.intensityScale ?? 1)
	};
}
function Bn(e = o, t = new Float32Array(Me), n = {}) {
	let r = Math.min(e.length, 64);
	for (let i = 0; i < r; i++) {
		let r = zn(e[i], n), a = i * 24;
		t[a + 0] = r.tintLinear[0], t[a + 1] = r.tintLinear[1], t[a + 2] = r.tintLinear[2], t[a + 3] = r.intensity, t[a + 4] = r.accentLinear[0], t[a + 5] = r.accentLinear[1], t[a + 6] = r.accentLinear[2], t[a + 7] = r.archetypeIndex, t[a + 8] = r.glowLinear[0], t[a + 9] = r.glowLinear[1], t[a + 10] = r.glowLinear[2], t[a + 11] = r.inkFinishId, t[a + 12] = r.numeralColorLinear[0], t[a + 13] = r.numeralColorLinear[1], t[a + 14] = r.numeralColorLinear[2], t[a + 15] = r.interiorModeId, t[a + 16] = r.surface.metalness, t[a + 17] = r.surface.roughness, t[a + 18] = r.surface.clearcoat, t[a + 19] = r.glassClarity, t[a + 20] = r.params[0], t[a + 21] = r.params[1], t[a + 22] = r.labelVfxId, t[a + 23] = r.surface.emissiveStrength;
	}
	return t;
}
// src/orc-dice-foundry/runtime/budget.ts
var Vn = {
	maxHeroCost: Ve.maxHeroCost,
	maxHeroInstances: Ve.maxHeroInstances,
	maxTotalInstances: Ve.maxInstancedDice,
	stealLowestPriority: !0
}, Hn = class {
	constructor(e = {}) {
		this.stealCount = 0, this.policy = {
			...Vn,
			...e
		};
	}
	getPolicy() {
		return { ...this.policy };
	}
	setPolicy(e) {
		this.policy = {
			...this.policy,
			...e
		};
	}
	computeSnapshot(e) {
		let t = 0, r = 0, i = 0;
		for (let a of e) a.bucket === n.Hero ? (t++, i += a.cost) : r++;
		return {
			heroCount: t,
			instancedCount: r,
			totalCount: t + r,
			heroCost: i,
			maxHeroCost: this.policy.maxHeroCost,
			maxHeroInstances: this.policy.maxHeroInstances,
			maxTotalInstances: this.policy.maxTotalInstances,
			stealCount: this.stealCount
		};
	}
	planAllocation(e, t, r) {
		let i = [], a;
		if (e.size >= this.policy.maxTotalInstances) {
			if (!this.policy.stealLowestPriority) return {
				allowed: !1,
				bucket: n.InstancedFar,
				demotedIds: i
			};
			let t = this.findLowestPriorityVictim(e.values(), r, !1);
			if (!t) return {
				allowed: !1,
				bucket: n.InstancedFar,
				demotedIds: i
			};
			a = t.id, this.stealCount++;
		}
		let o = [], s = 0;
		for (let t of e.values()) t.id !== a && t.bucket === n.Hero && (o.push(t), s += t.cost);
		if (o.length + 1 <= this.policy.maxHeroInstances && s + t <= this.policy.maxHeroCost) return {
			allowed: !0,
			bucket: n.Hero,
			demotedIds: i,
			evictedId: a
		};
		if (this.policy.stealLowestPriority && t <= this.policy.maxHeroCost && this.policy.maxHeroInstances > 0) {
			o.sort((e, t) => e.priority === t.priority ? e.spawnOrder - t.spawnOrder : e.priority - t.priority);
			let e = s, c = o.length, l = [];
			for (let s of o) {
				if (s.priority > r) break;
				if (l.push(s), e -= s.cost, --c, c + 1 <= this.policy.maxHeroInstances && e + t <= this.policy.maxHeroCost) {
					for (let e of l) e.bucket = n.InstancedNear, i.push(e.id), this.stealCount++;
					return {
						allowed: !0,
						bucket: n.Hero,
						demotedIds: i,
						evictedId: a
					};
				}
			}
		}
		return {
			allowed: !0,
			bucket: n.InstancedNear,
			demotedIds: i,
			evictedId: a
		};
	}
	resetStats() {
		this.stealCount = 0;
	}
	findLowestPriorityVictim(e, t, n) {
		let r = null;
		for (let i of e) (n ? i.priority >= t : i.priority > t) || (!r || i.priority < r.priority || i.priority === r.priority && i.spawnOrder < r.spawnOrder) && (r = i);
		return r;
	}
};
// src/orc-dice-foundry/runtime/pool.ts
function Un() {
	return {
		meshKey: "",
		atlasKey: "",
		modelMatrix: /* @__PURE__ */ new Float32Array(16),
		shadowX: 0,
		shadowZ: 0,
		shadowScale: 1,
		shadowAlpha: .45,
		shadowGlow: [
			0,
			0,
			0
		],
		shadowGlowAlpha: 0,
		tint: [
			1,
			1,
			1
		],
		accent: [
			0,
			0,
			0
		],
		glow: [
			0,
			0,
			0
		],
		intensity: 1,
		layerId: 0,
		inkFinish: 0,
		params: [
			3,
			.4,
			0,
			0
		],
		numColor: [
			1,
			1,
			1
		],
		numOutline: [
			0,
			0,
			0
		],
		numDepth: .78,
		critStrength: 0,
		critColor: [
			1,
			.85,
			.35
		],
		critMode: 0,
		metalness: 0,
		roughness: .5,
		clearcoat: 0,
		transmission: 0,
		interiorMode: 0,
		glassClarity: 0,
		interiorFill: 0,
		agitation: .16,
		localGravity: [
			0,
			1,
			0
		],
		labelVfxMode: 0,
		worldCenter: [
			0,
			0,
			0
		],
		dieScale: 1,
		sloshPhase: 0,
		viscosity: .5,
		ior: 1.5,
		dieSeed: 1,
		wireframe: !1
	};
}
var Wn = class {
	constructor(e = 256, t = 5e3) {
		this.activeHeroCount = 0, this.activeInstanceCount = 0, this.capacity = Math.max(1, e), this.commands = Array.from({ length: this.capacity }, Un), this.instanceCapacity = Math.max(1, t), this.instanceBuffer = new Float32Array(this.instanceCapacity * 12);
	}
	beginFrame() {
		this.activeHeroCount = 0, this.activeInstanceCount = 0;
	}
	acquireHeroCommand() {
		if (this.activeHeroCount >= this.capacity) return null;
		let e = this.commands[this.activeHeroCount];
		return this.activeHeroCount++, e;
	}
	getActiveHeroCount() {
		return this.activeHeroCount;
	}
	pushInstancedSlot(e, t, n, r, i, a, o, s, c, l, u, d) {
		if (this.activeInstanceCount >= this.instanceCapacity) return !1;
		let f = this.activeInstanceCount * 12;
		return this.instanceBuffer[f + 0] = e, this.instanceBuffer[f + 1] = t, this.instanceBuffer[f + 2] = n, this.instanceBuffer[f + 3] = r, this.instanceBuffer[f + 4] = i, this.instanceBuffer[f + 5] = a, this.instanceBuffer[f + 6] = o, this.instanceBuffer[f + 7] = s, this.instanceBuffer[f + 8] = c, this.instanceBuffer[f + 9] = l, this.instanceBuffer[f + 10] = u, this.instanceBuffer[f + 11] = d, this.activeInstanceCount++, !0;
	}
	getActiveInstanceCount() {
		return this.activeInstanceCount;
	}
	clear() {
		this.activeHeroCount = 0, this.activeInstanceCount = 0;
	}
};
// src/orc-dice-foundry/runtime/driver.ts
function Gn(e) {
	let t = Math.imul(e | 0, 747796405) + 0xac564b05 | 0;
	return t = Math.imul(t >>> (t >>> 28) + 4 ^ t, 277803737), t = t >>> 22 ^ t, (t >>> 0) / 4294967296;
}
function Kn(e, t, n) {
	return t + (n - t) * Gn(e);
}
function qn(e, t) {
	let n = -e.x, r = -e.y, i = -e.z, a = e.w, o = 2 * -i, s = 2 * n;
	return t[0] = a * o + (r * s - i * 0), t[1] = 1 + a * 0 + (i * o - n * s), t[2] = a * s + (n * 0 - r * o), t;
}
var Jn = class {
	constructor() {
		this.visualSeconds = 0, this.quality = t.Balanced, this.motion = 1;
	}
	getVisualTime() {
		return this.visualSeconds;
	}
	getQuality() {
		return this.quality;
	}
	getMotion() {
		return this.motion;
	}
	reset() {
		this.visualSeconds = 0, this.quality = t.Balanced, this.motion = 1;
	}
	tick(e, t) {
		let n = Math.max(0, Math.min(4, t.motion)), r = Math.max(0, Math.min(.1, t.dt));
		if (this.motion = n, this.quality = t.quality, n === 0) {
			for (let t of e) qn(t.quaternion, t.localGravity);
			return;
		}
		this.visualSeconds = Math.max(0, t.seconds * n);
		let i = Math.exp(-r * 1.65 * n);
		for (let t of e) {
			qn(t.quaternion, t.localGravity);
			let e = .14 + Gn(t.seed ^ 5370206) * .06;
			t.agitation = e + Math.max(0, t.agitation - e) * i, t.sloshPhase = (t.sloshPhase + r * n * (2.6 + t.agitation * 3.8)) % (Math.PI * 200);
		}
	}
}, Yn = class extends Error {
	constructor(e) {
		super(e), this.name = "WebGPURequiredError";
	}
}, Xn = 256, Zn = 256, Qn = 256;
function $n(e, t) {
	if (t || e.isFallbackAdapter === !0) return !0;
	let n = e.info;
	if (!n) return !1;
	let r = `${n.vendor ?? ""} ${n.architecture ?? ""} ${n.device ?? ""} ${n.description ?? ""}`.toLowerCase();
	return /swiftshader|llvmpipe|softpipe|lavapipe|warp|microsoft basic render|cpu|software/.test(r);
}
async function er(e, t) {
	if (typeof navigator > "u" || !navigator.gpu) throw new Yn("WebGPU is required to run ORC Dice Foundry. Please open this app in a WebGPU-enabled browser (Chrome 113+, Edge 113+, Safari 18+, or Firefox Nightly with WebGPU enabled).");
	let n = null, r = !1;
	try {
		n = await navigator.gpu.requestAdapter({ powerPreference: "high-performance" }), n ||= await navigator.gpu.requestAdapter(), n || (n = await navigator.gpu.requestAdapter({ forceFallbackAdapter: !0 }), r = !!n);
	} catch (e) {
		throw new Yn(`WebGPU adapter negotiation failed: ${e instanceof Error ? e.message : String(e)}`);
	}
	if (!n) throw new Yn("No WebGPU GPU adapter is available on this device or browser session. Enable hardware acceleration or switch to a WebGPU-capable browser.");
	let i = $n(n, r), a;
	try {
		a = await n.requestDevice();
	} catch (e) {
		throw new Yn(`Failed to initialize WebGPU device: ${e instanceof Error ? e.message : String(e)}`);
	}
	let o = navigator.gpu.getPreferredCanvasFormat(), s = i ? 1 : 4, c = a.createBindGroupLayout({ entries: [{
		binding: 0,
		visibility: GPUShaderStage.VERTEX | GPUShaderStage.FRAGMENT,
		buffer: { type: "uniform" }
	}] }), l = a.createBindGroupLayout({ entries: [{
		binding: 0,
		visibility: GPUShaderStage.VERTEX | GPUShaderStage.FRAGMENT,
		buffer: {
			type: "uniform",
			hasDynamicOffset: !0
		}
	}] }), u = a.createBindGroupLayout({ entries: [
		{
			binding: 0,
			visibility: GPUShaderStage.FRAGMENT,
			sampler: { type: "filtering" }
		},
		{
			binding: 1,
			visibility: GPUShaderStage.FRAGMENT,
			texture: { sampleType: "float" }
		},
		{
			binding: 2,
			visibility: GPUShaderStage.FRAGMENT,
			texture: { sampleType: "float" }
		}
	] }), d = a.createBindGroupLayout({ entries: [
		{
			binding: 0,
			visibility: GPUShaderStage.FRAGMENT,
			buffer: { type: "uniform" }
		},
		{
			binding: 1,
			visibility: GPUShaderStage.FRAGMENT,
			sampler: { type: "filtering" }
		},
		{
			binding: 2,
			visibility: GPUShaderStage.FRAGMENT,
			texture: { sampleType: "float" }
		}
	] }), f = a.createBindGroupLayout({ entries: [{
		binding: 0,
		visibility: GPUShaderStage.VERTEX | GPUShaderStage.FRAGMENT,
		buffer: {
			type: "uniform",
			hasDynamicOffset: !0
		}
	}] }), p = a.createBindGroupLayout({ entries: [{
		binding: 0,
		visibility: GPUShaderStage.FRAGMENT,
		buffer: { type: "uniform" }
	}] }), m = a.createPipelineLayout({ bindGroupLayouts: [
		c,
		l,
		u
	] }), h = {
		arrayStride: 52,
		attributes: [
			{
				shaderLocation: 0,
				offset: 0,
				format: "float32x3"
			},
			{
				shaderLocation: 1,
				offset: 12,
				format: "float32x3"
			},
			{
				shaderLocation: 2,
				offset: 24,
				format: "float32x2"
			},
			{
				shaderLocation: 3,
				offset: 32,
				format: "float32"
			},
			{
				shaderLocation: 4,
				offset: 36,
				format: "float32x4"
			}
		]
	}, g = {
		arrayStride: 48,
		stepMode: "instance",
		attributes: [
			{
				shaderLocation: 5,
				offset: 0,
				format: "float32x4"
			},
			{
				shaderLocation: 6,
				offset: 16,
				format: "float32x4"
			},
			{
				shaderLocation: 7,
				offset: 32,
				format: "float32x4"
			}
		]
	}, _ = {
		arrayStride: 48,
		stepMode: "instance",
		attributes: [{
			shaderLocation: 5,
			offset: 0,
			format: "float32x4"
		}]
	}, v = {
		arrayStride: 32,
		attributes: [
			{
				shaderLocation: 0,
				offset: 0,
				format: "float32x3"
			},
			{
				shaderLocation: 1,
				offset: 12,
				format: "float32x3"
			},
			{
				shaderLocation: 2,
				offset: 24,
				format: "float32x2"
			}
		]
	}, y = async (e, t, n) => {
		a.pushErrorScope("validation");
		try {
			let r = a.createShaderModule({
				label: e,
				code: t
			}), i = (await r.getCompilationInfo()).messages.find((e) => e.type === "error");
			if (i) return console.warn(`[ORC Foundry WebGPU] ${e} WGSL error (${i.lineNum}:${i.linePos}): ${i.message}`), await a.popErrorScope(), null;
			let s = await a.createRenderPipelineAsync({
				label: e,
				layout: m,
				vertex: {
					module: r,
					entryPoint: "vs_main",
					buffers: [h]
				},
				fragment: {
					module: r,
					entryPoint: "fs_main",
					targets: [{ format: o }]
				},
				primitive: {
					topology: "triangle-list",
					frontFace: "ccw",
					cullMode: "back"
				},
				depthStencil: {
					format: "depth24plus",
					depthWriteEnabled: !0,
					depthCompare: "less"
				},
				multisample: { count: n }
			}), c = await a.popErrorScope();
			return c ? (console.warn(`[ORC Foundry WebGPU] ${e} pipeline validation error: ${c.message}`), null) : s;
		} catch (t) {
			return await a.popErrorScope().catch(() => null), console.warn(`[ORC Foundry WebGPU] ${e} pipeline build failed:`, t), null;
		}
	}, b = a.createShaderModule({
		label: "tray-wgsl",
		code: ae
	}), x = a.createShaderModule({
		label: "shadow-wgsl",
		code: oe
	}), S = a.createShaderModule({
		label: "wire-wgsl",
		code: se
	}), C = a.createShaderModule({
		label: "instanced-dice-wgsl",
		code: Ie
	}), w = a.createShaderModule({
		label: "instanced-shadow-wgsl",
		code: Le
	}), T = [
		["tray-wgsl", b],
		["shadow-wgsl", x],
		["wire-wgsl", S],
		["instanced-dice-wgsl", C],
		["instanced-shadow-wgsl", w]
	], E = await Promise.all(T.map(([, e]) => e.getCompilationInfo()));
	for (let e = 0; e < E.length; e++) {
		let t = E[e].messages.find((e) => e.type === "error");
		if (t) throw Error(`WebGPU ${T[e][0]} WGSL compile error (${t.lineNum}:${t.linePos}): ${t.message}`);
	}
	let D = async (e) => {
		a.pushErrorScope("validation");
		let [t, n, r, i, s, m] = await Promise.all([
			y("dice-solid-base", ye(0, 0, 0, 0, !1), e).then((t) => t ?? y("dice-minimal-fallback", "\nstruct SceneUniforms {\n  viewProj: mat4x4<f32>,\n  cameraPosTime: vec4<f32>,\n  bgExposure: vec4<f32>,\n};\n\nstruct DieUniforms {\n  model: mat4x4<f32>,\n  tintIntensity: vec4<f32>,\n  accentLayer: vec4<f32>,\n  glowFinish: vec4<f32>,\n  params: vec4<f32>,\n  numColorDepth: vec4<f32>,\n  numOutlineCrit: vec4<f32>,\n  critColorMode: vec4<f32>,\n  surfacePbr: vec4<f32>,\n  interiorCtrl: vec4<f32>,\n  localGravity: vec4<f32>,\n  worldCenterScale: vec4<f32>,\n  sloshOptics: vec4<f32>,\n};\n\n@group(0) @binding(0) var<uniform> scene: SceneUniforms;\n@group(1) @binding(0) var<uniform> die: DieUniforms;\n@group(2) @binding(0) var decalSampler: sampler;\n@group(2) @binding(1) var decalTex: texture_2d<f32>;\n@group(2) @binding(2) var normalTex: texture_2d<f32>;\n\nstruct VertexIn {\n  @location(0) pos: vec3<f32>,\n  @location(1) normal: vec3<f32>,\n  @location(2) uv: vec2<f32>,\n  @location(3) edgeMask: f32,\n  @location(4) tangent: vec4<f32>,\n};\n\nstruct VertexOut {\n  @builtin(position) clipPos: vec4<f32>,\n  @location(0) worldPos: vec3<f32>,\n  @location(1) worldNormal: vec3<f32>,\n  @location(2) worldTangent: vec4<f32>,\n  @location(3) localPos: vec3<f32>,\n  @location(4) localNormal: vec3<f32>,\n  @location(5) uv: vec2<f32>,\n  @location(6) edgeMask: f32,\n};\n\n@vertex\nfn vs_main(v: VertexIn) -> VertexOut {\n  var out: VertexOut;\n  let wp = die.model * vec4<f32>(v.pos, 1.0);\n  out.clipPos = scene.viewProj * wp;\n  out.worldPos = wp.xyz;\n  let m3 = mat3x3<f32>(die.model[0].xyz, die.model[1].xyz, die.model[2].xyz);\n  out.worldNormal = normalize(m3 * v.normal);\n  out.worldTangent = vec4<f32>(normalize(m3 * v.tangent.xyz), v.tangent.w);\n  out.localPos = v.pos;\n  out.localNormal = v.normal;\n  out.uv = v.uv;\n  out.edgeMask = v.edgeMask;\n  return out;\n}\n\n@fragment\nfn fs_main(in: VertexOut) -> @location(0) vec4<f32> {\n  let decal = textureSample(decalTex, decalSampler, in.uv);\n  let nMap = textureSample(normalTex, decalSampler, in.uv).xyz * 2.0 - vec3<f32>(1.0);\n  let V = normalize(scene.cameraPosTime.xyz - in.worldPos);\n  let geoN = normalize(in.worldNormal);\n  let T = normalize(in.worldTangent.xyz - geoN * dot(geoN, in.worldTangent.xyz));\n  let B = cross(geoN, T) * in.worldTangent.w;\n  let faceMask = 1.0 - smoothstep(0.46, 0.52, in.edgeMask);\n  let nScale = 0.85 * die.numColorDepth.a * faceMask;\n  let N = normalize(T * (nMap.x * nScale) + B * (nMap.y * nScale) + geoN * max(nMap.z, 0.1));\n  let numFill = smoothstep(0.18, 0.72, decal.r) * faceMask;\n  let cavityAO = decal.g * faceMask;\n  let baseCol = mix(die.tintIntensity.rgb, die.accentLayer.rgb, in.edgeMask * 0.25);\n  let albedo = mix(baseCol * (1.0 - cavityAO * 0.45), die.numColorDepth.rgb, numFill * 0.92);\n  let keyL = vec3<f32>(0.360041, 0.828095, 0.432049);\n  let NdotL = max(dot(N, keyL), 0.0);\n  let NdotV = max(dot(N, V), 0.001);\n  let H = normalize(V + keyL);\n  let rough = clamp(die.surfacePbr.y, 0.08, 0.96);\n  let metal = clamp(die.surfacePbr.x, 0.0, 1.0);\n  let spec = pow(max(dot(N, H), 0.0), mix(96.0, 8.0, rough)) * mix(1.0, 0.12, rough);\n  let F0 = mix(vec3<f32>(0.04), albedo, metal);\n  let fres = pow(1.0 - NdotV, 4.0);\n  let hemi = mix(vec3<f32>(0.08, 0.09, 0.12), vec3<f32>(0.36, 0.40, 0.48), N.y * 0.5 + 0.5);\n  let lit = albedo * (1.0 - metal * 0.85) * (hemi + vec3<f32>(2.1, 2.0, 1.85) * NdotL * 0.42)\n    + (F0 + (vec3<f32>(1.0) - F0) * fres) * (spec * 1.45 * NdotL + hemi * 0.45)\n    + die.glowFinish.rgb * fres * 0.22 * die.tintIntensity.a;\n  let hdr = lit * scene.bgExposure.w;\n  let mapped = clamp((hdr * (2.51 * hdr + vec3<f32>(0.03))) / (hdr * (2.43 * hdr + vec3<f32>(0.59)) + vec3<f32>(0.14)), vec3<f32>(0.0), vec3<f32>(1.0));\n  return vec4<f32>(pow(mapped, vec3<f32>(1.0 / 2.2)), 1.0);\n}\n", e)),
			a.createRenderPipelineAsync({
				label: "wire-pipeline",
				layout: a.createPipelineLayout({ bindGroupLayouts: [c, l] }),
				vertex: {
					module: S,
					entryPoint: "vs_main",
					buffers: [{
						arrayStride: 52,
						attributes: [{
							shaderLocation: 0,
							offset: 0,
							format: "float32x3"
						}]
					}]
				},
				fragment: {
					module: S,
					entryPoint: "fs_main",
					targets: [{
						format: o,
						blend: {
							color: {
								srcFactor: "src-alpha",
								dstFactor: "one-minus-src-alpha",
								operation: "add"
							},
							alpha: {
								srcFactor: "one",
								dstFactor: "one-minus-src-alpha",
								operation: "add"
							}
						}
					}]
				},
				primitive: { topology: "line-list" },
				depthStencil: {
					format: "depth24plus",
					depthWriteEnabled: !1,
					depthCompare: "less-equal"
				},
				multisample: { count: e }
			}),
			a.createRenderPipelineAsync({
				label: "tray-pipeline",
				layout: a.createPipelineLayout({ bindGroupLayouts: [c, d] }),
				vertex: {
					module: b,
					entryPoint: "vs_main",
					buffers: [v]
				},
				fragment: {
					module: b,
					entryPoint: "fs_main",
					targets: [{ format: o }]
				},
				primitive: {
					topology: "triangle-list",
					frontFace: "ccw",
					cullMode: "back"
				},
				depthStencil: {
					format: "depth24plus",
					depthWriteEnabled: !0,
					depthCompare: "less"
				},
				multisample: { count: e }
			}),
			a.createRenderPipelineAsync({
				label: "shadow-pipeline",
				layout: a.createPipelineLayout({ bindGroupLayouts: [c, f] }),
				vertex: {
					module: x,
					entryPoint: "vs_main",
					buffers: [v]
				},
				fragment: {
					module: x,
					entryPoint: "fs_main",
					targets: [{
						format: o,
						blend: {
							color: {
								srcFactor: "src-alpha",
								dstFactor: "one-minus-src-alpha",
								operation: "add"
							},
							alpha: {
								srcFactor: "one",
								dstFactor: "one-minus-src-alpha",
								operation: "add"
							}
						}
					}]
				},
				primitive: {
					topology: "triangle-list",
					frontFace: "ccw",
					cullMode: "none"
				},
				depthStencil: {
					format: "depth24plus",
					depthWriteEnabled: !1,
					depthCompare: "less-equal"
				},
				multisample: { count: e }
			}),
			a.createRenderPipelineAsync({
				label: "instanced-dice-pipeline",
				layout: a.createPipelineLayout({ bindGroupLayouts: [
					c,
					p,
					u
				] }),
				vertex: {
					module: C,
					entryPoint: "vs_main",
					buffers: [h, g]
				},
				fragment: {
					module: C,
					entryPoint: "fs_main",
					targets: [{ format: o }]
				},
				primitive: {
					topology: "triangle-list",
					frontFace: "ccw",
					cullMode: "back"
				},
				depthStencil: {
					format: "depth24plus",
					depthWriteEnabled: !0,
					depthCompare: "less"
				},
				multisample: { count: e }
			}),
			a.createRenderPipelineAsync({
				label: "instanced-shadow-pipeline",
				layout: a.createPipelineLayout({ bindGroupLayouts: [c] }),
				vertex: {
					module: w,
					entryPoint: "vs_main",
					buffers: [v, _]
				},
				fragment: {
					module: w,
					entryPoint: "fs_main",
					targets: [{
						format: o,
						blend: {
							color: {
								srcFactor: "src-alpha",
								dstFactor: "one-minus-src-alpha",
								operation: "add"
							},
							alpha: {
								srcFactor: "one",
								dstFactor: "one-minus-src-alpha",
								operation: "add"
							}
						}
					}]
				},
				primitive: {
					topology: "triangle-list",
					frontFace: "ccw",
					cullMode: "none"
				},
				depthStencil: {
					format: "depth24plus",
					depthWriteEnabled: !1,
					depthCompare: "less-equal"
				},
				multisample: { count: e }
			})
		]), T = await a.popErrorScope();
		return T || !t ? {
			ok: !1,
			error: T?.message ?? "baseSolid pipeline creation failed"
		} : {
			ok: !0,
			baseSolid: t,
			wirePipeline: n,
			trayPipeline: r,
			shadowPipeline: i,
			instancedDicePipeline: s,
			instancedShadowPipeline: m
		};
	}, O = await D(s);
	if (!O.ok && s > 1 && (s = 1, O = await D(1)), !O.ok) throw Error(`WebGPU pipeline initialization failed: ${O.error}`);
	let { baseSolid: k, wirePipeline: A, trayPipeline: ee, shadowPipeline: te, instancedDicePipeline: ne, instancedShadowPipeline: re } = O, j = /* @__PURE__ */ new Map(), ie = /* @__PURE__ */ new Set(), M = 1, pe = !1, me = (e, t) => {
		let n = j.get(e);
		if (n) return n.id;
		let r = M++;
		return j.set(e, {
			pipeline: t,
			id: r
		}), r;
	}, he = me("s:0", k), ge = (e, t, n, r, i, a) => {
		pe || ie.has(e) || j.has(e) || (ie.add(e), (async () => {
			try {
				let o = null;
				if (i === 0) {
					let [e, t] = de[r];
					o = await y(`dice-solid-b${r}`, ye(0, 0, e, t, !1), s);
				} else if (a) {
					let [e, n] = ce[i];
					o = await y(`dice-vol-b${i}-l${t}`, ye(e, n, t, t, !1), s);
				} else {
					let [e, t] = ce[i];
					o = await y(`dice-vol-b${i}`, ye(e, t, 0, 47, !0), s);
				}
				!o && !pe && (o = await y(`dice-exact-l${t}-m${n}`, ye(n, n, t, t, !1), s)), !o && !pe && n > 0 && (o = await y(`dice-surf-only-l${t}`, ye(0, 0, t, t, !1), s)), pe || me(e, o ?? k);
			} finally {
				ie.delete(e);
			}
		})());
	}, _e = (e, t) => {
		let n = Math.max(0, Math.min(47, Math.round(e))), r = Math.max(0, Math.min(18, Math.round(t))), i = le(r);
		if (i === 0) {
			let e = fe(n), t = `s:${e}`;
			return j.get(t) || (ge(t, n, 0, e, 0, !1), {
				pipeline: k,
				id: he
			});
		}
		let a = ue.has(n), o = a ? `v:${i}:l:${n}` : `v:${i}`;
		return j.get(o) || (ge(o, n, r, 0, i, a), {
			pipeline: k,
			id: he
		});
	}, ve = e.getContext("webgpu");
	if (!ve) throw new Yn("Failed to acquire WebGPU canvas rendering context.");
	ve.configure({
		device: a,
		format: o,
		alphaMode: "opaque"
	});
	let be = a.createSampler({
		magFilter: "linear",
		minFilter: "linear",
		addressModeU: "clamp-to-edge",
		addressModeV: "clamp-to-edge"
	}), xe = a.createSampler({
		magFilter: "linear",
		minFilter: "linear",
		addressModeU: "repeat",
		addressModeV: "repeat"
	}), Se = /* @__PURE__ */ new Uint8Array(), N = (e, t, n, r = 0, i) => {
		let o = "BYTES_PER_ELEMENT" in n && typeof n.BYTES_PER_ELEMENT == "number" ? n.BYTES_PER_ELEMENT : 1, s = n.byteOffset + r * o, c = i === void 0 ? Math.max(0, n.byteLength - r * o) : Math.min(i * o, Math.max(0, n.byteLength - r * o));
		c <= 0 || (n.buffer instanceof ArrayBuffer ? a.queue.writeBuffer(e, t, n.buffer, s, c) : (Se.byteLength < c && (Se = new Uint8Array(c)), Se.set(new Uint8Array(n.buffer, s, c), 0), a.queue.writeBuffer(e, t, Se.buffer, 0, c)));
	}, P = (e, t, n) => {
		let r = a.createTexture({
			size: [
				e,
				t,
				1
			],
			format: "rgba8unorm",
			usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST
		}), i = n.buffer instanceof ArrayBuffer ? new Uint8Array(n.buffer, n.byteOffset, n.byteLength) : new Uint8Array(n);
		return a.queue.writeTexture({ texture: r }, i, {
			bytesPerRow: e * 4,
			rowsPerImage: t
		}, [
			e,
			t,
			1
		]), r;
	}, Ce = (e) => {
		let t = a.createBuffer({
			size: Math.max(16, e.byteLength + 3 & -4),
			usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST
		});
		return N(t, 0, e), t;
	}, F = Ce(t.feltMesh.vertices), we = Ce(t.woodMesh.vertices), Te = Ce(t.brassMesh.vertices), I = Ce(t.shadowDiscMesh.vertices), Ee = P(t.feltTexture.width, t.feltTexture.height, t.feltTexture.rgba), De = P(t.woodTexture.width, t.woodTexture.height, t.woodTexture.rgba), Oe = P(1, 1, new Uint8Array([
		255,
		255,
		255,
		255
	])), ke = (e, t, n, r, i, o) => {
		let s = a.createBuffer({
			size: 32,
			usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST
		});
		return a.queue.writeBuffer(s, 0, new Float32Array([
			e[0],
			e[1],
			e[2],
			t,
			n,
			r,
			0,
			0
		])), {
			ub: s,
			bg: a.createBindGroup({
				layout: d,
				entries: [
					{
						binding: 0,
						resource: { buffer: s }
					},
					{
						binding: 1,
						resource: o
					},
					{
						binding: 2,
						resource: i.createView()
					}
				]
			})
		};
	}, Ae = ke([
		1,
		1,
		1
	], .02, .92, 1, Ee, be), je = ke([
		1,
		1,
		1
	], .05, .56, 1, De, xe), Ne = ke([
		.74,
		.52,
		.22
	], .9, .26, 0, Oe, be), Pe = a.createBuffer({
		size: 128,
		usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST
	}), L = /* @__PURE__ */ new Float32Array(24), Re = a.createBindGroup({
		layout: c,
		entries: [{
			binding: 0,
			resource: { buffer: Pe }
		}]
	}), ze = a.createBuffer({
		size: Xn * Zn,
		usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST
	}), R = new Float32Array(Xn * Zn / 4), Be = a.createBindGroup({
		layout: l,
		entries: [{
			binding: 0,
			resource: {
				buffer: ze,
				size: Zn
			}
		}]
	}), Ve = a.createBuffer({
		size: Xn * Qn,
		usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST
	}), z = new Float32Array(Xn * Qn / 4), He = a.createBindGroup({
		layout: f,
		entries: [{
			binding: 0,
			resource: {
				buffer: Ve,
				size: Qn
			}
		}]
	}), Ue = a.createBuffer({
		size: Me * 4,
		usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST
	}), We = a.createBindGroup({
		layout: p,
		entries: [{
			binding: 0,
			resource: { buffer: Ue }
		}]
	}), Ge = a.createBuffer({
		size: Fe * 48,
		usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST
	}), Ke = /* @__PURE__ */ new Int32Array(8), qe = /* @__PURE__ */ new Int32Array(8), Je = new Uint16Array(Xn), Ye = new Int32Array(Xn), Xe = Array(Xn).fill(null), Ze = null, Qe = null, $e = null, B = null, et = 0, tt = 0, nt = (e, t) => {
		let n = Math.max(1, e), r = Math.max(1, t);
		(!$e || et !== n || tt !== r || s !== 1 && !Ze) && (Ze?.destroy(), $e?.destroy(), Ze = null, Qe = null, et = n, tt = r, s > 1 && (Ze = a.createTexture({
			size: [
				n,
				r,
				1
			],
			sampleCount: s,
			format: o,
			usage: GPUTextureUsage.RENDER_ATTACHMENT
		}), Qe = Ze.createView()), $e = a.createTexture({
			size: [
				n,
				r,
				1
			],
			sampleCount: s,
			format: "depth24plus",
			usage: GPUTextureUsage.RENDER_ATTACHMENT
		}), B = $e.createView());
	}, V = /* @__PURE__ */ new Map(), H = /* @__PURE__ */ new Map(), rt = 0;
	return {
		kind: "WebGPU",
		zeroToOneDepth: !0,
		isSoftware: i,
		sampleCount: s,
		resize(t, n, r) {
			let a = Math.max(.5, Math.min(r, i ? 1 : 1.75)), o = Math.max(1, Math.floor(t * a)), s = Math.max(1, Math.floor(n * a));
			e.width !== o && (e.width = o), e.height !== s && (e.height = s), nt(o, s);
		},
		uploadDieMesh(e, t) {
			let n = V.get(e);
			n && (n.vb.destroy(), n.wireIb.destroy());
			let r = Ce(t.vertices), i = Math.max(4, t.wireIndices.byteLength + 3 & -4), o = a.createBuffer({
				size: i,
				usage: GPUBufferUsage.INDEX | GPUBufferUsage.COPY_DST
			});
			N(o, 0, t.wireIndices), V.set(e, {
				vb: r,
				vertexCount: t.vertexCount,
				wireIb: o,
				wireCount: t.wireIndices.length
			});
		},
		uploadAtlas(e, t) {
			let n = H.get(e);
			n && (n.decalTex.destroy(), n.normalTex.destroy());
			let r = P(t.width, t.height, t.decalRgba), i = P(t.width, t.height, t.normalRgba), o = a.createBindGroup({
				layout: u,
				entries: [
					{
						binding: 0,
						resource: be
					},
					{
						binding: 1,
						resource: r.createView()
					},
					{
						binding: 2,
						resource: i.createView()
					}
				]
			});
			H.set(e, {
				decalTex: r,
				normalTex: i,
				bg: o
			});
		},
		uploadShaderPalette(e) {
			let t = Math.min(e.length, Me);
			N(Ue, 0, e, 0, t);
		},
		hasMesh: (e) => V.has(e),
		hasAtlas: (e) => H.has(e),
		isFramePending: () => rt >= (i ? 1 : 2),
		hasPendingShaders: () => ie.size > 0,
		render(n) {
			if (pe) return;
			nt(e.width, e.height), L.set(n.viewProj, 0), L[16] = n.cameraPos[0], L[17] = n.cameraPos[1], L[18] = n.cameraPos[2], L[19] = n.time, L[20] = .055, L[21] = .058, L[22] = n.qualityTier, L[23] = n.exposure, a.queue.writeBuffer(Pe, 0, L.buffer, 0, L.byteLength);
			let r = Math.min(n.diceCount ?? n.dice.length, Xn), i = !1;
			for (let e = 0; e < r; e++) {
				let t = n.dice[e], r = e * Zn / 4;
				R.set(t.modelMatrix, r), R[r + 16] = t.tint[0], R[r + 17] = t.tint[1], R[r + 18] = t.tint[2], R[r + 19] = t.intensity, R[r + 20] = t.accent[0], R[r + 21] = t.accent[1], R[r + 22] = t.accent[2], R[r + 23] = t.layerId, R[r + 24] = t.glow[0], R[r + 25] = t.glow[1], R[r + 26] = t.glow[2], R[r + 27] = t.inkFinish, R[r + 28] = t.params[0], R[r + 29] = t.params[1], R[r + 30] = t.params[2], R[r + 31] = t.params[3], R[r + 32] = t.numColor[0], R[r + 33] = t.numColor[1], R[r + 34] = t.numColor[2], R[r + 35] = t.numDepth, R[r + 36] = t.numOutline[0], R[r + 37] = t.numOutline[1], R[r + 38] = t.numOutline[2], R[r + 39] = t.critStrength, R[r + 40] = t.critColor[0], R[r + 41] = t.critColor[1], R[r + 42] = t.critColor[2], R[r + 43] = t.critMode, R[r + 44] = t.metalness, R[r + 45] = t.roughness, R[r + 46] = t.clearcoat, R[r + 47] = t.transmission, R[r + 48] = t.interiorMode, R[r + 49] = t.glassClarity, R[r + 50] = t.interiorFill, R[r + 51] = t.agitation, R[r + 52] = t.localGravity[0], R[r + 53] = t.localGravity[1], R[r + 54] = t.localGravity[2], R[r + 55] = t.labelVfxMode, R[r + 56] = t.worldCenter[0], R[r + 57] = t.worldCenter[1], R[r + 58] = t.worldCenter[2], R[r + 59] = t.dieScale, R[r + 60] = t.sloshPhase, R[r + 61] = t.viscosity, R[r + 62] = t.ior, R[r + 63] = t.dieSeed;
				let a = _e(t.layerId, t.interiorMode);
				if (Je[e] = e, Ye[e] = a.id, Xe[e] = a.pipeline, t.wireframe && (i = !0), n.showShadows) {
					let n = e * Qn / 4;
					z[n] = t.shadowX, z[n + 1] = .015, z[n + 2] = t.shadowZ, z[n + 3] = t.shadowScale, z[n + 4] = t.shadowAlpha, z[n + 8] = t.shadowGlow[0], z[n + 9] = t.shadowGlow[1], z[n + 10] = t.shadowGlow[2], z[n + 11] = t.shadowGlowAlpha;
				}
			}
			for (let e = 1; e < r; e++) {
				let t = Je[e], r = Ye[t], i = n.dice[t], a = e - 1;
				for (; a >= 0;) {
					let e = Je[a], t = Ye[e];
					if (t < r) break;
					if (t === r) {
						let t = n.dice[e];
						if (t.atlasKey < i.atlasKey || t.atlasKey === i.atlasKey && t.meshKey <= i.meshKey) break;
					}
					Je[a + 1] = e, a--;
				}
				Je[a + 1] = t;
			}
			r > 0 && (a.queue.writeBuffer(ze, 0, R.buffer, 0, r * Zn), n.showShadows && a.queue.writeBuffer(Ve, 0, z.buffer, 0, r * Qn));
			let o = n.instancedBatches, c = Math.min(o ? n.instancedBatchCount ?? o.length : 0, Ke.length), l = 0;
			for (let e = 0; e < c; e++) {
				let t = o[e], n = Fe - l, r = Math.max(0, Math.min(t.instanceCount, n)), i = l * 48;
				Ke[e] = i, qe[e] = r, r > 0 && (N(Ge, i, t.instances, 0, r * 12), l += r);
			}
			let u = ve.getCurrentTexture().createView(), d = s > 1 ? {
				view: Qe,
				resolveTarget: u,
				clearValue: {
					r: .055,
					g: .058,
					b: .072,
					a: 1
				},
				loadOp: "clear",
				storeOp: "discard"
			} : {
				view: u,
				clearValue: {
					r: .055,
					g: .058,
					b: .072,
					a: 1
				},
				loadOp: "clear",
				storeOp: "store"
			}, f = a.createCommandEncoder(), p = f.beginRenderPass({
				colorAttachments: [d],
				depthStencilAttachment: {
					view: B,
					depthClearValue: 1,
					depthLoadOp: "clear",
					depthStoreOp: "discard"
				}
			});
			if (p.setBindGroup(0, Re), n.showTray && (p.setPipeline(ee), p.setBindGroup(1, Ae.bg), p.setVertexBuffer(0, F), p.draw(t.feltMesh.vertexCount), p.setBindGroup(1, je.bg), p.setVertexBuffer(0, we), p.draw(t.woodMesh.vertexCount), p.setBindGroup(1, Ne.bg), p.setVertexBuffer(0, Te), p.draw(t.brassMesh.vertexCount)), n.showShadows && r > 0) {
				p.setPipeline(te), p.setVertexBuffer(0, I);
				for (let e = 0; e < r; e++) {
					let r = n.dice[e];
					r.shadowAlpha <= .01 && r.shadowGlowAlpha <= .01 || (p.setBindGroup(1, He, [e * Qn]), p.draw(t.shadowDiscMesh.vertexCount));
				}
			}
			if (r > 0) {
				let e = -1, t = "", a = "";
				for (let i = 0; i < r; i++) {
					let r = Je[i], o = n.dice[r], s = V.get(o.meshKey), c = H.get(o.atlasKey);
					if (!s || !c) continue;
					let l = Ye[r];
					l !== e && (p.setPipeline(Xe[r]), e = l), p.setBindGroup(1, Be, [r * Zn]), o.atlasKey !== t && (p.setBindGroup(2, c.bg), t = o.atlasKey), o.meshKey !== a && (p.setVertexBuffer(0, s.vb), a = o.meshKey), p.draw(s.vertexCount);
				}
				if (i) {
					p.setPipeline(A);
					let e = "";
					for (let t = 0; t < r; t++) {
						let r = n.dice[t];
						if (!r.wireframe) continue;
						let i = V.get(r.meshKey);
						i && (p.setBindGroup(1, Be, [t * Zn]), r.meshKey !== e && (p.setVertexBuffer(0, i.vb), p.setIndexBuffer(i.wireIb, "uint16"), e = r.meshKey), p.drawIndexed(i.wireCount));
					}
				}
			}
			if (c > 0 && l > 0) {
				if (n.showShadows) {
					let e = !1;
					for (let n = 0; n < c; n++) {
						let r = o[n], i = qe[n];
						!r.drawShadows || i <= 0 || (e ||= (p.setPipeline(re), p.setVertexBuffer(0, I), !0), p.setVertexBuffer(1, Ge, Ke[n], i * 48), p.draw(t.shadowDiscMesh.vertexCount, i));
					}
				}
				p.setPipeline(ne), p.setBindGroup(1, We);
				let e = "", r = "";
				for (let t = 0; t < c; t++) {
					let n = o[t], i = qe[t];
					if (i <= 0) continue;
					let a = V.get(n.meshKey), s = H.get(n.atlasKey);
					a && s && (n.atlasKey !== e && (p.setBindGroup(2, s.bg), e = n.atlasKey), n.meshKey !== r && (p.setVertexBuffer(0, a.vb), r = n.meshKey), p.setVertexBuffer(1, Ge, Ke[t], i * 48), p.draw(a.vertexCount, i));
				}
			}
			p.end(), rt++, a.queue.submit([f.finish()]), a.queue.onSubmittedWorkDone().then(() => {
				rt = Math.max(0, rt - 1);
			}, () => {
				rt = Math.max(0, rt - 1);
			});
		},
		dispose() {
			pe = !0, Ze?.destroy(), $e?.destroy(), F.destroy(), we.destroy(), Te.destroy(), I.destroy(), Ee.destroy(), De.destroy(), Oe.destroy(), Ae.ub.destroy(), je.ub.destroy(), Ne.ub.destroy(), Pe.destroy(), ze.destroy(), Ve.destroy(), Ue.destroy(), Ge.destroy();
			for (let e of V.values()) e.vb.destroy(), e.wireIb.destroy();
			for (let e of H.values()) e.decalTex.destroy(), e.normalTex.destroy();
			V.clear(), H.clear(), j.clear(), ie.clear();
		}
	};
}
function tr(e, t) {
	return `${e}:${t}`;
}
function nr(e, t, n, r = "numerals", i = "") {
	return i ? `${e}:${t}:${n}:${r}:${i}` : `${e}:${t}:${n}:${r}`;
}
// src/orc-dice-foundry/runtime/realizer.ts
var rr = 256, ir = class e {
	constructor(e, t, n = {}) {
		this.packId = Re, this.cpuMeshCache = /* @__PURE__ */ new Map(), this.presetMap = /* @__PURE__ */ new Map(), this.presetIndexMap = /* @__PURE__ */ new Map(), this.paletteBuf = new Float32Array(Me), this.instances = /* @__PURE__ */ new Map(), this.driver = new Jn(), this.nextSpawnOrder = 1, this.nextAutoId = 1, this.gpu = e, this.wasm = t, this.budget = new Hn(n.budgetPolicy);
		let r = this.budget.getPolicy();
		this.pool = new Wn(r.maxHeroInstances, r.maxTotalInstances), this.setPalette(n.presets ?? o, n.paletteOptions);
	}
	static async create(t, n = {}) {
		let r = Bt(), [i, a] = await Promise.all([Ln(), er(t, r)]);
		return new e(a, i, n);
	}
	get backendKind() {
		return this.gpu.kind;
	}
	get zeroToOneDepth() {
		return this.gpu.zeroToOneDepth;
	}
	hasPendingShaders() {
		return this.gpu.hasPendingShaders?.() ?? !1;
	}
	resize(e, t, n = 1) {
		this.gpu.resize(e, t, n);
	}
	setPalette(e = o, t) {
		this.presetMap.clear(), this.presetIndexMap.clear();
		for (let t = 0; t < e.length; t++) this.presetMap.set(e[t].id, e[t]), this.presetIndexMap.set(e[t].id, t);
		Bn(e, this.paletteBuf, t), this.gpu.uploadShaderPalette(this.paletteBuf);
	}
	ensureDieMesh(e, t = "standard") {
		let n = tr(e, t);
		if (!this.gpu.hasMesh(n)) {
			let r = this.cpuMeshCache.get(n);
			r || (r = kt(e, t, 1), this.cpuMeshCache.set(n, r)), this.gpu.uploadDieMesh(n, r);
		}
		return n;
	}
	ensureLowPolyLodMesh(e) {
		let t = `${e}:swarm-lod`;
		if (!this.gpu.hasMesh(t)) {
			let n = this.cpuMeshCache.get(t);
			n || (n = At(e, 1), this.cpuMeshCache.set(t, n)), this.gpu.uploadDieMesh(t, n);
		}
		return t;
	}
	ensureAtlas(e, t = "standard", n = "serif", r = "numerals", i = {}) {
		let a = Object.entries(i).filter(([, e]) => e && e.trim().length > 0).sort(([e], [t]) => Number(e) - Number(t)), o = nr(e, t, n, r, a.length > 0 ? `${e}:${a.map(([e, t]) => `${e}=${t}`).join(",")}` : "");
		if (!this.gpu.hasAtlas(o)) {
			let a = Zt(this.wasm, e, t, n, r, i);
			this.gpu.uploadAtlas(o, a);
		}
		return o;
	}
	spawn(e) {
		let t = Ue(e.recipeOrPreset), n = this.presetMap.get(t?.presetId ?? e.recipeOrPreset) ?? We(e.recipeOrPreset), r = t?.cost ?? 12, i = e.priority ?? (t?.featured ? 80 : 60), a = this.budget.planAllocation(this.instances, r, i);
		if (!a.allowed) return null;
		a.evictedId && this.instances.delete(a.evictedId);
		let o = e.id ?? `die-${this.nextAutoId++}`, s = e.seed ?? this.nextSpawnOrder * 0x9e3779b1 >>> 0, c = [
			0,
			1,
			0
		];
		qn(e.quaternion, c);
		let l = {
			id: o,
			dieType: e.dieType,
			recipeId: t?.id ?? `surface.${n.id}`,
			presetId: n.id,
			seed: s,
			position: [
				e.position[0],
				e.position[1],
				e.position[2]
			],
			quaternion: { ...e.quaternion },
			scale: e.scale ?? 1,
			profile: e.profile ?? t?.defaultProfile ?? "soft-blend",
			edgeSoftness: e.edgeSoftness ?? .72,
			decalStyle: e.decalStyle ?? t?.defaultDecalStyle ?? "serif",
			inkFinish: e.inkFinish ?? t?.defaultInkFinish ?? "auto",
			symbolPack: e.symbolPack ?? "numerals",
			faceOverrides: e.faceOverrides ? { ...e.faceOverrides } : {},
			interiorCore: e.interiorCore ?? "auto",
			glassClarity: e.glassClarity,
			interiorFill: e.interiorFill,
			labelVfx: e.labelVfx ?? "auto",
			materialOverride: e.materialOverride,
			loadedTargetValue: e.loadedTargetValue,
			loadedBlendAlpha: e.loadedBlendAlpha ?? 0,
			agitation: e.agitation ?? .25,
			sloshPhase: Kn(s, 0, Math.PI * 2),
			localGravity: c,
			critStrength: e.critStrength ?? 0,
			critColor: e.critColor ? [...e.critColor] : [
				1,
				.85,
				.35
			],
			critMode: e.critMode ?? 0,
			wireframe: e.wireframe ?? !1,
			priority: i,
			cost: r,
			bucket: a.bucket,
			spawnOrder: this.nextSpawnOrder++
		};
		return this.instances.set(o, l), l;
	}
	update(e, t) {
		let n = this.instances.get(e);
		if (!n) return !1;
		if (t.position && (n.position[0] = t.position[0], n.position[1] = t.position[1], n.position[2] = t.position[2]), t.quaternion && (n.quaternion = { ...t.quaternion }), t.scale !== void 0 && (n.scale = t.scale), t.recipeOrPreset !== void 0) {
			let e = Ue(t.recipeOrPreset), r = We(t.recipeOrPreset);
			n.recipeId = e?.id ?? `surface.${r.id}`, n.presetId = r.id, n.cost = e?.cost ?? n.cost;
		}
		return t.profile !== void 0 && (n.profile = t.profile), t.edgeSoftness !== void 0 && (n.edgeSoftness = t.edgeSoftness), t.decalStyle !== void 0 && (n.decalStyle = t.decalStyle), t.inkFinish !== void 0 && (n.inkFinish = t.inkFinish), t.symbolPack !== void 0 && (n.symbolPack = t.symbolPack), t.faceOverrides !== void 0 && (n.faceOverrides = { ...t.faceOverrides }), t.interiorCore !== void 0 && (n.interiorCore = t.interiorCore), t.glassClarity !== void 0 && (n.glassClarity = t.glassClarity), t.interiorFill !== void 0 && (n.interiorFill = t.interiorFill), t.labelVfx !== void 0 && (n.labelVfx = t.labelVfx), t.materialOverride !== void 0 && (n.materialOverride = t.materialOverride), t.loadedTargetValue !== void 0 && (n.loadedTargetValue = t.loadedTargetValue), t.loadedBlendAlpha !== void 0 && (n.loadedBlendAlpha = t.loadedBlendAlpha), t.agitation !== void 0 && (n.agitation = t.agitation), t.sloshPhase !== void 0 && (n.sloshPhase = t.sloshPhase), t.localGravity !== void 0 && (n.localGravity[0] = t.localGravity[0], n.localGravity[1] = t.localGravity[1], n.localGravity[2] = t.localGravity[2]), t.critStrength !== void 0 && (n.critStrength = t.critStrength), t.critColor !== void 0 && (n.critColor = [...t.critColor]), t.critMode !== void 0 && (n.critMode = t.critMode), t.priority !== void 0 && (n.priority = t.priority), t.wireframe !== void 0 && (n.wireframe = t.wireframe), !0;
	}
	despawn(e) {
		return this.instances.delete(e);
	}
	clearAll() {
		this.instances.clear(), this.pool.clear(), this.budget.resetStats();
	}
	tick(e) {
		this.driver.tick(this.instances.values(), e);
	}
	render(e, r) {
		this.pool.beginFrame();
		let i = /* @__PURE__ */ new Map();
		for (let e of this.instances.values()) {
			if (e.bucket !== n.Hero) {
				let t = i.get(e.dieType);
				t || (t = [], i.set(e.dieType, t)), t.push(e);
				continue;
			}
			let t = this.pool.acquireHeroCommand();
			if (!t) break;
			let r = zn(this.presetMap.get(e.presetId) ?? We(e.presetId), {
				materialOverride: e.materialOverride,
				interiorCoreOverride: e.interiorCore,
				glassClarityOverride: e.glassClarity,
				labelVfxOverride: e.labelVfx,
				inkFinish: e.inkFinish
			}), a = e.loadedTargetValue !== void 0 && e.loadedBlendAlpha > 0 ? dn(e.dieType, e.quaternion, e.loadedTargetValue, e.loadedBlendAlpha) : e.quaternion;
			t.meshKey = this.ensureDieMesh(e.dieType, e.profile), t.atlasKey = this.ensureAtlas(e.dieType, e.profile, e.decalStyle, e.symbolPack, e.faceOverrides), fn(e.position, a, e.scale, t.modelMatrix), t.shadowX = e.position[0], t.shadowZ = e.position[2], t.shadowScale = e.scale * .96, t.shadowAlpha = .45 * Math.max(.1, 1 - Math.max(0, e.position[1] - .6) * .16), t.shadowGlow[0] = r.glowLinear[0], t.shadowGlow[1] = r.glowLinear[1], t.shadowGlow[2] = r.glowLinear[2], t.shadowGlowAlpha = r.interiorModeId > 0 && r.glassClarity > .1 ? .16 : 0, t.tint = r.tintLinear, t.accent = r.accentLinear, t.glow = r.glowLinear, t.intensity = r.intensity, t.layerId = r.layerId, t.inkFinish = r.inkFinishId, t.params[0] = r.params[0], t.params[1] = r.params[1], t.params[2] = r.params[2], t.params[3] = e.edgeSoftness, t.numColor = r.numeralColorLinear, t.numOutline = r.numeralOutlineLinear, t.numDepth = .78, t.critStrength = e.critStrength, t.critColor = e.critColor, t.critMode = e.critMode, t.metalness = r.surface.metalness, t.roughness = r.surface.roughness, t.clearcoat = r.surface.clearcoat, t.transmission = r.surface.transmission, t.interiorMode = r.interiorModeId, t.glassClarity = r.glassClarity, t.interiorFill = e.interiorFill ?? r.interiorFill, t.agitation = e.agitation, t.localGravity = e.localGravity, t.labelVfxMode = r.labelVfxId, t.worldCenter[0] = e.position[0], t.worldCenter[1] = e.position[1], t.worldCenter[2] = e.position[2], t.dieScale = e.scale, t.sloshPhase = e.sloshPhase, t.viscosity = r.viscosity, t.ior = r.ior, t.dieSeed = e.seed % 1e3 * .013 + 1, t.wireframe = e.wireframe;
		}
		let a = r ? [...r] : [];
		for (let [e, t] of i.entries()) {
			let n = this.pool.getActiveInstanceCount();
			for (let e of t) {
				let t = e.loadedTargetValue !== void 0 && e.loadedBlendAlpha > 0 ? dn(e.dieType, e.quaternion, e.loadedTargetValue, e.loadedBlendAlpha) : e.quaternion, n = this.presetIndexMap.get(e.presetId) ?? 0;
				this.pool.pushInstancedSlot(e.position[0], e.position[1], e.position[2], e.scale, t.x, t.y, t.z, t.w, n, e.edgeSoftness, e.seed % 1e3 * .013 + 1, e.critStrength);
			}
			let r = this.pool.getActiveInstanceCount() - n;
			r > 0 && a.push({
				meshKey: this.ensureLowPolyLodMesh(e),
				atlasKey: this.ensureAtlas(e, "standard", "serif", "numerals", {}),
				instances: this.pool.instanceBuffer.subarray(n * 12, (n + r) * 12),
				instanceCount: r,
				drawShadows: !1
			});
		}
		let o = e.qualityTier ?? (this.driver.getQuality() === t.Low ? 0 : this.driver.getQuality() === t.Ultra ? 2 : 1), s = {
			viewProj: e.viewProj,
			cameraPos: e.cameraPos,
			time: e.time ?? this.driver.getVisualTime(),
			exposure: e.exposure ?? 1.08,
			showTray: e.showTray ?? !1,
			showShadows: e.showShadows ?? !0,
			qualityTier: o,
			dice: this.pool.commands,
			diceCount: this.pool.getActiveHeroCount(),
			instancedBatches: a,
			instancedBatchCount: a.length
		};
		this.gpu.render(s);
	}
	getCost() {
		return this.budget.computeSnapshot(this.instances.values()).heroCost;
	}
	getActiveCount() {
		return this.instances.size;
	}
	getBudgetSnapshot() {
		return this.budget.computeSnapshot(this.instances.values());
	}
	exportDieGlb(e, t = "standard", n = o[0].id) {
		let r = tr(e, t), i = this.cpuMeshCache.get(r);
		i || (i = kt(e, t, 1), this.cpuMeshCache.set(r, i));
		let a = zn(We(n));
		return Qt(i, {
			baseColorRgb: a.tintLinear,
			metallic: a.surface.metalness,
			roughness: a.surface.roughness
		});
	}
	dispose() {
		this.clearAll(), this.gpu.dispose(), this.cpuMeshCache.clear();
	}
};
function ar(e, t) {
	return ir.create(e, t);
}
var or = class e {
	constructor(e, t, n = {}) {
		this.cpuMeshCache = /* @__PURE__ */ new Map(), this.presetMap = /* @__PURE__ */ new Map(), this.paletteBuf = new Float32Array(Me), this.pool = new Wn(rr, 1), this.gpu = e, this.wasm = t, this.setPalette(n.presets ?? o, n.paletteOptions);
	}
	static async create(t, n = {}) {
		let r = Bt(), [i, a] = await Promise.all([Ln(), er(t, r)]);
		return new e(a, i, n);
	}
	get backendKind() {
		return this.gpu.kind;
	}
	get zeroToOneDepth() {
		return this.gpu.zeroToOneDepth;
	}
	hasPendingShaders() {
		return this.gpu.hasPendingShaders?.() ?? !1;
	}
	resize(e, t, n = 1) {
		this.gpu.resize(e, t, n);
	}
	setPalette(e = o, t) {
		this.presetMap.clear();
		for (let t of e) this.presetMap.set(t.id, t);
		Bn(e, this.paletteBuf, t), this.gpu.uploadShaderPalette(this.paletteBuf);
	}
	ensureDieMesh(e, t = "standard") {
		let n = tr(e, t);
		if (!this.gpu.hasMesh(n)) {
			let r = this.cpuMeshCache.get(n);
			r || (r = kt(e, t, 1), this.cpuMeshCache.set(n, r)), this.gpu.uploadDieMesh(n, r);
		}
		return n;
	}
	ensureLowPolyLodMesh(e) {
		let t = `${e}:swarm-lod`;
		if (!this.gpu.hasMesh(t)) {
			let n = this.cpuMeshCache.get(t);
			n || (n = At(e, 1), this.cpuMeshCache.set(t, n)), this.gpu.uploadDieMesh(t, n);
		}
		return t;
	}
	ensureAtlas(e, t = "standard", n = "serif", r = "numerals", i = {}) {
		let a = Object.entries(i).filter(([, e]) => e && e.trim().length > 0).sort(([e], [t]) => Number(e) - Number(t)), o = nr(e, t, n, r, a.length > 0 ? `${e}:${a.map(([e, t]) => `${e}=${t}`).join(",")}` : "");
		if (!this.gpu.hasAtlas(o)) {
			let a = Zt(this.wasm, e, t, n, r, i);
			this.gpu.uploadAtlas(o, a);
		}
		return o;
	}
	renderPoses(e, t, n) {
		this.pool.beginFrame();
		let r = Math.min(t.length, rr);
		for (let e = 0; e < r; e++) {
			let n = t[e], r = this.pool.acquireHeroCommand();
			if (!r) break;
			let i = n.profile ?? "standard", a = n.decalStyle ?? "serif", s = n.symbolPack ?? "numerals", c = typeof n.preset == "string" ? this.presetMap.get(n.preset) ?? We(n.preset) : n.preset ?? o[0], l = n.scale ?? 1, u = zn(c, {
				materialOverride: n.materialOverride,
				interiorCoreOverride: n.interiorCore,
				glassClarityOverride: n.glassClarity,
				labelVfxOverride: n.labelVfx,
				inkFinish: n.inkFinish
			}), d = n.loadedTargetValue !== void 0 && (n.loadedBlendAlpha ?? 0) > 0 ? dn(n.dieType, n.quaternion, n.loadedTargetValue, n.loadedBlendAlpha ?? 1) : n.quaternion;
			r.meshKey = this.ensureDieMesh(n.dieType, i), r.atlasKey = this.ensureAtlas(n.dieType, i, a, s, n.faceOverrides ?? {}), fn(n.position, d, l, r.modelMatrix), r.shadowX = n.position[0], r.shadowZ = n.position[2], r.shadowScale = l * .96, r.shadowAlpha = .45 * Math.max(.1, 1 - Math.max(0, n.position[1] - .6) * .16), r.shadowGlow[0] = u.glowLinear[0], r.shadowGlow[1] = u.glowLinear[1], r.shadowGlow[2] = u.glowLinear[2], r.shadowGlowAlpha = u.interiorModeId > 0 && u.glassClarity > .1 ? .16 : 0, r.tint = u.tintLinear, r.accent = u.accentLinear, r.glow = u.glowLinear, r.intensity = u.intensity, r.layerId = u.layerId, r.inkFinish = u.inkFinishId, r.params[0] = u.params[0], r.params[1] = u.params[1], r.params[2] = u.params[2], r.params[3] = n.edgeSoftness ?? 0, r.numColor = u.numeralColorLinear, r.numOutline = u.numeralOutlineLinear, r.numDepth = .78, r.critStrength = n.critStrength ?? 0, r.critColor = n.critColor ?? [
				1,
				.85,
				.35
			], r.critMode = n.critMode ?? 0, r.metalness = u.surface.metalness, r.roughness = u.surface.roughness, r.clearcoat = u.surface.clearcoat, r.transmission = u.surface.transmission, r.interiorMode = u.interiorModeId, r.glassClarity = u.glassClarity, r.interiorFill = n.interiorFill ?? u.interiorFill, r.agitation = n.agitation ?? .16, r.localGravity = n.localGravity ?? [
				0,
				1,
				0
			], r.labelVfxMode = u.labelVfxId, r.worldCenter[0] = n.position[0], r.worldCenter[1] = n.position[1], r.worldCenter[2] = n.position[2], r.dieScale = l, r.sloshPhase = n.sloshPhase ?? 0, r.viscosity = u.viscosity, r.ior = u.ior, r.dieSeed = n.dieSeed ?? 1.37 + e * .91, r.wireframe = n.wireframe ?? !1;
		}
		let i = {
			viewProj: e.viewProj,
			cameraPos: e.cameraPos,
			time: e.time ?? 0,
			exposure: e.exposure ?? 1.08,
			showTray: e.showTray ?? !1,
			showShadows: e.showShadows ?? !0,
			qualityTier: e.qualityTier ?? 1,
			dice: this.pool.commands,
			diceCount: this.pool.getActiveHeroCount(),
			instancedBatches: n,
			instancedBatchCount: n?.length ?? 0
		};
		this.gpu.render(i);
	}
	exportDieGlb(e, t = "standard", n = o[0]) {
		let r = tr(e, t), i = this.cpuMeshCache.get(r);
		i || (i = kt(e, t, 1), this.cpuMeshCache.set(r, i));
		let a = zn(typeof n == "string" ? this.presetMap.get(n) ?? We(n) : n);
		return Qt(i, {
			baseColorRgb: a.tintLinear,
			metallic: a.surface.metalness,
			roughness: a.surface.roughness
		});
	}
	dispose() {
		this.pool.clear(), this.gpu.dispose(), this.cpuMeshCache.clear();
	}
};
export { Dt as ATLAS_COLS, Ot as ATLAS_ROWS, u as DECAL_STYLES, Ve as DEFAULT_BUDGETS, Vn as DEFAULT_BUDGET_POLICY, De as DICE_COMPATIBILITY_MAPPINGS, I as DICE_ENTRIES, Ee as DICE_ENTRY_BY_SLUG, N as DICE_RECIPES, P as DICE_RECIPE_BY_ID, Ce as DICE_RECIPE_BY_PRESET_ID, ie as DICE_WGSL, be as DICE_WGSL_MINIMAL, i as DIE_SIDES_MAP, r as DIE_TYPES, dt as DIE_VERTEX_FLOATS, ft as DIE_VERTEX_STRIDE_BYTES, Wn as DiceDrawCommandPool, Hn as DiceVisualBudgetTracker, Jn as DiceVisualDriver, e as EDiceFamilyFlags, t as EDiceQualityTier, n as EDiceRenderBucket, Be as EXISTING_ORC_ENTRIES, ir as FoundryDiceRealizer, d as INK_FINISHES, te as INK_FINISH_INDEX_MAP, Ie as INSTANCED_DICE_WGSL, Le as INSTANCED_SHADOW_WGSL, Pe as INSTANCE_STRIDE_BYTES, Ne as INSTANCE_STRIDE_FLOATS, p as INTERIOR_CORES, ne as INTERIOR_MODE_INDEX_MAP, re as LABEL_VFX_INDEX_MAP, m as LABEL_VFX_PRESETS, j as LAYER_INDEX_MAP, ke as MAX_PALETTE_ENTRIES, l as MODEL_PROFILES, O as MODULAR_SHADER_ARCHETYPES, c as ORC_CRIT_HIGHLIGHTS, s as ORC_MATERIAL_PRESETS, o as ORC_SHADER_PRESETS, or as OrcDiceVisualRenderer, ze as PACKAGE_NAME, R as PACKAGE_VERSION, Re as PACK_ID, Me as PALETTE_BUFFER_FLOATS, je as PALETTE_STRIDE_FLOATS, Ae as PALETTE_STRIDE_VEC4, g as QUICK_FACE_DECALS, oe as SHADOW_WGSL, ue as SOLID_ONLY_SURFACE_LAYERS, Pt as STATIC_VERTEX_FLOATS, Ft as STATIC_VERTEX_STRIDE_BYTES, de as SURFACE_SHADER_BUCKETS, Mn as SWARM_BODY_FLOATS, Nn as SWARM_MAX_CAPACITY, h as SYMBOL_PACKS, f as THROW_STYLES, jt as TRAY_INNER_RADIUS, Nt as TRAY_SIDES, Mt as TRAY_WALL_HEIGHT, ae as TRAY_WGSL, ce as VOLUMETRIC_SHADER_BUCKETS, se as WIRE_WGSL, Yn as WebGPURequiredError, Zt as bakeNumeralAtlasWasm, dn as blendLoadedDieRotation, Xe as buildDiceManifest, ye as buildDiceWgsl, Qt as buildDieGlbBinary, E as buildOrcDieSpec, wt as buildOrcFaceManifest, Bt as buildTrayGeometryBundle, fn as composeVisualMatrix4, un as computeLoadedDieAlignment, qn as computeLocalUpVector, T as computeOrcDieId, Se as computeRecipeVisualCost, kt as createBeveledDieMeshData, Rn as createCustomVisualPreset, Un as createEmptyDieDrawCommand, ar as createFoundryDiceRealizer, er as createFoundryGpuBackend, At as createLowPolySwarmDieMeshData, nr as dieAtlasKey, tr as dieMeshKey, lt as extractFrustumPlanes, Ge as filterEntriesByArchetype, Ke as filterEntriesByFamily, Je as filterFeaturedRecipes, qe as filterVolumetricEntries, nn as findFaceIndexForValue, D as generateAntigravityPackagingPrompt, xe as generatePortableShaderSnippet, z as getEntryBySlug, cn as getFaceTowardDirection, Ln as getFoundryWasmKernel, tn as getLocalUpVectorForFace, Y as getPolyhedronBlueprint, He as getRecipeById, A as getShaderArchetype, ee as getShaderArchetypeIndex, fe as getSurfaceShaderBucket, ln as getTopFaceFromQuaternion, le as getVolumetricShaderBucket, it as hexToLinearRgb, ut as isSphereInFrustum, at as mat4Invert, Qe as mat4LookAt, $e as mat4Multiply, Ze as mat4Perspective, Bn as packShaderPaletteBuffer, S as parseDiceNotation, tt as quatFromAxisAngle, nt as quatFromEulerXYZ, V as quatFromUnitVectors, et as quatMultiply, B as quatNormalize, rt as quatSlerp, on as quaternionForFaceToward, Et as quaternionForFaceUp, rn as quaternionForFaceUpWithYaw, sn as quaternionForValueToward, an as quaternionForValueUp, ct as rayPlaneYIntersect, st as raySphereIntersect, Tt as readDieFaceValue, Ue as resolveDiceRecipe, zn as resolveDieVisualAppearance, x as resolveFaceDisplaySymbol, Oe as resolveLegacySlugMapping, _ as resolveShaderInterior, v as resolveShaderLabelVfx, We as resolveShaderPreset, Kn as seededRange, Gn as seededUnit, w as serializeOrcDieFingerprint, ot as unprojectScreenRay, Ye as validateDiceCatalog };

//# sourceMappingURL=index.js.map