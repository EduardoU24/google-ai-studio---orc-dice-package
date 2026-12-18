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
		sound: "obsidian",
		animated: !0,
		tint: "#06060b",
		accent: "#020205",
		glow: "#525770",
		numeralColor: "#c2c8dc",
		numeralOutline: "#020204",
		intensity: .95,
		surface: a(0, .72, .35, .32, .14),
		params: [3.4, .62],
		paramLabels: ["Umbra Tendrils", "Penumbra Rim"],
		description: "Light-devouring abyssal umbral shadow with creeping pitch-black ink tendrils, velvety matte darkness, and a whisper-thin cold smoky penumbra."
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
		tint: "#d9e5f2",
		accent: "#8ca9cc",
		glow: "#ff96e4",
		numeralColor: "#261f42",
		numeralOutline: "#ffffff",
		intensity: 1.05,
		surface: a(.08, .08, .72, .36, .94),
		params: [3.6, .92],
		paramLabels: ["Opal Fire", "Prism Shift"],
		description: "Milky Australian fire opal & optical prism with seamless view-reactive rainbow thin-film diffraction flashes shifting across turquoise, magenta, gold, and violet."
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
	},
	{
		id: "eldritch-grimoire",
		name: "Eldritch Grimoire",
		layer: "eldritch-grimoire",
		category: "foundry-new",
		featured: !0,
		sound: "obsidian",
		animated: !0,
		tint: "#1c0a14",
		accent: "#080308",
		glow: "#ff1f4a",
		numeralColor: "#ff9cb2",
		numeralOutline: "#120208",
		intensity: 1.12,
		surface: a(.18, .34, .92, .32, .48),
		params: [4.2, .56],
		paramLabels: ["Sigil Web", "Eldritch Pulse"],
		description: "Horror genre relic: cursed obsidian-bound tome seams pulsing with crimson-violet occult sigils and swirling abyssal miasma."
	},
	{
		id: "noir-cipher",
		name: "Noir Cipher",
		layer: "noir-cipher",
		category: "foundry-new",
		featured: !0,
		sound: "metal",
		animated: !0,
		tint: "#232a36",
		accent: "#0c1018",
		glow: "#ffb43a",
		numeralColor: "#ffe5a8",
		numeralOutline: "#090c12",
		intensity: .95,
		surface: a(.88, .22, .42, 0, .58),
		params: [4.8, .48],
		paramLabels: ["Cipher Grid", "Rain Sheen"],
		description: "Thriller genre precision die: rain-slick brushed gunmetal titanium etched with amber detective cipher traces and crimson edge glints."
	},
	{
		id: "aether-paladin",
		name: "Elven Sanctum",
		layer: "aether-paladin",
		category: "foundry-new",
		featured: !0,
		sound: "stone",
		animated: !0,
		tint: "#e4edf5",
		accent: "#184a3d",
		glow: "#5ee8ff",
		numeralColor: "#f5d072",
		numeralOutline: "#14332b",
		intensity: 1,
		surface: a(.24, .22, .78, .38, .74),
		params: [3.8, .52],
		paramLabels: ["Marble Vein", "Starlight Gold"],
		description: "High-fantasy heirloom die: carved pale moonstone inlaid with emerald-gold elven filigree and a radiant starlight arcane core."
	},
	{
		id: "aether-boiler",
		name: "Aether Boiler",
		layer: "aether-boiler",
		category: "foundry-new",
		featured: !0,
		sound: "clockwork",
		animated: !0,
		tint: "#cc7f3a",
		accent: "#24150e",
		glow: "#ff7b1c",
		numeralColor: "#ffe8b8",
		numeralOutline: "#1d0d06",
		intensity: 1.04,
		surface: a(.94, .26, .46, 0, .32),
		params: [4.6, .58],
		paramLabels: ["Rivet Plate", "Furnace Glow"],
		description: "Steampunk foundry masterpiece: riveted burnished brass & hammered copper boiler hull revealing glowing furnace-lit clockwork gears."
	},
	{
		id: "ethereal-wisp",
		name: "Ethereal",
		layer: "ethereal-wisp",
		category: "foundry-new",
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
		paramLabels: ["Wisp Curl", "Halo Glow"],
		description: "Billowing ethereal indigo-silver spirit smoke writhing inside smoked glass with backlit vapor tendrils, drifting astral motes, and a luminous eclipse rim."
	},
	{
		id: "mother-of-pearl",
		name: "Mother of Pearl",
		layer: "mother-of-pearl",
		category: "foundry-new",
		featured: !0,
		sound: "glass",
		animated: !0,
		tint: "#f6ede8",
		accent: "#dcc4ce",
		glow: "#ffd6ee",
		numeralColor: "#c98874",
		numeralOutline: "#fff9f5",
		intensity: .92,
		surface: a(.14, .16, .32, 0, .94),
		params: [4.2, .82],
		paramLabels: ["Nacre Bands", "Pearl Sheen"],
		description: "Lustrous warm ivory-blush mother-of-pearl shell with silky lamellar contour bands, pastel rose-aqua-gold iridescence, and rose-gold numerals."
	},
	{
		id: "abalone-shell",
		name: "Abalone Shell",
		layer: "abalone-shell",
		category: "foundry-new",
		featured: !0,
		sound: "glass",
		animated: !0,
		tint: "#0f5c6e",
		accent: "#18132a",
		glow: "#48f5dd",
		numeralColor: "#f6ecd8",
		numeralOutline: "#0a1420",
		intensity: 1.08,
		surface: a(.28, .1, .45, 0, .98),
		params: [3.8, .9],
		paramLabels: ["Shell Swirl", "Paua Fire"],
		description: "Polished Pacific Paua abalone shell with dark organic growth veins framing vivid peacock-teal, royal-violet, emerald, and magenta iridescent nacre swirls."
	},
	{
		id: "sakura-pearl",
		name: "Rose Quartz Pearl",
		layer: "sakura-pearl",
		category: "foundry-new",
		featured: !0,
		sound: "crystal",
		animated: !0,
		tint: "#f7c2dd",
		accent: "#d6b6f2",
		glow: "#ffe2f5",
		numeralColor: "#c67d6e",
		numeralOutline: "#fff7fb",
		intensity: 1,
		surface: a(.1, .09, .56, .34, .96),
		params: [3.4, .88],
		paramLabels: ["Fairy Sheen", "Diamond Dust"],
		description: "Dreamy translucent pastel rose-blush & lilac fairy-pearl crystal with gossamer holographic rainbow sheen, shimmering champagne diamond dust, and rose-gold numerals."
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
			clarity: .78,
			fill: .36,
			ior: 1.18,
			viscosity: .48
		};
		case "ethereal-wisp": return {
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
			clarity: .84,
			fill: .16,
			ior: 1.31,
			viscosity: .65
		};
		case "opal-prism": return {
			mode: "glacial-prism",
			clarity: .72,
			fill: .22,
			ior: 1.45,
			viscosity: .55
		};
		case "sakura-pearl": return {
			mode: "glacial-prism",
			clarity: .68,
			fill: .2,
			ior: 1.46,
			viscosity: .52
		};
		case "mother-of-pearl":
		case "abalone-shell": return {
			mode: "solid",
			clarity: 0,
			fill: 0,
			ior: 1.52,
			viscosity: .5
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
		case "eldritch-grimoire": return {
			mode: "nebula-gas",
			clarity: .84,
			fill: .28,
			ior: 1.32,
			viscosity: .48
		};
		case "aether-paladin": return {
			mode: "arcane-core",
			clarity: .76,
			fill: .14,
			ior: 1.48,
			viscosity: .42
		};
		case "aether-boiler": return {
			mode: "clockwork",
			clarity: .86,
			fill: .08,
			ior: 1.06,
			viscosity: .5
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
		case "deep-space":
		case "aether-paladin": return "arcane-pulse";
		case "magma":
		case "sauron-eye":
		case "black-hole":
		case "dragon-heart":
		case "solar-eclipse":
		case "amber-fossil":
		case "widow-crimson":
		case "phoenix-feather":
		case "noir-cipher":
		case "aether-boiler": return "molten-ember";
		case "opal-prism":
		case "mother-of-pearl":
		case "abalone-shell":
		case "sakura-pearl":
		case "frost":
		case "starforged": return "prismatic-holo";
		case "storm-core":
		case "cyber-circuit":
		case "spectral-dagger":
		case "mercury-cyber": return "electric-arc";
		case "abyssal":
		case "shadow":
		case "ethereal-wisp":
		case "venom-vial":
		case "ooze":
		case "wood":
		case "eldritch-grimoire": return "void-shimmer";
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
			"stained-cathedral",
			"eldritch-grimoire"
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
			"spectral-dagger",
			"aether-boiler"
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
			"ethereal-wisp",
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
			"blood-marble",
			"aether-paladin"
		]
	},
	{
		id: "iridescent-prism",
		index: 6,
		name: "Iridescent, Pearl & Glacial Prism",
		description: "View-angle thin-film rainbow dispersion, mother-of-pearl nacre, abalone shell, and glacial ice refraction.",
		customizableKnobs: [
			"tint",
			"accent",
			"glow",
			"dispersionShift (p0)",
			"frostDensity (p1)"
		],
		layers: [
			"frost",
			"opal-prism",
			"mother-of-pearl",
			"abalone-shell",
			"sakura-pearl"
		]
	},
	{
		id: "arcane-circuit",
		index: 7,
		name: "Arcane & Tech Circuit",
		description: "Geometric energy traces and high-contrast focal cores (Aether Circuit, Solar Eclipse, Eye of Sauron, Noir Cipher).",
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
			"sauron-eye",
			"noir-cipher"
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
}, j = {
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
}, M = {
	none: 0,
	"arcane-pulse": 1,
	"molten-ember": 2,
	"prismatic-holo": 3,
	"electric-arc": 4,
	"void-shimmer": 5
}, N = {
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
	"stained-cathedral": 47,
	"eldritch-grimoire": 48,
	"noir-cipher": 49,
	"aether-paladin": 50,
	"aether-boiler": 51,
	"ethereal-wisp": 52,
	"mother-of-pearl": 53,
	"abalone-shell": 54,
	"sakura-pearl": 55
}, ne = "\nstruct SceneUniforms {\n  viewProj: mat4x4<f32>,\n  cameraPosTime: vec4<f32>,\n  bgExposure: vec4<f32>,\n  trayAnim: vec4<f32>,    // x: reveal (0..1), y: constellation flash (0..1), z: isTower (0/1), w: pad\n  swarmAppear: vec4<f32>, // x: appear (0..1), y: modeOverride (-1 auto, 0..7), z: dir (+1/-1), w: stagger\n  trayMorph: vec4<f32>,   // x: openFlat (0..1), y: bendCurl (-1..1), z: placeLift (0..1), w: cornerRelax (0..1)\n};\n\nstruct DieUniforms {\n  model: mat4x4<f32>,\n  tintIntensity: vec4<f32>,\n  accentLayer: vec4<f32>,\n  glowFinish: vec4<f32>,\n  params: vec4<f32>,\n  numColorDepth: vec4<f32>,\n  numOutlineCrit: vec4<f32>,\n  critColorMode: vec4<f32>,\n  surfacePbr: vec4<f32>,\n  interiorCtrl: vec4<f32>,     // x: mode (0..7), y: clarity (0..1), z: fill (-0.8..0.8), w: agitation (0..2)\n  localGravity: vec4<f32>,     // xyz: unit local gravity-up with slosh tilt, w: labelVfxMode (0..5)\n  worldCenterScale: vec4<f32>, // xyz: world center, w: dieScale\n  sloshOptics: vec4<f32>,      // x: sloshX, y: sloshZ, z: ior, w: dieSeed\n  appearCtrl: vec4<f32>,       // x: appear (0..1), y: mode (0..7), z: dir (+1 appear / -1 vanish), w: pad\n};\n\n@group(0) @binding(0) var<uniform> scene: SceneUniforms;\n@group(1) @binding(0) var<uniform> die: DieUniforms;\n@group(2) @binding(0) var decalSampler: sampler;\n@group(2) @binding(1) var decalTex: texture_2d<f32>;\n@group(2) @binding(2) var normalTex: texture_2d<f32>;\n\nstruct VertexIn {\n  @location(0) pos: vec3<f32>,\n  @location(1) normal: vec3<f32>,\n  @location(2) uv: vec2<f32>,\n  @location(3) edgeMask: f32,\n  @location(4) tangent: vec4<f32>,\n};\n\nstruct VertexOut {\n  @builtin(position) clipPos: vec4<f32>,\n  @location(0) worldPos: vec3<f32>,\n  @location(1) worldNormal: vec3<f32>,\n  @location(2) worldTangent: vec4<f32>,\n  @location(3) localPos: vec3<f32>,\n  @location(4) localNormal: vec3<f32>,\n  @location(5) uv: vec2<f32>,\n  @location(6) edgeMask: f32,\n};\n\n@vertex\nfn vs_main(v: VertexIn) -> VertexOut {\n  var out: VertexOut;\n  let appear = clamp(die.appearCtrl.x, 0.0, 1.0);\n  let aMode = i32(die.appearCtrl.y + 0.5);\n  let invA = 1.0 - appear;\n  let t = scene.cameraPosTime.w;\n  let seed = die.sloshOptics.w;\n\n  var pLocal = v.pos;\n  var worldLift = 0.0;\n\n  if (appear < 0.999) {\n    let ease = appear * appear * (3.0 - 2.0 * appear);\n    let easeInv = 1.0 - ease;\n    let springPop = sin(ease * 3.1415926) * 0.065 * easeInv;\n    if (aMode == 0) {\n      // Crystal Condensation: faceted prism scale-in + buoyant levitation snap\n      let s = mix(0.64, 1.0, ease) + springPop;\n      pLocal = pLocal * s;\n      worldLift = easeInv * easeInv * 0.42;\n    } else if (aMode == 1) {\n      // Volcanic Ember Forge: thermal expansion surge + tectonic tremor\n      let pulse = 1.0 + sin(ease * 3.1415926) * 0.10 - easeInv * 0.16;\n      let tremor = sin(t * 28.0 + v.pos.y * 12.0 + seed) * 0.022 * easeInv;\n      pLocal = pLocal * pulse + v.normal * tremor;\n      worldLift = easeInv * 0.18;\n    } else if (aMode == 2) {\n      // Molten Anvil Cast: precision crucible drop-settle + forged lock bounce\n      let s = mix(0.82, 1.0, ease) + springPop * 0.5;\n      pLocal = vec3<f32>(pLocal.x * s, pLocal.y * mix(0.62, 1.0, ease), pLocal.z * s);\n      worldLift = easeInv * easeInv * 0.56;\n    } else if (aMode == 3) {\n      // Quicksilver Coalesce: surface-tension liquid-metal droplet coalescence\n      let wob = sin(v.pos.x * 5.8 + t * 9.0 + seed) * cos(v.pos.z * 5.8 - t * 7.5) * 0.15 * easeInv;\n      let squeeze = mix(0.70, 1.0, ease) + springPop * 0.8;\n      pLocal = pLocal * squeeze + v.normal * wob;\n      worldLift = easeInv * 0.22;\n    } else if (aMode == 4) {\n      // Astral Wisp Phase: spectral vortex twist-in + zero-G descent\n      let twist = easeInv * 1.45 * (0.45 + pLocal.y * 0.55);\n      let ct = cos(twist);\n      let st = sin(twist);\n      let rx = pLocal.x * ct - pLocal.z * st;\n      let rz = pLocal.x * st + pLocal.z * ct;\n      pLocal = vec3<f32>(rx, pLocal.y, rz) * (mix(0.74, 1.0, ease) + springPop * 0.6);\n      worldLift = easeInv * 0.48;\n    } else if (aMode == 5) {\n      // Runic Monolith Assemble: precision polyhedral plates converge & lock along normals\n      pLocal = pLocal + v.normal * (easeInv * easeInv * 0.48);\n      worldLift = easeInv * 0.20;\n    } else if (aMode == 6) {\n      // Chromatic Prism Shimmer: harmonic levitation breathe + radiant lock\n      let breathe = mix(0.72, 1.0, ease) + springPop + sin(t * 10.0 + seed) * 0.025 * easeInv;\n      pLocal = pLocal * breathe;\n      worldLift = easeInv * 0.42;\n    } else {\n      // Holographic Cyber Scanline: crisp holographic projection lock + phase-glitch slice\n      let glitch = (fract(sin(floor(t * 28.0) * 12.9898 + v.pos.y * 22.0 + seed) * 43758.5453) - 0.5) * 0.10 * easeInv;\n      pLocal = vec3<f32>(pLocal.x + glitch, pLocal.y, pLocal.z) * (mix(0.86, 1.0, ease) + springPop * 0.4);\n      worldLift = easeInv * 0.24;\n    }\n  }\n\n  let wpBase = die.model * vec4<f32>(pLocal, 1.0);\n  let wp = vec4<f32>(wpBase.x, wpBase.y + worldLift * die.worldCenterScale.w, wpBase.z, 1.0);\n  out.clipPos = scene.viewProj * wp;\n  out.worldPos = wp.xyz;\n  let m3 = mat3x3<f32>(die.model[0].xyz, die.model[1].xyz, die.model[2].xyz);\n  out.worldNormal = normalize(m3 * v.normal);\n  out.worldTangent = vec4<f32>(normalize(m3 * v.tangent.xyz), v.tangent.w);\n  out.localPos = v.pos;\n  out.localNormal = v.normal;\n  out.uv = v.uv;\n  out.edgeMask = v.edgeMask;\n  return out;\n}\n\nfn orcHash31(pIn: vec3<f32>) -> f32 {\n  var p = fract(pIn * 0.1031);\n  p = p + dot(p, p.yzx + vec3<f32>(33.33));\n  return fract((p.x + p.y) * p.z);\n}\n\nfn orcHash33(pIn: vec3<f32>) -> vec3<f32> {\n  var p = fract(pIn * vec3<f32>(0.1031, 0.1030, 0.0973));\n  p = p + dot(p, p.yxz + vec3<f32>(33.33));\n  return fract((p.xxy + p.yxx) * p.zyx);\n}\n\nfn orcNoise3(x: vec3<f32>) -> f32 {\n  let i = floor(x);\n  var f = fract(x);\n  f = f * f * (vec3<f32>(3.0) - 2.0 * f);\n  return mix(\n    mix(\n      mix(orcHash31(i + vec3<f32>(0.0, 0.0, 0.0)), orcHash31(i + vec3<f32>(1.0, 0.0, 0.0)), f.x),\n      mix(orcHash31(i + vec3<f32>(0.0, 1.0, 0.0)), orcHash31(i + vec3<f32>(1.0, 1.0, 0.0)), f.x),\n      f.y\n    ),\n    mix(\n      mix(orcHash31(i + vec3<f32>(0.0, 0.0, 1.0)), orcHash31(i + vec3<f32>(1.0, 0.0, 1.0)), f.x),\n      mix(orcHash31(i + vec3<f32>(0.0, 1.0, 1.0)), orcHash31(i + vec3<f32>(1.0, 1.0, 1.0)), f.x),\n      f.y\n    ),\n    f.z\n  );\n}\n\nfn orcFbm(pIn: vec3<f32>) -> f32 {\n  var p = pIn;\n  var v = 0.0;\n  var a = 0.54;\n  for (var i = 0; i < 3; i = i + 1) {\n    v = v + a * orcNoise3(p);\n    p = p * 2.08 + vec3<f32>(13.7, -7.3, 5.1);\n    a = a * 0.48;\n  }\n  return v;\n}\n\nfn orcFbm2(pIn: vec3<f32>) -> f32 {\n  let n0 = orcNoise3(pIn);\n  let n1 = orcNoise3(pIn * 2.08 + vec3<f32>(13.7, -7.3, 5.1));\n  return n0 * 0.66 + n1 * 0.34;\n}\n\n// Ultra-fast AAA analytical 3D Gyroid SDF (~6 ALU ops vs ~120 ALU ops for 3D value noise)\nfn orcGyroid3(p: vec3<f32>) -> f32 {\n  return dot(sin(p), cos(p.yzx));\n}\n\n// Smooth physically inspired optical thin-film spectral interference (turquoise -> orchid -> champagne -> violet)\nfn evalThinFilmIrid(cosTheta: f32, phase: f32) -> vec3<f32> {\n  let opd = 2.65 * clamp(cosTheta, 0.0, 1.0) + phase;\n  let spec = vec3<f32>(0.54, 0.52, 0.56) + vec3<f32>(0.46, 0.48, 0.44) * cos(6.2831853 * (vec3<f32>(opd) + vec3<f32>(0.02, 0.34, 0.67)));\n  return clamp(spec, vec3<f32>(0.0), vec3<f32>(1.0));\n}\n\n// Face-projected Gothic Rose Window & Leaded Quarry stained-glass evaluator (zero UV smearing!)\n// Returns vec4(leadMask, paneInner, paneColorId01, glassRipple)\nfn evalCathedralWindow(lp: vec3<f32>, ln: vec3<f32>, scale: f32) -> vec4<f32> {\n  let nUnit = normalize(ln + vec3<f32>(0.0001));\n  let upRef = select(vec3<f32>(0.0, 1.0, 0.0), vec3<f32>(1.0, 0.0, 0.0), abs(nUnit.y) > 0.85);\n  let fU = normalize(cross(upRef, nUnit));\n  let fV = cross(nUnit, fU);\n  let uv2 = vec2<f32>(dot(lp, fU), dot(lp, fV)) * clamp(scale * 0.28, 0.72, 1.45);\n  let r = length(uv2);\n  let ang = atan2(uv2.y, uv2.x);\n\n  // Concentric Gothic rose arches: central medallion (0.23), 6 inner lancet petals (0.50), 12 outer jewels (0.78)\n  let rArch1 = 0.23 + 0.016 * cos(ang * 6.0);\n  let rArch2 = 0.50 + 0.036 * abs(cos(ang * 3.0));\n  let rArch3 = 0.78 + 0.028 * abs(cos(ang * 6.0));\n\n  let dRing1 = abs(r - rArch1);\n  let dRing2 = abs(r - rArch2);\n  let dRing3 = abs(r - rArch3);\n  var dLead = min(dRing1, min(dRing2, dRing3));\n\n  var ringId = 0.0;\n  var sectorId = 0.0;\n\n  if (r < rArch1) {\n    ringId = 0.0;\n    sectorId = 0.0;\n  } else if (r < rArch2) {\n    ringId = 1.0;\n    let secN = 6.0;\n    let secW = 6.2831853 / secN;\n    let secIdx = floor((ang + 3.14159265) / secW);\n    sectorId = secIdx;\n    let localA = fract((ang + 3.14159265) / secW) - 0.5;\n    let dSpoke = r * abs(localA * secW);\n    dLead = min(dLead, dSpoke);\n  } else if (r < rArch3) {\n    ringId = 2.0;\n    let secN = 12.0;\n    let secW = 6.2831853 / secN;\n    let angOff = ang + 3.14159265 + secW * 0.5;\n    let secIdx = floor(angOff / secW);\n    sectorId = secIdx;\n    let localA = fract(angOff / secW) - 0.5;\n    let dSpoke = r * abs(localA * secW);\n    dLead = min(dLead, dSpoke);\n  } else {\n    ringId = 3.0;\n    let secN = 12.0;\n    let secW = 6.2831853 / secN;\n    let secIdx = floor((ang + 3.14159265) / secW);\n    sectorId = secIdx;\n    let localA = fract((ang + 3.14159265) / secW) - 0.5;\n    let dSpoke = r * abs(localA * secW);\n    dLead = min(dLead, dSpoke);\n  }\n\n  let leadW = 0.022;\n  let leadMask = 1.0 - smoothstep(leadW * 0.55, leadW * 1.45, dLead);\n  let paneInner = smoothstep(leadW * 1.2, 0.14, dLead);\n\n  // Stable face ID so adjacent polyhedron faces have distinct authentic rose color arrangements\n  let faceKey = floor(nUnit * 3.5 + vec3<f32>(0.5));\n  let paneH = orcHash31(vec3<f32>(ringId * 7.0 + sectorId * 1.37, faceKey.x * 3.1 + faceKey.y * 5.7, faceKey.z * 7.3 + ringId * 2.9));\n  let glassRipple = 0.72 + 0.28 * (orcGyroid3(lp * 14.5) * 0.34 + 0.5);\n  return vec4<f32>(leadMask, paneInner, paneH, glassRipple);\n}\n\nfn blackbody(h: f32) -> vec3<f32> {\n  let x = clamp(h, 0.0, 1.0);\n  let c0 = vec3<f32>(0.16, 0.015, 0.005);\n  let c1 = vec3<f32>(0.88, 0.09, 0.01);\n  let c2 = vec3<f32>(1.35, 0.44, 0.03);\n  let c3 = vec3<f32>(1.65, 1.42, 0.72);\n  let a = mix(c0, c1, smoothstep(0.0, 0.36, x));\n  let b = mix(a, c2, smoothstep(0.32, 0.72, x));\n  return mix(b, c3, smoothstep(0.68, 1.0, x));\n}\n\n// @HELPER_VORONOI_START\nfn orcVoronoi3(x: vec3<f32>) -> vec2<f32> {\n  let n = floor(x - vec3<f32>(0.5));\n  let f = x - n;\n  var md1 = 8.0;\n  var md2 = 8.0;\n  for (var k = 0; k <= 1; k = k + 1) {\n    for (var j = 0; j <= 1; j = j + 1) {\n      for (var i = 0; i <= 1; i = i + 1) {\n        let g = vec3<f32>(f32(i), f32(j), f32(k));\n        let o = vec3<f32>(0.16) + 0.68 * orcHash33(n + g);\n        let r = g + o - f;\n        let d = dot(r, r);\n        if (d < md1) {\n          md2 = md1;\n          md1 = d;\n        } else if (d < md2) {\n          md2 = d;\n        }\n      }\n    }\n  }\n  let d1 = sqrt(md1);\n  return vec2<f32>(d1, sqrt(md2) - d1);\n}\n// @HELPER_VORONOI_END\n\nfn sq(x: f32) -> f32 {\n  return x * x;\n}\n\nfn rot2(p: vec2<f32>, a: f32) -> vec2<f32> {\n  let c = cos(a);\n  let s = sin(a);\n  return vec2<f32>(p.x * c - p.y * s, p.x * s + p.y * c);\n}\n\nfn evalStudioEnv(rDir: vec3<f32>, rough: f32) -> vec3<f32> {\n  let d = normalize(rDir);\n  let up = clamp(d.y * 0.5 + 0.5, 0.0, 1.0);\n  // High-contrast studio lightroom horizon + bright overhead softboxes so mirror chrome / Liquid Mercury looks unmistakably metallic!\n  let horizonBand = smoothstep(-0.08, 0.05, d.y);\n  let groundDark = mix(vec3<f32>(0.025, 0.028, 0.036), vec3<f32>(0.09, 0.10, 0.13), clamp(d.y + 1.0, 0.0, 1.0));\n  let skyGrad = mix(vec3<f32>(0.16, 0.20, 0.27), vec3<f32>(0.42, 0.47, 0.56), pow(max(d.y, 0.0), 0.7));\n  var env = mix(groundDark, skyGrad, mix(horizonBand, up, rough));\n  // Crisp overhead rectangular studio softbox strip (essential for mirror reflections!)\n  let stripMask = smoothstep(0.52, 0.86, d.y) * (1.0 - smoothstep(0.15, 0.65, abs(d.x))) * (1.0 - smoothstep(0.20, 0.75, abs(d.z)));\n  env = env + vec3<f32>(1.65, 1.62, 1.56) * stripMask * mix(1.0, 0.18, rough);\n  // Secondary cool side studio window reflection\n  let sideWin = smoothstep(0.55, 0.85, -d.x) * (1.0 - smoothstep(0.08, 0.45, abs(d.y - 0.30)));\n  env = env + vec3<f32>(0.82, 0.96, 1.25) * sideWin * mix(0.85, 0.16, rough);\n  let sharpness = mix(36.0, 2.2, rough * rough);\n  let keyDir = normalize(vec3<f32>(0.42, 0.82, 0.38));\n  let keySpec = pow(max(dot(d, keyDir), 0.0), sharpness);\n  env = env + vec3<f32>(1.45, 1.34, 1.18) * keySpec * mix(1.0, 0.22, rough);\n  let rimDir = normalize(vec3<f32>(-0.68, 0.48, -0.55));\n  let rimSpec = pow(max(dot(d, rimDir), 0.0), sharpness * 0.75);\n  env = env + vec3<f32>(0.58, 0.78, 1.15) * rimSpec * mix(0.80, 0.20, rough);\n  let bounceDir = normalize(vec3<f32>(0.55, 0.25, -0.78));\n  let bounceSpec = pow(max(dot(d, bounceDir), 0.0), sharpness * 0.6);\n  env = env + vec3<f32>(0.76, 0.60, 0.42) * bounceSpec * mix(0.45, 0.14, rough);\n  return env;\n}\n\n// Procedural backdrop seen refracted THROUGH transparent glass dice (ultra-fast analytical velvet + constellation)\nfn sampleRefractedBackdrop(exitWorld: vec3<f32>, refrWorld: vec3<f32>) -> vec3<f32> {\n  if (refrWorld.y < -0.025) {\n    let tHit = max(0.0, -exitWorld.y / refrWorld.y);\n    let p = exitWorld.xz + refrWorld.xz * min(tHit, 18.0);\n    let r = length(p);\n    let grain = 0.5 + 0.25 * sin(p.x * 22.0 + sin(p.y * 19.0)) + 0.25 * cos(p.y * 24.0 - cos(p.x * 17.0));\n    var velvet = mix(vec3<f32>(0.115, 0.036, 0.148), vec3<f32>(0.048, 0.014, 0.068), smoothstep(0.6, 5.8, r));\n    velvet = velvet * (0.88 + 0.24 * grain);\n    let ring1 = 1.0 - smoothstep(0.03, 0.09, abs(r - 2.35));\n    let ring2 = 1.0 - smoothstep(0.03, 0.09, abs(r - 3.65));\n    let ang = atan2(p.y, p.x);\n    let spoke = (1.0 - smoothstep(0.012, 0.036, abs(sin(ang * 3.0)))) * smoothstep(1.2, 1.6, r) * (1.0 - smoothstep(4.6, 5.1, r));\n    let starlight = max(max(ring1, ring2), spoke * 0.55);\n    velvet = mix(velvet, vec3<f32>(0.58, 0.48, 0.72), starlight * 0.42);\n    let wallCol = vec3<f32>(0.035, 0.028, 0.042) * (0.88 + 0.24 * sin(r * 12.0));\n    return mix(velvet, wallCol, smoothstep(5.4, 6.2, r));\n  }\n  return evalStudioEnv(refrWorld, 0.14) * 0.62;\n}\n\nstruct VolumetricResult {\n  radiance: vec3<f32>,\n  shellMix: f32, // 0 = opaque surface, 1 = full optical glass showing volumetric interior\n};\n\n// @HELPER_MAGMA_START\n// Sparse tectonic volcanic basalt fissures (~85% dark matte basalt rock, restrained deep cracks)\nfn evalMagmaBasalt(lp: vec3<f32>, scale: f32, t: f32) -> vec2<f32> {\n  let w = vec3<f32>(\n    orcFbm2(lp * 1.9 + vec3<f32>(1.3, 4.7, 2.9)),\n    orcFbm2(lp * 1.9 + vec3<f32>(8.2, 1.9, 5.1)),\n    orcFbm2(lp * 1.9 + vec3<f32>(3.7, 6.4, 9.2))\n  ) - vec3<f32>(0.5);\n  let p = lp * (scale * 0.64) + w * 0.62 + vec3<f32>(0.0, t * 0.012, 0.0);\n  let v1 = orcVoronoi3(p);\n  // Modulate fissure visibility so large solid basalt plates remain unbroken (no over-the-top glowing net!)\n  let plateGate = smoothstep(0.24, 0.66, orcFbm2(lp * 2.1 + vec3<f32>(2.4, -3.1, 1.7)));\n  let crackDist = mix(v1.y + 0.12, v1.y, plateGate);\n  return vec2<f32>(v1.x, crackDist);\n}\n// @HELPER_MAGMA_END\n\n// @HELPER_WOOD_START\n// Seamless 3D gnarled dark-oak heartwood rings + organic elongated Voronoi blight splits (ZERO periodic UV seams!)\nfn evalWoodGrain(lp: vec3<f32>, ln: vec3<f32>, scale: f32) -> vec3<f32> {\n  let warp = vec3<f32>(\n    orcFbm2(lp * 2.1 + vec3<f32>(1.4, -2.3, 0.8)) - 0.5,\n    orcFbm2(lp * 1.6 + vec3<f32>(-3.1, 1.7, 2.5)) - 0.5,\n    orcFbm2(lp * 2.1 + vec3<f32>(2.8, 0.9, -1.9)) - 0.5\n  );\n  // Continuous 3D concentric timber rings warped organically around tilted heartwood axis\n  let q = lp + warp * 0.42;\n  let ringR = length(vec2<f32>(q.x + 0.18 * q.y, q.z - 0.14 * q.y)) * (scale * 3.8);\n  let rings = 0.5 + 0.5 * sin(ringR + orcFbm2(q * 3.2) * 3.8);\n  let fineFiber = orcNoise3(vec3<f32>(q.x * 20.0, q.y * 4.5, q.z * 20.0));\n  // Organic elongated 3D Voronoi bark fissures (continuous across every face & bevel!)\n  let fissureP = vec3<f32>(q.x * 2.8, q.y * 1.15, q.z * 2.8) * (scale * 0.48);\n  let vor = orcVoronoi3(fissureP);\n  let blightGate = smoothstep(0.36, 0.72, orcFbm2(lp * 2.4 + vec3<f32>(3.1, -1.2, 2.4)));\n  let crack = (1.0 - smoothstep(0.014, 0.088, vor.y)) * blightGate;\n  return vec3<f32>(rings, fineFiber, crack);\n}\n// @HELPER_WOOD_END\n\n// @HELPER_FUNGAL_START\n// Bold Forest Fungal: mossy dark forest bark + lush emerald moss + glowing turquoise toadstool caps & cyan mycelium\nfn evalFungalSurface(lp: vec3<f32>, ln: vec3<f32>, scale: f32) -> vec4<f32> {\n  // 3D Voronoi mushroom cap clusters — completely seamless across edges & faces!\n  let capVor = orcVoronoi3(lp * (scale * 0.92) + vec3<f32>(1.3, -0.7, 2.1));\n  let capZone = smoothstep(0.38, 0.66, orcFbm2(lp * 2.6 + vec3<f32>(-2.1, 1.4, 0.9)));\n  // Bold domed glowing turquoise mushroom caps with darker rim collar\n  let capBody = (1.0 - smoothstep(0.14, 0.34, capVor.x)) * capZone;\n  let capSpot = (1.0 - smoothstep(0.03, 0.11, orcVoronoi3(lp * (scale * 3.4)).x)) * capBody;\n  let gills = smoothstep(0.28, 0.38, capVor.x) * (1.0 - smoothstep(0.38, 0.48, capVor.x)) * capZone;\n  // Lush velvety forest moss patches\n  let moss = smoothstep(0.40, 0.68, orcFbm2(lp * 3.6 + vec3<f32>(3.2, -1.5, 2.7))) * (1.0 - capBody * 0.85);\n  // Luminous cyan mycelium web creeping through the dark bark\n  let mycVor = orcVoronoi3(lp * (scale * 1.25));\n  let myc = (1.0 - smoothstep(0.010, 0.052, mycVor.y)) * smoothstep(0.34, 0.68, orcFbm2(lp * 2.8)) * (1.0 - capBody * 0.6);\n  return vec4<f32>(capBody, gills + capSpot * 0.5, moss, myc);\n}\n// @HELPER_FUNGAL_END\n\n// @VOL_SECTION_START\n// Minimum squared distance from a 3D ray (ro + rd * t, t >= 0) to a 3D line segment [a, b]\nfn raySegDistSq(ro: vec3<f32>, rd: vec3<f32>, a: vec3<f32>, b: vec3<f32>) -> f32 {\n  let ab = b - a;\n  let w0 = ro - a;\n  let cB = dot(rd, ab);\n  let cC = dot(ab, ab);\n  let cD = dot(rd, w0);\n  let cE = dot(ab, w0);\n  let denom = max(cC - cB * cB, 0.0001);\n  let sc = clamp((cB * cE - cC * cD) / denom, 0.0, 2.5);\n  let tc = clamp((cB * sc + cE) / max(cC, 0.0001), 0.0, 1.0);\n  let diff = w0 + rd * sc - ab * tc;\n  return dot(diff, diff);\n}\n\n// Exact analytical 2D watchmaker gear evaluator: returns vec2(alphaMask, bevelMetallicShade)\nfn evalClockGear2D(uv: vec2<f32>, rOuter: f32, rInner: f32, rHub: f32, teethCount: f32, spokeCount: f32, angleOff: f32) -> vec2<f32> {\n  let r = length(uv);\n  let a = atan2(uv.y, uv.x) + angleOff;\n  // Crisp involute-like trapezoidal gear teeth\n  let toothWave = smoothstep(0.08, 0.42, sin(a * teethCount));\n  let toothR = rOuter + toothWave * (rOuter * 0.145);\n  let outerMask = 1.0 - smoothstep(toothR - 0.008, toothR + 0.008, r);\n  let rimRing = smoothstep(rInner - 0.008, rInner + 0.008, r);\n  let hubMask = 1.0 - smoothstep(rHub - 0.008, rHub + 0.008, r);\n  let spokeMask = smoothstep(0.76, 0.92, abs(cos(a * spokeCount * 0.5))) * (1.0 - smoothstep(rInner + 0.01, rInner + 0.02, r));\n  let body = outerMask * max(rimRing, max(hubMask, spokeMask));\n  // Radial circular-brushed watchmaking bevel shading\n  let radialBrush = 0.72 + 0.28 * sin(r * 78.0 + a * 2.0);\n  let bevel = 0.55 + 0.45 * smoothstep(rInner * 0.85, rOuter, r);\n  return vec2<f32>(body, radialBrush * bevel);\n}\n\nfn evalVolumetricInterior(\n  mode: i32,\n  layerId: i32,\n  clarity: f32,\n  fillLevel: f32,\n  agitation: f32,\n  lp: vec3<f32>,\n  localN: vec3<f32>,\n  worldPos: vec3<f32>,\n  geoN: vec3<f32>,\n  V: vec3<f32>,\n  m3: mat3x3<f32>,\n  gravUpIn: vec3<f32>,\n  sloshPhase: f32,\n  viscosityIn: f32,\n  ior: f32,\n  seed: f32,\n  t: f32,\n  edgeMask: f32,\n  tint: vec3<f32>,\n  accent: vec3<f32>,\n  glow: vec3<f32>,\n  intensity: f32,\n  qualityTier: i32\n) -> VolumetricResult {\n  var out: VolumetricResult;\n  out.radiance = vec3<f32>(0.0);\n  out.shellMix = 0.0;\n  if (mode <= 0 || clarity <= 0.02) {\n    return out;\n  }\n\n  let gravUp = normalize(gravUpIn + vec3<f32>(0.0, 0.0001, 0.0));\n  let visc = clamp(viscosityIn, 0.08, 0.98);\n  let camDist = length(scene.cameraPosTime.xyz - worldPos);\n  let baseSteps = select(select(4i, 7i, qualityTier == 1i), 11i, qualityTier >= 2i);\n  let distCap = select(select(11i, 6i, camDist > 9.5), 4i, camDist > 15.5);\n  let steps = min(baseSteps, distCap);\n  let invSteps = 1.0 / (f32(steps) + 0.5);\n\n  // Transform world view vector & world +Z into local die coordinates via transpose of rotation part of m3\n  let vLoc = normalize(vec3<f32>(dot(m3[0], V), dot(m3[1], V), dot(m3[2], V)));\n  let worldZLoc = normalize(vec3<f32>(m3[0].z, m3[1].z, m3[2].z) + vec3<f32>(0.0, 0.0, 0.0001));\n  var rdLoc = refract(-vLoc, localN, 1.0 / max(ior, 1.02));\n  if (dot(rdLoc, rdLoc) < 0.001) {\n    rdLoc = reflect(-vLoc, localN);\n  }\n  rdLoc = normalize(rdLoc);\n\n  var refrWorld = refract(-V, geoN, 1.0 / max(ior, 1.02));\n  if (dot(refrWorld, refrWorld) < 0.001) {\n    refrWorld = reflect(-V, geoN);\n  }\n  refrWorld = normalize(refrWorld);\n\n  let chordLen = clamp(-2.0 * dot(lp, rdLoc), 0.34, 1.95);\n  let exitWorld = worldPos + refrWorld * (chordLen * max(die.worldCenterScale.w, 0.5));\n  let bgCol = sampleRefractedBackdrop(exitWorld, refrWorld);\n  let fres = pow(1.0 - clamp(abs(dot(geoN, V)), 0.0, 1.0), 3.4);\n\n  let backGlassSpec = evalStudioEnv(reflect(refrWorld, -geoN), 0.06) * (0.08 + edgeMask * 0.16);\n  let chromaEdge = vec3<f32>(0.94, 0.97, 1.06) * (fres * 0.34 + smoothstep(0.68, 1.0, edgeMask) * 0.24);\n\n  // @VOL_BODY_START\n  if (mode == 1) {\n    // 1. CONTINUOUS-PHASE VISCOUS LIQUID CORE (World-XZ wave coords: zero 90-deg basis flips!)\n    let wFreq = mix(6.8, 2.3, visc);\n    let wAmp = (0.010 + min(agitation, 1.0) * 0.036) * mix(1.20, 0.30, visc);\n    let level = clamp(fillLevel, -0.58, 0.62);\n\n    // Subtle capillary rise near inner glass wall (thicker domed meniscus for high viscosity)\n    let rEntry = clamp(length(lp), 0.0, 1.15);\n    let capRise = smoothstep(0.45, 0.98, rEntry) * mix(0.022, 0.068, visc);\n    let p0w = m3 * lp;\n    let w0 = sin(p0w.x * wFreq + sloshPhase + seed) * cos(p0w.z * (wFreq * 0.92) - sloshPhase * 0.78 + seed * 0.7) * wAmp;\n    let hEntry = dot(lp, gravUp) - (level + w0 + capRise);\n\n    var liqAccum = vec3<f32>(0.0);\n    var liqDepth = 0.0;\n    var hitSurface = 0.0;\n    var surfHitPos = lp;\n    var bubbleGlow = 0.0;\n    var prevH = hEntry;\n    let stepLen = chordLen * invSteps;\n\n    // Viscosity-driven bubble size & buoyancy speed\n    let bScale = mix(6.8, 3.1, visc);\n    let bSpeed = mix(0.75, 0.12, visc);\n    let bRad = mix(0.11, 0.24, visc);\n\n    for (var i = 1; i <= steps; i = i + 1) {\n      let s = (f32(i) * invSteps) * chordLen;\n      let p = lp + rdLoc * s;\n      let pw = m3 * p;\n      let w = sin(pw.x * wFreq + sloshPhase + seed) * cos(pw.z * (wFreq * 0.92) - sloshPhase * 0.78 + seed * 0.7) * wAmp;\n      let h = dot(p, gravUp) - (level + w);\n\n      if (prevH > 0.0 && h <= 0.0 && hitSurface < 0.5) {\n        hitSurface = 1.0;\n        surfHitPos = p;\n      }\n\n      if (h < 0.0) {\n        liqDepth = liqDepth + stepLen;\n        let swirl = orcFbm2(p * mix(3.4, 2.2, visc) - gravUp * (sloshPhase * 0.14) + vec3<f32>(seed));\n        var bVorX = 1.0;\n        if (qualityTier > 0i || (i & 1i) == 1i) {\n          let bSpace = p * bScale - gravUp * (t * bSpeed + seed * 2.7);\n          let bVor = orcVoronoi3(bSpace);\n          bVorX = bVor.x;\n          let bubble = (1.0 - smoothstep(bRad * 0.35, bRad, bVorX)) * (0.45 + 0.45 * min(agitation + 0.35, 1.0));\n          bubbleGlow = bubbleGlow + bubble * stepLen * mix(1.6, 1.05, visc) * select(1.65, 1.0, qualityTier > 0i);\n        }\n        if (layerId == 12) {\n          // Necrotic Ooze: crystal-clear translucent deep-emerald ichor with swirling dark bile veins & pale jade bubbles!\n          let bile = select(swirl, orcFbm2(p * 4.2 + vec3<f32>(sin(t * 0.45), -t * 0.22, cos(t * 0.38))), qualityTier > 0i);\n          let tendril = smoothstep(0.34, 0.76, bile);\n          let sporeCore = 1.0 - smoothstep(0.04, 0.13, bVorX);\n          let deepEmerald = mix(vec3<f32>(0.012, 0.085, 0.045), vec3<f32>(0.08, 0.52, 0.24), tendril);\n          let necroLit = mix(deepEmerald, glow * 1.15, sporeCore * 0.65 + smoothstep(0.64, 0.92, swirl) * 0.42);\n          liqAccum = liqAccum + necroLit * stepLen;\n        } else {\n          let deepCol = mix(accent * 0.42, tint * 1.15, smoothstep(0.18, 0.82, swirl));\n          let coreLit = mix(deepCol, glow * 1.18, smoothstep(0.62, 0.94, swirl) * 0.42);\n          liqAccum = liqAccum + coreLit * stepLen;\n        }\n      }\n      prevH = h;\n    }\n\n    // Rich Beer-Lambert optical absorption (Necrotic Ooze stays vividly translucent emerald even looking straight down!)\n    let avgLiq = liqAccum / max(liqDepth, 0.001);\n    let absorb = select(vec3<f32>(3.4) - clamp(tint, vec3<f32>(0.02), vec3<f32>(0.92)) * 2.7, vec3<f32>(2.4, 0.95, 2.8), layerId == 12);\n    let liqTrans = exp(-liqDepth * absorb);\n    var col = bgCol * liqTrans;\n\n    let volScatter = avgLiq * (0.78 + 0.30 * intensity) * (1.0 - exp(-liqDepth * select(2.2, 1.55, layerId == 12)));\n    col = col + volScatter;\n    let bubTint = select(mix(glow * 1.25, vec3<f32>(1.0, 0.95, 0.92), 0.38), vec3<f32>(0.58, 1.0, 0.72), layerId == 12);\n    col = col + bubTint * min(bubbleGlow, 0.85) * select(0.52, 0.62, layerId == 12);\n\n    if (hitSurface > 0.5) {\n      let spw = m3 * surfHitPos;\n      let dWdx = cos(spw.x * wFreq + sloshPhase + seed) * wFreq * wAmp;\n      let dWdz = -sin(spw.z * (wFreq * 0.92) - sloshPhase * 0.78 + seed * 0.7) * (wFreq * 0.92) * wAmp;\n      let surfNWorld = normalize(normalize(m3 * gravUp) - vec3<f32>(dWdx, 0.0, dWdz));\n      let keyL = normalize(vec3<f32>(5.0, 11.5, 6.0));\n      let H = normalize(V + keyL);\n      let liqSpec = pow(max(dot(surfNWorld, H), 0.0), mix(72.0, 28.0, visc));\n      let surfFres = pow(1.0 - clamp(abs(dot(surfNWorld, V)), 0.0, 1.0), 3.0);\n      let surfEnv = evalStudioEnv(reflect(-V, surfNWorld), mix(0.08, 0.16, visc));\n      let oilSheen = select(mix(tint, glow, 0.36), mix(vec3<f32>(0.06, 0.44, 0.22), vec3<f32>(0.42, 0.95, 0.58), surfFres), layerId == 12);\n      col = col + oilSheen * (0.26 + surfFres * 0.58) + surfEnv * (0.18 + surfFres * 0.42) + vec3<f32>(1.25, 1.22, 1.15) * liqSpec * 0.85;\n    }\n\n    // Crisp capillary meniscus line hugging the glass wall\n    let mWidth = mix(0.055, 0.105, visc);\n    let meniscus = 1.0 - smoothstep(0.008, mWidth, abs(hEntry));\n    col = col + mix(glow * 1.15, vec3<f32>(0.96, 0.94, 0.90), 0.28) * meniscus * select(0.48 + 0.28 * intensity, 0.52 + 0.30 * intensity, layerId == 12);\n\n    let airMask = smoothstep(-0.02, 0.06, hEntry);\n    col = col + backGlassSpec * (0.48 + 0.62 * airMask) + chromaEdge * mix(vec3<f32>(0.92, 0.96, 1.0), glow, 0.22) * 0.36;\n\n    out.radiance = col;\n    out.shellMix = clarity;\n    return out;\n  }\n\n  if (mode == 2) {\n    // 2. ULTRA-FAST VOLUMETRIC GAS / SPECTRAL DAGGER / ETHEREAL WISP / LIVING UMBRAL SHADOW / BLACK DICE\n    // Powered by analytical 3D Gyroid SDF + 1-tap cell sparks (15x-20x faster than Voronoi/FBM raymarching!)\n    let isBlackDice = layerId == 37;\n    let isShadowVfx = layerId == 7;\n    let isEthereal = layerId == 52;\n    let isSpectralDagger = layerId == 6;\n    let swirlSpeed = select(0.38, 0.24, isShadowVfx || isBlackDice || isEthereal);\n    let gasSteps = select(steps, min(steps, 6i), isSpectralDagger);\n    let invGas = 1.0 / (f32(gasSteps) + 0.5);\n    var accum = vec3<f32>(0.0);\n    var trans = 1.0;\n    let densityBoost = 0.84 + fillLevel * 0.58;\n\n    for (var i = 1; i <= gasSteps; i = i + 1) {\n      let frac = f32(i) * invGas;\n      let p = lp + rdLoc * (frac * chordLen);\n      let r = length(p);\n      let contain = 1.0 - smoothstep(0.28, 0.96, r);\n      let ang = t * swirlSpeed + r * 2.0 + seed;\n      let qxz = rot2(p.xz, ang);\n      let q = vec3<f32>(qxz.x, p.y - t * 0.12, qxz.y);\n      let g1 = orcGyroid3(q * 3.4 + vec3<f32>(0.0, t * 0.16, seed)) * 0.33 + 0.5;\n      let g2 = orcGyroid3(q * 6.2 - vec3<f32>(t * 0.22, -t * 0.14, g1 * 1.4)) * 0.33 + 0.5;\n      let wisp = smoothstep(0.30, 0.80, g1 * 0.60 + g2 * 0.40) * contain;\n\n      if (isBlackDice) {\n        let dStep = wisp * (4.6 * invGas) * densityBoost;\n        let smokeShade = mix(vec3<f32>(0.004, 0.005, 0.008), vec3<f32>(0.09, 0.10, 0.14), smoothstep(0.54, 0.88, g2) * fres);\n        accum = accum + trans * smokeShade * dStep * (0.7 + 0.3 * intensity);\n        trans = trans * exp(-dStep * 2.8);\n      } else if (isShadowVfx) {\n        // LIVING UMBRAL SHADOW — Light-devouring abyssal pitch-black ink tendrils & negative-light absorption!\n        let warpP = q * 3.8 + vec3<f32>(g1 - 0.5, g2 - 0.5, (g1 - g2) * 0.7) * 1.85;\n        let inkField = orcGyroid3(warpP - vec3<f32>(0.0, t * 0.28, 0.0)) * 0.33 + 0.5;\n        let tendril = (1.0 - smoothstep(0.05, 0.28, abs(inkField - 0.50))) * contain;\n        let umbraBillow = smoothstep(0.32, 0.78, inkField * 0.65 + g2 * 0.35) * contain;\n        let plume = max(tendril * 0.96, umbraBillow * 0.78);\n        let dStep = plume * (6.2 * invGas) * densityBoost;\n        // Creeping pitch-black core with only whisper-subtle smoky charcoal contour\n        let edgeWhisper = smoothstep(0.45, 0.78, tendril) * (1.0 - smoothstep(0.78, 0.98, tendril));\n        let umbraCol = mix(vec3<f32>(0.0015, 0.0015, 0.003), vec3<f32>(0.055, 0.058, 0.088), edgeWhisper * (0.35 + fres * 0.55));\n        accum = accum + trans * umbraCol * dStep * (0.65 + 0.25 * intensity);\n        trans = trans * exp(-dStep * 3.8);\n      } else if (isEthereal) {\n        // ETHEREAL — Beloved billowing backlit indigo-silver spirit smoke + drifting astral ash motes!\n        let warpP = q * 3.6 + vec3<f32>(g1 - 0.5, g2 - 0.5, (g1 - g2) * 0.65) * 1.65;\n        let warpf = orcGyroid3(warpP - vec3<f32>(0.0, t * 0.24, 0.0)) * 0.33 + 0.5;\n        let ribbon = 1.0 - smoothstep(0.06, 0.34, abs(warpf - 0.50));\n        let billow = smoothstep(0.32, 0.78, warpf * 0.62 + g2 * 0.42) * contain;\n        let plume = max(ribbon * 0.92, billow * 0.68) * contain;\n        let edgeSheen = smoothstep(0.32, 0.72, ribbon) * (1.0 - smoothstep(0.72, 0.96, ribbon));\n        // 1-tap fast cell ash mote (27x faster than Voronoi3)\n        let ashCell = q * 6.2 - vec3<f32>(0.0, t * 0.36, 0.0) + vec3<f32>(seed);\n        let ashRnd = orcHash33(floor(ashCell));\n        let ashD = length(fract(ashCell) - (vec3<f32>(0.22) + ashRnd * 0.56));\n        let ash = (1.0 - smoothstep(0.03, 0.11, ashD)) * step(0.55, ashRnd.z) * contain * (0.55 + 0.45 * sin(t * 3.0 + ashRnd.x * 20.0));\n        let dStep = plume * (3.8 * invGas) * densityBoost;\n        let coreInk = vec3<f32>(0.012, 0.014, 0.024);\n        let rimSmoke = mix(vec3<f32>(0.42, 0.48, 0.64), glow * 1.15, 0.55);\n        let sCol = mix(coreInk, rimSmoke, clamp(edgeSheen * 1.15 + smoothstep(0.62, 0.90, billow) * 0.42, 0.0, 1.0));\n        accum = accum + trans * (sCol * dStep * (0.85 + 0.35 * intensity) + vec3<f32>(0.78, 0.84, 0.98) * ash * (2.6 * invGas));\n        trans = trans * exp(-dStep * 2.1);\n      } else if (isSpectralDagger) {\n        // SPECTRAL DAGGER — Ultra-fast analytical glowing phantom dagger silhouette + ectoplasm wisps (zero Voronoi!)\n        let dp = vec3<f32>(rot2(p.xz, t * 0.55 + seed).x, p.y, rot2(p.xz, t * 0.55 + seed).y);\n        let bladeTaper = clamp((0.46 - dp.y) * 0.24, 0.015, 0.15);\n        let bladeMask = (1.0 - smoothstep(bladeTaper * 0.55, bladeTaper * 1.45, abs(dp.x)))\n          * (1.0 - smoothstep(0.02, 0.075, abs(dp.z)))\n          * smoothstep(-0.22, -0.14, dp.y) * (1.0 - smoothstep(0.42, 0.50, dp.y));\n        let guardMask = (1.0 - smoothstep(0.14, 0.22, abs(dp.x)))\n          * (1.0 - smoothstep(0.025, 0.065, abs(dp.y + 0.18)))\n          * (1.0 - smoothstep(0.03, 0.08, abs(dp.z)));\n        let daggerCore = max(bladeMask, guardMask);\n        let dStep = (wisp * 2.6 + daggerCore * 5.2) * invGas * densityBoost;\n        let bladeCol = mix(vec3<f32>(0.24, 0.76, 0.92), vec3<f32>(0.88, 0.98, 1.0), smoothstep(0.2, 0.85, daggerCore));\n        let gasCol = mix(mix(accent * 0.7, tint * 0.85, g1), glow * 1.25, smoothstep(0.55, 0.90, g2) * 0.55);\n        let stepCol = mix(gasCol, bladeCol * 1.65, clamp(daggerCore * 1.35, 0.0, 1.0));\n        accum = accum + trans * stepCol * dStep * (0.85 + 0.30 * intensity);\n        trans = trans * exp(-dStep * 1.85);\n      } else {\n        // 1-tap fast stardust/spark cell hash (zero Voronoi3 loop!)\n        let spCell = q * 5.2 + vec3<f32>(seed * 2.0);\n        let spRnd = orcHash33(floor(spCell));\n        let spD = length(fract(spCell) - (vec3<f32>(0.20) + spRnd * 0.60));\n        let spark = (1.0 - smoothstep(0.035, 0.12, spD)) * step(0.62, spRnd.z) * contain * (0.5 + 0.5 * sin(t * 3.8 + spRnd.x * 24.0));\n        let dStep = wisp * (3.2 * invGas) * densityBoost;\n        let gasCol = mix(mix(accent * 0.8, tint, g1), glow * 1.35, smoothstep(0.58, 0.92, g2) * 0.68);\n        accum = accum + trans * (gasCol * dStep * (0.85 + 0.35 * intensity) + mix(glow, vec3<f32>(1.0), 0.5) * spark * (3.8 * invGas));\n        trans = trans * exp(-dStep * 1.9);\n      }\n      if (trans < 0.04) { break; }\n    }\n\n    if (isBlackDice) {\n      let eclipseRim = pow(fres, 2.6) * vec3<f32>(0.34, 0.38, 0.48) * (0.55 + 0.45 * intensity);\n      out.radiance = vec3<f32>(0.004, 0.005, 0.008) + bgCol * (trans * 0.10) + accum + eclipseRim;\n    } else if (isShadowVfx) {\n      // Pure umbral penumbra: absorbs ambient background down to near-zero with only a whisper of dark smoky charcoal rim\n      let penumbra = pow(fres, 3.4) * mix(vec3<f32>(0.07, 0.075, 0.11), glow * 0.38, 0.45) * (0.55 + 0.35 * intensity);\n      out.radiance = vec3<f32>(0.0015, 0.0015, 0.0025) + bgCol * (trans * 0.035) + accum + penumbra;\n    } else if (isEthereal) {\n      let smokeHalo = pow(fres, 1.65) * mix(vec3<f32>(0.34, 0.40, 0.56), glow, 0.55) * (0.52 + 0.32 * intensity);\n      out.radiance = vec3<f32>(0.010, 0.012, 0.022) + bgCol * (trans * 0.24) + accum + smokeHalo + backGlassSpec * 0.28;\n    } else if (isSpectralDagger) {\n      let steelRim = pow(fres, 1.35) * mix(tint, glow, 0.62) * 0.46;\n      out.radiance = vec3<f32>(0.012, 0.022, 0.030) + bgCol * (trans * 0.28) + accum + backGlassSpec * 0.38 + steelRim;\n    } else {\n      let rimMist = pow(fres, 0.95) * mix(tint, glow, 0.55) * 0.42;\n      out.radiance = bgCol * (trans * 0.55) + accum + backGlassSpec * 0.48 + rimMist + chromaEdge * 0.22;\n    }\n    out.shellMix = clarity;\n    return out;\n  }\n\n  if (mode == 3) {\n    // 3. SPHERE-TRACED FACETED AMETHYST CRYSTAL HEART & ANALYTIC ORBITING RUNIC RINGS\n    let pulse = 0.90 + 0.12 * sin(t * 2.4 + seed);\n    let spin = t * 0.65;\n    let coreSize = 0.25 + fillLevel * 0.10;\n    let lightDir = normalize(vec3<f32>(0.52, 0.80, 0.36));\n\n    // Exact 16-step SDF sphere trace onto the rotating octahedron crystal (zero stair-stepping!)\n    var hitDist = 100.0;\n    var hitCol = vec3<f32>(0.0);\n    var tTrace = 0.02;\n    var haloGlow = 0.0;\n    let baseTrace = select(select(7i, 11i, qualityTier == 1i), 16i, qualityTier >= 2i);\n    let traceSteps = min(baseTrace, select(16i, 9i, camDist > 11.0));\n    for (var i = 0; i < traceSteps; i = i + 1) {\n      if (tTrace > chordLen) { break; }\n      let p = lp + rdLoc * tTrace;\n      let c1 = rot2(p.xz, spin * 1.1 + seed);\n      let cp = vec3<f32>(c1.x, p.y, c1.y);\n      let c2 = rot2(cp.xy, spin * 0.55);\n      let q = vec3<f32>(c2.x, c2.y, cp.z);\n      let d = (abs(q.x) + abs(q.y) + abs(q.z)) * 0.57735 - coreSize * pulse;\n      haloGlow = max(haloGlow, exp(-max(d, 0.0) * 14.0));\n      if (d < 0.008) {\n        hitDist = tTrace;\n        // Analytical octahedron facet normal + jewel facet lighting (deep royal amethyst, never flat white!)\n        let octN = normalize(sign(q) + vec3<f32>(0.0001));\n        let l1 = rot2(lightDir.xz, spin * 1.1 + seed);\n        let l1p = vec3<f32>(l1.x, lightDir.y, l1.y);\n        let l2 = rot2(l1p.xy, spin * 0.55);\n        let lRot = normalize(vec3<f32>(l2.x, l2.y, l1p.z));\n        let v1 = rot2((-rdLoc).xz, spin * 1.1 + seed);\n        let v1p = vec3<f32>(v1.x, -rdLoc.y, v1.y);\n        let v2 = rot2(v1p.xy, spin * 0.55);\n        let vRot = normalize(vec3<f32>(v2.x, v2.y, v1p.z));\n\n        let ndl = max(dot(octN, lRot), 0.0);\n        let ndv = clamp(abs(dot(octN, vRot)), 0.0, 1.0);\n        let cFres = pow(1.0 - ndv, 2.2);\n        let H = normalize(lRot + vRot);\n        let spec = pow(max(dot(octN, H), 0.0), 42.0);\n        // Facet ridge edge highlight where two octants meet\n        let aq = abs(q);\n        let minAxis = min(aq.x, min(aq.y, aq.z));\n        let ridge = 1.0 - smoothstep(0.0, 0.055, minAxis);\n\n        let jewelBase = mix(accent * 0.32, tint * 1.05, 0.25 + 0.75 * ndl);\n        hitCol = jewelBase + glow * (cFres * 0.95 + ridge * 0.85) + vec3<f32>(0.96, 0.88, 1.0) * spec * 1.1;\n        break;\n      }\n      tTrace = tTrace + max(d * 0.88, 0.018);\n    }\n\n    // Exact analytic ray-plane intersections for 2 razor-sharp counter-rotating runic rings!\n    var ringCol = vec3<f32>(0.0);\n    let r1N = normalize(vec3<f32>(sin(0.56 + spin * 0.32) * 0.45, cos(0.56 + spin * 0.32), sin(0.56 + spin * 0.32) * 0.88));\n    let denom1 = dot(rdLoc, r1N);\n    if (abs(denom1) > 0.02) {\n      let tr1 = -dot(lp, r1N) / denom1;\n      if (tr1 > 0.02 && tr1 < chordLen) {\n        let p1 = lp + rdLoc * tr1;\n        let rad1 = length(p1);\n        let band1 = exp(-sq((rad1 - 0.50) / 0.018));\n        let ang1 = atan2(p1.z, p1.x) + t * 2.0;\n        let glyph1 = 0.45 + 0.55 * smoothstep(-0.2, 0.6, sin(ang1 * 12.0));\n        let occ1 = select(1.0, 0.22, tr1 > hitDist);\n        ringCol = ringCol + mix(glow, vec3<f32>(1.0, 0.82, 1.0), 0.38) * band1 * glyph1 * 1.35 * occ1;\n      }\n    }\n\n    let r2N = normalize(vec3<f32>(cos(-0.82 - spin * 0.44), sin(-0.82 - spin * 0.44) * 0.85, 0.45));\n    let denom2 = dot(rdLoc, r2N);\n    if (abs(denom2) > 0.02) {\n      let tr2 = -dot(lp, r2N) / denom2;\n      if (tr2 > 0.02 && tr2 < chordLen) {\n        let p2 = lp + rdLoc * tr2;\n        let rad2 = length(p2);\n        let band2 = exp(-sq((rad2 - 0.58) / 0.016));\n        let ang2 = atan2(p2.y, p2.x) - t * 2.4;\n        let glyph2 = 0.45 + 0.55 * smoothstep(-0.2, 0.6, sin(ang2 * 14.0));\n        let occ2 = select(1.0, 0.22, tr2 > hitDist);\n        ringCol = ringCol + mix(glow, vec3<f32>(0.78, 0.55, 1.0), 0.35) * band2 * glyph2 * 1.15 * occ2;\n      }\n    }\n\n    // Deep dark royal amethyst chamber so faceted crystal & white numerals stay razor readable!\n    let chamber = mix(bgCol * (vec3<f32>(0.12) + tint * 0.42), accent * 0.45, 0.62);\n    let crystalLayer = select(chamber + glow * haloGlow * 0.32, hitCol, hitDist < 90.0);\n    out.radiance = crystalLayer + ringCol * (0.75 + 0.25 * intensity) + backGlassSpec * 0.45 + chromaEdge * mix(glow, vec3<f32>(0.82, 0.65, 1.0), 0.45) * 0.32;\n    out.shellMix = clarity;\n    return out;\n  }\n\n  if (mode == 4) {\n    // 4. HAUTE HORLOGERIE SWISS TOURBILLON (Standard Clockwork vs Dual-Depth Clockwork Atelier)\n    let isAtelier = layerId == 38;\n    let goldHi = select(vec3<f32>(1.04, 0.84, 0.36), vec3<f32>(1.12, 0.74, 0.44), isAtelier);\n    let goldLo = select(vec3<f32>(0.34, 0.22, 0.07), vec3<f32>(0.38, 0.18, 0.09), isAtelier);\n    let brassHi = vec3<f32>(0.98, 0.82, 0.38);\n    let brassLo = vec3<f32>(0.32, 0.22, 0.08);\n    let steelHi = vec3<f32>(0.80, 0.85, 0.92);\n    let steelLo = vec3<f32>(0.20, 0.23, 0.30);\n    let bluedHand = vec3<f32>(0.24, 0.56, 1.02);\n    let rubyJewel = vec3<f32>(1.65, 0.10, 0.24);\n\n    let watchFwd = vLoc;\n    let upRef = select(gravUp, worldZLoc, abs(dot(gravUp, watchFwd)) > 0.92);\n    let watchRight = normalize(cross(upRef, watchFwd));\n    let watchUp = cross(watchFwd, watchRight);\n\n    let tMain = max(0.02, -dot(lp, watchFwd) / min(dot(rdLoc, watchFwd), -0.05));\n    let pMain = lp + rdLoc * min(tMain, chordLen * 0.72);\n    let uv = vec2<f32>(dot(pMain, watchRight), dot(pMain, watchUp));\n    let r = length(uv);\n    let a = atan2(uv.y, uv.x);\n\n    // Dial base: obsidian guilloche for standard, royal midnight-blue sunburst guilloche for Clockwork Atelier\n    let guilloche = 0.84 + 0.16 * sin(r * 62.0) * cos(a * 12.0);\n    var col = select(vec3<f32>(0.022, 0.024, 0.032), vec3<f32>(0.018, 0.032, 0.072), isAtelier) * guilloche;\n\n    if (isAtelier) {\n      // Deep parallax rear gear train at z = -0.14 (two cleanly meshing counter-rotating escapement wheels!)\n      let tDeep = max(0.02, (-0.14 - dot(lp, watchFwd)) / min(dot(rdLoc, watchFwd), -0.05));\n      let pDeep = lp + rdLoc * min(tDeep, chordLen * 0.88);\n      let uvD = vec2<f32>(dot(pDeep, watchRight), dot(pDeep, watchUp));\n      let gDrive = evalClockGear2D(uvD - vec2<f32>(-0.22, -0.18), 0.24, 0.175, 0.055, 16.0, 5.0, t * 0.85 + seed);\n      let gEscape = evalClockGear2D(uvD - vec2<f32>(0.21, 0.16), 0.20, 0.145, 0.050, 14.0, 4.0, -t * 0.98 + seed * 1.3);\n      col = mix(col, mix(brassLo, brassHi, 0.30 + 0.70 * gDrive.y) * 0.82, gDrive.x * 0.95);\n      col = mix(col, mix(steelLo, steelHi, 0.32 + 0.68 * gEscape.y) * 0.86, gEscape.x * 0.95);\n      // Secondary crimson jewel bearings on rear gears\n      let j1 = 1.0 - smoothstep(0.024, 0.030, length(uvD - vec2<f32>(-0.22, -0.18)));\n      let j2 = 1.0 - smoothstep(0.022, 0.028, length(uvD - vec2<f32>(0.21, 0.16)));\n      col = mix(col, rubyJewel * 0.95, max(j1, j2));\n    }\n\n    // 1. Subtle outer minute chapter track ticks + crisp golden chapter ring\n    let tickBand = smoothstep(0.42, 0.44, r) * (1.0 - smoothstep(0.49, 0.51, r));\n    let tickMark = smoothstep(0.86, 0.96, abs(cos(a * 12.0)));\n    col = mix(col, goldHi * 0.78, tickBand * tickMark * 0.88);\n    if (isAtelier) {\n      let chapRing = 1.0 - smoothstep(0.005, 0.013, abs(r - 0.415));\n      col = mix(col, goldHi * 0.85, chapRing * 0.72);\n    }\n\n    // 2. Hero reciprocating tourbillon balance wheel\n    let oscAngle = sin(t * 3.4 + seed) * 1.15;\n    let gBal = evalClockGear2D(uv, select(0.34, 0.31, isAtelier), select(0.265, 0.245, isAtelier), 0.072, 20.0, select(4.0, 3.0, isAtelier), oscAngle);\n    col = mix(col, mix(goldLo, goldHi, 0.35 + 0.65 * gBal.y), gBal.x);\n\n    // 3. Delicate concentric blued hairspring coil around hub\n    let springR = r - 0.10 - fract((a + oscAngle * 0.35) / 6.28318) * 0.032;\n    let hairspring = exp(-abs(sin(springR * 96.0)) * 9.0) * smoothstep(0.085, 0.105, r) * (1.0 - smoothstep(0.21, 0.23, r));\n    col = mix(col, bluedHand * 0.95, hairspring * 0.58);\n\n    // 4. Sleek satin-steel horizontal escapement bridge + 2 golden chaton screws\n    let bridgeH = 0.030 + 0.020 * exp(-uv.x * uv.x * 24.0);\n    let bridgeMask = (1.0 - smoothstep(bridgeH - 0.006, bridgeH + 0.006, abs(uv.y))) * (1.0 - smoothstep(0.41, 0.43, abs(uv.x)));\n    let bridgeShade = 0.45 + 0.55 * smoothstep(-bridgeH, bridgeH, uv.y);\n    col = mix(col, mix(steelLo, steelHi, bridgeShade), bridgeMask * 0.92);\n    let screwL = 1.0 - smoothstep(0.022, 0.028, length(uv - vec2<f32>(-0.34, 0.0)));\n    let screwR = 1.0 - smoothstep(0.022, 0.028, length(uv - vec2<f32>(0.34, 0.0)));\n    col = mix(col, goldHi, max(screwL, screwR));\n\n    // 5. Crisp ticking blued-steel sweep second hand\n    let tickStep = floor(t * 2.0 + seed) * 0.261799;\n    let hUv = rot2(uv, -tickStep);\n    let handMask = (1.0 - smoothstep(0.007, 0.012, abs(hUv.x))) * smoothstep(-0.08, -0.06, hUv.y) * (1.0 - smoothstep(0.38, 0.40, hUv.y));\n    col = mix(col, bluedHand * 1.25, handMask);\n\n    // 6. Central faceted crimson ruby pivot jewel\n    let jewelMask = 1.0 - smoothstep(0.048, 0.056, r);\n    let jewelGlint = 0.65 + 0.65 * (1.0 - smoothstep(0.005, 0.04, length(uv - vec2<f32>(0.014, 0.016))));\n    col = mix(col, rubyJewel * jewelGlint, jewelMask);\n\n    let frameMask = smoothstep(0.54, 0.76, edgeMask);\n    out.radiance = col + backGlassSpec * 0.16 + glow * fres * 0.10;\n    out.shellMix = clarity * (1.0 - frameMask);\n    return out;\n  }\n\n  if (mode == 5) {\n    // 5. ARCTIC GLACIAL ICE / OPALESCENT FIRE PRISM / ROSE QUARTZ PEARL (ZERO Voronoi fishnet!)\n    let isOpalCore = layerId == 19;\n    let isSakuraPearlCore = layerId == 55;\n    let iceSteps = min(steps, 6i);\n    let invIce = 1.0 / (f32(iceSteps) + 0.5);\n    var volAccum = vec3<f32>(0.0);\n    var volDensity = 0.0;\n\n    if (isOpalCore) {\n      // Milky Australian fire opal translucent silica depth + suspended floating rainbow diffraction clouds\n      for (var i = 1; i <= iceSteps; i = i + 1) {\n        let frac = f32(i) * invIce;\n        let p = lp + rdLoc * (frac * chordLen);\n        let gA = orcGyroid3(p * 4.2 + vec3<f32>(seed, t * 0.10, -seed));\n        let gB = orcGyroid3(p * 7.8 - vec3<f32>(t * 0.08, gA * 1.1, seed));\n        let cloud = smoothstep(0.10, 0.85, gA * 0.34 + 0.5);\n        let fireSpot = smoothstep(0.56, 0.94, gB * 0.34 + 0.5);\n        let iridCol = evalThinFilmIrid(1.0 - fres, gA * 0.72 + frac * 0.55 + t * 0.06);\n        let milkyCol = mix(vec3<f32>(0.76, 0.84, 0.94), tint * 1.06, 0.50);\n        let layerCol = mix(milkyCol, iridCol * 1.38, fireSpot * 0.85);\n        let fade = 1.0 - frac * 0.45;\n        volAccum = volAccum + layerCol * (0.28 + cloud * 0.42 + fireSpot * 0.95) * invIce * fade;\n        volDensity = volDensity + (0.25 + cloud * 0.45) * invIce;\n      }\n      let opalBase = mix(bgCol * vec3<f32>(0.72, 0.78, 0.88), vec3<f32>(0.78, 0.85, 0.94), clamp(volDensity * 0.85, 0.35, 0.88));\n      let prismRim = evalThinFilmIrid(1.0 - fres, 0.25 + t * 0.05) * pow(fres, 1.8) * 0.55;\n      out.radiance = mix(opalBase, volAccum * (0.88 + 0.24 * intensity), 0.74) + prismRim + backGlassSpec * 0.52;\n      out.shellMix = clarity * 0.76;\n      return out;\n    }\n\n    if (isSakuraPearlCore) {\n      // Dreamy pastel rose-blush & lavender translucent pearl crystal with floating champagne diamond dust!\n      for (var i = 1; i <= iceSteps; i = i + 1) {\n        let frac = f32(i) * invIce;\n        let p = lp + rdLoc * (frac * chordLen);\n        let swirl = orcGyroid3(p * 3.8 + vec3<f32>(0.0, t * 0.12, seed)) * 0.34 + 0.5;\n        let dustCell = p * 7.8 + vec3<f32>(seed * 1.7, -t * 0.06, seed);\n        let dRnd = orcHash33(floor(dustCell));\n        let dDist = length(fract(dustCell) - (vec3<f32>(0.22) + dRnd * 0.56));\n        let sparkle = (1.0 - smoothstep(0.025, 0.095, dDist)) * step(0.56, dRnd.z) * (0.55 + 0.45 * sin(t * 4.2 + dRnd.x * 26.0));\n        let pastelCol = mix(vec3<f32>(0.98, 0.76, 0.88), vec3<f32>(0.84, 0.74, 0.98), swirl);\n        let holo = evalThinFilmIrid(1.0 - fres, swirl * 0.55 + frac * 0.38);\n        let stepCol = mix(pastelCol, holo * 1.15, 0.30);\n        volAccum = volAccum + (stepCol * (0.48 + swirl * 0.42) + vec3<f32>(1.45, 1.32, 1.18) * sparkle * 2.4) * invIce * (1.0 - frac * 0.38);\n        volDensity = volDensity + (0.35 + swirl * 0.35) * invIce;\n      }\n      let pearlBed = mix(bgCol * vec3<f32>(0.92, 0.78, 0.86), vec3<f32>(0.96, 0.82, 0.90), clamp(volDensity, 0.45, 0.88));\n      let fairyRim = evalThinFilmIrid(1.0 - fres, 0.12 + t * 0.04) * pow(fres, 1.9) * 0.48;\n      out.radiance = mix(pearlBed, volAccum, 0.76) + fairyRim + backGlassSpec * 0.50;\n      out.shellMix = clarity * 0.72;\n      return out;\n    }\n\n    // ARCTIC GLACIAL ICE (Frost) — Layered frozen subsurface mist + sparse trapped micro-air bubbles (ZERO Voronoi net!)\n    for (var i = 1; i <= iceSteps; i = i + 1) {\n      let frac = f32(i) * invIce;\n      let p = lp + rdLoc * (frac * chordLen);\n      let r = length(p);\n      let contain = 1.0 - smoothstep(0.32, 0.98, r);\n      let cloudA = orcGyroid3(p * 3.1 + vec3<f32>(seed, 0.6, -seed)) * 0.34 + 0.5;\n      let cloudB = orcGyroid3(p * 6.4 + vec3<f32>(cloudA * 1.2, -seed, 1.4)) * 0.34 + 0.5;\n      let glacialCloud = smoothstep(0.34, 0.84, cloudA * 0.58 + cloudB * 0.42) * contain;\n      // Sparse tiny frozen air bubbles trapped in deep glacier ice (round soft dots, NO walls!)\n      let bCell = p * 6.8 + vec3<f32>(seed * 1.3);\n      let bRnd = orcHash33(floor(bCell));\n      let bDist = length(fract(bCell) - (vec3<f32>(0.24) + bRnd * 0.52));\n      let bubble = (1.0 - smoothstep(0.028, 0.085, bDist)) * step(0.68, bRnd.z) * contain;\n      // Gentle crystalline sheen layer without hard net lines\n      let iceCol = mix(vec3<f32>(0.18, 0.46, 0.72), vec3<f32>(0.78, 0.93, 1.0), glacialCloud);\n      let fade = 1.0 - frac * 0.40;\n      volAccum = volAccum + (iceCol * (glacialCloud * 1.15 + 0.16) + vec3<f32>(0.96, 0.99, 1.0) * bubble * 2.1) * invIce * fade;\n      volDensity = volDensity + glacialCloud * (1.05 * invIce);\n    }\n    let deepGlacier = mix(bgCol * vec3<f32>(0.55, 0.78, 0.95), vec3<f32>(0.12, 0.34, 0.56), clamp(volDensity * 0.72, 0.18, 0.76));\n    let hoarEdge = smoothstep(0.56, 0.96, edgeMask) * vec3<f32>(0.84, 0.95, 1.0) * 0.48;\n    let coldRim = pow(fres, 2.0) * mix(vec3<f32>(0.68, 0.90, 1.0), glow, 0.45) * 0.42;\n    out.radiance = deepGlacier + volAccum * (0.78 + 0.28 * intensity) + hoarEdge + coldRim + backGlassSpec * 0.52;\n    out.shellMix = clarity;\n    return out;\n  }\n\n  if (mode == 6) {\n    // 6. VOLCANIC MOLTEN CHAMBER (Approved Magma — untouched!)\n    let mv = evalMagmaBasalt(lp, 2.8, t);\n    let crackEdge = 0.042 + fillLevel * 0.028;\n    let fissureMask = 1.0 - smoothstep(0.008, crackEdge, mv.y);\n    let centerHeat = 1.0 - smoothstep(0.003, crackEdge * 0.45, mv.y);\n    let heartbeat = 0.70 + 0.16 * sin(t * 1.6 + seed);\n\n    var magmaAccum = vec3<f32>(0.0);\n    if (fissureMask > 0.02) {\n      let mSteps = select(select(3i, 4i, qualityTier == 1i), 6i, qualityTier >= 2i);\n      let invM = 1.0 / (f32(mSteps) + 0.5);\n      for (var i = 1; i <= mSteps; i = i + 1) {\n        let s = (f32(i) * invM) * chordLen * 0.48;\n        let p = lp + rdLoc * s;\n        let conv = orcFbm2(p * 4.0 + vec3<f32>(0.0, -t * 0.28, seed));\n        let depthFade = 1.0 - (f32(i) * invM) * 0.55;\n        let heat = clamp((0.16 + conv * 0.36 + centerHeat * 0.28) * heartbeat, 0.06, 0.72);\n        let lava = blackbody(heat);\n        magmaAccum = magmaAccum + lava * depthFade * (1.25 * invM);\n      }\n    }\n    out.radiance = magmaAccum * (0.68 + 0.28 * intensity);\n    out.shellMix = clamp(fissureMask * (0.72 + clarity * 0.22), 0.0, 0.92);\n    return out;\n  }\n\n  if (mode == 7) {\n    // 7. BIOLUMINESCENT FLOATING SPORES & LIVING GEL\n    var sporeAccum = vec3<f32>(0.0);\n    for (var i = 1; i <= steps; i = i + 1) {\n      let s = (f32(i) * invSteps) * chordLen;\n      let p = lp + rdLoc * s;\n      let drift = p * (4.4 + fillLevel * 1.2) - gravUp * (t * 0.28) + vec3<f32>(sin(t * 0.7 + p.y * 3.0) * 0.22, 0.0, cos(t * 0.6 + p.x * 3.0) * 0.22);\n      let vor = orcVoronoi3(drift + vec3<f32>(seed * 1.7));\n      let orb = 1.0 - smoothstep(0.05, 0.18, vor.x);\n      let halo = 1.0 - smoothstep(0.14, 0.40, vor.x);\n      let breathe = 0.6 + 0.4 * sin(t * 2.8 + vor.y * 18.0 + f32(i));\n      let sporeCol = mix(glow, vec3<f32>(0.75, 1.0, 0.92), 0.35 * orb);\n      sporeAccum = sporeAccum + (sporeCol * (orb * 5.2 + halo * 1.25) * invSteps * breathe) * (0.85 + 0.32 * intensity);\n    }\n    let gelTint = mix(bgCol * mix(vec3<f32>(0.28), tint * 1.15, 0.65), mix(accent, tint, 0.55) * 0.55, 0.46);\n    out.radiance = gelTint + sporeAccum + backGlassSpec * 0.38 + glow * fres * 0.24;\n    out.shellMix = clarity;\n    return out;\n  }\n\n  if (mode == 8) {\n    // 8. THE LIDLESS EYE OF SAURON (3D Camera-Tracking Burning Eye suspended in Mordor Obsidian!)\n    // Build orthonormal eye frame aligned to camera direction vLoc so the Eye tracks the viewer!\n    let eyeFwd = vLoc;\n    let upSeed = select(gravUp, worldZLoc, abs(dot(gravUp, eyeFwd)) > 0.92);\n    let eyeRight = normalize(cross(upSeed, eyeFwd));\n    let eyeUp = cross(eyeFwd, eyeRight);\n\n    // Subtle sinister micro-saccade & gentle pupil breathing\n    let saccadeX = sin(t * 0.65 + seed) * 0.035 + sin(t * 2.9) * 0.012;\n    let saccadeY = cos(t * 0.52 + seed * 1.3) * 0.025;\n    let slitHalfW = 0.048 + 0.028 * (0.5 + 0.5 * sin(t * 1.7 + seed)) + min(agitation, 1.0) * 0.016;\n\n    var eyeAccum = vec3<f32>(0.0);\n    var pupilMask = 0.0;\n\n    for (var i = 1; i <= steps; i = i + 1) {\n      let s = (f32(i) * invSteps) * chordLen;\n      let p = lp + rdLoc * s;\n      // Depth slab around origin along eyeFwd\n      let zPlane = dot(p, eyeFwd);\n      let slab = exp(-zPlane * zPlane * 16.0);\n      if (slab < 0.02) { continue; }\n\n      let ex = dot(p, eyeRight) - saccadeX;\n      let ey = dot(p, eyeUp) - saccadeY;\n      // Classic pointed-almond eye silhouette\n      let almondR = length(vec2<f32>(ex * 1.15, ey * 1.95 + abs(ex) * 0.38));\n      let ang = atan2(ey, ex);\n\n      // Whipping radial fire filaments licking outward from the iris\n      let flameNoise = orcFbm2(vec3<f32>(cos(ang) * 2.2, sin(ang) * 2.2, almondR * 4.5 - t * 2.4 + seed));\n      let radialStreaks = orcFbm2(vec3<f32>(ex * 7.5, ey * 4.2, t * 1.6 + zPlane * 4.0));\n      let warpedR = almondR + (flameNoise - 0.5) * 0.16;\n\n      // Vertical slit pupil (tapers to razor points at top and bottom!)\n      let slitLen = 0.30;\n      let yNorm = clamp(abs(ey) / slitLen, 0.0, 1.0);\n      let slitProfile = slitHalfW * (1.0 - yNorm * yNorm);\n      let inPupil = (1.0 - smoothstep(slitProfile * 0.65, slitProfile * 1.35, abs(ex))) * step(abs(ey), slitLen);\n      pupilMask = max(pupilMask, inPupil * smoothstep(0.3, 0.85, slab));\n\n      // Blazing golden-amber inner pupil rim + intricate radial fire iris (zero flat whiteout!)\n      let pupilRim = exp(-abs(abs(ex) - slitProfile * 1.42) * 32.0) * (1.0 - smoothstep(slitLen * 0.65, slitLen * 1.15, abs(ey)));\n\n      // Fiery iris + outer corona tongues with rich crimson -> fiery orange -> golden inner streaks\n      let irisRing = (1.0 - smoothstep(0.16, 0.66, warpedR)) * (1.0 - inPupil);\n      let corona = exp(-max(warpedR - 0.30, 0.0) * 5.6) * (0.42 + 0.72 * flameNoise);\n\n      let heat = clamp(irisRing * (0.28 + 0.54 * radialStreaks) + pupilRim * 0.88 + corona * 0.34, 0.0, 0.88);\n      let fireCol = blackbody(heat);\n      eyeAccum = eyeAccum + fireCol * (irisRing * 0.96 + pupilRim * 1.38 + corona * 0.68) * slab * (2.3 * invSteps);\n    }\n\n    // Dark smoky Mordor volcanic obsidian void around the Eye + subtle ember rim on bevels\n    let voidBg = vec3<f32>(0.020, 0.006, 0.004) + bgCol * 0.06;\n    let eyeLit = mix(voidBg + eyeAccum * (0.78 + 0.28 * intensity), vec3<f32>(0.003, 0.001, 0.001), pupilMask * 0.98);\n    let mordorBevel = smoothstep(0.70, 0.96, edgeMask);\n    out.radiance = eyeLit + backGlassSpec * 0.28 + vec3<f32>(1.05, 0.28, 0.04) * fres * 0.26;\n    out.shellMix = clarity * (1.0 - mordorBevel * 0.62);\n    return out;\n  }\n\n  if (mode == 9) {\n    // 9. GARGANTUA BLACK HOLE / SINGULARITY (Event Horizon + Warped Relativistic Accretion Disk + Photon Ring!)\n    var diskAccum = vec3<f32>(0.0);\n    var horizonHit = 0.0;\n    let tiltA = 0.34;\n    let spinT = t * 1.15 + seed;\n\n    // Slight gravitational ray deflection around the origin\n    let bVec = lp - rdLoc * dot(lp, rdLoc);\n    let impactParam = length(bVec);\n    let photonRing = exp(-sq((impactParam - 0.255) / 0.022));\n\n    for (var i = 1; i <= steps; i = i + 1) {\n      let s = (f32(i) * invSteps) * chordLen;\n      let p = lp + rdLoc * s;\n      // Rotate into tilted black hole disk plane\n      let pyz = rot2(p.yz, tiltA);\n      let q = vec3<f32>(p.x, pyz.x, pyz.y);\n      let r3 = length(q);\n      if (r3 < 0.225) {\n        horizonHit = 1.0;\n        break;\n      }\n\n      // Gravitational lensing warps rays passing over/under the singularity toward the disk plane\n      let rDisk = length(q.xz);\n      let lensPull = 0.14 / max(r3 * r3, 0.08);\n      let warpedY = abs(q.y) - smoothstep(0.24, 0.65, r3) * lensPull * 0.18;\n      let diskPlane = exp(-abs(warpedY) * 28.0) * smoothstep(0.23, 0.30, rDisk) * (1.0 - smoothstep(0.42, 0.84, rDisk));\n\n      // Upper & lower lensed halo arcs wrapping around the black shadow sphere\n      let lensedHalo = exp(-abs(r3 - 0.30) * 18.0) * smoothstep(0.08, 0.28, abs(q.y)) * 0.58;\n\n      let ang = atan2(q.z, q.x);\n      let spiral = orcFbm2(vec3<f32>(cos(ang * 2.0 - rDisk * 8.0 + spinT) * 1.8, sin(ang * 2.0 - rDisk * 8.0 + spinT) * 1.8, rDisk * 5.0));\n      // Relativistic Doppler beaming: brighter & hotter on approaching (+x) side!\n      let doppler = 0.72 + 0.52 * clamp(q.x / max(rDisk, 0.1), -1.0, 1.0);\n      let heat = clamp((0.35 + 0.65 * spiral) * doppler * (1.0 - smoothstep(0.26, 0.82, rDisk)), 0.0, 1.0);\n      let plasma = mix(blackbody(heat), glow * 1.25, 0.25);\n\n      diskAccum = diskAccum + plasma * (diskPlane * 2.6 + lensedHalo * 1.4) * (0.65 + 0.65 * spiral) * (2.2 * invSteps);\n    }\n\n    // Pinpoint deep-space starfield in the outer cosmos glass\n    let stVor = orcVoronoi3((lp + rdLoc * 0.85) * 8.5 + vec3<f32>(seed));\n    let stars = (1.0 - smoothstep(0.015, 0.065, stVor.x)) * (1.0 - horizonHit) * smoothstep(0.26, 0.42, impactParam);\n    let cosmosBg = vec3<f32>(0.008, 0.010, 0.022) + vec3<f32>(0.85, 0.90, 1.0) * stars * 1.35 + bgCol * 0.06;\n\n    let bhCol = mix(cosmosBg, vec3<f32>(0.0), horizonHit) + diskAccum * (0.85 + 0.35 * intensity) + vec3<f32>(1.6, 1.25, 0.75) * photonRing * 1.15;\n    out.radiance = bhCol + backGlassSpec * 0.42 + chromaEdge * vec3<f32>(1.0, 0.85, 0.65) * 0.26;\n    out.shellMix = clarity;\n    return out;\n  }\n\n  if (mode == 10) {\n    // 10. TEMPEST BOTTLE — VOLUMETRIC THUNDERCLOUDS & INTERNAL LIGHTNING\n    var cloudAccum = vec3<f32>(0.0);\n    var cloudTrans = 1.0;\n    let boltCycle = fract(t * 0.62 + seed * 0.37);\n    let flash1 = exp(-sq((boltCycle - 0.18) / 0.028));\n    let flash2 = exp(-sq((boltCycle - 0.25) / 0.018)) * 0.85;\n    let stormFlash = (flash1 + flash2) * (0.85 + min(agitation, 1.0) * 0.22);\n    let boltCenter = vec3<f32>(sin(floor(t * 0.62 + seed) * 3.1) * 0.22, 0.05, cos(floor(t * 0.62 + seed) * 2.7) * 0.22);\n\n    for (var i = 1; i <= steps; i = i + 1) {\n      let s = (f32(i) * invSteps) * chordLen;\n      let p = lp + rdLoc * s;\n      let r = length(p);\n      let contain = 1.0 - smoothstep(0.30, 0.95, r);\n      let qxz = rot2(p.xz, t * 0.34 + r * 1.6 + seed);\n      let q = vec3<f32>(qxz.x, p.y - t * 0.08, qxz.y);\n      let cNoise = orcFbm2(q * 2.9 + vec3<f32>(0.0, t * 0.14, seed));\n      let cloudD = smoothstep(0.32, 0.76, cNoise) * contain;\n\n      let dBoltCore = length(p - boltCenter);\n      let cloudIllum = exp(-dBoltCore * 3.2) * stormFlash;\n      let boltPath = abs(p.x - boltCenter.x + (orcNoise3(p * 10.0 + vec3<f32>(t * 3.6)) - 0.5) * 0.22);\n      let boltLine = exp(-boltPath * 34.0) * exp(-abs(p.z - boltCenter.z) * 10.0) * (1.0 - smoothstep(0.1, 0.65, abs(p.y))) * (0.28 + stormFlash * 2.4);\n\n      let dStep = cloudD * (3.6 * invSteps);\n      let baseCloud = mix(vec3<f32>(0.03, 0.05, 0.09), mix(accent, tint, 0.65), smoothstep(0.35, 0.82, cNoise));\n      let litCloud = baseCloud + mix(glow, vec3<f32>(0.82, 0.96, 1.0), 0.55) * (cloudIllum * 2.2 + 0.12);\n      let boltCol = mix(glow, vec3<f32>(0.92, 0.98, 1.0), 0.72) * boltLine * (2.6 * invSteps);\n      cloudAccum = cloudAccum + cloudTrans * (litCloud * dStep + boltCol);\n      cloudTrans = cloudTrans * exp(-dStep * 2.0);\n      if (cloudTrans < 0.04) { break; }\n    }\n\n    out.radiance = bgCol * (cloudTrans * 0.38) + cloudAccum * (0.85 + 0.32 * intensity) + backGlassSpec * 0.36 + glow * fres * (0.20 + stormFlash * 0.32);\n    out.shellMix = clarity;\n    return out;\n  }\n\n  if (mode == 11) {\n    // 11. ABYSSAL DICE CONSTELLATION (Full Abyssal Void vs Subtle Gossamer Abyssal Veil)\n    let isVeil = layerId == 39;\n    let spin = t * select(0.36, 0.22, isVeil) + seed;\n    let rxz0 = rot2(lp.xz, spin);\n    let ro1 = vec3<f32>(rxz0.x, lp.y, rxz0.y);\n    let rxy0 = rot2(ro1.xy, spin * 0.46);\n    let roC = vec3<f32>(rxy0.x, rxy0.y, ro1.z);\n\n    let dxz0 = rot2(rdLoc.xz, spin);\n    let rd1 = vec3<f32>(dxz0.x, rdLoc.y, dxz0.y);\n    let dxy0 = rot2(rd1.xy, spin * 0.46);\n    let rdC = normalize(vec3<f32>(dxy0.x, dxy0.y, rd1.z));\n\n    let sc = select(0.42, 0.39, isVeil);\n    let v0 = vec3<f32>(0.0, sc, 0.0);\n    let v1 = vec3<f32>(0.0, -sc, 0.0);\n    let v2 = vec3<f32>(sc, 0.0, 0.0);\n    let v3 = vec3<f32>(-sc, 0.0, 0.0);\n    let v4 = vec3<f32>(0.0, 0.0, sc);\n    let v5 = vec3<f32>(0.0, 0.0, -sc);\n    let v6 = vec3<f32>(0.30, 0.30, 0.30);\n    let v7 = vec3<f32>(-0.30, -0.30, 0.30);\n    let v8 = vec3<f32>(-0.30, 0.30, -0.30);\n    let v9 = vec3<f32>(0.30, -0.30, -0.30);\n\n    let lineSharp = select(3200.0, 6200.0, isVeil);\n    var lineGlow = 0.0;\n    lineGlow = lineGlow + exp(-raySegDistSq(roC, rdC, v0, v2) * lineSharp);\n    lineGlow = lineGlow + exp(-raySegDistSq(roC, rdC, v0, v3) * lineSharp);\n    lineGlow = lineGlow + exp(-raySegDistSq(roC, rdC, v0, v4) * lineSharp);\n    lineGlow = lineGlow + exp(-raySegDistSq(roC, rdC, v0, v5) * lineSharp);\n    lineGlow = lineGlow + exp(-raySegDistSq(roC, rdC, v1, v2) * lineSharp);\n    lineGlow = lineGlow + exp(-raySegDistSq(roC, rdC, v1, v3) * lineSharp);\n    lineGlow = lineGlow + exp(-raySegDistSq(roC, rdC, v1, v4) * lineSharp);\n    lineGlow = lineGlow + exp(-raySegDistSq(roC, rdC, v1, v5) * lineSharp);\n    lineGlow = lineGlow + exp(-raySegDistSq(roC, rdC, v2, v4) * lineSharp);\n    lineGlow = lineGlow + exp(-raySegDistSq(roC, rdC, v4, v3) * lineSharp);\n    lineGlow = lineGlow + exp(-raySegDistSq(roC, rdC, v3, v5) * lineSharp);\n    lineGlow = lineGlow + exp(-raySegDistSq(roC, rdC, v5, v2) * lineSharp);\n    if (!isVeil) {\n      lineGlow = lineGlow + exp(-raySegDistSq(roC, rdC, v0, v6) * 3800.0) * 0.72;\n      lineGlow = lineGlow + exp(-raySegDistSq(roC, rdC, v6, v2) * 3800.0) * 0.72;\n      lineGlow = lineGlow + exp(-raySegDistSq(roC, rdC, v1, v7) * 3800.0) * 0.72;\n      lineGlow = lineGlow + exp(-raySegDistSq(roC, rdC, v0, v8) * 3800.0) * 0.72;\n      lineGlow = lineGlow + exp(-raySegDistSq(roC, rdC, v1, v9) * 3800.0) * 0.72;\n    }\n\n    var starNodes = 0.0;\n    var pts = array<vec3<f32>, 10>(v0, v1, v2, v3, v4, v5, v6, v7, v8, v9);\n    let nodeCount = select(10i, 6i, isVeil);\n    for (var k = 0; k < 10; k = k + 1) {\n      if (k >= nodeCount) { break; }\n      let pv = pts[k];\n      let dVec = (pv - roC) - rdC * max(dot(pv - roC, rdC), 0.0);\n      let d2 = dot(dVec, dVec);\n      let twk = 0.72 + 0.28 * sin(t * 2.4 + f32(k) * 1.9 + seed);\n      starNodes = starNodes + (exp(-d2 * select(1600.0, 2600.0, isVeil)) + exp(-d2 * 260.0) * select(0.28, 0.14, isVeil)) * twk;\n    }\n\n    let pFar = roC + rdC * 0.92;\n    let stVor = orcVoronoi3(pFar * 8.2 + vec3<f32>(seed));\n    let bgStars = (1.0 - smoothstep(0.015, 0.068, stVor.x)) * (0.6 + 0.4 * sin(t * 3.0 + stVor.y * 22.0));\n    let nebDust = orcFbm2(pFar * 2.6 + vec3<f32>(0.0, t * 0.06, 0.0));\n    let cosmosBg = vec3<f32>(0.008, 0.012, 0.028) + mix(accent * 0.32, tint * 0.75, nebDust) * select(0.45, 0.26, isVeil) + bgCol * 0.06;\n\n    let constGain = select(1.0, 0.48, isVeil);\n    let constCol = mix(glow, vec3<f32>(0.86, 0.95, 1.0), 0.55) * lineGlow * (0.95 * constGain)\n      + vec3<f32>(0.94, 0.98, 1.0) * starNodes * select(1.15, 0.72, isVeil)\n      + mix(glow, vec3<f32>(0.9, 0.94, 1.0), 0.65) * bgStars * select(1.1, 0.68, isVeil);\n\n    out.radiance = cosmosBg + constCol * (0.72 + 0.35 * intensity) + backGlassSpec * 0.36 + glow * fres * select(0.20, 0.12, isVeil);\n    out.shellMix = clarity;\n    return out;\n  }\n\n  if (mode == 12) {\n    // 12. WIDOW SILK — 3D SUSPENDED SILVER SPIDERWEB (+ Blood Sigil Crimson Variant!)\n    let isCrimson = layerId == 41;\n    let webFwd = vLoc;\n    let wUpRef = select(gravUp, worldZLoc, abs(dot(gravUp, webFwd)) > 0.92);\n    let wRight = normalize(cross(wUpRef, webFwd));\n    let wUp = cross(webFwd, wRight);\n\n    var silkTotal = 0.0;\n    var dewTotal = 0.0;\n    var hourglassTotal = 0.0;\n    for (var layerIdx = 0; layerIdx < 2; layerIdx = layerIdx + 1) {\n      let zOff = select(-0.14, 0.08, layerIdx == 0);\n      let denomW = dot(rdLoc, webFwd);\n      if (abs(denomW) > 0.04) {\n        let tw = (zOff - dot(lp, webFwd)) / denomW;\n        if (tw > 0.02 && tw < chordLen) {\n          let p = lp + rdLoc * tw;\n          let rotAng = select(0.28 + seed * 0.5, -0.15 + seed * 0.3, layerIdx == 0);\n          let uvW = rot2(vec2<f32>(dot(p, wRight), dot(p, wUp)), rotAng);\n          let r = length(uvW);\n          if (r < 0.72) {\n            let a = atan2(uvW.y, uvW.x);\n            let spokesN = select(9.0, 12.0, layerIdx == 0);\n            let spokeAngle = abs(sin(a * spokesN * 0.5));\n            let spokeLine = exp(-spokeAngle * r * 145.0) * smoothstep(0.03, 0.12, r) * (1.0 - smoothstep(0.52, 0.72, r));\n\n            let sector = fract((a / 6.2831853) * spokesN);\n            let sag = 1.0 + 0.075 * sin(sector * 3.1415926);\n            let ringPhase = fract(r * sag * 8.5);\n            let ringDist = abs(ringPhase - 0.5);\n            let ringLine = exp(-ringDist * 42.0) * smoothstep(0.06, 0.14, r) * (1.0 - smoothstep(0.48, 0.70, r));\n\n            let nearNode = exp(-spokeAngle * r * 60.0) * exp(-ringDist * 30.0);\n            let dropHash = orcHash31(vec3<f32>(floor((a / 6.2831853) * spokesN), floor(r * sag * 8.5), f32(layerIdx) + seed));\n            let glint = 0.62 + 0.38 * sin(t * 2.8 + dropHash * 20.0 + fres * 6.0);\n            let dew = smoothstep(0.32, 0.78, nearNode) * step(0.54, dropHash) * glint;\n\n            let depthFade = select(0.55, 1.0, layerIdx == 0);\n            silkTotal = silkTotal + max(spokeLine * 0.92, ringLine * 0.85) * depthFade;\n            dewTotal = dewTotal + dew * depthFade;\n\n            if (isCrimson && layerIdx == 0) {\n              // Glowing ruby Black Widow hourglass suspended at the web's center\n              let hgY = abs(uvW.y);\n              let hgW = 0.015 + hgY * 0.68;\n              let hg = (1.0 - smoothstep(hgW * 0.75, hgW + 0.014, abs(uvW.x))) * (1.0 - smoothstep(0.14, 0.17, hgY));\n              hourglassTotal = max(hourglassTotal, hg);\n            }\n          }\n        }\n      }\n    }\n\n    let widowBg = vec3<f32>(0.010, 0.012, 0.020) + bgCol * 0.14;\n    let silkCol = mix(vec3<f32>(0.76, 0.84, 0.96), glow, select(0.42, 0.22, isCrimson)) * min(silkTotal, 1.4) * (0.72 + 0.35 * intensity);\n    let dewCol = select(vec3<f32>(1.35, 1.42, 1.55), vec3<f32>(1.65, 0.26, 0.34), isCrimson) * min(dewTotal, 1.2) * (0.85 + 0.4 * intensity);\n    let hgCol = vec3<f32>(1.85, 0.12, 0.16) * hourglassTotal * (0.75 + 0.25 * sin(t * 3.0)) * (0.8 + 0.3 * intensity);\n    out.radiance = widowBg + silkCol + dewCol + hgCol + backGlassSpec * 0.34 + glow * fres * 0.22;\n    out.shellMix = clarity;\n    return out;\n  }\n\n  if (mode == 13) {\n    // 13. DRAGON HEART — 3D SPHERE-TRACED BEATING MOLTEN DRAGON HEART + RADIATING ARTERIAL VEINS!\n    let beatCycle = fract(t * 0.95 + seed * 0.17);\n    let lub = exp(-sq((beatCycle - 0.14) / 0.055));\n    let dub = exp(-sq((beatCycle - 0.30) / 0.068)) * 0.74;\n    let pulse = lub + dub;\n    let heartScale = 0.30 + fillLevel * 0.08 + pulse * 0.062;\n\n    // Face heart silhouette upright toward viewer so its iconic beating core is unmistakable from any angle\n    let hFwd = vLoc;\n    let hUpRef = select(gravUp, worldZLoc, abs(dot(gravUp, hFwd)) > 0.92);\n    let hRight = normalize(cross(hUpRef, hFwd));\n    let hUp = cross(hFwd, hRight);\n\n    var heartAccum = vec3<f32>(0.0);\n    var arteryAccum = vec3<f32>(0.0);\n    var coreHit = 0.0;\n    for (var i = 1; i <= steps; i = i + 1) {\n      let s = (f32(i) * invSteps) * chordLen;\n      let p = lp + rdLoc * s;\n      // Local upright cardioid-sculpted organic Dragon Heart SDF\n      let hx = dot(p, hRight);\n      let hy = dot(p, hUp) + 0.04;\n      let hz = dot(p, hFwd);\n      let qy = hy - sqrt(abs(hx) + 0.015) * 0.52;\n      let heartR = length(vec3<f32>(hx * 1.12, qy * 1.18, hz * 1.45));\n      let surfaceNoise = orcFbm2(p * 6.2 - vec3<f32>(0.0, t * 0.45, 0.0)) * 0.045;\n      let dHeart = heartR - (heartScale + surfaceNoise);\n\n      if (dHeart < 0.0) {\n        coreHit = 1.0;\n        let depthIn = clamp(-dHeart / max(heartScale, 0.1), 0.0, 1.0);\n        let magFlow = orcFbm2(p * 8.5 + vec3<f32>(0.0, -t * 1.1, seed));\n        let heat = clamp(0.28 + depthIn * 0.42 + magFlow * 0.25 + pulse * 0.34, 0.0, 1.0);\n        let coreCol = mix(vec3<f32>(1.15, 0.06, 0.02), blackbody(heat), 0.62);\n        heartAccum = heartAccum + coreCol * (2.6 * invSteps);\n      } else {\n        // Branching fiery arterial veins pulsing outward from the Dragon Heart through smoked obsidian!\n        let rOut = length(p);\n        let aura = exp(-dHeart * 9.5) * (0.45 + 0.85 * pulse);\n        let dirP = normalize(p + vec3<f32>(0.0001));\n        let veinVor = orcVoronoi3(dirP * 4.2 + vec3<f32>(rOut * 2.2 - t * 0.35, seed, 0.0));\n        let vein = (1.0 - smoothstep(0.015, 0.095, veinVor.y)) * exp(-max(dHeart, 0.0) * 3.8) * (0.42 + 0.78 * pulse);\n        let smoke = smoothstep(0.35, 0.82, orcFbm2(p * 3.6 + vec3<f32>(0.0, t * 0.16, seed))) * (1.0 - smoothstep(0.30, 0.95, rOut));\n        arteryAccum = arteryAccum + (vec3<f32>(1.35, 0.14, 0.04) * aura * 0.72 + blackbody(0.55 + 0.35 * pulse) * vein * 1.55 + vec3<f32>(0.05, 0.012, 0.010) * smoke) * (1.8 * invSteps);\n      }\n    }\n\n    let obsBg = vec3<f32>(0.014, 0.004, 0.005) + bgCol * 0.06;\n    let totalHeart = obsBg + (heartAccum + arteryAccum) * (0.76 + 0.32 * intensity);\n    out.radiance = totalHeart + backGlassSpec * 0.34 + vec3<f32>(1.15, 0.18, 0.06) * fres * (0.20 + 0.18 * pulse);\n    out.shellMix = clarity;\n    return out;\n  }\n\n  if (mode == 14) {\n    // 14. DEEP SPACE STARDUST — MULTI-DEPTH GALACTIC DUST LANES, MULTI-HUE STARS & GOLDEN STARDUST STREAMS!\n    var nebAccum = vec3<f32>(0.0);\n    var starAccum = vec3<f32>(0.0);\n    let drift = t * 0.14 + seed;\n    for (var i = 1; i <= steps; i = i + 1) {\n      let frac = f32(i) * invSteps;\n      let p = lp + rdLoc * (frac * chordLen);\n      let r = length(p);\n      let contain = 1.0 - smoothstep(0.32, 0.96, r);\n\n      // Tilted Milky Way galactic dust ribbon twisting slowly in 3D\n      let qxz = rot2(p.xz, drift * 0.55 + r * 1.4);\n      let q = vec3<f32>(qxz.x, p.y * 1.35 + sin(qxz.x * 3.0 + drift) * 0.14, qxz.y);\n      let band = exp(-abs(q.y) * 5.2) * contain;\n      let dust1 = orcFbm2(q * 3.0 + vec3<f32>(0.0, t * 0.05, seed));\n      let dust2 = orcFbm2(q * 5.8 - vec3<f32>(t * 0.06, 0.0, -seed));\n      let cloud = smoothstep(0.32, 0.80, dust1 * 0.65 + dust2 * 0.35) * (0.35 + 0.85 * band);\n\n      // Rich deep-space palette: royal cosmic indigo -> nebula magenta -> teal-cyan -> golden stardust core\n      let nebCol1 = mix(vec3<f32>(0.06, 0.10, 0.38), vec3<f32>(0.58, 0.14, 0.62), smoothstep(0.30, 0.78, dust1));\n      let nebCol2 = mix(nebCol1, vec3<f32>(0.12, 0.68, 0.92), smoothstep(0.55, 0.88, dust2) * 0.65);\n      let goldStream = smoothstep(0.54, 0.86, dust1 * dust2 * 2.1) * band;\n      let nebMix = mix(nebCol2, vec3<f32>(1.45, 1.08, 0.48), goldStream * 0.85);\n      nebAccum = nebAccum + nebMix * cloud * (1.85 * invSteps);\n\n      // Multi-depth twinkling pinpoint stars + fine golden stardust sparkles\n      let sp = p * (6.2 + frac * 3.8) + vec3<f32>(seed * 1.7, -t * 0.04, seed * 0.9);\n      let stVor = orcVoronoi3(sp);\n      let cellCol = orcHash33(floor(sp));\n      let twinkle = 0.52 + 0.48 * sin(t * (2.6 + cellCol.x * 3.2) + cellCol.y * 28.0);\n      let star = (1.0 - smoothstep(0.014, 0.072, stVor.x)) * twinkle * contain;\n      let starHue = mix(vec3<f32>(0.76, 0.90, 1.0), mix(vec3<f32>(1.0, 0.86, 0.58), vec3<f32>(1.0, 0.62, 0.85), cellCol.z), cellCol.y);\n      starAccum = starAccum + starHue * star * (4.2 * invSteps);\n    }\n\n    let deepBg = vec3<f32>(0.004, 0.006, 0.018) + bgCol * 0.05;\n    out.radiance = deepBg + (nebAccum + starAccum) * (0.78 + 0.35 * intensity) + backGlassSpec * 0.38 + mix(glow, vec3<f32>(0.78, 0.62, 1.0), 0.45) * fres * 0.24;\n    out.shellMix = clarity;\n    return out;\n  }\n\n  if (mode == 15) {\n    // 15. SAKURA BLOSSOM — TUMBLING 3D PINK CHERRY-BLOSSOM PETALS & GOLDEN POLLEN IN ROSE-QUARTZ CRYSTAL!\n    var petalAccum = vec3<f32>(0.0);\n    var petalAlpha = 0.0;\n    let fallT = t * 0.30;\n    for (var i = 1; i <= steps; i = i + 1) {\n      let s = (f32(i) * invSteps) * chordLen;\n      let p = lp + rdLoc * s;\n      let r = length(p);\n      let contain = 1.0 - smoothstep(0.36, 0.96, r);\n      // Gentle swirling spring breeze motion\n      let driftP = p * 3.4 + vec3<f32>(sin(t * 0.65 + p.y * 3.2) * 0.28, fallT, cos(t * 0.58 + p.x * 3.0) * 0.28) + vec3<f32>(seed);\n      let cell = floor(driftP);\n      let f = fract(driftP) - vec3<f32>(0.5);\n      let rnd = orcHash33(cell);\n      let center = (rnd - vec3<f32>(0.5)) * 0.44;\n      let d = f - center;\n      // Rotate each petal uniquely as it tumbles in 3D\n      let pRot = rot2(d.xy, t * (0.9 + rnd.x * 1.4) + rnd.z * 6.28);\n      let pTilt = rot2(vec2<f32>(pRot.y, d.z), t * (0.7 + rnd.y) + rnd.x * 6.28);\n      // Soft notched teardrop sakura petal silhouette\n      let px = pRot.x;\n      let py = pTilt.x;\n      let pz = pTilt.y;\n      let petal2D = length(vec2<f32>(px * 1.35, py * 0.92 + abs(px) * 0.25));\n      let thinDisk = 1.0 - smoothstep(0.025, 0.085, abs(pz));\n      let petalMask = (1.0 - smoothstep(0.11, 0.21, petal2D)) * thinDisk * step(0.32, rnd.z) * contain;\n      let petalCol = mix(vec3<f32>(1.0, 0.58, 0.74), vec3<f32>(1.0, 0.92, 0.96), smoothstep(0.02, 0.18, petal2D));\n      // Shimmering golden pollen motes\n      let pol = (1.0 - smoothstep(0.015, 0.055, length(d + vec3<f32>(0.18, -0.14, 0.12)))) * contain;\n      petalAccum = petalAccum + (petalCol * petalMask * 2.8 + vec3<f32>(1.25, 0.96, 0.45) * pol * 2.4) * invSteps;\n      petalAlpha = min(1.0, petalAlpha + petalMask * (1.8 * invSteps));\n    }\n\n    let roseGlass = mix(bgCol * vec3<f32>(0.42, 0.26, 0.34), vec3<f32>(0.24, 0.08, 0.15), 0.58);\n    out.radiance = roseGlass + petalAccum * (0.85 + 0.30 * intensity) + backGlassSpec * 0.48 + vec3<f32>(1.0, 0.72, 0.86) * fres * 0.28;\n    out.shellMix = clarity;\n    return out;\n  }\n\n  if (mode == 16) {\n    // 16. AURORA BOREALIS — UNDULATING 3D EMERALD / CYAN / VIOLET NORTHERN LIGHTS CURTAINS!\n    var aurAccum = vec3<f32>(0.0);\n    let flowT = t * 0.44 + seed;\n    for (var i = 1; i <= steps; i = i + 1) {\n      let s = (f32(i) * invSteps) * chordLen;\n      let p = lp + rdLoc * s;\n      let r = length(p);\n      let contain = 1.0 - smoothstep(0.32, 0.96, r);\n      // Two sinuous vertical aurora ribbon sheets waving horizontally\n      let wave1 = sin(p.x * 4.2 + flowT + orcFbm2(p * 2.4) * 2.6) * 0.26;\n      let wave2 = cos(p.z * 3.8 - flowT * 0.8 + p.x * 2.2) * 0.24;\n      let sheet1 = exp(-abs(p.z - wave1) * 10.5);\n      let sheet2 = exp(-abs(p.x - wave2) * 9.5) * 0.75;\n      let rays = 0.55 + 0.45 * sin((p.x + p.z) * 18.0 + flowT * 2.2 + orcNoise3(p * 7.0) * 4.0);\n      let vertFade = smoothstep(-0.62, -0.10, p.y) * (1.0 - smoothstep(0.18, 0.70, p.y));\n      let curtain = max(sheet1, sheet2) * rays * vertFade * contain;\n      // Classic Arctic spectral gradient: bright emerald base -> cyan mid -> royal violet crown\n      let hNorm = clamp((p.y + 0.55) / 1.1, 0.0, 1.0);\n      let cLow = vec3<f32>(0.10, 1.18, 0.58);\n      let cMid = vec3<f32>(0.14, 0.92, 1.15);\n      let cTop = vec3<f32>(0.68, 0.24, 1.12);\n      let aurCol = mix(mix(cLow, cMid, smoothstep(0.15, 0.58, hNorm)), cTop, smoothstep(0.52, 0.92, hNorm));\n      aurAccum = aurAccum + aurCol * curtain * (3.2 * invSteps);\n    }\n\n    let stVor = orcVoronoi3((lp + rdLoc * 0.85) * 9.0 + vec3<f32>(seed));\n    let arcticStars = (1.0 - smoothstep(0.015, 0.062, stVor.x)) * 0.95;\n    let nightBg = vec3<f32>(0.008, 0.016, 0.036) + vec3<f32>(0.82, 0.94, 1.0) * arcticStars + bgCol * 0.06;\n    out.radiance = nightBg + aurAccum * (0.78 + 0.34 * intensity) + backGlassSpec * 0.38 + vec3<f32>(0.24, 0.96, 0.78) * fres * 0.24;\n    out.shellMix = clarity;\n    return out;\n  }\n\n  if (mode == 17) {\n    // 17. PHOENIX PLUME — SWAYING 3D LUMINOUS GOLDEN-CRIMSON PHOENIX FEATHER + RISING EMBER ASH!\n    let pFwd = vLoc;\n    let pUpRef = select(gravUp, worldZLoc, abs(dot(gravUp, pFwd)) > 0.92);\n    let pRight = normalize(cross(pUpRef, pFwd));\n    let pUp = cross(pFwd, pRight);\n\n    var plumeAccum = vec3<f32>(0.0);\n    for (var i = 1; i <= steps; i = i + 1) {\n      let s = (f32(i) * invSteps) * chordLen;\n      let p = lp + rdLoc * s;\n      let r = length(p);\n      let contain = 1.0 - smoothstep(0.36, 0.96, r);\n      let zP = dot(p, pFwd);\n      let slab = exp(-zP * zP * 20.0);\n\n      let fx0 = dot(p, pRight);\n      let fy = dot(p, pUp);\n      // Graceful swaying S-curve quill spine\n      let spineX = sin(fy * 4.4 - t * 1.65 + seed) * 0.085 * (fy + 0.5);\n      let dx = fx0 - spineX;\n      // Feather envelope: narrow quill at bottom, lush flared plume in middle, fiery tapered tip at top\n      let plumeW = 0.26 * smoothstep(-0.52, -0.05, fy) * (1.0 - smoothstep(0.08, 0.56, fy));\n      let insideEnv = 1.0 - smoothstep(plumeW * 0.55, plumeW + 0.04, abs(dx));\n      // Angled fine glowing feather barbs radiating upward from the central rachis\n      let barbCoord = (fy - abs(dx) * 1.65) * 44.0 + orcNoise3(p * 6.5 - vec3<f32>(0.0, t * 2.2, 0.0)) * 2.6;\n      let barbs = 0.42 + 0.58 * smoothstep(-0.15, 0.72, sin(barbCoord));\n      let quill = exp(-abs(dx) * 48.0) * smoothstep(-0.58, -0.45, fy) * (1.0 - smoothstep(0.38, 0.54, fy));\n      let feather = max(quill * 1.35, insideEnv * barbs) * slab * contain;\n\n      // Golden-white quill -> fiery amber-orange barbs -> crimson flame tips\n      let edgeNorm = clamp(abs(dx) / max(plumeW, 0.04), 0.0, 1.0);\n      let heat = clamp(0.92 - edgeNorm * 0.58 + quill * 0.35 + 0.12 * sin(t * 4.2 + fy * 6.0), 0.14, 1.0);\n      let featherCol = blackbody(heat);\n\n      // Rising golden phoenix ember sparks around the plume\n      let embVor = orcVoronoi3(p * 6.4 - gravUp * (t * 0.65) + vec3<f32>(seed));\n      let spark = (1.0 - smoothstep(0.02, 0.085, embVor.x)) * contain;\n      plumeAccum = plumeAccum + (featherCol * feather * 3.4 + vec3<f32>(1.5, 0.72, 0.18) * spark * 2.8) * invSteps;\n    }\n\n    let warmBg = vec3<f32>(0.024, 0.008, 0.006) + bgCol * 0.08;\n    out.radiance = warmBg + plumeAccum * (0.82 + 0.32 * intensity) + backGlassSpec * 0.36 + vec3<f32>(1.25, 0.48, 0.12) * fres * 0.25;\n    out.shellMix = clarity;\n    return out;\n  }\n\n  if (mode == 18) {\n    // 18. ABYSSAL JELLYFISH — PULSING TRANSLUCENT NEON-CYAN & MAGENTA DEEP-SEA MEDUSA WITH TRAILING TENTACLES!\n    let jFwd = vLoc;\n    let jUpRef = select(gravUp, worldZLoc, abs(dot(gravUp, jFwd)) > 0.92);\n    let jRight = normalize(cross(jUpRef, jFwd));\n    let jUp = cross(jFwd, jRight);\n\n    let swimPhase = t * 1.85 + seed;\n    let contract = 0.5 + 0.5 * sin(swimPhase);\n    let bobY = sin(swimPhase - 0.8) * 0.065;\n\n    var jellyAccum = vec3<f32>(0.0);\n    for (var i = 1; i <= steps; i = i + 1) {\n      let s = (f32(i) * invSteps) * chordLen;\n      let p = lp + rdLoc * s;\n      let r = length(p);\n      let contain = 1.0 - smoothstep(0.40, 0.96, r);\n      let jx = dot(p, jRight);\n      let jy = dot(p, jUp) - bobY;\n      let jz = dot(p, jFwd);\n      let radXZ = length(vec2<f32>(jx, jz));\n      let ang = atan2(jz, jx);\n\n      // Translucent pulsing dome bell (expands & contracts gracefully!)\n      let bellW = 0.28 + 0.055 * contract;\n      let bellY = jy - 0.10;\n      let domeDist = abs(length(vec3<f32>(jx / bellW, max(bellY, -0.02) / 0.22, jz / bellW)) - 1.0);\n      let bellShell = exp(-domeDist * 14.0) * smoothstep(-0.04, 0.03, bellY) * (1.0 - smoothstep(0.24, 0.30, bellY));\n      let bellFrill = exp(-abs(bellY) * 26.0) * exp(-abs(radXZ - bellW) * 18.0);\n      let ribs = 0.55 + 0.45 * cos(ang * 8.0);\n      let bellCol = mix(vec3<f32>(0.08, 0.96, 1.25), vec3<f32>(1.22, 0.22, 0.96), smoothstep(0.0, 0.22, bellY) * 0.72 + (1.0 - ribs) * 0.3);\n\n      // Undulating trailing bioluminescent tentacles beneath the bell\n      let underBell = smoothstep(-0.56, -0.44, bellY) * (1.0 - smoothstep(-0.05, 0.06, bellY));\n      let swayX = sin(bellY * 9.0 + swimPhase) * 0.065;\n      let swayZ = cos(bellY * 8.0 + swimPhase * 0.9) * 0.055;\n      let tRad = length(vec2<f32>(jx - swayX, jz - swayZ));\n      let tAng = atan2(jz - swayZ, jx - swayX);\n      let tentRing = exp(-abs(tRad - (0.14 - max(-bellY, 0.0) * 0.12)) * 24.0);\n      let tentStrands = pow(0.5 + 0.5 * cos(tAng * 7.0 + bellY * 5.0), 4.0);\n      let tentacles = tentRing * tentStrands * underBell;\n      let tentCol = mix(vec3<f32>(0.18, 0.92, 1.28), vec3<f32>(1.28, 0.32, 0.88), clamp(-bellY * 2.0, 0.0, 1.0));\n\n      // Tiny deep-sea bioluminescent plankton motes\n      let plkVor = orcVoronoi3(p * 7.5 + vec3<f32>(0.0, t * 0.25, seed));\n      let plankton = (1.0 - smoothstep(0.015, 0.065, plkVor.x)) * contain;\n\n      jellyAccum = jellyAccum + (bellCol * (bellShell * (0.75 + 0.45 * ribs) + bellFrill * 1.2) * 2.6 + tentCol * tentacles * 3.1 + vec3<f32>(0.35, 1.0, 1.15) * plankton * 1.4) * contain * invSteps;\n    }\n\n    let abyssBg = vec3<f32>(0.005, 0.014, 0.032) + bgCol * 0.06;\n    out.radiance = abyssBg + jellyAccum * (0.82 + 0.34 * intensity) + backGlassSpec * 0.38 + vec3<f32>(0.16, 0.85, 1.15) * fres * 0.24;\n    out.shellMix = clarity;\n    return out;\n  }\n  // @VOL_BODY_END\n\n  return out;\n}\n// @VOL_SECTION_END\n\nstruct LabelVfxResult {\n  albedoOverride: vec3<f32>,\n  albedoMix: f32,\n  emissiveAdd: vec3<f32>,\n};\n\nfn evalLabelVfx(\n  vfxMode: i32,\n  numFill: f32,\n  cavityAO: f32,\n  ornMask: f32,\n  chiselLip: f32,\n  lp: vec3<f32>,\n  gravUp: vec3<f32>,\n  fresnel: f32,\n  t: f32,\n  numColor: vec3<f32>,\n  glowColor: vec3<f32>,\n  intensity: f32\n) -> LabelVfxResult {\n  var res: LabelVfxResult;\n  res.albedoOverride = numColor;\n  res.albedoMix = 0.0;\n  res.emissiveAdd = vec3<f32>(0.0);\n\n  let glyphMask = clamp(numFill + ornMask * 0.55, 0.0, 1.0);\n  if (vfxMode <= 0 || (glyphMask + chiselLip) < 0.01) {\n    return res;\n  }\n\n  // Keep Label VFX tightly locked to crisp carved glyphs & bevel lips (zero outer cavity fog!)\n  let boost = clamp(intensity * 0.62, 0.35, 0.95);\n\n  if (vfxMode == 1) {\n    // 1. ARCANE PULSE — clean traveling etheric sheen inside carved strokes\n    let sweep = 0.5 + 0.5 * sin(dot(lp, vec3<f32>(5.5, 4.2, -3.8)) - t * 3.4);\n    let breath = 0.74 + 0.26 * sin(t * 2.2);\n    let magicCol = mix(numColor, glowColor, 0.52);\n    let highlight = mix(magicCol, vec3<f32>(1.0, 0.97, 0.94), pow(sweep, 5.0) * 0.45);\n    res.emissiveAdd = highlight * (numFill * (0.38 + 0.52 * sweep) + ornMask * 0.32 + chiselLip * 0.16) * breath * boost;\n  } else if (vfxMode == 2) {\n    // 2. MOLTEN EMBER — blackbody magma heat gradient inside carved numerals\n    let upCoord = dot(lp, gravUp);\n    let emberNoise = orcFbm2(lp * 7.0 - gravUp * (t * 1.4));\n    let heat = clamp(0.42 + 0.58 * emberNoise - upCoord * 0.22, 0.0, 1.0);\n    let emberCol = blackbody(heat);\n    let flicker = 0.84 + 0.16 * sin(t * 8.5 + lp.x * 12.0);\n    res.albedoOverride = emberCol;\n    res.albedoMix = numFill * 0.58;\n    res.emissiveAdd = emberCol * (numFill * 0.82 + ornMask * 0.32 + chiselLip * 0.18) * flicker * boost;\n  } else if (vfxMode == 3) {\n    // 3. PRISMATIC HOLO — view-reactive iridescent foil shift\n    let phase = fresnel * 6.5 + dot(lp, vec3<f32>(4.2, 3.1, 2.7)) + t * 1.25;\n    let holo = vec3<f32>(0.55) + 0.45 * cos(vec3<f32>(phase) + vec3<f32>(0.0, 2.094, 4.188));\n    let shimmer = 0.75 + 0.25 * sin(dot(lp, vec3<f32>(12.0, -9.0, 7.0)) - t * 3.8);\n    res.albedoOverride = mix(numColor, holo, 0.74);\n    res.albedoMix = glyphMask * 0.82;\n    res.emissiveAdd = holo * (numFill * 0.42 + chiselLip * 0.32 + ornMask * 0.28) * shimmer * boost;\n  } else if (vfxMode == 4) {\n    // 4. LIGHTNING ARC — crisp plasma surges snapping inside glyph channels\n    let nBolt = orcNoise3(lp * 11.0 + vec3<f32>(t * 6.2, -t * 5.0, t * 3.9));\n    let arc = pow(1.0 - smoothstep(0.0, 0.20, abs(nBolt - 0.5)), 2.5);\n    let surge = smoothstep(0.48, 0.95, sin(t * 7.2 + lp.y * 8.0) * 0.5 + 0.5);\n    let boltCol = mix(vec3<f32>(0.32, 0.84, 1.0), vec3<f32>(0.96, 0.99, 1.0), arc);\n    res.emissiveAdd = mix(glowColor, boltCol, 0.75) * (numFill * (0.28 + 1.25 * arc * surge) + chiselLip * 0.45 * arc) * boost;\n  } else if (vfxMode == 5) {\n    // 5. VOID SHIMMER — sleek ultraviolet abyssal pulse strictly inside glyphs\n    let ripple = sin(length(lp.xy) * 14.0 - t * 3.2 + orcFbm2(lp * 4.8) * 4.5) * 0.5 + 0.5;\n    let voidOuter = mix(vec3<f32>(0.58, 0.14, 1.0), glowColor, 0.52);\n    let voidCore = vec3<f32>(0.10, 0.03, 0.22);\n    res.albedoOverride = mix(voidCore, voidOuter, ripple * 0.65);\n    res.albedoMix = numFill * 0.48;\n    res.emissiveAdd = voidOuter * (numFill * (0.34 + 0.62 * ripple) + chiselLip * 0.38 + ornMask * 0.32) * boost;\n  }\n\n  return res;\n}\n\nstruct OrcSurfaceResult {\n  albedo: vec3<f32>,\n  emissive: vec3<f32>,\n  roughDelta: f32,\n  metalDelta: f32,\n  inkGlowWeight: f32,\n  inkMetalHint: f32,\n};\n\nfn evalOrcSurfaceLayer(\n  layerId: i32,\n  lp: vec3<f32>,\n  ln: vec3<f32>,\n  edgeMask: f32,\n  fresnel: f32,\n  t: f32,\n  tint: vec3<f32>,\n  accent: vec3<f32>,\n  glow: vec3<f32>,\n  intensity: f32,\n  params: vec4<f32>\n) -> OrcSurfaceResult {\n  var res: OrcSurfaceResult;\n  res.albedo = tint;\n  res.emissive = vec3<f32>(0.0);\n  res.roughDelta = 0.0;\n  res.metalDelta = 0.0;\n  res.inkGlowWeight = 0.0;\n  res.inkMetalHint = 0.15;\n\n  let p0 = max(params.x, 0.25);\n  let p1 = params.y;\n  let fr = max(fresnel, 0.0001);\n\n  // @SURF_BODY_START\n  if (layerId == 0) {\n    let grain = orcFbm(lp * 5.0);\n    res.albedo = mix(tint, accent, grain * 0.25 + edgeMask * 0.16);\n  } else if (layerId == 1) {\n    let n1 = orcFbm(lp * p0 + vec3<f32>(0.0, t * (0.16 + p1 * 0.35), 0.0));\n    let artery = 1.0 - smoothstep(0.02, 0.14, abs(n1 - 0.5));\n    let pulse = 0.72 + 0.28 * sin(t * 2.1 + lp.y * 3.5);\n    res.albedo = mix(accent * 0.45, tint * 0.72, smoothstep(0.22, 0.85, n1));\n    res.emissive = glow * (artery * 0.52 + pow(fr, 2.4) * 0.25) * pulse * intensity * 0.45;\n    res.inkMetalHint = 0.72;\n    res.inkGlowWeight = 0.22;\n  } else if (layerId == 2) {\n    let vor = orcVoronoi3(lp * p0);\n    let facetEdge = 1.0 - smoothstep(0.015, 0.09, vor.y);\n    let shimmer = 0.5 + 0.5 * sin(t * 1.8 + vor.x * 12.0 + lp.x * 4.0);\n    res.albedo = mix(accent * 0.5, tint * 0.78, smoothstep(0.1, 0.8, vor.x));\n    res.emissive = glow * (facetEdge * 0.68 + pow(fr, 2.2) * 0.42 + shimmer * 0.1) * intensity * 0.5;\n    res.inkMetalHint = 0.62;\n    res.inkGlowWeight = 0.32;\n  } else if (layerId == 3) {\n    // FROST — Clear glacial ice centers melting into feathered matte crystalline hoarfrost rime on bevels\n    let gFrostA = orcGyroid3(lp * (p0 * 1.65) + vec3<f32>(0.5, -0.3, 0.8)) * 0.34 + 0.5;\n    let gFrostB = orcGyroid3(lp * (p0 * 4.2) + vec3<f32>(gFrostA * 1.4)) * 0.34 + 0.5;\n    let rimeField = gFrostA * 0.58 + gFrostB * 0.42;\n    let hoarRime = smoothstep(0.36, 0.88, edgeMask * 0.78 + rimeField * 0.38);\n    let iceCrystalGlint = pow(smoothstep(0.76, 0.98, gFrostB), 3.0) * (0.45 + 0.55 * hoarRime);\n    let clearIce = mix(tint * 0.65, vec3<f32>(0.55, 0.84, 0.98), 0.42);\n    let whiteRime = vec3<f32>(0.90, 0.96, 1.0);\n    res.albedo = mix(clearIce, whiteRime, hoarRime * 0.86);\n    res.roughDelta = hoarRime * 0.42 - (1.0 - hoarRime) * 0.06;\n    res.emissive = (glow * (pow(fr, 2.2) * 0.38 + hoarRime * 0.14) + vec3<f32>(0.92, 0.98, 1.0) * iceCrystalGlint * 0.65) * intensity * 0.48;\n    res.inkMetalHint = 0.25;\n  } else if (layerId == 4) {\n    let w1 = orcGyroid3(lp * 3.8 + vec3<f32>(t * 0.35, -t * 0.28, t * 0.22)) * 0.34 + 0.5;\n    let w2 = orcGyroid3(lp * 6.8 - vec3<f32>(t * 0.2, t * 0.4, -t * 0.15)) * 0.34 + 0.5;\n    let wisp = smoothstep(0.35, 0.78, w1 * 0.6 + w2 * 0.4 + p0 * 0.18);\n    res.albedo = mix(accent * 0.55, tint * 0.72, wisp);\n    res.emissive = glow * (pow(fr, 1.9) * 0.72 + wisp * 0.25) * intensity * 0.5;\n    res.inkGlowWeight = 0.35;\n  } else if (layerId == 5) {\n    // RUNESTONE — Clean matte carved Norse temple slate with warm mineral strata & crisp hairline face frame (ZERO polka-dots!)\n    let slate = orcFbm(lp * 6.4);\n    let strata = orcFbm2(vec3<f32>(lp.x * 2.8, lp.y * 10.5, lp.z * 2.8));\n    let microPore = orcNoise3(lp * 18.0);\n    let frameLine = 1.0 - smoothstep(0.008, 0.032, abs(edgeMask - 0.40));\n    let bevelWear = smoothstep(0.55, 0.94, edgeMask);\n    let stoneBase = mix(accent * 0.72, tint * 0.96, slate * 0.62 + strata * 0.26 + microPore * 0.12);\n    let warmMineral = mix(stoneBase, vec3<f32>(0.38, 0.34, 0.28), smoothstep(0.62, 0.88, strata) * 0.24);\n    res.albedo = mix(warmMineral, warmMineral * 1.16, bevelWear * 0.28);\n    res.albedo = mix(res.albedo, accent * 0.38, frameLine * 0.72);\n    res.roughDelta = -frameLine * 0.18;\n    let charge = 0.76 + 0.24 * sin(t * 1.7 + lp.y * 2.2);\n    res.emissive = glow * frameLine * charge * intensity * 0.58;\n    res.inkGlowWeight = 0.78;\n  } else if (layerId == 6) {\n    // SPECTRAL DAGGER — Ultra-fast analytical Gyroid rippled quenched astral steel (zero FBM!)\n    let gBlade = orcGyroid3(lp * 4.2 + vec3<f32>(0.0, t * 0.25, 0.0));\n    let ripple = sin(lp.x * p0 * 2.8 + gBlade * 3.2 + t * 0.55) * 0.5 + 0.5;\n    res.albedo = mix(accent * 0.65, tint * 0.88, ripple);\n    res.emissive = glow * (pow(fr, 2.0) * 0.78 + edgeMask * 0.24) * intensity * 0.48;\n    res.inkMetalHint = 0.5;\n  } else if (layerId == 7) {\n    // SHADOW — Light-devouring matte-velvet living umbral shadow with slow creeping dark ink & whisper penumbra\n    let inkA = orcGyroid3(lp * 3.8 + vec3<f32>(t * 0.18, -t * 0.24, t * 0.12)) * 0.34 + 0.5;\n    let inkB = orcGyroid3(lp * 7.6 - vec3<f32>(t * 0.14, t * 0.20, inkA * 1.6)) * 0.34 + 0.5;\n    let umbra = smoothstep(0.28, 0.82, inkA * 0.58 + inkB * 0.42);\n    res.albedo = mix(vec3<f32>(0.002, 0.002, 0.004), vec3<f32>(0.022, 0.024, 0.036), umbra * 0.65);\n    res.roughDelta = mix(0.22, 0.06, umbra);\n    res.metalDelta = -0.02;\n    res.emissive = glow * pow(fr, 3.6) * (0.14 + 0.18 * umbra) * intensity * 0.45;\n    res.inkGlowWeight = 0.18;\n  } else if (layerId == 8) {\n    // RUSTED IRON — High-contrast brushed forged gunmetal steel vs broad organic asymmetric matte terracotta rust oxidation\n    let brush = orcNoise3(vec3<f32>(lp.x * 16.0, lp.y * 3.2, lp.z * 16.0));\n    let forge = orcFbm2(lp * 4.5);\n    let rustPatch = orcFbm2(lp * (p0 * 0.46) + vec3<f32>(2.4, -1.7, 3.1));\n    let pitVor = orcVoronoi3(lp * (p0 * 0.62));\n    // Edge corrosion only appears where oxidation patches already reach the bevel (zero uniform orange edge outlines!)\n    let edgeRust = smoothstep(0.58, 0.96, edgeMask) * 0.20 * smoothstep(0.34, 0.74, rustPatch);\n    let rustField = rustPatch * 0.74 + (1.0 - pitVor.x) * 0.26 + edgeRust;\n    let rustMask = smoothstep(0.49, 0.65, rustField);\n    let steelCol = mix(vec3<f32>(0.24, 0.27, 0.32), vec3<f32>(0.54, 0.58, 0.64), brush * 0.42 + forge * 0.58);\n    let rustCol = mix(vec3<f32>(0.32, 0.10, 0.03), vec3<f32>(0.74, 0.27, 0.06), orcFbm2(lp * 7.5));\n    res.albedo = mix(steelCol, rustCol, rustMask);\n    res.metalDelta = mix(0.06, -0.94, rustMask);\n    res.roughDelta = mix(-0.04, 0.70, rustMask);\n    res.inkMetalHint = 0.18;\n  } else if (layerId == 9) {\n    // MAGMA — ~85% realistic dark porous matte volcanic basalt + sparse deep recessed ember fissures (APPROVED)\n    let vor = evalMagmaBasalt(lp, p0, t);\n    let crackW = mix(0.022, 0.048, clamp(p1, 0.0, 1.0));\n    let crack = 1.0 - smoothstep(0.006, crackW, vor.y);\n    let hotCore = 1.0 - smoothstep(0.002, crackW * 0.42, vor.y);\n    let basalt = orcFbm(lp * 7.5);\n    let pores = orcNoise3(lp * 14.0);\n    let charCol = mix(vec3<f32>(0.024, 0.022, 0.024), mix(accent * 0.42, tint * 0.68, basalt), 0.78);\n    res.albedo = mix(charCol, charCol * 1.32, pores * 0.28 + smoothstep(0.62, 1.0, edgeMask) * 0.14);\n    res.roughDelta = mix(0.06, -0.32, crack);\n    let flow = 0.76 + 0.24 * sin(t * 1.5 + vor.x * 8.0 + lp.y * 2.5);\n    let lavaTemp = clamp(0.16 + hotCore * 0.56 * flow, 0.0, 0.74);\n    res.emissive = blackbody(lavaTemp) * crack * (0.62 + 0.28 * intensity);\n    res.inkGlowWeight = 0.52;\n  } else if (layerId == 10) {\n    // GILDED — Pure solid satin-brushed 24k royal bullion gold with subtle antique-bronze bevel patina (ZERO blotchy UV artifacts!)\n    let satinBrush = orcNoise3(vec3<f32>(lp.x * 24.0, lp.y * 5.0, lp.z * 24.0));\n    let castHammer = orcFbm2(lp * (p0 * 1.2));\n    let patinaMask = smoothstep(0.42, 0.85, edgeMask) * 0.26 + (1.0 - castHammer) * 0.14;\n    let pureGold = mix(vec3<f32>(0.90, 0.68, 0.22), vec3<f32>(1.04, 0.86, 0.42), satinBrush * 0.45 + castHammer * 0.55);\n    let antiqueBronze = mix(accent * 1.15, vec3<f32>(0.48, 0.30, 0.08), 0.55);\n    res.albedo = mix(pureGold, antiqueBronze, clamp(patinaMask, 0.0, 0.42));\n    res.metalDelta = 0.02;\n    res.roughDelta = (satinBrush - 0.5) * 0.05 + patinaMask * 0.08;\n    res.emissive = glow * pow(fr, 3.2) * 0.10 * intensity;\n    res.inkMetalHint = 0.08;\n  } else if (layerId == 11) {\n    // GILDED CLOCKWORK — Clean brushed champagne-brass horological watch bezel\n    let brush = orcNoise3(vec3<f32>(lp.x * 28.0, lp.y * 5.0, lp.z * 28.0));\n    let bezelGold = mix(vec3<f32>(0.42, 0.30, 0.12), tint * 1.08, 0.48 + 0.52 * brush);\n    let darkBezel = mix(vec3<f32>(0.08, 0.09, 0.11), bezelGold, smoothstep(0.46, 0.78, edgeMask));\n    res.albedo = darkBezel;\n    res.roughDelta = (brush - 0.5) * 0.10;\n    res.emissive = glow * smoothstep(0.68, 0.98, edgeMask) * fr * 0.16 * intensity;\n    res.inkMetalHint = 0.88;\n  } else if (layerId == 12) {\n    // NECROTIC OOZE — Crystal-clear glass vial rim with subtle emerald reflection\n    let oil = orcFbm2(lp * p0 + vec3<f32>(0.0, -t * 0.18, 0.0));\n    res.albedo = mix(vec3<f32>(0.04, 0.12, 0.06), tint * 0.92, 0.35 + 0.55 * oil);\n    res.emissive = glow * pow(fr, 2.8) * 0.24 * intensity;\n    res.inkGlowWeight = 0.35;\n  } else if (layerId == 13) {\n    // ABYSSAL VOID — Deep midnight-indigo cosmic glass shell framing the 3D dice constellation\n    let cosmic = orcFbm2(lp * 4.5 + vec3<f32>(t * 0.05, 0.0, -t * 0.05));\n    res.albedo = mix(tint, accent * 0.75, cosmic * 0.45 + edgeMask * 0.25);\n    res.emissive = glow * (pow(fr, 2.8) * 0.32 + smoothstep(0.76, 1.0, edgeMask) * 0.16) * intensity * 0.55;\n    res.inkGlowWeight = 0.48;\n  } else if (layerId == 14) {\n    // ANTIQUE BONE — High-contrast bleached skeletal ivory vs deep dark-umber marrow patina + crisp branching Voronoi fractures!\n    let grain = orcFbm2(vec3<f32>(lp.x * 4.2, lp.y * (p0 * 1.15), lp.z * 4.2));\n    let marrowPore = smoothstep(0.68, 0.90, orcNoise3(lp * 22.0));\n    let jointPatina = smoothstep(0.44, 0.92, edgeMask) * (0.52 + 0.48 * orcFbm2(lp * 5.2));\n    // Crisp dark branching Voronoi skeletal stress cracks\n    let vorC = orcVoronoi3(lp * (p0 * 0.58) + vec3<f32>(1.4, -2.2, 0.9));\n    let crackGate = smoothstep(0.38, 0.72, orcFbm2(lp * 2.2 + vec3<f32>(3.7, 1.1, -2.4)));\n    let fracture = (1.0 - smoothstep(0.008, 0.042, vorC.y)) * crackGate;\n    let ivory = mix(vec3<f32>(0.86, 0.80, 0.67), vec3<f32>(0.97, 0.94, 0.85), grain * 0.78 + 0.22);\n    let umber = mix(vec3<f32>(0.24, 0.16, 0.09), accent * 0.88, 0.45);\n    var col = mix(ivory, umber, clamp(jointPatina * 0.72 + marrowPore * 0.24, 0.0, 0.82));\n    col = mix(col, vec3<f32>(0.11, 0.07, 0.04), fracture * 0.88);\n    res.albedo = col;\n    res.roughDelta = fracture * 0.18 + jointPatina * 0.12 + marrowPore * 0.10;\n    res.inkMetalHint = 0.04;\n  } else if (layerId == 15) {\n    // FOREST FUNGAL — Bold dark mossy bark + lush emerald moss + glowing turquoise toadstool caps & luminous cyan mycelium!\n    let fg = evalFungalSurface(lp, ln, p0);\n    let capBody = fg.x;\n    let gillsSpot = fg.y;\n    let moss = fg.z;\n    let myc = fg.w;\n    let barkN = orcFbm2(lp * 8.5);\n    let barkCol = mix(vec3<f32>(0.08, 0.06, 0.045), tint * 0.95, barkN);\n    let mossCol = mix(vec3<f32>(0.06, 0.22, 0.08), vec3<f32>(0.14, 0.38, 0.14), orcNoise3(lp * 14.0));\n    let capCol = mix(vec3<f32>(0.06, 0.56, 0.58), vec3<f32>(0.32, 0.96, 0.90), clamp(capBody + gillsSpot * 0.4, 0.0, 1.0));\n    var col = mix(barkCol, mossCol, moss * 0.88);\n    col = mix(col, vec3<f32>(0.03, 0.20, 0.22), clamp(gillsSpot, 0.0, 1.0) * 0.55);\n    col = mix(col, capCol, clamp(capBody * 0.95, 0.0, 1.0));\n    res.albedo = col;\n    res.roughDelta = mix(0.06, -0.24, capBody);\n    let breathe = 0.76 + 0.24 * sin(t * 1.9 + lp.y * 3.0);\n    res.emissive = mix(glow, vec3<f32>(0.18, 0.96, 0.92), 0.5) * (capBody * 0.62 + myc * 0.95) * breathe * intensity * 0.82;\n    res.inkGlowWeight = 0.55;\n  } else if (layerId == 16) {\n    // CORRUPTED WOOD — Seamless 3D gnarled dark oak rings + organic elongated violet-glowing bark fissures!\n    let wg = evalWoodGrain(lp, ln, p0);\n    let rings = wg.x;\n    let fiber = wg.y;\n    let crack = wg.z;\n    let darkOak = mix(vec3<f32>(0.065, 0.042, 0.026), mix(tint * 1.15, vec3<f32>(0.26, 0.17, 0.10), 0.45), rings * 0.72 + fiber * 0.28);\n    res.albedo = mix(darkOak, accent * 0.58, crack * 0.85);\n    res.roughDelta = mix(0.04, -0.26, crack);\n    let seep = 0.78 + 0.22 * sin(t * 2.1 + lp.y * 3.6);\n    res.emissive = glow * crack * seep * intensity * 1.08;\n    res.inkGlowWeight = 0.52;\n  } else if (layerId == 17) {\n    let starPos = lp * (p0 * 2.2) + ln * (p1 * 0.6);\n    let nNeb = orcFbm(lp * 2.8 + vec3<f32>(t * 0.08, -t * 0.05, 0.0));\n    let cellId = floor(starPos);\n    let cellF = fract(starPos) - vec3<f32>(0.5);\n    let rnd = orcHash33(cellId);\n    let starD = length(cellF - (rnd - vec3<f32>(0.5)) * 0.55);\n    let twinkle = 0.55 + 0.45 * sin(t * 3.5 + rnd.x * 24.0);\n    let star = (1.0 - smoothstep(0.04, 0.14, starD)) * step(0.68, rnd.z) * twinkle;\n    res.albedo = mix(tint, accent, nNeb);\n    res.emissive = (accent * nNeb * 0.55 + glow * (star * 2.3 + fr * 0.6)) * intensity * 0.78;\n    res.inkMetalHint = 0.88;\n  } else if (layerId == 18) {\n    let vor = orcVoronoi3(lp * p0);\n    let seam = 1.0 - smoothstep(0.015, max(0.05, p1 * 0.32), vor.y);\n    let flake = orcFbm(lp * 10.0);\n    res.albedo = mix(mix(tint, accent, flake * 0.35), glow, seam);\n    res.roughDelta = -seam * 0.16;\n    res.metalDelta = seam * 0.55;\n    res.emissive = glow * (seam * 0.48 + edgeMask * 0.08) * intensity;\n    res.inkMetalHint = 0.92;\n  } else if (layerId == 19) {\n    // OPAL PRISM — Seamless milky Australian Fire Opal + Optical Thin-Film Iridescence (ZERO voxel seams!)\n    let gWarp = orcGyroid3(lp * (p0 * 0.75) + vec3<f32>(0.4, -0.3, 0.7));\n    let gFireA = orcGyroid3(lp * (p0 * 1.35) + vec3<f32>(gWarp * 0.9, t * 0.08, -gWarp * 0.7)) * 0.34 + 0.5;\n    let gFireB = orcGyroid3(lp * (p0 * 2.45) - vec3<f32>(gFireA * 1.3, 0.0, t * 0.06)) * 0.34 + 0.5;\n    let cosV = clamp(1.0 - pow(clamp(fr, 0.0, 1.0), 0.45), 0.0, 1.0);\n    let iridPhase = gWarp * 0.48 + gFireA * 0.75 + dot(ln, vec3<f32>(0.35, 0.55, 0.25)) * 0.42 + t * 0.04;\n    let opalSpectrum = evalThinFilmIrid(cosV, iridPhase);\n    let flashMask = smoothstep(0.32, 0.86, gFireA * 0.55 + gFireB * 0.45) * (0.62 + 0.38 * clamp(p1, 0.0, 1.0));\n    let milkyBase = mix(tint * 0.96, vec3<f32>(0.88, 0.93, 0.98), 0.36 + fr * 0.28);\n    res.albedo = mix(milkyBase, opalSpectrum * 1.18, clamp(flashMask * 0.85 + fr * 0.32, 0.0, 0.96));\n    res.roughDelta = -0.02;\n    res.emissive = opalSpectrum * (flashMask * 0.56 + pow(fr, 1.8) * 0.42) * intensity * 0.72;\n    res.inkMetalHint = 0.28;\n  } else if (layerId == 20 || layerId == 40) {\n    // LIQUID MERCURY & NEON QUICKSILVER — Ultra-reflective mirror-chrome quicksilver with animated fluid wave sheen!\n    let w1 = sin(lp.x * p0 * 2.1 + lp.z * p0 * 1.5 - t * 2.4) * 0.5 + 0.5;\n    let w2 = cos(lp.y * p0 * 1.8 - lp.x * p0 * 1.4 + t * 1.9) * 0.5 + 0.5;\n    let flow = mix(w1, w2, 0.5);\n    res.albedo = mix(vec3<f32>(0.78, 0.83, 0.90), vec3<f32>(0.97, 0.98, 1.0), 0.55 + 0.45 * flow);\n    res.roughDelta = -0.015 + (1.0 - flow) * 0.022;\n    res.metalDelta = 0.0;\n    res.emissive = select(vec3<f32>(0.0), glow * pow(fr, 3.0) * 0.18 * intensity, layerId == 40);\n    res.inkMetalHint = select(0.06, 0.45, layerId == 40);\n    res.inkGlowWeight = select(0.0, 0.52, layerId == 40);\n  } else if (layerId == 21) {\n    let cloud = orcFbm(lp * p0 + vec3<f32>(0.4, -0.2, 0.7));\n    let vein = 1.0 - smoothstep(0.03, 0.16, abs(orcFbm(lp * (p0 * 1.5)) - 0.52));\n    let paleJade = mix(tint, vec3<f32>(0.74, 0.93, 0.82), 0.55);\n    res.albedo = mix(accent, mix(tint, paleJade, vein * 0.65), 0.35 + 0.65 * cloud);\n    res.roughDelta = vein * 0.08;\n    res.emissive = glow * (pow(fr, 1.8) * 0.52 + (1.0 - cloud) * 0.16) * p1 * intensity;\n    res.inkMetalHint = 0.88;\n  } else if (layerId == 22) {\n    let warp = orcFbm(lp * 3.2) * 1.65;\n    let bands = sin((lp.x * 2.2 + lp.y * 1.5 + lp.z * 1.8 + warp) * p0) * 0.5 + 0.5;\n    let sharpBand = smoothstep(0.22, 0.78, bands);\n    res.albedo = mix(accent, tint, mix(0.25, 1.0, sharpBand * p1 + (1.0 - p1) * 0.5));\n    res.roughDelta = (1.0 - sharpBand) * 0.18;\n    res.metalDelta = (sharpBand - 0.5) * 0.14;\n    res.emissive = glow * pow(fr, 2.5) * 0.35 * intensity;\n    res.inkMetalHint = 0.82;\n  } else if (layerId == 23) {\n    let polyp = orcVoronoi3(lp * p0);\n    let ring = smoothstep(0.18, 0.42, polyp.x) * (1.0 - smoothstep(0.42, 0.62, polyp.x));\n    let rock = orcFbm(lp * 7.0);\n    let pulse = 0.62 + 0.38 * sin(t * 2.2 + polyp.x * 9.0 + lp.y * 4.0);\n    let cyanTint = vec3<f32>(0.12, 0.92, 0.88);\n    let coralCol = mix(glow, cyanTint, smoothstep(0.35, 0.72, rock));\n    res.albedo = mix(accent, tint, rock * 0.85);\n    res.roughDelta = -ring * 0.35;\n    res.emissive = coralCol * (ring * 1.1 + pow(fr, 2.4) * 0.3) * pulse * p1 * intensity;\n    res.inkGlowWeight = 0.72;\n  } else if (layerId == 24) {\n    let depthN = orcFbm(lp * p0 + vec3<f32>(0.0, t * 0.04, 0.0));\n    let incl = orcVoronoi3(lp * (p0 * 1.4));\n    let fleck = 1.0 - smoothstep(0.05, 0.18, incl.x);\n    res.albedo = mix(accent * 0.6, tint * 0.92, smoothstep(0.18, 0.85, depthN)) * (1.0 - fleck * 0.65);\n    res.emissive = glow * (pow(max(1.0 - fr, 0.001), 1.4) * 0.35 + depthN * 0.25 + fr * 0.32) * (1.0 - fleck * 0.75) * p1 * intensity;\n    res.inkMetalHint = 0.65;\n  } else if (layerId == 25) {\n    let swirl = orcFbm(lp * p0 + vec3<f32>(orcFbm(lp * 2.1)));\n    let cobaltBand = smoothstep(0.56, 0.78, swirl);\n    let craze = orcVoronoi3(lp * (p0 * 1.9));\n    let crackle = (1.0 - smoothstep(0.01, 0.05, craze.y)) * p1;\n    res.albedo = mix(tint, accent, cobaltBand * 0.85);\n    res.albedo = mix(res.albedo, accent * 0.55, crackle * 0.42);\n    res.roughDelta = crackle * 0.24;\n    res.inkMetalHint = 0.1;\n  } else if (layerId == 26) {\n    let g = abs(fract(lp * (p0 * 0.55) + vec3<f32>(0.5)) - vec3<f32>(0.5));\n    let traceX = 1.0 - smoothstep(0.015, 0.042, min(g.x, g.y));\n    let traceZ = 1.0 - smoothstep(0.015, 0.042, min(g.y, g.z));\n    let trace = max(traceX, traceZ) * smoothstep(0.36, 0.64, orcFbm(lp * 2.4));\n    let packet = 0.55 + 0.45 * sin((lp.x + lp.y + lp.z) * 10.0 - t * (3.5 + p1 * 3.0));\n    let carbon = orcFbm(lp * 12.0);\n    res.albedo = mix(accent, tint, 0.4 + 0.6 * carbon);\n    res.roughDelta = -trace * 0.25;\n    res.emissive = glow * (trace * (0.65 + 0.75 * packet) + edgeMask * 0.12) * intensity * 0.8;\n    res.inkGlowWeight = 0.82;\n  } else if (layerId == 27) {\n    let w = orcFbm(lp * p0) * 2.4;\n    let v1 = abs(sin((lp.x * 1.9 + lp.y * 1.1 + w) * 2.2));\n    let slateVein = 1.0 - smoothstep(0.02, 0.22, v1);\n    let v2 = abs(sin((lp.z * 2.3 - lp.y * 1.4 + w * 1.2) * 2.6));\n    let crimsonVein = (1.0 - smoothstep(0.01, 0.12, v2)) * p1;\n    res.albedo = mix(tint, tint * 0.68, slateVein * 0.42);\n    res.albedo = mix(res.albedo, accent, crimsonVein * 0.92);\n    res.roughDelta = crimsonVein * 0.08;\n    res.inkMetalHint = 0.15;\n  } else if (layerId == 28) {\n    let flame = orcFbm(lp * p0 + vec3<f32>(0.0, t * 0.45, t * 0.25));\n    let corona = pow(fr, 1.55) * (0.65 + 0.55 * flame);\n    res.albedo = mix(tint, accent, flame * 0.45 + edgeMask * 0.2);\n    let plasma = mix(glow, vec3<f32>(1.0, 0.9, 0.52), smoothstep(0.45, 0.92, corona));\n    res.emissive = plasma * (corona * 1.35 + edgeMask * 0.24 * flame) * p1 * intensity;\n    res.inkGlowWeight = 0.55;\n    res.inkMetalHint = 0.85;\n  } else if (layerId == 29) {\n    // 29. EYE OF SAURON — Mordor forged obsidian frame + subtle fiery Black Speech bevel rim\n    let forge = orcFbm2(lp * 11.0);\n    let rimFire = smoothstep(0.72, 0.99, edgeMask) * (0.55 + 0.45 * sin(t * 3.0 + lp.y * 8.0 + forge * 6.0));\n    res.albedo = mix(accent * 0.28, tint * 0.52, forge * 0.75 + edgeMask * 0.25);\n    res.roughDelta = (1.0 - edgeMask) * 0.10;\n    res.emissive = blackbody(0.38 + 0.34 * rimFire) * rimFire * 0.58 * intensity;\n    res.inkGlowWeight = 0.62;\n    res.inkMetalHint = 0.78;\n  } else if (layerId == 30) {\n    // 30. SINGULARITY (BLACK HOLE) — Deep-space dark optical prism with golden photon rim\n    let dust = orcFbm2(lp * 7.5 + vec3<f32>(t * 0.08, 0.0, -t * 0.06));\n    res.albedo = mix(accent * 0.4, tint * 0.75, dust * 0.6 + edgeMask * 0.3);\n    res.emissive = glow * (smoothstep(0.76, 1.0, edgeMask) * 0.42 + pow(fr, 2.8) * 0.35) * intensity;\n    res.inkMetalHint = 0.85;\n    res.inkGlowWeight = 0.38;\n  } else if (layerId == 31) {\n    // 31. TEMPEST BOTTLE (STORM CORE) — 100% seamless smoked storm-glass (ZERO bevel-only teal streaks!)\n    res.albedo = mix(accent * 0.55, tint * 0.78, 0.48);\n    res.emissive = glow * pow(fr, 2.6) * 0.16 * intensity;\n    res.inkGlowWeight = 0.48;\n    res.inkMetalHint = 0.42;\n  } else if (layerId == 32) {\n    // 32. DRAGON HEART — Sleek smoked volcanic obsidian glass shell framing the beating 3D Dragon Heart!\n    res.albedo = mix(accent * 0.45, tint * 0.78, 0.52);\n    res.emissive = glow * pow(fr, 2.8) * 0.22 * intensity;\n    res.inkGlowWeight = 0.48;\n    res.inkMetalHint = 0.78;\n  } else if (layerId == 33) {\n    // 33. MANA ELIXIR — Crystal-clear watery cobalt alchemy glass\n    let rim = smoothstep(0.68, 0.98, edgeMask);\n    res.albedo = mix(accent * 0.45, tint * 0.85, 0.55 + rim * 0.35);\n    res.emissive = glow * (pow(fr, 2.6) * 0.38 + rim * 0.22) * intensity;\n    res.inkGlowWeight = 0.35;\n    res.inkMetalHint = 0.65;\n  } else if (layerId == 34) {\n    // 34. VENOM VIAL — Heavy syrupy neon-acid alchemy glass\n    let rim = smoothstep(0.66, 0.98, edgeMask);\n    let toxin = orcFbm2(lp * 4.5 - vec3<f32>(0.0, t * 0.25, 0.0));\n    res.albedo = mix(accent * 0.42, tint * 0.75, 0.45 + toxin * 0.35);\n    res.emissive = glow * (pow(fr, 2.3) * 0.44 + rim * 0.28) * intensity;\n    res.inkGlowWeight = 0.55;\n    res.inkMetalHint = 0.32;\n  } else if (layerId == 35) {\n    // 35. FAEWILD SPORE — Luminous emerald-teal mist glass (APPROVED — untouched!)\n    let moss = orcFbm(lp * 5.0);\n    let myc = orcVoronoi3(lp * p0);\n    let web = 1.0 - smoothstep(0.02, 0.11, myc.y);\n    let breathe = 0.68 + 0.32 * sin(t * 1.9 + lp.x * 3.0);\n    res.albedo = mix(accent, tint, moss);\n    res.emissive = glow * (web * 0.88 + pow(fr, 2.3) * 0.25) * breathe * intensity * 0.85;\n    res.inkGlowWeight = 0.58;\n  } else if (layerId == 36 || layerId == 41) {\n    // 36. WIDOW SILK & 41. WIDOW SILK: BLOOD SIGIL — Smoked midnight obsidian glass shell\n    let silk = orcFbm2(lp * 7.5);\n    res.albedo = mix(accent * 0.55, tint * 0.85, silk * 0.45 + 0.25);\n    res.emissive = glow * pow(fr, 2.8) * 0.24 * intensity;\n    res.inkMetalHint = select(0.75, 0.55, layerId == 41);\n    res.inkGlowWeight = select(0.28, 0.52, layerId == 41);\n  } else if (layerId == 37) {\n    // 37. BLACK DICE — Preserved sleek light-eating obsidian stealth die with crisp silver eclipse rim\n    let smoke = orcFbm(lp * (2.6 + p0 * 0.25) + vec3<f32>(t * 0.18, t * 0.24, -t * 0.16));\n    res.albedo = mix(vec3<f32>(0.008, 0.009, 0.012), accent * 0.42, smoothstep(0.32, 0.82, smoke));\n    res.roughDelta = 0.12;\n    res.emissive = glow * pow(fr, 3.0) * (0.28 + 0.24 * smoke) * intensity * 0.45;\n    res.inkGlowWeight = 0.18;\n  } else if (layerId == 38) {\n    // 38. CLOCKWORK ATELIER — Satin rose-gold horological watch bezel framing the dual-depth tourbillon\n    let brush = orcNoise3(vec3<f32>(lp.x * 28.0, lp.y * 5.0, lp.z * 28.0));\n    let roseGold = mix(vec3<f32>(0.48, 0.28, 0.18), tint * 1.12, 0.48 + 0.52 * brush);\n    res.albedo = mix(vec3<f32>(0.05, 0.07, 0.13), roseGold, smoothstep(0.46, 0.78, edgeMask));\n    res.roughDelta = (brush - 0.5) * 0.08;\n    res.emissive = glow * smoothstep(0.68, 0.98, edgeMask) * fr * 0.14 * intensity;\n    res.inkMetalHint = 0.90;\n  } else if (layerId == 39) {\n    // 39. ABYSSAL VEIL — Whisper-calm deep twilight crystal shell for subtle constellation variant\n    res.albedo = mix(tint, accent * 0.78, 0.45);\n    res.emissive = glow * pow(fr, 3.0) * 0.18 * intensity;\n    res.inkGlowWeight = 0.24;\n  } else if (layerId == 42 || layerId == 43 || layerId == 44 || layerId == 45 || layerId == 46) {\n    // 42..46. NEW VOLUMETRIC CRYSTAL SHELLS (Deep Space, Sakura, Aurora, Phoenix, Jellyfish) — 100% seamless optical crystal!\n    res.albedo = mix(accent * 0.55, tint * 0.85, 0.50);\n    res.emissive = glow * pow(fr, 2.6) * 0.22 * intensity;\n    res.inkGlowWeight = 0.42;\n    res.inkMetalHint = 0.55;\n  } else if (layerId == 47) {\n    // 47. CATHEDRAL GLASS — Authentic face-aligned Gothic Rose Window & Leaded Quarry stained glass (pure jewel panes + dark pewter mullions!)\n    let cw = evalCathedralWindow(lp, ln, p0);\n    let leadMask = max(cw.x, smoothstep(0.76, 0.94, edgeMask));\n    let paneInner = cw.y * (1.0 - smoothstep(0.68, 0.88, edgeMask));\n    let paneH = cw.z;\n    let ripple = cw.w;\n    // 5 pure Gothic cathedral jewel tones — branchless select, ONE clean pure color per leaded pane!\n    var jewel = vec3<f32>(0.42, 0.08, 0.68); // Royal Amethyst\n    jewel = select(jewel, vec3<f32>(0.88, 0.50, 0.04), paneH < 0.80); // Sunlit Amber Gold\n    jewel = select(jewel, vec3<f32>(0.04, 0.54, 0.22), paneH < 0.60); // Cathedral Emerald\n    jewel = select(jewel, vec3<f32>(0.04, 0.18, 0.78), paneH < 0.40); // Chartres Sapphire\n    jewel = select(jewel, vec3<f32>(0.76, 0.04, 0.09), paneH < 0.20); // Ruby Crimson\n    let glassLit = jewel * ripple * (0.48 + 0.62 * paneInner);\n    let pewterLead = vec3<f32>(0.06, 0.065, 0.078);\n    res.albedo = mix(glassLit, pewterLead, leadMask);\n    res.metalDelta = mix(-0.18, 0.78, leadMask);\n    res.roughDelta = mix(-0.08, 0.36, leadMask);\n    // Warm sunlit transmission glow radiating from each leaded pane center while pewter cames stay crisp dark metal\n    res.emissive = jewel * (1.0 - leadMask) * (0.20 + 0.62 * paneInner + pow(fr, 2.2) * 0.16) * intensity * 0.72;\n    res.inkMetalHint = 0.82;\n    res.inkGlowWeight = 0.26;\n  } else if (layerId == 48) {\n    // 48. ELDRITCH GRIMOIRE (Horror) — Cursed obsidian seams veined with pulsing crimson-violet occult sigils\n    let g1 = abs(orcGyroid3(lp * (p0 * 1.35) + vec3<f32>(0.0, t * 0.18, 0.0)));\n    let g2 = abs(orcGyroid3(lp * (p0 * 2.8) - vec3<f32>(t * 0.12, 0.0, t * 0.16)));\n    let sigilVein = (1.0 - smoothstep(0.02, 0.15, g1)) * (0.55 + 0.45 * (1.0 - smoothstep(0.05, 0.32, g2)));\n    let pulse = 0.72 + 0.28 * sin(t * 2.4 + lp.y * 4.5);\n    res.albedo = mix(accent * 0.45, tint * 0.92, smoothstep(0.10, 0.65, g1));\n    res.roughDelta = mix(-0.14, 0.12, smoothstep(0.06, 0.25, g1));\n    let occultCol = mix(glow, vec3<f32>(0.55, 0.12, 0.88), smoothstep(0.35, 0.85, g2));\n    res.emissive = occultCol * (sigilVein * (0.95 + p1 * 0.85) * pulse + pow(fr, 2.5) * 0.32) * intensity;\n    res.inkGlowWeight = 0.65;\n    res.inkMetalHint = 0.40;\n  } else if (layerId == 49) {\n    // 49. NOIR CIPHER (Thriller) — Sleek satin-brushed gunmetal titanium with whisper-subtle micro-etched amber cipher hairlines\n    let brush = 0.5 + 0.5 * sin(lp.x * 52.0 + lp.z * 16.0 + orcGyroid3(lp * 5.0) * 0.9);\n    let rainStreak = smoothstep(0.78, 0.98, 0.5 + 0.5 * sin(lp.x * 16.0 + lp.z * 16.0) * cos(lp.y * 8.5 + t * 1.1));\n    // Subtle sparse hairline bevel trim + quiet micro-cipher dashes (dramatically restrained vs heavy grid!)\n    let bevelTrim = (1.0 - smoothstep(0.008, 0.024, abs(edgeMask - 0.54))) * smoothstep(0.35, 0.85, sin(lp.y * 12.0 + lp.x * 9.0 - t * 1.2) * 0.5 + 0.5);\n    let cipherTick = (1.0 - smoothstep(0.006, 0.018, abs(fract(lp.y * (p0 * 0.42)) - 0.5))) * smoothstep(0.76, 0.96, sin(lp.x * 8.5 + lp.z * 8.5 - t * 1.4) * 0.5 + 0.5) * smoothstep(0.32, 0.72, edgeMask);\n    let trace = max(bevelTrim * 0.65, cipherTick * 0.85);\n    res.albedo = mix(accent * 0.68, tint * (0.88 + 0.18 * brush), 0.58 + edgeMask * 0.28);\n    res.roughDelta = -rainStreak * 0.12 + (brush - 0.5) * 0.07;\n    let noirRim = mix(vec3<f32>(0.88, 0.18, 0.22), glow, 0.72);\n    res.emissive = (glow * trace * 0.28 + noirRim * pow(fr, 3.2) * 0.18) * p1 * intensity;\n    res.inkMetalHint = 0.88;\n    res.inkGlowWeight = 0.36;\n  } else if (layerId == 50) {\n    // 50. ELVEN SANCTUM (High Fantasy) — Carved pale moonstone marble + emerald-gold elven filigree\n    let warp = orcGyroid3(lp * (p0 * 0.85));\n    let vein = 1.0 - smoothstep(0.02, 0.18, abs(sin((lp.x + lp.y * 0.75 + warp * 0.42) * 5.4)));\n    let filigree = (1.0 - smoothstep(0.02, 0.09, abs(orcGyroid3(lp * 7.2)))) * smoothstep(0.35, 0.85, edgeMask);\n    let goldTone = vec3<f32>(0.92, 0.72, 0.28);\n    res.albedo = mix(tint, mix(accent, goldTone, 0.38), vein * 0.42);\n    res.albedo = mix(res.albedo, goldTone, filigree * 0.82);\n    res.metalDelta = filigree * 0.72;\n    res.roughDelta = -filigree * 0.12;\n    res.emissive = glow * (filigree * 0.45 + pow(fr, 2.4) * 0.28) * intensity;\n    res.inkMetalHint = 0.92;\n    res.inkGlowWeight = 0.48;\n  } else if (layerId == 51) {\n    // 51. AETHER BOILER (Steampunk) — Riveted burnished brass & hammered copper hull with furnace seams\n    let plateSeam = 1.0 - smoothstep(0.015, 0.055, abs(fract(lp.y * 3.2) - 0.5));\n    let hammer = 0.5 + 0.5 * orcGyroid3(lp * 16.0);\n    let brassCopper = mix(vec3<f32>(0.68, 0.34, 0.14), tint * 1.12, 0.45 + 0.55 * hammer);\n    let bezelMask = smoothstep(0.42, 0.78, edgeMask);\n    res.albedo = mix(accent * 0.38, brassCopper, bezelMask * 0.88 + 0.12);\n    res.albedo = mix(res.albedo, accent * 0.25, plateSeam * 0.55);\n    res.roughDelta = (hammer - 0.5) * 0.12 + plateSeam * 0.16;\n    let furnace = (0.72 + 0.28 * sin(t * 3.2 + lp.y * 5.0)) * plateSeam;\n    res.emissive = glow * (furnace * 0.82 + pow(fr, 2.6) * 0.22) * p1 * intensity;\n    res.inkMetalHint = 0.94;\n    res.inkGlowWeight = 0.44;\n  } else if (layerId == 52) {\n    // 52. ETHEREAL — Smoked prism exterior preserving the beloved billowing spirit-smoke & eclipse halo look\n    let smoke = orcGyroid3(lp * 3.8 + vec3<f32>(t * 0.22, -t * 0.18, -t * 0.14)) * 0.34 + 0.5;\n    res.albedo = mix(vec3<f32>(0.014, 0.018, 0.030), accent * 0.72, smoothstep(0.28, 0.78, smoke));\n    res.emissive = glow * pow(fr, 2.2) * (0.35 + 0.35 * smoke) * intensity * 0.55;\n    res.inkGlowWeight = 0.32;\n  } else if (layerId == 53) {\n    // 53. MOTHER OF PEARL — Warm creamy ivory-blush nacre with flowing lamellar shell bands & pastel rose/aqua/gold sheen\n    let gFlow = orcGyroid3(lp * (p0 * 0.85) + vec3<f32>(1.2, -0.8, 0.6));\n    let lamellae = 0.5 + 0.5 * sin((lp.x * 2.2 + lp.y * 3.1 + lp.z * 1.8 + gFlow * 1.35) * p0);\n    let silkyBand = smoothstep(0.18, 0.86, lamellae);\n    let cosV = clamp(1.0 - pow(clamp(fr, 0.0, 1.0), 0.45), 0.0, 1.0);\n    let rawIrid = evalThinFilmIrid(cosV, gFlow * 0.36 + silkyBand * 0.28 + t * 0.03);\n    // Soft luminous pastel mother-of-pearl palette (warm ivory + blush rose + seafoam + champagne gold)\n    let pastelNacre = mix(vec3<f32>(0.97, 0.92, 0.90), rawIrid, 0.42 + 0.28 * clamp(p1, 0.0, 1.0));\n    let pearlBody = mix(accent * 0.94, tint * 1.04, 0.42 + 0.58 * silkyBand);\n    res.albedo = mix(pearlBody, pastelNacre, 0.56 + fr * 0.36);\n    res.roughDelta = (1.0 - silkyBand) * 0.06 - fr * 0.04;\n    res.emissive = pastelNacre * (pow(fr, 1.85) * 0.34 + silkyBand * 0.14) * intensity * 0.58;\n    res.inkMetalHint = 0.88;\n    res.inkGlowWeight = 0.20;\n  } else if (layerId == 54) {\n    // 54. ABALONE SHELL — Polished Paua abalone shell with dark organic growth veins framing peacock-teal, violet & magenta swirls\n    let gSwirl = orcGyroid3(lp * (p0 * 0.72) + vec3<f32>(-0.9, 1.4, 0.5));\n    let shellWave = sin((lp.x * 1.9 + lp.y * 2.4 - lp.z * 1.6 + gSwirl * 1.85) * (p0 * 0.92));\n    let growthBand = 1.0 - smoothstep(0.06, 0.28, abs(shellWave));\n    let cosV = clamp(1.0 - pow(clamp(fr, 0.0, 1.0), 0.45), 0.0, 1.0);\n    // Vivid jewel Paua spectrum: peacock teal, royal indigo-violet, emerald, electric magenta\n    let pauaRaw = evalThinFilmIrid(cosV, gSwirl * 0.58 + shellWave * 0.32 + 0.42 + t * 0.04);\n    let pauaBoost = clamp((pauaRaw - vec3<f32>(0.12)) * 1.28, vec3<f32>(0.02), vec3<f32>(1.0));\n    let peacock = mix(vec3<f32>(0.04, 0.62, 0.66), pauaBoost, 0.72 + 0.24 * clamp(p1, 0.0, 1.0));\n    let darkVein = vec3<f32>(0.035, 0.032, 0.068);\n    res.albedo = mix(peacock, darkVein, growthBand * 0.78);\n    res.metalDelta = mix(0.18, -0.18, growthBand);\n    res.roughDelta = growthBand * 0.12 - 0.03;\n    res.emissive = pauaBoost * (1.0 - growthBand * 0.75) * (0.20 + pow(fr, 1.7) * 0.48) * intensity * 0.68;\n    res.inkMetalHint = 0.85;\n    res.inkGlowWeight = 0.28;\n  } else if (layerId == 55) {\n    // 55. ROSE QUARTZ PEARL — Dreamy pastel blush-pink & lilac holographic fairy-pearl crystal with champagne diamond dust!\n    let gSilk = orcGyroid3(lp * (p0 * 0.95) + vec3<f32>(0.0, t * 0.08, 0.5)) * 0.34 + 0.5;\n    let cosV = clamp(1.0 - pow(clamp(fr, 0.0, 1.0), 0.45), 0.0, 1.0);\n    let holoPastel = mix(vec3<f32>(1.0, 0.84, 0.94), evalThinFilmIrid(cosV, gSilk * 0.52 + t * 0.04), 0.52);\n    // Delicate sparkling champagne diamond-dust micro-glitter specks\n    let gCell = lp * 13.5;\n    let gRnd = orcHash33(floor(gCell));\n    let gDist = length(fract(gCell) - (vec3<f32>(0.22) + gRnd * 0.56));\n    let glitter = (1.0 - smoothstep(0.03, 0.11, gDist)) * step(0.64, gRnd.z) * (0.5 + 0.5 * sin(t * 4.5 + gRnd.x * 28.0 + fr * 8.0));\n    let blushBody = mix(tint * 1.02, accent * 1.04, gSilk * 0.55);\n    res.albedo = mix(blushBody, holoPastel, 0.46 + fr * 0.42);\n    res.roughDelta = -0.02;\n    res.emissive = (holoPastel * (pow(fr, 1.75) * 0.44 + gSilk * 0.18) + vec3<f32>(1.35, 1.22, 1.10) * glitter * 1.15) * intensity * 0.65;\n    res.inkMetalHint = 0.86;\n    res.inkGlowWeight = 0.26;\n  }\n  // @SURF_BODY_END\n\n  return res;\n}\n\n// @RELIEF_FN_START\n// Procedural 3D surface heightfield for physical normal-map relief on matte, carved, & liquid-metal materials\nfn evalSurfaceHeight(layerId: i32, lp: vec3<f32>, ln: vec3<f32>, p0: f32, t: f32) -> f32 {\n  // @RELIEF_BODY_START\n  if (layerId == 9) {\n    let v = evalMagmaBasalt(lp, p0, 0.0);\n    return smoothstep(0.008, 0.095, v.y) * 0.72 + orcFbm2(lp * 7.5) * 0.28;\n  } else if (layerId == 5) {\n    return orcFbm2(vec3<f32>(lp.x * 4.5, lp.y * 9.5, lp.z * 4.5)) * 0.75 + orcNoise3(lp * 11.0) * 0.25;\n  } else if (layerId == 8) {\n    let rustPatch = orcFbm2(lp * (p0 * 0.52) + vec3<f32>(2.4, -1.7, 3.1));\n    let pit = orcVoronoi3(lp * (p0 * 0.65)).x;\n    return rustPatch * 0.60 + pit * 0.40;\n  } else if (layerId == 10) {\n    return orcFbm2(lp * (p0 * 1.2)) * 0.35 + orcNoise3(vec3<f32>(lp.x * 24.0, lp.y * 5.0, lp.z * 24.0)) * 0.12;\n  } else if (layerId == 14) {\n    let vorC = orcVoronoi3(lp * (p0 * 0.58) + vec3<f32>(1.4, -2.2, 0.9));\n    let crack = 1.0 - smoothstep(0.008, 0.042, vorC.y);\n    return orcFbm2(vec3<f32>(lp.x * 4.2, lp.y * 10.0, lp.z * 4.2)) * 0.68 - crack * 0.65;\n  } else if (layerId == 15) {\n    let fg = evalFungalSurface(lp, ln, p0);\n    return fg.x * 0.82 + fg.z * 0.24 - fg.w * 0.22;\n  } else if (layerId == 16) {\n    let wg = evalWoodGrain(lp, ln, p0);\n    return wg.x * 0.42 + wg.y * 0.26 - wg.z * 0.75;\n  } else if (layerId == 20 || layerId == 40) {\n    let w1 = sin(lp.x * p0 * 2.2 + lp.z * p0 * 1.8 - t * 2.2);\n    let w2 = cos(lp.y * p0 * 1.9 - lp.z * p0 * 1.6 + t * 1.7);\n    let w3 = sin((lp.x - lp.y) * p0 * 2.7 + t * 2.5) * 0.45;\n    return (w1 + w2 + w3) * 0.20;\n  } else if (layerId == 29) {\n    return orcFbm2(lp * 8.0) * 0.32;\n  } else if (layerId == 47) {\n    let cw = evalCathedralWindow(lp, ln, p0);\n    return cw.x * 0.78 + cw.w * 0.14;\n  } else if (layerId == 49) {\n    return (0.5 + 0.5 * orcGyroid3(lp * 11.0)) * 0.22;\n  } else if (layerId == 51) {\n    let seam = 1.0 - smoothstep(0.015, 0.055, abs(fract(lp.y * 3.2) - 0.5));\n    return (0.5 + 0.5 * orcGyroid3(lp * 16.0)) * 0.38 - seam * 0.45;\n  } else if (layerId == 53 || layerId == 54) {\n    let gShell = orcGyroid3(lp * (p0 * 0.80));\n    return sin((lp.x * 2.0 + lp.y * 2.6 + lp.z * 1.7 + gShell * 1.4) * p0) * 0.16;\n  }\n  // @RELIEF_BODY_END\n  return 0.0;\n}\n\nfn surfaceReliefStrength(layerId: i32) -> f32 {\n  if (layerId == 9) { return 0.32; }\n  if (layerId == 15) { return 0.28; }\n  if (layerId == 16) { return 0.24; }\n  if (layerId == 8 || layerId == 47) { return 0.22; }\n  if (layerId == 5 || layerId == 14) { return 0.18; }\n  if (layerId == 20 || layerId == 40) { return 0.16; }\n  if (layerId == 51) { return 0.12; }\n  if (layerId == 29 || layerId == 49 || layerId == 53 || layerId == 54) { return 0.07; }\n  if (layerId == 10) { return 0.05; }\n  return 0.0;\n}\n// @RELIEF_FN_END\n\nfn evalLightGGX(\n  N: vec3<f32>,\n  V: vec3<f32>,\n  L: vec3<f32>,\n  radiance: vec3<f32>,\n  albedo: vec3<f32>,\n  metalness: f32,\n  roughness: f32,\n  clearcoat: f32\n) -> vec3<f32> {\n  let NdotL = max(dot(N, L), 0.0);\n  if (NdotL <= 0.0) { return vec3<f32>(0.0); }\n  let NdotV = max(dot(N, V), 0.001);\n  let H = normalize(V + L);\n  let NdotH = max(dot(N, H), 0.0);\n  let VdotH = max(dot(V, H), 0.0);\n\n  let a = roughness * roughness;\n  let a2 = max(a * a, 0.0004);\n  let denom = NdotH * NdotH * (a2 - 1.0) + 1.0;\n  let D = a2 / (3.14159265 * denom * denom);\n\n  let k = (roughness + 1.0) * (roughness + 1.0) * 0.125;\n  let Gv = NdotV / (NdotV * (1.0 - k) + k);\n  let Gl = NdotL / (NdotL * (1.0 - k) + k);\n  let G = Gv * Gl;\n\n  let F0 = mix(vec3<f32>(0.04), albedo, metalness);\n  let F = F0 + (vec3<f32>(1.0) - F0) * pow(clamp(1.0 - VdotH, 0.0, 1.0), 5.0);\n\n  let spec = (D * G * F) / max(4.0 * NdotV * NdotL, 0.001);\n  let kD = (vec3<f32>(1.0) - F) * (1.0 - metalness);\n  var out = (kD * albedo * 0.31830989 + spec) * radiance * NdotL;\n\n  if (clearcoat > 0.01) {\n    let ccRough = max(0.08, roughness * 0.45);\n    let ca2 = ccRough * ccRough * ccRough * ccRough;\n    let cd = NdotH * NdotH * (ca2 - 1.0) + 1.0;\n    let cD = ca2 / (3.14159265 * cd * cd);\n    let cF = 0.04 + 0.96 * pow(clamp(1.0 - VdotH, 0.0, 1.0), 5.0);\n    out = out + vec3<f32>(cD * cF * 0.32 * clearcoat) * radiance * NdotL;\n  }\n  return out;\n}\n\nfn acesToneMap(x: vec3<f32>) -> vec3<f32> {\n  let a = 2.51;\n  let b = 0.03;\n  let c = 2.43;\n  let d = 0.59;\n  let e = 0.14;\n  return clamp((x * (a * x + vec3<f32>(b))) / (x * (c * x + vec3<f32>(d)) + vec3<f32>(e)), vec3<f32>(0.0), vec3<f32>(1.0));\n}\n\n@fragment\nfn fs_main(in: VertexOut) -> @location(0) vec4<f32> {\n  let decal = textureSample(decalTex, decalSampler, in.uv);\n  let nMap = textureSample(normalTex, decalSampler, in.uv).xyz * 2.0 - vec3<f32>(1.0);\n\n  let camDelta = scene.cameraPosTime.xyz - in.worldPos;\n  let camDist = length(camDelta);\n  let V = camDelta / max(camDist, 0.0001);\n  let baseQuality = i32(scene.bgExposure.z + 0.5);\n  let qualityTier = select(select(max(baseQuality - 1i, 0i), baseQuality, camDist < 13.5), 0i, camDist > 21.0);\n  let m3 = mat3x3<f32>(die.model[0].xyz, die.model[1].xyz, die.model[2].xyz);\n  let edgeSoft = clamp(die.params.w, 0.0, 1.0);\n  let edgeBlend = smoothstep(0.42, 1.0, in.edgeMask) * edgeSoft * 0.62;\n  let locRadN = normalize(in.localPos + vec3<f32>(0.0001));\n  let locN = normalize(mix(normalize(in.localNormal), locRadN, edgeBlend));\n  let geoN = normalize(mix(normalize(in.worldNormal), normalize(m3 * locRadN), edgeBlend));\n  let T = normalize(in.worldTangent.xyz - geoN * dot(geoN, in.worldTangent.xyz));\n  let B = cross(geoN, T) * in.worldTangent.w;\n\n  let numDepth = die.numColorDepth.a;\n  // Strictly isolate face decals/carving from bevel edges so bevels NEVER bleed UV edges!\n  let faceMask = 1.0 - smoothstep(0.46, 0.52, in.edgeMask);\n  let nScale = 0.95 * numDepth * faceMask;\n  var N = normalize(T * (nMap.x * nScale) + B * (nMap.y * nScale) + geoN * max(nMap.z, 0.1));\n\n  let layerId = i32(die.accentLayer.a + 0.5);\n  let inkFinish = i32(die.glowFinish.a + 0.5);\n  let interiorMode = i32(die.interiorCtrl.x + 0.5);\n  let labelVfxMode = i32(die.localGravity.w + 0.5);\n  let t = scene.cameraPosTime.w;\n\n  let numFill = smoothstep(0.18, 0.72, decal.r) * faceMask;\n  let cavityAO = decal.g * faceMask;\n  let ornMask = smoothstep(0.2, 0.75, decal.b) * faceMask * (1.0 - numFill);\n  let chiselLip = decal.a * faceMask;\n\n  // @RELIEF_CALL_START\n  // Uniform-guarded 1-tap Mikkelsen surface-gradient bump mapping (3x faster than 3-tap finite diff & 100% WGSL uniformity-safe)\n  let baseRelief = surfaceReliefStrength(layerId);\n  if (baseRelief > 0.001) {\n    let p0Surf = max(die.params.x, 0.25);\n    let hC = evalSurfaceHeight(layerId, in.localPos, locN, p0Surf, t);\n    let dPdx = dpdx(in.worldPos);\n    let dPdy = dpdy(in.worldPos);\n    let dhdx = dpdx(hC);\n    let dhdy = dpdy(hC);\n    let reliefFade = 1.0 - smoothstep(14.0, 26.0, camDist);\n    let reliefStr = baseRelief * (1.0 - numFill * 0.72) * reliefFade;\n    if (reliefStr > 0.008 && (qualityTier > 0i || camDist < 7.2)) {\n      let r1 = cross(dPdy, N);\n      let r2 = cross(N, dPdx);\n      let det = dot(dPdx, r1);\n      let absDet = abs(det);\n      if (absDet > 1e-6) {\n        let surfGrad = (r1 * dhdx + r2 * dhdy) * (sign(det) / absDet);\n        let gLen = length(surfGrad);\n        let clampedGrad = surfGrad * (min(gLen, 2.2) / max(gLen, 1e-5));\n        N = normalize(N - clampedGrad * (reliefStr * 0.52));\n      }\n    }\n  }\n  // @RELIEF_CALL_END\n\n  let fresnel = pow(1.0 - clamp(abs(dot(N, V)), 0.0, 1.0), 2.2);\n\n  let orcRes = evalOrcSurfaceLayer(\n    layerId,\n    in.localPos,\n    locN,\n    in.edgeMask,\n    fresnel,\n    t,\n    die.tintIntensity.rgb,\n    die.accentLayer.rgb,\n    die.glowFinish.rgb,\n    die.tintIntensity.a,\n    die.params\n  );\n\n  // Only sample high-frequency patina grain on engraved ink pixels (~90% pixel ALU skip!)\n  var patina = 0.98;\n  if (numFill > 0.01) {\n    patina = 0.86 + 0.24 * orcNoise3(in.localPos * 28.0);\n  }\n\n  var bodyColor = orcRes.albedo;\n  bodyColor = mix(bodyColor, bodyColor * 1.08 + vec3<f32>(0.012), smoothstep(0.74, 1.0, in.edgeMask) * 0.20);\n\n  let numColor = die.numColorDepth.rgb;\n  let numOutline = die.numOutlineCrit.rgb;\n\n  // Skip Label VFX completely on non-numeral pixels or static labels\n  var vfx: LabelVfxResult;\n  vfx.albedoOverride = numColor;\n  vfx.albedoMix = 0.0;\n  vfx.emissiveAdd = vec3<f32>(0.0);\n  if (labelVfxMode > 0i && (numFill + cavityAO + ornMask + chiselLip) > 0.01) {\n    vfx = evalLabelVfx(\n      labelVfxMode,\n      numFill,\n      cavityAO,\n      ornMask,\n      chiselLip,\n      in.localPos,\n      normalize(die.localGravity.xyz + vec3<f32>(0.0, 0.0001, 0.0)),\n      fresnel,\n      t,\n      numColor,\n      die.glowFinish.rgb,\n      die.tintIntensity.a\n    );\n  }\n\n  let ornColor = mix(bodyColor * 0.65, numColor, 0.36);\n  bodyColor = mix(bodyColor, ornColor, ornMask * (0.28 + 0.32 * numDepth));\n\n  let grooveShade = clamp(cavityAO * (0.45 + 0.55 * numDepth), 0.0, 0.85);\n  bodyColor = mix(bodyColor, mix(bodyColor * 0.32, numOutline * 0.55, 0.5), grooveShade * 0.78);\n\n  let bodyLum = dot(orcRes.albedo, vec3<f32>(0.299, 0.587, 0.114));\n  var organicInk = mix(numColor * patina, vfx.albedoOverride * patina, vfx.albedoMix);\n  organicInk = mix(organicInk, organicInk * (0.76 + 0.38 * bodyLum) + orcRes.albedo * 0.22, 0.20);\n  let wallShadow = clamp(cavityAO * 0.55, 0.0, 0.45);\n  organicInk = organicInk * mix(1.0, 0.82, wallShadow * (1.0 - numFill * 0.55));\n\n  if (inkFinish == 3) {\n    let frosted = mix(bodyColor * 1.28 + vec3<f32>(0.08), numColor, 0.22);\n    bodyColor = mix(bodyColor, frosted * patina, numFill * 0.78);\n  } else {\n    let inkOpacity = mix(0.86, 0.96, numDepth);\n    bodyColor = mix(bodyColor, organicInk, numFill * inkOpacity);\n  }\n\n  bodyColor = bodyColor + (bodyColor * 0.24 + vec3<f32>(0.035)) * chiselLip * numDepth * 0.55;\n\n  var roughness = clamp(die.surfacePbr.y + orcRes.roughDelta, 0.04, 0.98);\n  var targetInkRough = 0.42;\n  if (inkFinish == 2) { targetInkRough = 0.24; }\n  else if (inkFinish == 3) { targetInkRough = 0.84; }\n  else if (inkFinish == 4) { targetInkRough = 0.32; }\n  else if (inkFinish == 0) { targetInkRough = mix(0.44, 0.24, orcRes.inkMetalHint); }\n  roughness = mix(roughness, targetInkRough, numFill * 0.82);\n  roughness = mix(roughness, clamp(roughness + 0.18, 0.1, 0.95), ornMask * 0.5);\n\n  var metalness = clamp(die.surfacePbr.x + orcRes.metalDelta, 0.0, 1.0);\n  var targetInkMetal = 0.12;\n  if (inkFinish == 2) { targetInkMetal = 0.88; }\n  else if (inkFinish == 3) { targetInkMetal = metalness * 0.35; }\n  else if (inkFinish == 0) { targetInkMetal = mix(0.14, 0.84, orcRes.inkMetalHint); }\n  metalness = mix(metalness, targetInkMetal, numFill * 0.82);\n\n  // Strict matte discipline: matte rock/bone/wood/magma/dragon-scales NEVER receive glossy glass clearcoat!\n  let isOpticalGlass = interiorMode > 0 && interiorMode != 6;\n  let glassCoat = select(0.0, die.interiorCtrl.y * 0.82, isOpticalGlass);\n  let matteCoatDamp = select(1.0 - smoothstep(0.44, 0.76, roughness), 1.0, isOpticalGlass);\n  let clearcoat = min(max(die.surfacePbr.z * matteCoatDamp, glassCoat), 0.90) * (1.0 - numFill * 0.72);\n\n  let keyL = vec3<f32>(0.360041, 0.828095, 0.432049);\n  let fillL = vec3<f32>(-0.669534, 0.618031, 0.412021);\n  let rimL = vec3<f32>(-0.435714, 0.532539, -0.726190);\n\n  var lo = evalLightGGX(N, V, keyL, vec3<f32>(2.45, 2.34, 2.16), bodyColor, metalness, roughness, clearcoat);\n  lo = lo + evalLightGGX(N, V, fillL, vec3<f32>(0.78, 0.86, 1.05), bodyColor, metalness, roughness, clearcoat * 0.5);\n  if (qualityTier > 0i) {\n    lo = lo + evalLightGGX(N, V, rimL, vec3<f32>(0.92, 1.04, 1.32), bodyColor, metalness, roughness, clearcoat * 0.6);\n  } else {\n    let rimWrap = max(dot(N, rimL), 0.0);\n    lo = lo + bodyColor * (1.0 - metalness) * vec3<f32>(0.28, 0.32, 0.42) * rimWrap;\n  }\n\n  let trans = die.surfacePbr.w;\n  if (trans > 0.05) {\n    let backScatter = pow(clamp(dot(V, -keyL), 0.0, 1.0), 2.5) * 0.35 + (1.0 - abs(dot(N, V))) * 0.25;\n    lo = lo + bodyColor * backScatter * trans * 0.65;\n  }\n\n  let R = reflect(-V, N);\n  let envSpec = evalStudioEnv(R, roughness);\n  let envDiff = select(\n    mix(vec3<f32>(0.08, 0.085, 0.105), vec3<f32>(0.34, 0.36, 0.42), N.y * 0.5 + 0.5),\n    evalStudioEnv(N, 0.92),\n    qualityTier > 0i\n  );\n  let F0 = mix(vec3<f32>(0.04), bodyColor, metalness);\n  let Fenv = F0 + (max(vec3<f32>(1.0 - roughness), F0) - F0) * pow(clamp(1.0 - max(dot(N, V), 0.0), 0.0, 1.0), 5.0);\n  // Rough matte surfaces suppress specular environment sheen so basalt/stone/bone/wood look authentically matte\n  let matteEnvDamp = mix(0.62, 0.08, smoothstep(0.32, 0.88, roughness));\n  let envGain = select(matteEnvDamp, 1.05, metalness > 0.55);\n  let ambient = ((vec3<f32>(1.0) - Fenv) * (1.0 - metalness) * bodyColor * envDiff * 1.05 + Fenv * envSpec * envGain) * (1.0 - cavityAO * 0.42);\n\n  // Volumetric 3D Interior Raymarch — skipped completely on solid dice or opaque numeral ink pixels!\n  var vol: VolumetricResult;\n  vol.radiance = vec3<f32>(0.0);\n  vol.shellMix = 0.0;\n  // @VOL_CALL_START\n  if (interiorMode > 0 && die.interiorCtrl.y > 0.02 && numFill < 0.94) {\n    vol = evalVolumetricInterior(\n      interiorMode,\n      layerId,\n      die.interiorCtrl.y,\n      die.interiorCtrl.z,\n      die.interiorCtrl.w,\n      in.localPos,\n      locN,\n      in.worldPos,\n      geoN,\n      V,\n      m3,\n      die.localGravity.xyz,\n      die.sloshOptics.x,\n      die.sloshOptics.y,\n      die.sloshOptics.z,\n      die.sloshOptics.w,\n      t,\n      in.edgeMask,\n      die.tintIntensity.rgb,\n      die.accentLayer.rgb,\n      die.glowFinish.rgb,\n      die.tintIntensity.a,\n      qualityTier\n    );\n  }\n  // @VOL_CALL_END\n\n  // Keep carved numerals & groove ink sharply legible on top of transparent glass!\n  let glassWindow = vol.shellMix * (1.0 - clamp(numFill * 0.95 + cavityAO * 0.52 + ornMask * 0.45, 0.0, 0.96));\n  var glassSpecShell = vec3<f32>(0.0);\n  if (isOpticalGlass && glassWindow > 0.01) {\n    let ndvGlass = clamp(abs(dot(N, V)), 0.0, 1.0);\n    let glassFres = 0.03 + 0.56 * pow(1.0 - ndvGlass, 4.5);\n    glassSpecShell = envSpec * glassFres + evalLightGGX(N, V, keyL, vec3<f32>(2.1, 2.0, 1.9), vec3<f32>(0.015), 0.0, 0.055, 0.85) * 0.52;\n  }\n  let opaqueLit = ambient + lo;\n  let combinedLit = mix(opaqueLit, vol.radiance + glassSpecShell, glassWindow);\n\n  // Emissive + carved rune glow + Label VFX + crit highlight VFX (suppress outer surface emissive bleed on clear glass windows)\n  let windowSuppress = select(glassWindow * 0.65, glassWindow * 0.92, isOpticalGlass);\n  var emissive = orcRes.emissive * (1.0 - numFill * 0.55) * (1.0 - windowSuppress);\n  var glowStrength = 0.0;\n  if (inkFinish == 4) { glowStrength = 0.92; }\n  else if (inkFinish == 0) { glowStrength = orcRes.inkGlowWeight * 0.48; }\n  else if (inkFinish == 1 || inkFinish == 2) { glowStrength = clamp(die.tintIntensity.a * 0.08, 0.0, 0.12); }\n\n  if (glowStrength > 0.005) {\n    let channelGlow = mix(numColor, die.glowFinish.rgb, 0.42);\n    emissive = emissive + channelGlow * (numFill * 0.85 + cavityAO * 0.25 + ornMask * 0.22) * glowStrength * max(0.35, die.tintIntensity.a * 0.72);\n  }\n  emissive = emissive + vfx.emissiveAdd;\n\n  let critStrength = die.numOutlineCrit.a;\n  if (critStrength > 0.01) {\n    let critPulse = 0.7 + 0.3 * sin(t * 5.2);\n    let critMode = i32(die.critColorMode.a + 0.5);\n    if (critMode == 0) {\n      emissive = emissive + die.critColorMode.rgb * (numFill * 2.0 + cavityAO * 0.75 + ornMask * 0.65 + fresnel * 0.32) * critStrength * critPulse;\n    } else {\n      emissive = emissive + die.critColorMode.rgb * (pow(max(fresnel, 0.0001), 1.5) * 2.0 + in.edgeMask * 0.88 + numFill * 0.68) * critStrength * critPulse;\n    }\n  }\n\n  // AAA Ultra-Fast Gyroid SDF + Dual-Band HDR Phase-Front Appear / Disappear Transition\n  // (~14 ALU ops vs ~240 ALU ops for multi-tap 3D noise; runs strictly after all texture/derivative ops!)\n  let appearVal = clamp(die.appearCtrl.x, 0.0, 1.0);\n  var appearGlow = vec3<f32>(0.0);\n  if (appearVal < 0.998) {\n    if (appearVal <= 0.004) {\n      discard;\n    }\n    let aMode = i32(die.appearCtrl.y + 0.5);\n    let aSeed = die.sloshOptics.w;\n    let lp = in.localPos;\n    let hNorm = clamp(lp.y * 0.56 + 0.5, 0.0, 1.0);\n    // 2-octave analytical 3D Gyroid field normalized cleanly to [0..1]\n    let gCoarse = clamp(orcGyroid3(lp * 4.4 + vec3<f32>(aSeed * 2.1, t * 0.65, -aSeed * 1.4)) * 0.34 + 0.5, 0.0, 1.0);\n    let gFine = clamp(orcGyroid3(lp * 9.8 + vec3<f32>(-t * 1.15, aSeed * 3.1, t * 0.85)) * 0.34 + 0.5, 0.0, 1.0);\n    var metric = hNorm;\n    var bandWidth = 0.15;\n    var edgeCol = mix(die.glowFinish.rgb, vec3<f32>(0.82, 0.94, 1.0), 0.42);\n    var coreHotCol = vec3<f32>(1.95, 2.05, 2.25);\n\n    if (aMode == 0) {\n      // Crystal Condensation: faceted frost-prism crystallization wave + diamond edge flare\n      let facets = abs(sin(lp.x * 7.2 + lp.z * 5.6) * cos(lp.y * 7.2 - lp.x * 4.8));\n      metric = mix(hNorm, facets * 0.58 + gCoarse * 0.42, 0.56);\n      bandWidth = 0.17;\n      edgeCol = mix(vec3<f32>(0.48, 0.88, 1.45), die.glowFinish.rgb, 0.42) * (1.25 + fresnel * 1.5);\n      coreHotCol = vec3<f32>(1.85, 2.35, 2.65);\n    } else if (aMode == 1) {\n      // Volcanic Ember Forge: incandescent tectonic magma crust burning from white-hot fissures\n      metric = gCoarse * 0.58 + gFine * 0.28 + (1.0 - hNorm) * 0.14;\n      bandWidth = 0.20;\n      edgeCol = mix(vec3<f32>(1.65, 0.22, 0.03), vec3<f32>(2.15, 0.95, 0.18), gFine);\n      coreHotCol = vec3<f32>(2.65, 2.20, 1.10);\n    } else if (aMode == 2) {\n      // Molten Anvil Cast: crucible pour-line solidifying bottom-to-top with slag sparks\n      metric = hNorm * 0.80 + gFine * 0.20;\n      bandWidth = 0.14;\n      edgeCol = vec3<f32>(1.95, 1.05, 0.28);\n      coreHotCol = vec3<f32>(2.75, 2.45, 1.75);\n    } else if (aMode == 3) {\n      // Quicksilver Coalesce: mirror-chrome liquid-metal droplet meniscus\n      let radField = 1.0 - clamp(length(lp) * 0.48, 0.0, 0.72);\n      metric = gCoarse * 0.64 + radField * 0.36;\n      bandWidth = 0.15;\n      edgeCol = mix(vec3<f32>(0.85, 0.98, 1.32), die.glowFinish.rgb, 0.45) * (1.2 + fresnel * 1.75);\n      coreHotCol = vec3<f32>(2.40, 2.55, 2.80);\n    } else if (aMode == 4) {\n      // Astral Wisp Phase: swirling spectral nebula vortex + constellation spark fringe\n      let ang = atan2(lp.z, lp.x);\n      let spiral = 0.5 + 0.5 * sin(ang * 3.0 + lp.y * 4.5 - t * 4.2);\n      metric = gCoarse * 0.48 + spiral * 0.30 + hNorm * 0.22;\n      bandWidth = 0.21;\n      edgeCol = mix(vec3<f32>(0.78, 0.36, 1.55), die.glowFinish.rgb, 0.52);\n      coreHotCol = vec3<f32>(2.20, 1.85, 2.70);\n    } else if (aMode == 5) {\n      // Runic Monolith Assemble: polyhedral plates fuse along glowing bevel seams\n      metric = (1.0 - in.edgeMask) * 0.46 + gCoarse * 0.34 + hNorm * 0.20;\n      bandWidth = 0.16;\n      edgeCol = mix(die.glowFinish.rgb, vec3<f32>(0.38, 1.45, 1.05), 0.48) * (1.0 + in.edgeMask * 0.85);\n      coreHotCol = vec3<f32>(1.95, 2.55, 2.25);\n    } else if (aMode == 6) {\n      // Chromatic Prism Shimmer: thin-film spectral dispersion wave\n      let phase = (lp.x + lp.y + lp.z) * 5.2 + t * 5.8;\n      let irid = vec3<f32>(0.5 + 0.5 * cos(phase), 0.5 + 0.5 * cos(phase + 2.094), 0.5 + 0.5 * cos(phase + 4.188));\n      metric = hNorm * 0.52 + gCoarse * 0.48;\n      bandWidth = 0.19;\n      edgeCol = irid * 1.85;\n      coreHotCol = vec3<f32>(2.50, 2.45, 2.65);\n    } else {\n      // Holographic Cyber Scanline: laser scan-plane + crisp bevel wireframe lattice\n      let scanBars = step(0.45, fract(lp.y * 13.0 - t * 7.5));\n      metric = hNorm * 0.86 + scanBars * 0.07 + (1.0 - in.edgeMask) * 0.07;\n      bandWidth = 0.15;\n      edgeCol = mix(vec3<f32>(0.18, 1.62, 1.88), die.glowFinish.rgb, 0.35) * (0.95 + in.edgeMask * 1.65);\n      coreHotCol = vec3<f32>(1.90, 2.65, 2.85);\n    }\n\n    let cutoff = mix(-0.14, 1.14, appearVal);\n    if (metric > cutoff) {\n      discard;\n    }\n    let distToFront = cutoff - metric;\n    let outerBand = 1.0 - smoothstep(0.0, bandWidth, distToFront);\n    let innerCore = exp(-distToFront * 38.0);\n    let sparkMod = 0.72 + 0.56 * gFine;\n    let shieldPulse = (1.0 - smoothstep(0.84, 1.0, appearVal)) * smoothstep(0.0, 0.14, appearVal);\n    let wireAccent = in.edgeMask * in.edgeMask * shieldPulse * 0.72;\n    appearGlow =\n      edgeCol * (outerBand * outerBand * 2.10 * sparkMod + (fresnel * 0.78 + wireAccent) * shieldPulse)\n      + coreHotCol * innerCore * 1.65;\n  }\n\n  let hdr = (combinedLit + emissive + appearGlow) * scene.bgExposure.w;\n  let mapped = acesToneMap(hdr);\n  let srgb = pow(mapped, vec3<f32>(1.0 / 2.2));\n  return vec4<f32>(srgb, 1.0);\n}\n", re = "\nstruct SceneUniforms {\n  viewProj: mat4x4<f32>,\n  cameraPosTime: vec4<f32>,\n  bgExposure: vec4<f32>,\n  trayAnim: vec4<f32>,    // x: reveal (0..1), y: constellation flash (0..1), z: isTower (0/1), w: pad\n  swarmAppear: vec4<f32>,\n  trayMorph: vec4<f32>,   // x: openFlat (0..1), y: bendCurl (-1..1), z: placeLift (0..1), w: cornerRelax (0..1)\n};\n\nstruct TrayUniforms {\n  colorMetal: vec4<f32>,  // rgb: linear material tint, a: metalness\n  roughUseTex: vec4<f32>, // x: roughness, y: useTex, z: themePatternId (0..5), w: partRole (0=felt, 1=frame, 2=metal)\n  themeGlow: vec4<f32>,   // rgb: linear theme accent glow, a: accentStrength\n};\n\n@group(0) @binding(0) var<uniform> scene: SceneUniforms;\n@group(1) @binding(0) var<uniform> mat: TrayUniforms;\n@group(1) @binding(1) var texSamp: sampler;\n@group(1) @binding(2) var texMap: texture_2d<f32>;\n\nstruct VIn {\n  @location(0) pos: vec3<f32>,\n  @location(1) normal: vec3<f32>,\n  @location(2) uv: vec2<f32>,\n  @location(3) dPosFlat: vec3<f32>,\n  @location(4) dNormFlat: vec3<f32>,\n  @location(5) dPosCurl: vec3<f32>,\n  @location(6) dNormCurl: vec3<f32>,\n  @location(7) dPosLiftCorner: vec4<f32>, // xyz: dPosLift, w: cornerMask (0..1)\n};\n\nstruct VOut {\n  @builtin(position) clipPos: vec4<f32>,\n  @location(0) worldPos: vec3<f32>,\n  @location(1) worldNormal: vec3<f32>,\n  @location(2) uv: vec2<f32>,\n  @location(3) restPos: vec3<f32>,\n};\n\n// Ultra-fast analytical 3D Gyroid SDF (6 ALU ops vs 120 ALU ops for 3D value noise)\nfn trayGyroid3(p: vec3<f32>) -> f32 {\n  return dot(sin(p), cos(p.yzx));\n}\n\n@vertex\nfn vs_main(v: VIn) -> VOut {\n  var o: VOut;\n  let reveal = clamp(scene.trayAnim.x, 0.0, 1.0);\n  let isTower = scene.trayAnim.z > 0.5;\n  var p = v.pos;\n  var n = normalize(v.normal);\n\n  if (isTower) {\n    if (reveal < 0.999) {\n      let rise = smoothstep(0.0, 0.90, reveal);\n      let snap = sin(rise * 3.1415926) * 0.09 * (1.0 - rise);\n      let sXZ = mix(0.92, 1.0, rise) + snap * 0.35;\n      p = vec3<f32>(p.x * sXZ, p.y - (1.0 - rise) * 0.65 + snap * 0.45, p.z * sXZ);\n    }\n  } else {\n    // True GPU Blend Shapes (Morph Targets) for the hexagonal velvet & leather mat!\n    let wFlat = clamp(scene.trayMorph.x, 0.0, 1.0);\n    let wCurl = clamp(scene.trayMorph.y, -1.0, 1.0);\n    let wLift = clamp(scene.trayMorph.z, 0.0, 1.0);\n    let wCorner = clamp(scene.trayMorph.w, 0.0, 1.0);\n\n    // 1. Open Flat blend shape (exact hex-edge rigid hinge unfolding) + independent corner ear relaxation\n    let cornerMask = clamp(v.dPosLiftCorner.w, 0.0, 1.0);\n    let effFlat = clamp(wFlat + wCorner * cornerMask * 0.72 * (1.0 - wFlat), 0.0, 1.0);\n    p = p + v.dPosFlat * effFlat;\n    n = n + v.dNormFlat * effFlat;\n\n    // 2. Smooth cylindrical bend / scroll curl blend shape (works smoothly both snapped and flat!)\n    let curlSign = select(-1.0, 1.0, wCurl >= 0.0);\n    let curlMag = abs(wCurl);\n    let curlPos = vec3<f32>(v.dPosCurl.x, v.dPosCurl.y * curlSign, v.dPosCurl.z);\n    let curlNrm = vec3<f32>(v.dNormCurl.x * curlSign, v.dNormCurl.y, v.dNormCurl.z);\n    p = p + curlPos * curlMag;\n    n = n + curlNrm * curlMag;\n\n    // 3. Elevated Place-Mat lift & gravity cloth drape blend shape\n    p = p + v.dPosLiftCorner.xyz * wLift;\n\n    // Subtle scale settle during reveal without tearing or transparent hole-punching\n    if (reveal < 0.999) {\n      let sMat = mix(0.86, 1.0, smoothstep(0.0, 0.88, reveal));\n      p = vec3<f32>(p.x * sMat, p.y, p.z * sMat);\n    }\n    n = normalize(n);\n  }\n\n  o.clipPos = scene.viewProj * vec4<f32>(p, 1.0);\n  o.worldPos = p;\n  o.worldNormal = n;\n  o.uv = v.uv;\n  o.restPos = v.pos;\n  return o;\n}\n\n@fragment\nfn fs_main(in: VOut) -> @location(0) vec4<f32> {\n  // Always sample texture in uniform control flow before any reveal discard!\n  let texCol = textureSample(texMap, texSamp, in.uv).rgb;\n  let texLin = pow(texCol, vec3<f32>(2.2));\n  var metal = mat.colorMetal.a;\n  var rough = mat.roughUseTex.x;\n  let themeId = i32(mat.roughUseTex.z + 0.5);\n  let partRole = i32(mat.roughUseTex.w + 0.5); // 0=felt, 1=frame, 2=metal\n  let reveal = clamp(scene.trayAnim.x, 0.0, 1.0);\n  let flash = clamp(scene.trayAnim.y, 0.0, 1.0);\n  let isTower = scene.trayAnim.z > 0.5;\n  let t = scene.cameraPosTime.w;\n  let glowCol = mat.themeGlow.rgb;\n\n  let isVelvet = select(0.0, 1.0, partRole == 0);\n  let texLuma = dot(texCol, vec3<f32>(0.299, 0.587, 0.114));\n  let threadMask = smoothstep(0.36, 0.66, texLuma) * isVelvet;\n\n  // Ultra-fast analytical micro-suede velvet nap (zero 3D hash noise loops -> ~20x faster!)\n  let napA = trayGyroid3(in.restPos * 19.0 + vec3<f32>(1.3, 0.0, 2.7)) * 0.34 + 0.5;\n  let napB = trayGyroid3(in.restPos * 44.0 + vec3<f32>(4.1, 2.9, -1.8)) * 0.34 + 0.5;\n  let napGrain = (napA * 0.58 + napB * 0.42) - 0.5;\n  let brushed = sin(in.restPos.x * 1.45 + in.restPos.z * 0.95 + napA * 1.8) * 0.045;\n  let velvetAlbedoMod = mix(1.0, 1.0 + napGrain * 0.18 + brushed, isVelvet);\n\n  var albedo = mat.colorMetal.rgb;\n  if (partRole == 0) {\n    if (themeId == 0) {\n      // Preserve signature Royal Plum Velvet + champagne ORC constellation directly\n      albedo = texLin * mat.colorMetal.rgb * velvetAlbedoMod;\n    } else {\n      // Clean theme-colored velvet without purple bleed, preserving crisp ORC constellation embroidery!\n      let fabricBase = mat.colorMetal.rgb * (0.58 + 0.72 * texLuma) * velvetAlbedoMod;\n      let threadTint = mix(glowCol, vec3<f32>(0.96, 0.94, 0.90), 0.42);\n      albedo = mix(fabricBase, threadTint, threadMask * 0.85);\n    }\n  } else if (partRole == 1) {\n    // Architectural frame: combine leather/stone texture micro-variation with theme tint\n    let texMod = 0.62 + 0.76 * texLuma;\n    albedo = select(mat.colorMetal.rgb * texMod, texLin * mat.colorMetal.rgb, themeId == 0);\n  }\n\n  // Genre-specific AAA procedural architectural details (fast analytical Gyroid / grid motifs)\n  var themeEmit = vec3<f32>(0.0);\n  let rp = in.restPos;\n  if (partRole == 1) {\n    if (themeId == 1) {\n      // Eldritch Horror: cracked cursed obsidian stone veined with pulsing crimson sigils\n      let crack = 1.0 - smoothstep(0.02, 0.12, abs(trayGyroid3(rp * 1.45 + vec3<f32>(0.0, t * 0.06, 0.0))));\n      let pulse = 0.65 + 0.35 * sin(t * 2.2 + rp.y * 1.4);\n      albedo = mix(albedo, albedo * 0.32, crack * 0.75);\n      themeEmit = glowCol * crack * pulse * 0.72;\n    } else if (themeId == 2) {\n      // Noir Thriller: rain-slick brushed gunmetal titanium with vertical wet specular streaks\n      let rain = smoothstep(0.72, 0.96, 0.5 + 0.5 * sin(rp.x * 11.0 + rp.z * 9.0) * cos(rp.y * 4.5 + t * 1.4));\n      let seam = 1.0 - smoothstep(0.015, 0.045, abs(fract(rp.y * 0.65) - 0.5));\n      rough = clamp(rough - rain * 0.16, 0.10, 0.85);\n      themeEmit = glowCol * seam * 0.18;\n    } else if (themeId == 3) {\n      // High Fantasy: carved pale moonstone marble veining + subtle starlight rune bands\n      let marble = 0.5 + 0.5 * sin((rp.x * 1.2 + rp.y * 0.85 + trayGyroid3(rp * 0.95) * 0.7) * 2.4);\n      let runeBand = (1.0 - smoothstep(0.015, 0.055, abs(fract(rp.y * 0.38) - 0.5))) * smoothstep(0.3, 0.8, sin(rp.x * 4.2 + rp.z * 4.2 + t * 1.2) * 0.5 + 0.5);\n      albedo = mix(albedo * 0.78, albedo * 1.08, smoothstep(0.22, 0.85, marble));\n      themeEmit = glowCol * runeBand * 0.42;\n    } else if (themeId == 4) {\n      // Steampunk Foundry: riveted iron boiler plate seams + warm furnace ember grate glow\n      let plateH = 1.0 - smoothstep(0.018, 0.055, abs(fract(rp.y * 0.72) - 0.5));\n      let plateV = 1.0 - smoothstep(0.018, 0.055, abs(fract((rp.x + rp.z) * 0.62) - 0.5));\n      let seam = max(plateH, plateV);\n      let furnace = (0.72 + 0.28 * sin(t * 2.8 + rp.y * 1.8)) * plateH * smoothstep(0.5, 4.5, rp.y);\n      albedo = mix(albedo, albedo * 0.48, seam * 0.65);\n      themeEmit = glowCol * furnace * 0.52;\n    } else if (themeId == 5) {\n      // Cyber Vault: anodized stealth chassis with electric cyan telemetry conduit traces\n      let cX = 1.0 - smoothstep(0.012, 0.036, abs(fract(rp.x * 0.85) - 0.5));\n      let cY = 1.0 - smoothstep(0.012, 0.036, abs(fract(rp.y * 0.62) - 0.5));\n      let pulse = 0.62 + 0.38 * sin(rp.y * 2.4 - t * 3.6);\n      let conduit = max(cX * smoothstep(0.6, 0.95, sin(rp.y * 1.5)), cY * smoothstep(0.5, 0.92, cos(rp.x * 1.8)));\n      themeEmit = glowCol * conduit * pulse * 0.85;\n    }\n  } else if (partRole == 0 && themeId == 5) {\n    // Cyber Vault carbon-weave micro-hex shimmer on synth-felt bed\n    let hexGrid = 1.0 - smoothstep(0.02, 0.06, abs(sin(rp.x * 7.5) * cos(rp.z * 7.5)));\n    themeEmit = glowCol * hexGrid * 0.06;\n  }\n\n  let microN = vec3<f32>(napB - 0.5, 0.0, napA - 0.5) * mix(0.035, 0.085, isVelvet);\n  let N = normalize(in.worldNormal + microN);\n  let V = normalize(scene.cameraPosTime.xyz - in.worldPos);\n  let keyL = vec3<f32>(0.35969, 0.82729, 0.43163);\n  let rimL = vec3<f32>(-0.43685, 0.53393, -0.72809);\n\n  let NdotV = max(dot(N, V), 0.0);\n  let NdotL1 = max(dot(N, keyL), 0.0);\n  let NdotL2 = max(dot(N, rimL), 0.0);\n  let H1 = normalize(V + keyL);\n  let H2 = normalize(V + rimL);\n  let spec1 = pow(max(dot(N, H1), 0.0), mix(96.0, 8.0, rough)) * mix(0.56, 0.03, rough);\n  let spec2 = pow(max(dot(N, H2), 0.0), mix(64.0, 6.0, rough)) * mix(0.30, 0.02, rough);\n\n  // Authentic seam, tower shaft (synced to widened 4.90 shaft), & hexagonal corner AO\n  let rRest = length(rp.xz);\n  let angRest = atan2(rp.z, rp.x);\n  var ao = 1.0;\n  if (isTower) {\n    let insideShaft = (1.0 - smoothstep(2.15, 2.75, abs(rp.x))) * (1.0 - smoothstep(-1.45, -0.75, rp.z));\n    let floorSeam = mix(0.84, 1.0, smoothstep(0.0, 0.35, rp.y));\n    ao = floorSeam * (1.0 - insideShaft * 0.14);\n  } else {\n    let seamAO = mix(0.76, 1.0, smoothstep(0.0, 0.34, abs(rp.y) + max(0.0, 5.15 - rRest) * 0.55));\n    let cornerCrease = smoothstep(0.78, 0.99, cos(angRest * 6.0)) * smoothstep(4.6, 5.8, rRest) * smoothstep(0.0, 0.6, rp.y + 0.15);\n    ao = seamAO * (1.0 - cornerCrease * 0.24);\n  }\n\n  let F0 = mix(vec3<f32>(0.04), albedo, metal);\n  let diff = albedo * (1.0 - metal * 0.85) * (0.28 + NdotL1 * 1.12 + NdotL2 * 0.28) * ao;\n  let spec = F0 * (spec1 * 2.40 * NdotL1 + spec2 * 1.48 * NdotL2);\n  let hemi = mix(vec3<f32>(0.042, 0.032, 0.052), vec3<f32>(0.16, 0.14, 0.19), N.y * 0.5 + 0.5) * albedo * ao;\n\n  // Plush velvet Charlie grazing sheen (adapts cleanly to any of the 6 genre velvet tints)\n  let sheenCurve = pow(1.0 - NdotV, 2.65);\n  let sheenLight = 0.26 + 0.42 * NdotL1 + 0.24 * NdotL2;\n  let velvetTint = albedo * vec3<f32>(1.24, 1.12, 1.28) + glowCol * 0.03;\n  let velvetSheen = velvetTint * sheenCurve * sheenLight * isVelvet * (0.85 + napA * 0.30);\n\n  // Metallic embroidered ORC constellation thread glint\n  let threadSpec = pow(max(dot(N, H1), 0.0), 22.0) * 0.48 + 0.10;\n  let threadPulse = 1.0 + flash * (1.45 + 0.38 * sin(t * 9.0));\n  let threadBaseCol = mix(vec3<f32>(0.90, 0.82, 0.96), glowCol * 1.25, select(0.18, 0.65, themeId > 0));\n  let threadGlint = threadBaseCol * threadSpec * threadMask * threadPulse;\n\n  let metalFresnel = F0 * pow(1.0 - NdotV, 3.2) * metal * 0.68;\n\n  // AAA Pre-Roll Mat / Tower Summon:\n  // Velvet Mat is ALWAYS 100% solid opaque (zero hole-punch discard!) and animates smoothly via GPU blend shapes + constellation shimmer.\n  // Architectural Dice Tower retains the crisp rising holographic blueprint summon sweep.\n  var summonEmit = vec3<f32>(0.0);\n  if (reveal < 0.998) {\n    if (reveal <= 0.002) {\n      discard;\n    }\n    if (isTower) {\n      let trayDist = length(rp.xz - vec2<f32>(0.0, 1.8)) * 0.048;\n      let revealMetric = clamp(rp.y * 0.088 + trayDist, 0.0, 1.08);\n      let weaveNoise = (napA - 0.5) * 0.055;\n      let front = mix(-0.10, 1.16, reveal);\n      if (revealMetric + weaveNoise > front) {\n        discard;\n      }\n      let edgeDist = front - (revealMetric + weaveNoise);\n      let edgeBand = 1.0 - smoothstep(0.0, 0.14, edgeDist);\n      let hotLine = exp(-edgeDist * 42.0);\n      let bpGrid = max(\n        1.0 - smoothstep(0.02, 0.07, abs(fract(rp.x * 1.5) - 0.5)),\n        1.0 - smoothstep(0.02, 0.07, abs(fract(rp.y * 1.5 + rp.z * 1.5) - 0.5))\n      );\n      let phaseFade = 1.0 - smoothstep(0.78, 1.0, reveal);\n      let astralCol = mix(glowCol * 1.35, vec3<f32>(1.55, 1.48, 1.38), edgeBand * 0.65);\n      summonEmit =\n        astralCol * (edgeBand * edgeBand * 1.75 + threadMask * phaseFade * 0.95)\n        + vec3<f32>(2.15, 2.05, 1.95) * hotLine * 1.25\n        + glowCol * bpGrid * phaseFade * 0.42;\n    } else {\n      // Pure opaque champagne-gold constellation & rim shimmer while blend shapes place & snap the velvet mat\n      let shimmerWave = 1.0 - smoothstep(0.0, 0.95, abs(rRest - reveal * 7.6));\n      let phaseEnv = sin(reveal * 3.14159265);\n      summonEmit = mix(glowCol * 1.15, vec3<f32>(1.15, 1.04, 1.28), 0.45) * (shimmerWave * 0.32 + threadMask * phaseEnv * 0.72);\n    }\n  }\n  if (flash > 0.01) {\n    let centerPt = select(vec2<f32>(0.0, 0.0), vec2<f32>(0.0, 2.0), isTower);\n    let flashR = length(rp.xz - centerPt);\n    let ringR = (1.0 - flash) * 8.4;\n    let ringMask = (1.0 - smoothstep(0.0, 0.72, abs(flashR - ringR))) * flash;\n    summonEmit = summonEmit + mix(glowCol * 1.4, vec3<f32>(1.25, 1.18, 1.35), 0.35) * ringMask * (0.55 + threadMask * 1.05);\n  }\n\n  let vig = select(mix(1.0, 0.84, smoothstep(5.4, 8.6, rRest)), mix(1.0, 0.90, smoothstep(7.2, 12.8, rRest)), isTower);\n  let hdr = (diff + spec + hemi + velvetSheen + threadGlint + metalFresnel + themeEmit + summonEmit) * vig * scene.bgExposure.w;\n  let mapped = clamp((hdr * (2.51 * hdr + vec3<f32>(0.03))) / (hdr * (2.43 * hdr + vec3<f32>(0.59)) + vec3<f32>(0.14)), vec3<f32>(0.0), vec3<f32>(1.0));\n  return vec4<f32>(pow(mapped, vec3<f32>(1.0 / 2.2)), 1.0);\n}\n", ie = "\nstruct SceneUniforms {\n  viewProj: mat4x4<f32>,\n  cameraPosTime: vec4<f32>,\n  bgExposure: vec4<f32>,\n  trayAnim: vec4<f32>,\n  swarmAppear: vec4<f32>,\n  trayMorph: vec4<f32>,\n};\n\nstruct ShadowUniforms {\n  posScale: vec4<f32>,\n  alphaPad: vec4<f32>,\n  glowAlpha: vec4<f32>,\n};\n\n@group(0) @binding(0) var<uniform> scene: SceneUniforms;\n@group(1) @binding(0) var<uniform> sh: ShadowUniforms;\n\nstruct VOut {\n  @builtin(position) clipPos: vec4<f32>,\n  @location(0) uv: vec2<f32>,\n};\n\n@vertex\nfn vs_main(@location(0) pos: vec3<f32>, @location(2) uv: vec2<f32>) -> VOut {\n  var o: VOut;\n  let wp = vec3<f32>(\n    sh.posScale.x + pos.x * sh.posScale.w * 1.45,\n    sh.posScale.y,\n    sh.posScale.z + pos.z * sh.posScale.w * 1.45\n  );\n  o.clipPos = scene.viewProj * vec4<f32>(wp, 1.0);\n  o.uv = uv;\n  return o;\n}\n\n@fragment\nfn fs_main(in: VOut) -> @location(0) vec4<f32> {\n  let d = length(in.uv - vec2<f32>(0.5)) * 2.0;\n  let coreShadow = 1.0 - smoothstep(0.08, 0.72, d);\n  let darkA = coreShadow * coreShadow * sh.alphaPad.x;\n  let causticRing = (1.0 - smoothstep(0.44, 1.0, d)) * smoothstep(0.18, 0.56, d);\n  let glowA = causticRing * sh.glowAlpha.a;\n  let totalA = clamp(darkA + glowA, 0.0, 0.92);\n  let col = mix(vec3<f32>(0.01, 0.012, 0.02), sh.glowAlpha.rgb, clamp(glowA / max(totalA, 0.001), 0.0, 1.0));\n  return vec4<f32>(col, totalA);\n}\n", ae = "\nstruct SceneUniforms {\n  viewProj: mat4x4<f32>,\n  cameraPosTime: vec4<f32>,\n  bgExposure: vec4<f32>,\n  trayAnim: vec4<f32>,\n  swarmAppear: vec4<f32>,\n  trayMorph: vec4<f32>,\n};\n\nstruct DieUniforms {\n  model: mat4x4<f32>,\n  tintIntensity: vec4<f32>,\n  accentLayer: vec4<f32>,\n  glowFinish: vec4<f32>,\n  params: vec4<f32>,\n  numColorDepth: vec4<f32>,\n  numOutlineCrit: vec4<f32>,\n  critColorMode: vec4<f32>,\n  surfacePbr: vec4<f32>,\n  interiorCtrl: vec4<f32>,\n  localGravity: vec4<f32>,\n  worldCenterScale: vec4<f32>,\n  sloshOptics: vec4<f32>,\n  appearCtrl: vec4<f32>,\n};\n\n@group(0) @binding(0) var<uniform> scene: SceneUniforms;\n@group(1) @binding(0) var<uniform> die: DieUniforms;\n\n@vertex\nfn vs_main(@location(0) pos: vec3<f32>) -> @builtin(position) vec4<f32> {\n  let s = mix(0.72, 1.004, clamp(die.appearCtrl.x, 0.0, 1.0));\n  let wp = die.model * vec4<f32>(pos * s, 1.0);\n  return scene.viewProj * wp;\n}\n\n@fragment\nfn fs_main() -> @location(0) vec4<f32> {\n  let a = clamp(die.appearCtrl.x, 0.0, 1.0);\n  if (a <= 0.02) {\n    discard;\n  }\n  return vec4<f32>(0.96, 0.80, 0.36, 0.85 * a);\n}\n", P = [
	[0, 0],
	[1, 4],
	[5, 9],
	[10, 13],
	[14, 18]
];
function oe(e) {
	let t = Math.round(e);
	return t <= 0 ? 0 : t <= 4 ? 1 : t <= 9 ? 2 : t <= 13 ? 3 : 4;
}
var se = /* @__PURE__ */ new Set([
	5,
	8,
	10,
	14,
	15,
	16,
	18,
	20,
	22,
	25,
	27,
	40,
	47,
	49,
	53,
	54
]), ce = [
	[0, 0],
	[1, 13],
	[14, 16],
	[17, 28],
	[29, 55]
];
function le(e) {
	let t = Math.round(e);
	return t <= 0 ? 0 : t <= 13 ? 1 : t <= 16 ? 2 : t <= 28 ? 3 : 4;
}
function F(e, t, n, r) {
	let i = e.indexOf(t), a = e.indexOf(n);
	return i < 0 || a < 0 || a <= i ? e : e.slice(0, i) + r + e.slice(a + n.length);
}
function ue(e, t, n) {
	let r = e.indexOf(t), i = e.indexOf(n);
	return r < 0 || i < 0 || i <= r ? "" : e.slice(r + t.length, i);
}
function de(e) {
	let t = [], n = /layerId\s*==\s*(\d+)/g, r;
	for (; (r = n.exec(e)) !== null;) t.push(Number(r[1]));
	return t;
}
function I(e, t) {
	let n = e.trim();
	if (!n) return {
		code: "",
		keptCount: 0
	};
	let r = n.split(/\n\s*\}\s*else\s+if\s*\((?=layerId\s*==)/), i = [];
	for (let e = 0; e < r.length; e++) {
		let n = r[e].trim(), a;
		a = e === 0 ? n.replace(/^if\s*\(/, "") : n, e === r.length - 1 && a.endsWith("}") && (a = a.slice(0, -1).trimEnd());
		let o = a.indexOf(")");
		o < 0 || de(a.slice(0, o)).some(t) && i.push(`(${a}`);
	}
	return i.length === 0 ? {
		code: "",
		keptCount: 0
	} : {
		code: i.map((e, t) => t === 0 ? `  if ${e}\n  }` : ` else if ${e}\n  }`).join(""),
		keptCount: i.length
	};
}
function fe(e, t, n) {
	let r = e.split(/\n\s*if\s*\(mode\s*==\s*(\d+)\)\s*\{/), i = [];
	for (let e = 1; e + 1 < r.length; e += 2) {
		let a = Number(r[e]);
		a >= t && a <= n && i.push(`  if (mode == ${a}) {${r[e + 1]}`);
	}
	return i.join("\n");
}
function L(e, t, n, r) {
	let i = F(e, n, r, "");
	return i.includes(`${t}(`) ? e : i;
}
var pe = /* @__PURE__ */ new Map();
function me(e = 1, t = 18, n = 0, r = 55, i = !1) {
	let a = `${e}:${t}:${n}:${r}:${+!!i}`, o = pe.get(a);
	if (o) return o;
	let s = ne;
	if (!(t >= 1 && e <= t)) s = F(s, "// @VOL_SECTION_START", "// @VOL_SECTION_END", ""), s = F(s, "// @VOL_CALL_START", "// @VOL_CALL_END", "");
	else {
		let n = fe(ue(s, "// @VOL_BODY_START", "// @VOL_BODY_END"), e, t);
		s = F(s, "// @VOL_BODY_START", "// @VOL_BODY_END", `\n${n}\n`);
	}
	let c = (e) => e === 0 ? n <= 0 : !(e < n || e > r || i && se.has(e)), l = I(ue(s, "// @SURF_BODY_START", "// @SURF_BODY_END"), c);
	s = F(s, "// @SURF_BODY_START", "// @SURF_BODY_END", `\n${l.code}\n`);
	let u = I(ue(s, "// @RELIEF_BODY_START", "// @RELIEF_BODY_END"), c);
	return u.keptCount === 0 ? (s = F(s, "// @RELIEF_FN_START", "// @RELIEF_FN_END", ""), s = F(s, "// @RELIEF_CALL_START", "// @RELIEF_CALL_END", "")) : s = F(s, "// @RELIEF_BODY_START", "// @RELIEF_BODY_END", `\n${u.code}\n`), s = L(s, "evalMagmaBasalt", "// @HELPER_MAGMA_START", "// @HELPER_MAGMA_END"), s = L(s, "evalWoodGrain", "// @HELPER_WOOD_START", "// @HELPER_WOOD_END"), s = L(s, "evalFungalSurface", "// @HELPER_FUNGAL_START", "// @HELPER_FUNGAL_END"), s = L(s, "orcVoronoi3", "// @HELPER_VORONOI_START", "// @HELPER_VORONOI_END"), pe.set(a, s), s;
}
var he = "\nstruct SceneUniforms {\n  viewProj: mat4x4<f32>,\n  cameraPosTime: vec4<f32>,\n  bgExposure: vec4<f32>,\n  trayAnim: vec4<f32>,\n  swarmAppear: vec4<f32>,\n  trayMorph: vec4<f32>,\n};\n\nstruct DieUniforms {\n  model: mat4x4<f32>,\n  tintIntensity: vec4<f32>,\n  accentLayer: vec4<f32>,\n  glowFinish: vec4<f32>,\n  params: vec4<f32>,\n  numColorDepth: vec4<f32>,\n  numOutlineCrit: vec4<f32>,\n  critColorMode: vec4<f32>,\n  surfacePbr: vec4<f32>,\n  interiorCtrl: vec4<f32>,\n  localGravity: vec4<f32>,\n  worldCenterScale: vec4<f32>,\n  sloshOptics: vec4<f32>,\n  appearCtrl: vec4<f32>,\n};\n\n@group(0) @binding(0) var<uniform> scene: SceneUniforms;\n@group(1) @binding(0) var<uniform> die: DieUniforms;\n@group(2) @binding(0) var decalSampler: sampler;\n@group(2) @binding(1) var decalTex: texture_2d<f32>;\n@group(2) @binding(2) var normalTex: texture_2d<f32>;\n\nstruct VertexIn {\n  @location(0) pos: vec3<f32>,\n  @location(1) normal: vec3<f32>,\n  @location(2) uv: vec2<f32>,\n  @location(3) edgeMask: f32,\n  @location(4) tangent: vec4<f32>,\n};\n\nstruct VertexOut {\n  @builtin(position) clipPos: vec4<f32>,\n  @location(0) worldPos: vec3<f32>,\n  @location(1) worldNormal: vec3<f32>,\n  @location(2) worldTangent: vec4<f32>,\n  @location(3) localPos: vec3<f32>,\n  @location(4) localNormal: vec3<f32>,\n  @location(5) uv: vec2<f32>,\n  @location(6) edgeMask: f32,\n};\n\n@vertex\nfn vs_main(v: VertexIn) -> VertexOut {\n  var out: VertexOut;\n  let wp = die.model * vec4<f32>(v.pos, 1.0);\n  out.clipPos = scene.viewProj * wp;\n  out.worldPos = wp.xyz;\n  let m3 = mat3x3<f32>(die.model[0].xyz, die.model[1].xyz, die.model[2].xyz);\n  out.worldNormal = normalize(m3 * v.normal);\n  out.worldTangent = vec4<f32>(normalize(m3 * v.tangent.xyz), v.tangent.w);\n  out.localPos = v.pos;\n  out.localNormal = v.normal;\n  out.uv = v.uv;\n  out.edgeMask = v.edgeMask;\n  return out;\n}\n\n@fragment\nfn fs_main(in: VertexOut) -> @location(0) vec4<f32> {\n  let decal = textureSample(decalTex, decalSampler, in.uv);\n  let nMap = textureSample(normalTex, decalSampler, in.uv).xyz * 2.0 - vec3<f32>(1.0);\n  let V = normalize(scene.cameraPosTime.xyz - in.worldPos);\n  let geoN = normalize(in.worldNormal);\n  let T = normalize(in.worldTangent.xyz - geoN * dot(geoN, in.worldTangent.xyz));\n  let B = cross(geoN, T) * in.worldTangent.w;\n  let faceMask = 1.0 - smoothstep(0.46, 0.52, in.edgeMask);\n  let nScale = 0.85 * die.numColorDepth.a * faceMask;\n  let N = normalize(T * (nMap.x * nScale) + B * (nMap.y * nScale) + geoN * max(nMap.z, 0.1));\n  let numFill = smoothstep(0.18, 0.72, decal.r) * faceMask;\n  let cavityAO = decal.g * faceMask;\n  let baseCol = mix(die.tintIntensity.rgb, die.accentLayer.rgb, in.edgeMask * 0.25);\n  let albedo = mix(baseCol * (1.0 - cavityAO * 0.45), die.numColorDepth.rgb, numFill * 0.92);\n  let keyL = vec3<f32>(0.360041, 0.828095, 0.432049);\n  let NdotL = max(dot(N, keyL), 0.0);\n  let NdotV = max(dot(N, V), 0.001);\n  let H = normalize(V + keyL);\n  let rough = clamp(die.surfacePbr.y, 0.08, 0.96);\n  let metal = clamp(die.surfacePbr.x, 0.0, 1.0);\n  let spec = pow(max(dot(N, H), 0.0), mix(96.0, 8.0, rough)) * mix(1.0, 0.12, rough);\n  let F0 = mix(vec3<f32>(0.04), albedo, metal);\n  let fres = pow(1.0 - NdotV, 4.0);\n  let hemi = mix(vec3<f32>(0.08, 0.09, 0.12), vec3<f32>(0.36, 0.40, 0.48), N.y * 0.5 + 0.5);\n  let lit = albedo * (1.0 - metal * 0.85) * (hemi + vec3<f32>(2.1, 2.0, 1.85) * NdotL * 0.42)\n    + (F0 + (vec3<f32>(1.0) - F0) * fres) * (spec * 1.45 * NdotL + hemi * 0.45)\n    + die.glowFinish.rgb * fres * 0.22 * die.tintIntensity.a;\n  let hdr = lit * scene.bgExposure.w;\n  let mapped = clamp((hdr * (2.51 * hdr + vec3<f32>(0.03))) / (hdr * (2.43 * hdr + vec3<f32>(0.59)) + vec3<f32>(0.14)), vec3<f32>(0.0), vec3<f32>(1.0));\n  return vec4<f32>(pow(mapped, vec3<f32>(1.0 / 2.2)), 1.0);\n}\n";
function ge(e, t, n, r, i, a) {
	let o = e.layer || "art";
	return `// OpenRollClient (ORC) Surface + Volumetric Interior Shader — surface:${o}
// Pure Direct WebGPU (WGSL) — @orc/dice-foundry
export const ORC_SHADER_ENTRY = {
  id: '${e.id}',
  name: '${e.name}',
  layer: '${o}',
  layerIndex: ${N[e.layer] ?? 0},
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
//     accentLayer:      vec4<f32>, // (${n}, ${N[e.layer] ?? 0})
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
function _e(e, t, n) {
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
var ve = o.map((e) => {
	let t = A(e.layer), n = _(e.layer), r = v(e.layer), i = oe(j[n.mode] ?? 0), a = _e(n.mode, e.animated, t.id);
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
}), ye = new Map(ve.map((e) => [e.id, e])), be = new Map(ve.map((e) => [e.presetId, e])), R = e, xe = {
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
		flags: R.Shadow | R.Volumetric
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
		flags: R.Arcane | R.Shadow | R.Volumetric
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
		flags: R.Fire | R.Stone | R.Volumetric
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
		flags: R.Arcane | R.Stone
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
		flags: R.Light | R.Metal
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
		flags: R.Metal | R.Light | R.Volumetric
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
		flags: R.Frost | R.Volumetric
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
		flags: R.Shadow | R.Arcane | R.Volumetric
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
		flags: R.Metal | R.Arcane | R.Volumetric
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
		flags: R.Shadow | R.Arcane | R.Volumetric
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
		flags: R.Shadow | R.Stone | R.Volumetric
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
		flags: R.Shadow | R.Volumetric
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
		flags: R.Metal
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
		flags: R.Nature | R.Shadow | R.Volumetric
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
		flags: R.Stone | R.Shadow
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
		flags: R.Nature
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
		flags: R.Nature | R.Shadow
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
		flags: R.None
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
		flags: R.Arcane | R.Light | R.Volumetric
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
		flags: R.Stone | R.Metal | R.Light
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
		flags: R.Light | R.Arcane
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
		flags: R.Metal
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
		flags: R.Nature | R.Stone | R.Volumetric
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
		flags: R.Metal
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
		flags: R.Nature | R.Volumetric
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
		flags: R.Nature | R.Light | R.Volumetric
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
		flags: R.Light | R.Stone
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
		flags: R.Arcane | R.Metal | R.Storm | R.Volumetric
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
		flags: R.Stone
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
		flags: R.Fire | R.Light | R.Shadow | R.Volumetric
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
		flags: R.Fire | R.Shadow | R.Volumetric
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
		flags: R.Shadow | R.Arcane | R.Light | R.Volumetric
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
		flags: R.Storm | R.Volumetric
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
		flags: R.Fire | R.Volumetric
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
		flags: R.Arcane | R.Volumetric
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
		flags: R.Nature | R.Shadow | R.Volumetric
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
		flags: R.Nature | R.Arcane | R.Volumetric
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
		flags: R.Shadow | R.Volumetric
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
		flags: R.Metal | R.Light | R.Volumetric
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
		flags: R.Shadow | R.Arcane | R.Volumetric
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
		flags: R.Metal | R.Storm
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
		flags: R.Shadow | R.Fire | R.Volumetric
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
		flags: R.Arcane | R.Shadow | R.Light | R.Volumetric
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
		flags: R.Nature | R.Light | R.Volumetric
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
		flags: R.Frost | R.Light | R.Storm | R.Volumetric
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
		flags: R.Fire | R.Light | R.Volumetric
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
		flags: R.Nature | R.Arcane | R.Volumetric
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
		flags: R.Light | R.Metal
	},
	"eldritch-grimoire": {
		name: {
			en: "Eldritch Grimoire",
			es: "Grimorio Arcano",
			de: "Eldritch-Grimoire",
			fr: "Grimoire Indicible",
			zh: "古神魔典",
			jp: "邪神の魔導書"
		},
		desc: {
			en: "Cursed obsidian seams pulsing with crimson-violet eldritch sigils and swirling abyssal miasma.",
			es: "Obsidiana maldita recorrida por sigilos carmesí-violeta y miasma abisal arremolinado.",
			de: "Verfluchte Obsidianrisse mit pulsierenden karminroten Sigillen und wirbelndem Abgrundnebel.",
			fr: "Obsidienne maudite parcourue de sceaux pourpres pulsants et de miasmes abyssaux.",
			zh: "诅咒黑曜裂隙涌动暗红古神秘纹，内蕴翻涌深渊黑雾。",
			jp: "呪われた黒曜の裂け目に深紅の禁忌紋が脈打ち深淵の霧が渦巻く。"
		},
		flags: R.Shadow | R.Arcane | R.Volumetric
	},
	"noir-cipher": {
		name: {
			en: "Noir Cipher",
			es: "Cifrado Noir",
			de: "Noir-Chiffre",
			fr: "Chiffre Noir",
			zh: "暗夜密纹",
			jp: "ノワール暗号"
		},
		desc: {
			en: "Rain-slick brushed gunmetal titanium etched with amber detective cipher traces and crimson edge glints.",
			es: "Titanio gris cañón mojado por la lluvia con trazos ámbar de cifrado y destellos carmesí.",
			de: "Regennasses gebürstetes Gunmetal-Titan mit bernsteinfarbenen Chiffre-Linien und kühlem Glanz.",
			fr: "Titane gris canon luisant de pluie, gravé de lignes chiffrées ambre aux reflets cramoisis.",
			zh: "雨夜拉丝枪灰钛金，蚀刻琥珀侦探密纹与暗红微芒。",
			jp: "雨に濡れたガンメタルチタンに琥珀の暗号線と紅の縁光が走る。"
		},
		flags: R.Metal | R.Shadow
	},
	"aether-paladin": {
		name: {
			en: "Elven Sanctum",
			es: "Santuario Élfico",
			de: "Elfenheiligtum",
			fr: "Sanctuaire Elfique",
			zh: "精灵圣殿",
			jp: "エルフの聖域"
		},
		desc: {
			en: "Carved pale moonstone inlaid with emerald-gold elven filigree and a radiant starlight arcane core.",
			es: "Piedra lunar tallada con filigrana élfica en esmeralda y oro y un núcleo estelar radiante.",
			de: "Behauener Mondstein mit smaragdgoldener Elfenfiligranarbeit und strahlendem Sternenkern.",
			fr: "Pierre de lune sculptée incrustée de filigranes émeraude et or au cœur stellaire rayonnant.",
			zh: "雕琢月光白玉镶嵌翡翠鎏金精灵纹饰，内含星辉奥术晶核。",
			jp: "月長石の彫刻に翠金のエルフ細工と星光の魔力核を宿す聖域ダイス。"
		},
		flags: R.Light | R.Arcane | R.Stone | R.Volumetric
	},
	"aether-boiler": {
		name: {
			en: "Aether Boiler",
			es: "Caldera de Éter",
			de: "Ätherkessel",
			fr: "Chaudière d’Éther",
			zh: "以太锅炉",
			jp: "エーテル機関"
		},
		desc: {
			en: "Riveted burnished brass and copper boiler hull revealing glowing furnace-lit clockwork gears.",
			es: "Casco remachado de latón y cobre bruñido que revela engranajes iluminados por el horno.",
			de: "Genietetes Messing- und Kupferkesselgehäuse mit glühendem Uhrwerk im Ofenlicht.",
			fr: "Coque rivetée en laiton et cuivre bruni dévoilant des rouages embrasés par la fournaise.",
			zh: "铆接古铜与黄铜蒸汽锅炉壳体，透出熔炉暖光照耀的发条齿轮。",
			jp: "リベット留めの真鍮と銅の機関殻に炉火で輝く歯車機構を内蔵。"
		},
		flags: R.Metal | R.Fire | R.Volumetric
	},
	"ethereal-wisp": {
		name: {
			en: "Ethereal",
			es: "Etéreo",
			de: "Ätherisch",
			fr: "Éthéré",
			zh: "空灵幽雾",
			jp: "エーテリアル"
		},
		desc: {
			en: "Billowing indigo-silver spirit smoke writhing inside smoked glass with drifting astral motes and an eclipse rim.",
			es: "Humo espiritual índigo-plata arremolinado en vidrio ahumado con motas astrales y halo eclipse.",
			de: "Wogender indigosilberner Geisterrauch in Rauchglas mit schwebenden Astralpartikeln und Finsternisrand.",
			fr: "Fumée spirituelle indigo-argent tournoyant dans un verre fumé aux poussières astrales et halo d’éclipse.",
			zh: "烟晶中翻涌靛蓝银辉灵雾，点缀星尘微粒与日蚀流光边缘。",
			jp: "燻しガラスの中で藍銀の霊煙が揺らめき星屑と蝕の縁光が輝く。"
		},
		flags: R.Arcane | R.Shadow | R.Light | R.Volumetric
	},
	"mother-of-pearl": {
		name: {
			en: "Mother of Pearl",
			es: "Nácar Perlado",
			de: "Perlmutt",
			fr: "Nacre de Perle",
			zh: "瑰丽贝母",
			jp: "マザーオブパール"
		},
		desc: {
			en: "Warm ivory-blush nacre shell with flowing lamellar bands, pastel rose-aqua-gold iridescence, and rose-gold numerals.",
			es: "Concha de nácar marfil rosado con bandas iridiscentes pastel rosa-agua-oro y números en oro rosa.",
			de: "Warmes elfenbein-roséfarbenes Perlmutt mit fließenden Bändern, Pastell-Irisieren und Roségold-Ziffern.",
			fr: "Nacre ivoire-rosé aux ondes nacrées irisées pastel rose-aqua-or et chiffres en or rose.",
			zh: "温润象牙粉白贝母，流转柔粉青金珠光虹彩与玫瑰金雕字。",
			jp: "淡い象牙と薔薇色の真珠層にパステル虹彩とローズゴールド数字が映える。"
		},
		flags: R.Light | R.Nature
	},
	"abalone-shell": {
		name: {
			en: "Abalone Shell",
			es: "Concha de Abulón",
			de: "Abalone-Muschel",
			fr: "Coquille d’Ormeau",
			zh: "孔雀鲍鱼贝",
			jp: "アバロンシェル"
		},
		desc: {
			en: "Polished Paua abalone shell with dark organic growth veins framing vivid peacock-teal, violet, and magenta iridescence.",
			es: "Concha Paua pulida con vetas oscuras que enmarcan ondas iridiscentes turquesa pavo real, violeta y magenta.",
			de: "Polierte Paua-Abalone mit dunklen Wachstumslinien und leuchtendem Pfauen-Türkis, Violett und Magenta.",
			fr: "Ormeau Paua poli aux veines sombres encadrant des reflets paon sarcelle, violet et magenta éclatants.",
			zh: "抛光新西兰孔雀鲍鱼贝，深色生长纹映衬孔雀青、皇紫与洋红炫彩。",
			jp: "磨かれたパウア貝の縞模様に孔雀青・紫・マゼンタの極彩虹光が渦巻く。"
		},
		flags: R.Light | R.Nature | R.Arcane
	},
	"sakura-pearl": {
		name: {
			en: "Rose Quartz Pearl",
			es: "Perla Cuarzo Rosa",
			de: "Rosenquarz-Perle",
			fr: "Perle Quartz Rose",
			zh: "星砂粉晶珠",
			jp: "ローズクォーツパール"
		},
		desc: {
			en: "Translucent pastel blush-pink and lilac fairy-pearl crystal with gossamer rainbow holographic sheen and diamond dust.",
			es: "Cristal perla rosa pastel y lila translúcido con brillo holográfico arcoíris y destellos de polvo de diamante.",
			de: "Durchscheinender pastellrosafarbener und fliederfarbener Feenperlen-Kristall mit holografischem Regenbogen-Schimmer.",
			fr: "Cristal perle rose pastel et lilas translucide au reflet holographique arc-en-ciel et poussière de diamant.",
			zh: "通透樱粉淡紫仙女珠晶，流淌梦幻彩虹幻彩光晕与香槟碎钻微闪。",
			jp: "透き通る桜ピンクと藤色の真珠結晶に虹色ホログラムと星屑が煌めく。"
		},
		flags: R.Light | R.Arcane | R.Volumetric
	}
};
function Se(e, t) {
	return t === "solid" ? `Original procedural WGSL PBR surface (${e} archetype, solid pass).` : `Original procedural WGSL PBR + volumetric interior (${e} archetype, core: ${t}).`;
}
var Ce = ve.map((e) => {
	let t = xe[e.presetId];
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
		contents: Se(e.archetype, e.interiorMode),
		archetype: e.archetype,
		interiorMode: e.interiorMode,
		labelVfx: e.labelVfx,
		cost: e.cost,
		priority: n,
		preload: e.featured || e.category === "orc-official",
		flags: t.flags,
		recommendedSound: e.recommendedSound
	};
}), we = new Map(Ce.map((e) => [e.slug, e])), Te = [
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
function Ee(e) {
	return Te.find((t) => t.legacySlug === e);
}
// src/orc-dice-foundry/shaders/instancedShaders.ts
var De = 64, Oe = 6, ke = 24, Ae = 1536, je = 12, Me = 48, Ne = 8192, Pe = "\nstruct SceneUniforms {\n  viewProj: mat4x4<f32>,\n  cameraPosTime: vec4<f32>,\n  bgExposure: vec4<f32>,\n  trayAnim: vec4<f32>,\n  swarmAppear: vec4<f32>, // x: global appear (0..1), y: modeOverride (-1 auto, 0..7), z: dir (+1/-1), w: stagger\n  trayMorph: vec4<f32>,   // x: openFlat, y: bendCurl, z: placeLift, w: cornerRelax\n};\n\nstruct PaletteUniforms {\n  entries: array<vec4<f32>, 384>, // 64 presets * 6 vec4\n};\n\n@group(0) @binding(0) var<uniform> scene: SceneUniforms;\n@group(1) @binding(0) var<uniform> palette: PaletteUniforms;\n@group(2) @binding(0) var decalSampler: sampler;\n@group(2) @binding(1) var decalTex: texture_2d<f32>;\n@group(2) @binding(2) var normalTex: texture_2d<f32>;\n\nstruct VertexIn {\n  @location(0) pos: vec3<f32>,\n  @location(1) normal: vec3<f32>,\n  @location(2) uv: vec2<f32>,\n  @location(3) edgeMask: f32,\n  @location(4) tangent: vec4<f32>,\n  @location(5) iPosScale: vec4<f32>, // xyz: world pos, w: uniform scale\n  @location(6) iQuat: vec4<f32>,     // xyzw: unit quaternion\n  @location(7) iMeta: vec4<f32>,     // x: presetIdx, y: seed, z: highlight (0..1), w: edgeSoftness\n};\n\nstruct VertexOut {\n  @builtin(position) clipPos: vec4<f32>,\n  @location(0) worldPos: vec3<f32>,\n  @location(1) worldNormal: vec3<f32>,\n  @location(2) worldTangent: vec4<f32>,\n  @location(3) localPos: vec3<f32>,\n  @location(4) uv: vec2<f32>,\n  @location(5) edgeMask: f32,\n  @location(6) instMeta: vec4<f32>,\n};\n\nfn rotateByQuat(v: vec3<f32>, q: vec4<f32>) -> vec3<f32> {\n  let t = 2.0 * cross(q.xyz, v);\n  return v + q.w * t + cross(q.xyz, t);\n}\n\nfn evalInstAppear(seed: f32) -> f32 {\n  let g = clamp(scene.swarmAppear.x, 0.0, 1.0);\n  if (g >= 0.999) { return 1.0; }\n  if (g <= 0.001) { return 0.0; }\n  let stag = clamp(scene.swarmAppear.w, 0.0, 0.65);\n  let off = fract(seed * 0.6180339) * stag;\n  return clamp((g * (1.0 + stag) - off), 0.0, 1.0);\n}\n\n@vertex\nfn vs_main(v: VertexIn) -> VertexOut {\n  var out: VertexOut;\n  let a = evalInstAppear(v.iMeta.y);\n  let ease = a * a * (3.0 - 2.0 * a);\n  let invA = 1.0 - ease;\n  let spring = 1.0 + sin(ease * 3.14159265) * 0.085 * invA;\n  let pid = clamp(i32(v.iMeta.x + 0.5), 0, 63);\n  let arch = i32(palette.entries[pid * 6 + 1].a + 0.5);\n  let explodeOff = select(0.0, invA * invA * 0.30, arch == 5 || arch == 1);\n  let pLocal = select(\n    v.pos * (mix(0.68, 1.0, ease) * spring) + v.normal * explodeOff,\n    v.pos,\n    a >= 0.999\n  );\n  let lift = select(invA * invA * 0.38 * v.iPosScale.w, 0.0, a >= 0.999);\n  let wpBase = rotateByQuat(pLocal * v.iPosScale.w, v.iQuat) + v.iPosScale.xyz;\n  let wp = vec3<f32>(wpBase.x, wpBase.y + lift, wpBase.z);\n  out.clipPos = scene.viewProj * vec4<f32>(wp, 1.0);\n  out.worldPos = wp;\n  out.worldNormal = normalize(rotateByQuat(v.normal, v.iQuat));\n  out.worldTangent = vec4<f32>(normalize(rotateByQuat(v.tangent.xyz, v.iQuat)), v.tangent.w);\n  out.localPos = v.pos;\n  out.uv = v.uv;\n  out.edgeMask = v.edgeMask;\n  out.instMeta = v.iMeta;\n  return out;\n}\n\n// Analytical 3D Gyroid SDF (~6 ALU ops vs ~120 ALU ops for 3D hash lattice noise)\nfn instGyroid3(p: vec3<f32>) -> f32 {\n  return dot(sin(p), cos(p.yzx)) * 0.333333 + 0.5;\n}\n\nfn fastNoise3(p: vec3<f32>) -> f32 {\n  let g1 = instGyroid3(p * 1.45);\n  let g2 = instGyroid3(p * 2.95 + vec3<f32>(1.7, -2.3, 0.9));\n  return g1 * 0.68 + g2 * 0.32;\n}\n\nfn acesFast(x: vec3<f32>) -> vec3<f32> {\n  return clamp((x * (2.51 * x + vec3<f32>(0.03))) / (x * (2.43 * x + vec3<f32>(0.59)) + vec3<f32>(0.14)), vec3<f32>(0.0), vec3<f32>(1.0));\n}\n\n@fragment\nfn fs_main(in: VertexOut) -> @location(0) vec4<f32> {\n  let pid = clamp(i32(in.instMeta.x + 0.5), 0, 63);\n  let baseIdx = pid * 6;\n  let v0 = palette.entries[baseIdx + 0]; // tint.rgb, intensity\n  let v1 = palette.entries[baseIdx + 1]; // accent.rgb, archetypeId\n  let v2 = palette.entries[baseIdx + 2]; // glow.rgb, inkFinish\n  let v3 = palette.entries[baseIdx + 3]; // numColor.rgb, interiorMode\n  let v4 = palette.entries[baseIdx + 4]; // metal, rough, clearcoat, clarity\n  let v5 = palette.entries[baseIdx + 5]; // p0, p1, labelVfxMode, emissiveStr\n\n  let tint = v0.rgb;\n  let intensity = v0.a;\n  let accent = v1.rgb;\n  let archetype = i32(v1.a + 0.5);\n  let glow = v2.rgb;\n  let numColor = v3.rgb;\n  let metalBase = v4.x;\n  let roughBase = v4.y;\n  let clearcoat = v4.z;\n  let clarity = v4.w;\n  let p0 = v5.x;\n  let p1 = v5.y;\n  let labelVfx = i32(v5.z + 0.5);\n  let emissiveStr = v5.w;\n  let t = scene.cameraPosTime.w;\n  let seed = in.instMeta.y;\n\n  let toCam = scene.cameraPosTime.xyz - in.worldPos;\n  let camDist = length(toCam);\n  let V = toCam / max(camDist, 1e-4);\n\n  var N = normalize(in.worldNormal);\n  let decal = textureSample(decalTex, decalSampler, in.uv);\n  let inkMask = decal.r;\n  let cavityMask = decal.g;\n  let lipMask = decal.a;\n\n  // Distance-adaptive normal mapping: crisp V-carve bevel normals up close, zero texture tap far away\n  if (camDist < 24.0 && (cavityMask > 0.02 || lipMask > 0.02)) {\n    let nMap = textureSampleLevel(normalTex, decalSampler, in.uv, 0.0).xyz * 2.0 - vec3<f32>(1.0);\n    let T = normalize(in.worldTangent.xyz);\n    let B = cross(N, T) * in.worldTangent.w;\n    let fade = 1.0 - smoothstep(16.0, 24.0, camDist);\n    N = normalize(mix(N, normalize(T * nMap.x + B * nMap.y + N * nMap.z), fade * 0.85));\n  }\n\n  let NdotV = max(dot(N, V), 0.001);\n  let invNdotV = 1.0 - NdotV;\n  let inv2 = invNdotV * invNdotV;\n  let fr = inv2 * invNdotV;\n  let edgeSoft = in.instMeta.w;\n  let rim = smoothstep(0.32, 0.92, in.edgeMask) * (1.0 - edgeSoft * 0.45);\n  let lp = in.localPos;\n  let nearDetail = camDist < 26.0;\n\n  var albedo = tint;\n  var metal = metalBase;\n  var rough = roughBase;\n  var emissive = vec3<f32>(0.0);\n\n  // 8 Reusable Modular Shader Archetypes (zero 48-way branch explosion, distance-LOD noise skip)\n  switch archetype {\n    case 0: {\n      let coreDot = NdotV * sqrt(NdotV);\n      let swirl = 0.5 + 0.5 * sin(lp.y * 5.2 + lp.x * 3.1 + t * 1.4 + seed);\n      albedo = mix(accent * 0.42, tint * 0.88, 0.35 + coreDot * 0.65);\n      let innerCore = mix(tint, glow * 1.35, 0.45 + 0.45 * swirl) * coreDot * (0.42 + clarity * 0.52);\n      emissive = innerCore * (0.55 + intensity * 0.48) + glow * (fr * 0.68 + rim * 0.25) * intensity;\n      rough = min(rough, 0.14);\n    }\n    case 1: {\n      var n = 0.5 + 0.35 * sin(lp.x * 4.5 + lp.y * 3.8 + seed);\n      if (nearDetail) {\n        n = fastNoise3(lp * max(2.2, p0) + vec3<f32>(seed * 0.13));\n      }\n      let seam = 1.0 - smoothstep(0.0, 0.22 + p1 * 0.12, abs(n - 0.5));\n      albedo = mix(accent, tint, smoothstep(0.2, 0.8, n));\n      albedo = mix(albedo, glow * 0.85, seam * 0.55);\n      emissive = glow * seam * (0.55 + emissiveStr * 0.95) * intensity;\n      rough = mix(rough, max(0.18, rough * 0.55), seam);\n    }\n    case 2: {\n      var grain = 0.52;\n      if (nearDetail) {\n        grain = fastNoise3(vec3<f32>(lp.x * 9.0, lp.y * 2.4, lp.z * 9.0) + vec3<f32>(seed * 0.17));\n      }\n      albedo = mix(accent, tint, 0.45 + grain * 0.55);\n      albedo = mix(albedo, tint * 1.18, rim * 0.4);\n      emissive = glow * (rim * 0.18 + fr * 0.12) * emissiveStr * intensity;\n      rough = clamp(rough + (grain - 0.5) * 0.18, 0.12, 0.85);\n    }\n    case 3: {\n      let wave = 0.5 + 0.5 * sin(lp.x * 6.5 + lp.z * 5.2 + t * 2.0 + seed);\n      albedo = mix(accent, tint, 0.5 + 0.5 * wave);\n      metal = max(metal, 0.94);\n      rough = clamp(0.08 + wave * 0.08, 0.06, 0.22);\n      emissive = glow * (fr * 0.26 + wave * 0.08) * emissiveStr * intensity;\n    }\n    case 4: {\n      var smoke = 0.5 + 0.35 * sin(lp.y * 3.2 - t * 0.9 + seed);\n      if (nearDetail) {\n        smoke = fastNoise3(lp * 2.8 + vec3<f32>(t * 0.45, -t * 0.35, seed * 0.2));\n      }\n      albedo = mix(accent * 0.35, tint, smoke * 0.72);\n      emissive = glow * (inv2 * 0.85 + smoke * 0.22) * intensity;\n    }\n    case 5: {\n      var warp = 0.5;\n      if (nearDetail) {\n        warp = fastNoise3(lp * max(2.0, p0 * 0.75) + vec3<f32>(seed * 0.21));\n      }\n      let band = 0.5 + 0.5 * sin((lp.x + lp.y * 0.7 + warp * 2.4) * 5.0);\n      albedo = mix(accent, tint, smoothstep(0.18, 0.82, band));\n      emissive = glow * smoothstep(0.75, 0.96, band) * emissiveStr * 0.45 * intensity;\n    }\n    case 6: {\n      let phase = NdotV * 5.5 + lp.y * 2.2 + seed * 0.3;\n      let irid = vec3<f32>(0.5 + 0.5 * cos(phase), 0.5 + 0.5 * cos(phase + 2.094), 0.5 + 0.5 * cos(phase + 4.188));\n      albedo = mix(tint, mix(accent, irid, 0.65), 0.42 + fr * 0.48);\n      emissive = mix(glow, irid, 0.55) * (fr * 0.52 + 0.14) * intensity;\n      rough = min(rough, 0.16);\n    }\n    default: {\n      let g = abs(fract(lp * 3.2) - vec3<f32>(0.5));\n      let line = 1.0 - smoothstep(0.03, 0.10, min(min(g.x, g.y), g.z));\n      let pulse = 0.72 + 0.28 * sin(t * 2.4 + seed);\n      albedo = mix(accent, tint, 0.45 + 0.55 * NdotV);\n      emissive = glow * (line * 0.78 * pulse + fr * 0.42) * intensity;\n    }\n  }\n\n  // Carved numeral ink & optional animated label VFX\n  var finalInk = numColor;\n  var inkEmit = vec3<f32>(0.0);\n  if (inkMask > 0.02) {\n    if (labelVfx > 0) {\n      let pulse = 0.72 + 0.28 * sin(t * 2.6 + seed);\n      inkEmit = mix(numColor, glow, 0.55) * (0.75 * pulse);\n    }\n    albedo = mix(albedo, finalInk, inkMask * 0.92);\n    metal = mix(metal, 0.35, inkMask * 0.6);\n    rough = mix(rough, 0.28, inkMask * 0.7);\n    emissive = mix(emissive, inkEmit, inkMask * 0.85);\n  }\n  albedo = albedo * (1.0 - cavityMask * 0.32);\n\n  // Fast pre-normalized 2-light Studio PBR + analytical softbox reflection\n  let keyL = vec3<f32>(0.37139, 0.81706, 0.44567);\n  let rimL = vec3<f32>(-0.46424, 0.52614, -0.71183);\n\n  let NdotL1 = max(dot(N, keyL), 0.0);\n  let NdotL2 = max(dot(N, rimL), 0.0);\n  let H1 = normalize(V + keyL);\n  let NdotH1 = max(dot(N, H1), 0.0);\n  let specPow = mix(96.0, 10.0, rough);\n  let spec1 = pow(NdotH1, specPow) * mix(1.15, 0.12, rough);\n\n  let R = reflect(-V, N);\n  let softbox = smoothstep(0.55, 0.92, R.y) * 0.65 + smoothstep(0.65, 0.96, dot(R, keyL)) * 0.95;\n  let envCol = mix(vec3<f32>(0.08, 0.09, 0.12), vec3<f32>(0.38, 0.42, 0.50), R.y * 0.5 + 0.5) + vec3<f32>(softbox);\n\n  let F0 = mix(vec3<f32>(0.04), albedo, metal);\n  let F = F0 + (vec3<f32>(1.0) - F0) * (inv2 * inv2);\n  let kD = (vec3<f32>(1.0) - F) * (1.0 - metal);\n\n  let hemi = mix(vec3<f32>(0.08, 0.09, 0.11), vec3<f32>(0.34, 0.37, 0.44), N.y * 0.5 + 0.5);\n  let diff = kD * albedo * (hemi + vec3<f32>(1.08, 1.04, 0.98) * NdotL1 * 1.12 + vec3<f32>(0.68, 0.78, 0.95) * NdotL2 * 0.42);\n  let spec = F * (spec1 * 1.65 * NdotL1 + envCol * mix(0.95, 0.22, rough));\n  let coatDot = NdotH1 * NdotH1;\n  let coat4 = coatDot * coatDot;\n  let coat16 = coat4 * coat4 * coat4 * coat4;\n  let coat = vec3<f32>(1.0) * clearcoat * (coat16 * coat16 * coat4) * 0.65 * NdotL1;\n\n  // Pick / hover gold highlight rim\n  let pickHl = in.instMeta.z;\n  let pickRim = vec3<f32>(1.0, 0.84, 0.36) * (fr * 1.35 + 0.18) * pickHl;\n\n  // AAA analytical Gyroid SDF + Dual-Band HDR phase-front appear/disappear for 5,000+ instanced dice\n  let instA = evalInstAppear(seed);\n  var appearEmit = vec3<f32>(0.0);\n  if (instA < 0.998) {\n    if (instA <= 0.004) {\n      discard;\n    }\n    let modeSel = select(i32(scene.swarmAppear.y + 0.5), archetype, scene.swarmAppear.y < -0.5);\n    let hNorm = clamp(lp.y * 0.56 + 0.5, 0.0, 1.0);\n    let gBase = instGyroid3(lp * 4.4 + vec3<f32>(seed * 1.3, t * 0.65, -seed));\n    let gFine = instGyroid3(lp * 9.2 + vec3<f32>(-t * 1.1, seed * 0.7, t * 0.5));\n    let nv = gBase * 0.72 + gFine * 0.28;\n    let metric = select(mix(hNorm, nv, 0.52), hNorm * 0.84 + nv * 0.16, modeSel == 2 || modeSel == 7);\n    let cutoff = mix(-0.16, 1.16, instA);\n    let distFront = cutoff - metric;\n    if (distFront < 0.0) {\n      discard;\n    }\n    let innerCore = exp(-distFront * 36.0);\n    let outerBand = 1.0 - smoothstep(0.0, 0.18, distFront);\n    let phaseEnv = sin(instA * 3.14159265);\n    let isMolten = modeSel == 1 || modeSel == 2;\n    let edgeCol = select(mix(glow, vec3<f32>(0.68, 0.94, 1.15), 0.35), vec3<f32>(1.75, 0.68, 0.16), isMolten);\n    let hotCore = select(vec3<f32>(1.95, 2.25, 2.60), vec3<f32>(2.75, 2.05, 1.05), isMolten);\n    let shield = (fr * 0.72 + rim * 0.42) * phaseEnv;\n    appearEmit = edgeCol * (outerBand * outerBand * 1.55 + shield * 0.85) + hotCore * innerCore * 1.35;\n  }\n\n  let hdr = (diff + spec + coat + emissive + pickRim + appearEmit) * scene.bgExposure.w;\n  let mapped = acesFast(hdr);\n  return vec4<f32>(sqrt(mapped), 1.0);\n}\n", Fe = "\nstruct SceneUniforms {\n  viewProj: mat4x4<f32>,\n  cameraPosTime: vec4<f32>,\n  bgExposure: vec4<f32>,\n  trayAnim: vec4<f32>,\n  swarmAppear: vec4<f32>,\n  trayMorph: vec4<f32>,\n};\n\n@group(0) @binding(0) var<uniform> scene: SceneUniforms;\n\nstruct VOut {\n  @builtin(position) clipPos: vec4<f32>,\n  @location(0) uv: vec2<f32>,\n  @location(1) alpha: f32,\n};\n\n@vertex\nfn vs_main(\n  @location(0) pos: vec3<f32>,\n  @location(2) uv: vec2<f32>,\n  @location(5) iPosScale: vec4<f32>,\n) -> VOut {\n  var o: VOut;\n  let hFade = clamp(1.0 - max(0.0, iPosScale.y - 0.55) * 0.16, 0.12, 1.0);\n  let s = iPosScale.w * (1.38 + max(0.0, iPosScale.y - 0.55) * 0.14);\n  let wp = vec3<f32>(iPosScale.x + pos.x * s, 0.014, iPosScale.z + pos.z * s);\n  o.clipPos = scene.viewProj * vec4<f32>(wp, 1.0);\n  o.uv = uv;\n  o.alpha = 0.42 * hFade * clamp(scene.swarmAppear.x, 0.0, 1.0);\n  return o;\n}\n\n@fragment\nfn fs_main(in: VOut) -> @location(0) vec4<f32> {\n  let d = length(in.uv - vec2<f32>(0.5)) * 2.0;\n  let a = (1.0 - smoothstep(0.10, 0.82, d));\n  return vec4<f32>(0.01, 0.012, 0.02, a * a * in.alpha);\n}\n", Ie = [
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
], Le = "orc-dice-foundry", Re = "@orc/dice-foundry", ze = "1.0.0", Be = Ie, Ve = {
	maxHeroCost: 1440,
	maxHeroInstances: 256,
	maxInstancedDice: 5e3,
	paletteCapacity: 64,
	paletteBytes: Ae * 4
};
function He(e) {
	return we.get(e);
}
function z(e) {
	return ye.get(e);
}
function Ue(e) {
	let t = we.get(e);
	return t ? ye.get(t.recipeId) : ye.get(e) || be.get(e);
}
function We(e) {
	let t = Ue(e)?.presetId ?? e;
	return o.find((e) => e.id === t) ?? o[0];
}
function Ge(e) {
	return Ce.filter((t) => t.archetype === e);
}
function Ke(e) {
	return e === 0 ? [...Ce] : Ce.filter((t) => (t.flags & e) !== 0);
}
function qe() {
	return Ce.filter((e) => e.interiorMode !== "solid");
}
function Je() {
	return ve.filter((e) => e.featured);
}
function Ye() {
	let e = [], t = /* @__PURE__ */ new Set(), n = /* @__PURE__ */ new Set(), r = /* @__PURE__ */ new Set();
	for (let t of ve) n.has(t.id) && e.push(`Duplicate recipe id: ${t.id}`), n.add(t.id), r.has(t.layer) && e.push(`Duplicate shader layer: ${t.layer}`), r.add(t.layer), t.cost <= 0 && e.push(`Non-positive visual cost for ${t.id}`);
	for (let n of Ce) {
		t.has(n.slug) && e.push(`Duplicate entry slug: ${n.slug}`), t.add(n.slug), ye.has(n.recipeId) || e.push(`Entry ${n.slug} references missing recipe ${n.recipeId}`), n.pack !== "orc-dice-foundry" && e.push(`Entry ${n.slug} has wrong pack "${n.pack}"`);
		for (let t of [
			"en",
			"es",
			"de",
			"fr",
			"zh",
			"jp"
		]) n.name[t]?.trim() || e.push(`Entry ${n.slug} missing name.${t}`), n.desc[t]?.trim() || e.push(`Entry ${n.slug} missing desc.${t}`);
	}
	for (let t of Te) {
		ye.has(t.recommendedRecipeId) || e.push(`Compatibility mapping ${t.legacySlug} points to missing recipe ${t.recommendedRecipeId}`);
		for (let n of t.variantRecipeIds) ye.has(n) || e.push(`Compatibility mapping ${t.legacySlug} variant ${n} not found`);
	}
	return {
		valid: e.length === 0,
		errors: e
	};
}
function Xe() {
	return {
		packId: Le,
		packageName: Re,
		version: ze,
		engine: "webgpu-wasm",
		counts: {
			polyhedra: r.length,
			modelProfiles: l.length,
			presets: o.length,
			entries: Ce.length,
			recipes: ve.length,
			officialSnapshotEntries: Be.length,
			compatibilityMappings: Te.length,
			archetypes: O.length,
			volumetricInteriors: p.filter((e) => e.id !== "auto").length,
			volumetricShaderBuckets: P.length,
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
		recipes: ve.map((e) => e.id)
	};
}
// src/orc-dice-foundry/data/towerThemes.ts
var Ze = [
	{
		id: "royal-velvet",
		patternId: 0,
		name: "Royal Arcane",
		shortLabel: "Royal",
		genre: "Classic VTT",
		description: "Plush royal plum velvet woven with the champagne ORC constellation, stitched obsidian leather, and brushed nickel hardware.",
		feltHex: "#7d387a",
		frameHex: "#25262e",
		metalHex: "#d2d8e2",
		glowHex: "#f0d8a8",
		feltRoughness: .94,
		frameMetalness: .06,
		frameRoughness: .56,
		metalMetalness: .92,
		metalRoughness: .22,
		recommendedDiceIds: [
			"abyssal",
			"crystal",
			"gilded",
			"starforged"
		],
		recommendedSound: "resin",
		badgeHex: "#c084fc"
	},
	{
		id: "eldritch-horror",
		patternId: 1,
		name: "Eldritch Sanctum",
		shortLabel: "Horror",
		genre: "Horror",
		description: "Blood-crimson occult velvet, cracked cursed obsidian stone veined with pulsing eldritch sigils, and tarnished coffin-iron trim.",
		feltHex: "#6b1424",
		frameHex: "#18131a",
		metalHex: "#6e5c64",
		glowHex: "#ff2448",
		feltRoughness: .95,
		frameMetalness: .14,
		frameRoughness: .72,
		metalMetalness: .76,
		metalRoughness: .44,
		recommendedDiceIds: [
			"eldritch-grimoire",
			"blood-glass",
			"widow-crimson",
			"sauron-eye"
		],
		recommendedSound: "obsidian",
		badgeHex: "#f43f5e"
	},
	{
		id: "noir-thriller",
		patternId: 2,
		name: "Noir Precinct",
		shortLabel: "Thriller",
		genre: "Thriller",
		description: "Rain-dark midnight slate felt, brushed gunmetal titanium vault walls with wet specular sheen, and cold surgical steel with amber noir light.",
		feltHex: "#253142",
		frameHex: "#1f252e",
		metalHex: "#9ba8b8",
		glowHex: "#ffb042",
		feltRoughness: .86,
		frameMetalness: .52,
		frameRoughness: .34,
		metalMetalness: .94,
		metalRoughness: .2,
		recommendedDiceIds: [
			"noir-cipher",
			"black-dice",
			"damascus-steel",
			"shadow"
		],
		recommendedSound: "metal",
		badgeHex: "#fbbf24"
	},
	{
		id: "high-fantasy",
		patternId: 3,
		name: "Elven Citadel",
		shortLabel: "Fantasy",
		genre: "High Fantasy",
		description: "Deep emerald sanctum velvet, carved moonstone marble masonry etched with starlight runes, and luminous antique 24k gold filigree.",
		feltHex: "#175945",
		frameHex: "#cfd6dc",
		metalHex: "#e8c468",
		glowHex: "#6ce8ff",
		feltRoughness: .92,
		frameMetalness: .08,
		frameRoughness: .4,
		metalMetalness: .95,
		metalRoughness: .18,
		recommendedDiceIds: [
			"aether-paladin",
			"jade-dragon",
			"stained-cathedral",
			"aurora-borealis"
		],
		recommendedSound: "stone",
		badgeHex: "#34d399"
	},
	{
		id: "steampunk-brass",
		patternId: 4,
		name: "Aether Foundry",
		shortLabel: "Steampunk",
		genre: "Steampunk",
		description: "Burnished oxblood-mahogany felt, riveted cast-iron boiler hull with glowing furnace grates, and hand-buffed brass & copper fittings.",
		feltHex: "#6e2c1c",
		frameHex: "#2a221d",
		metalHex: "#d99a44",
		glowHex: "#ff8a24",
		feltRoughness: .9,
		frameMetalness: .68,
		frameRoughness: .42,
		metalMetalness: .96,
		metalRoughness: .24,
		recommendedDiceIds: [
			"aether-boiler",
			"clockwork-atelier",
			"clockwork",
			"amber-fossil"
		],
		recommendedSound: "clockwork",
		badgeHex: "#fb923c"
	},
	{
		id: "cyber-vault",
		patternId: 5,
		name: "Neon Cyber Vault",
		shortLabel: "Sci-Fi",
		genre: "Cyberpunk",
		description: "Carbon-weave stealth synth-felt, anodized graphite chassis routed with electric cyan telemetry conduits, and mirror-chrome rails.",
		feltHex: "#142d3e",
		frameHex: "#161a24",
		metalHex: "#b8d4e8",
		glowHex: "#28f0ff",
		feltRoughness: .78,
		frameMetalness: .46,
		frameRoughness: .28,
		metalMetalness: .96,
		metalRoughness: .14,
		recommendedDiceIds: [
			"cyber-circuit",
			"mercury-cyber",
			"deep-space",
			"black-hole"
		],
		recommendedSound: "arcane",
		badgeHex: "#22d3ee"
	}
], Qe = new Map(Ze.map((e) => [e.id, e]));
function $e(e) {
	return e && Qe.has(e) ? Qe.get(e) : Ze[0];
}
// src/orc-dice-foundry/math/mat4.ts
function B(e, t, n, r, i, a) {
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
function et(e, t, n, r, i, a, o, s = 0, c = 1, l = 0) {
	let u = t - i, d = n - a, f = r - o, p = Math.hypot(u, d, f) || 1;
	u /= p, d /= p, f /= p;
	let m = c * f - l * d, h = l * u - s * f, g = s * d - c * u;
	p = Math.hypot(m, h, g), p < 1e-6 ? (m = 1, h = 0, g = 0) : (m /= p, h /= p, g /= p);
	let _ = d * g - f * h, v = f * m - u * g, y = u * h - d * m;
	return e[0] = m, e[1] = _, e[2] = u, e[3] = 0, e[4] = h, e[5] = v, e[6] = d, e[7] = 0, e[8] = g, e[9] = y, e[10] = f, e[11] = 0, e[12] = -(m * t + h * n + g * r), e[13] = -(_ * t + v * n + y * r), e[14] = -(u * t + d * n + f * r), e[15] = 1, e;
}
function tt(e, t, n) {
	let r = t[0], i = t[1], a = t[2], o = t[3], s = t[4], c = t[5], l = t[6], u = t[7], d = t[8], f = t[9], p = t[10], m = t[11], h = t[12], g = t[13], _ = t[14], v = t[15];
	for (let t = 0; t < 4; t++) {
		let y = t * 4, b = n[y], x = n[y + 1], S = n[y + 2], C = n[y + 3];
		e[y] = b * r + x * s + S * d + C * h, e[y + 1] = b * i + x * c + S * f + C * g, e[y + 2] = b * a + x * l + S * p + C * _, e[y + 3] = b * o + x * u + S * m + C * v;
	}
	return e;
}
function V(e) {
	let t = Math.hypot(e.x, e.y, e.z, e.w) || 1;
	return {
		x: e.x / t,
		y: e.y / t,
		z: e.z / t,
		w: e.w / t
	};
}
function nt(e, t) {
	return {
		x: e.w * t.x + e.x * t.w + e.y * t.z - e.z * t.y,
		y: e.w * t.y - e.x * t.z + e.y * t.w + e.z * t.x,
		z: e.w * t.z + e.x * t.y - e.y * t.x + e.z * t.w,
		w: e.w * t.w - e.x * t.x - e.y * t.y - e.z * t.z
	};
}
function rt(e, t, n, r) {
	let i = r * .5, a = Math.sin(i), o = Math.hypot(e, t, n) || 1;
	return {
		x: e / o * a,
		y: t / o * a,
		z: n / o * a,
		w: Math.cos(i)
	};
}
function it(e, t, n) {
	let r = Math.cos(e * .5), i = Math.sin(e * .5), a = Math.cos(t * .5), o = Math.sin(t * .5), s = Math.cos(n * .5), c = Math.sin(n * .5);
	return {
		x: i * a * s + r * o * c,
		y: r * o * s - i * a * c,
		z: r * a * c + i * o * s,
		w: r * a * s - i * o * c
	};
}
function at(e, t) {
	let n = e[0] * t[0] + e[1] * t[1] + e[2] * t[2] + 1;
	return n < 1e-6 ? Math.abs(e[0]) > Math.abs(e[2]) ? V({
		x: -e[1],
		y: e[0],
		z: 0,
		w: 0
	}) : V({
		x: 0,
		y: -e[2],
		z: e[1],
		w: 0
	}) : V({
		x: e[1] * t[2] - e[2] * t[1],
		y: e[2] * t[0] - e[0] * t[2],
		z: e[0] * t[1] - e[1] * t[0],
		w: n
	});
}
function ot(e, t) {
	let n = t[0], r = t[1], i = t[2], a = e.x, o = e.y, s = e.z, c = e.w, l = c * n + o * i - s * r, u = c * r + s * n - a * i, d = c * i + a * r - o * n, f = -a * n - o * r - s * i;
	return [
		l * c + f * -a + u * -s - d * -o,
		u * c + f * -o + d * -a - l * -s,
		d * c + f * -s + l * -o - u * -a
	];
}
function st(e, t, n) {
	let r = t.x, i = t.y, a = t.z, o = t.w, s = e.x * r + e.y * i + e.z * a + e.w * o;
	if (s < 0 && (s = -s, r = -r, i = -i, a = -a, o = -o), s >= .9995) return V({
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
function ct(e) {
	let t = e.replace("#", ""), n = t.length === 3 ? t[0] + t[0] + t[1] + t[1] + t[2] + t[2] : t.padEnd(6, "0"), r = parseInt(n.slice(0, 2), 16) / 255, i = parseInt(n.slice(2, 4), 16) / 255, a = parseInt(n.slice(4, 6), 16) / 255, o = (e) => e <= .04045 ? e / 12.92 : ((e + .055) / 1.055) ** 2.4;
	return [
		o(r),
		o(i),
		o(a)
	];
}
function lt(e, t) {
	let n = t[0], r = t[1], i = t[2], a = t[3], o = t[4], s = t[5], c = t[6], l = t[7], u = t[8], d = t[9], f = t[10], p = t[11], m = t[12], h = t[13], g = t[14], _ = t[15], v = n * s - r * o, y = n * c - i * o, b = n * l - a * o, x = r * c - i * s, S = r * l - a * s, C = i * l - a * c, w = u * h - d * m, T = u * g - f * m, E = u * _ - p * m, D = d * g - f * h, O = d * _ - p * h, k = f * _ - p * g, A = v * k - y * O + b * D + x * E - S * T + C * w;
	return Math.abs(A) < 1e-12 ? !1 : (A = 1 / A, e[0] = (s * k - c * O + l * D) * A, e[1] = (i * O - r * k - a * D) * A, e[2] = (h * C - g * S + _ * x) * A, e[3] = (f * S - d * C - p * x) * A, e[4] = (c * E - o * k - l * T) * A, e[5] = (n * k - i * E + a * T) * A, e[6] = (g * b - m * C - _ * y) * A, e[7] = (u * C - f * b + p * y) * A, e[8] = (o * O - s * E + l * w) * A, e[9] = (r * E - n * O - a * w) * A, e[10] = (m * S - h * b + _ * v) * A, e[11] = (d * b - u * S - p * v) * A, e[12] = (s * T - o * D - c * w) * A, e[13] = (n * D - r * T + i * w) * A, e[14] = (h * y - m * x - g * v) * A, e[15] = (u * x - d * y + f * v) * A, !0);
}
function ut(e, t, n, r, i, a) {
	let o = r ? 0 : -1, s = e, c = s[0] * t + s[4] * n + s[8] * o + s[12], l = s[1] * t + s[5] * n + s[9] * o + s[13], u = s[2] * t + s[6] * n + s[10] * o + s[14], d = s[3] * t + s[7] * n + s[11] * o + s[15] || 1, f = s[0] * t + s[4] * n + s[8] * 1 + s[12], p = s[1] * t + s[5] * n + s[9] * 1 + s[13], m = s[2] * t + s[6] * n + s[10] * 1 + s[14], h = s[3] * t + s[7] * n + s[11] * 1 + s[15] || 1, g = c / d, _ = l / d, v = u / d, y = f / h - g, b = p / h - _, x = m / h - v, S = Math.hypot(y, b, x) || 1;
	y /= S, b /= S, x /= S, i[0] = g, i[1] = _, i[2] = v, a[0] = y, a[1] = b, a[2] = x;
}
function dt(e, t, n, r, i, a, o, s, c, l) {
	let u = e - o, d = t - s, f = n - c, p = u * r + d * i + f * a, m = u * u + d * d + f * f - l * l, h = p * p - m;
	if (h < 0) return -1;
	let g = Math.sqrt(h), _ = -p - g;
	if (_ >= 0) return _;
	let v = -p + g;
	return v >= 0 ? v : -1;
}
function ft(e, t, n, r, i, a, o, s) {
	if (Math.abs(i) < 1e-5) return !1;
	let c = (o - t) / i;
	return c <= 0 || c > 400 ? !1 : (s[0] = e + r * c, s[1] = o, s[2] = n + a * c, !0);
}
function pt(e, t, n) {
	let r = (e, t, r, i, a) => {
		let o = 1 / (Math.hypot(t, r, i) || 1), s = e * 4;
		n[s] = t * o, n[s + 1] = r * o, n[s + 2] = i * o, n[s + 3] = a * o;
	}, i = e[0], a = e[4], o = e[8], s = e[12], c = e[1], l = e[5], u = e[9], d = e[13], f = e[2], p = e[6], m = e[10], h = e[14], g = e[3], _ = e[7], v = e[11], y = e[15];
	r(0, g + i, _ + a, v + o, y + s), r(1, g - i, _ - a, v - o, y - s), r(2, g + c, _ + l, v + u, y + d), r(3, g - c, _ - l, v - u, y - d), t ? r(4, f, p, m, h) : r(4, g + f, _ + p, v + m, y + h), r(5, g - f, _ - p, v - m, y - h);
}
function mt(e, t, n, r, i) {
	for (let a = 0; a < 6; a++) {
		let o = a * 4;
		if (e[o] * t + e[o + 1] * n + e[o + 2] * r + e[o + 3] < -i) return !1;
	}
	return !0;
}
// src/orc-dice-foundry/geometry/polyhedra.ts
var ht = 13, gt = 52;
function H(e, t) {
	return [
		e[0] - t[0],
		e[1] - t[1],
		e[2] - t[2]
	];
}
function U(e, t) {
	return [
		e[0] + t[0],
		e[1] + t[1],
		e[2] + t[2]
	];
}
function W(e, t) {
	return [
		e[0] * t,
		e[1] * t,
		e[2] * t
	];
}
function G(e, t) {
	return e[0] * t[0] + e[1] * t[1] + e[2] * t[2];
}
function K(e, t) {
	return [
		e[1] * t[2] - e[2] * t[1],
		e[2] * t[0] - e[0] * t[2],
		e[0] * t[1] - e[1] * t[0]
	];
}
function _t(e) {
	return Math.hypot(e[0], e[1], e[2]);
}
function q(e) {
	let t = _t(e) || 1;
	return [
		e[0] / t,
		e[1] / t,
		e[2] / t
	];
}
function vt(e, t) {
	return e.map((e) => W(q(e), t));
}
function yt(e, t) {
	let n = new Float32Array(t.length * 3);
	for (let e = 0; e < t.length; e++) n[e * 3] = t[e].normal[0], n[e * 3 + 1] = t[e].normal[1], n[e * 3 + 2] = t[e].normal[2];
	let r = new Float32Array(e.length * 3);
	for (let t = 0; t < e.length; t++) r[t * 3] = e[t][0], r[t * 3 + 1] = e[t][1], r[t * 3 + 2] = e[t][2];
	return {
		packedFaceNormals: n,
		convexHullVertices: r
	};
}
function bt(e, t, n, r) {
	let i = 0, a = 0, o = 0;
	for (let n of t) i += e[n][0], a += e[n][1], o += e[n][2];
	let s = [
		i / t.length,
		a / t.length,
		o / t.length
	], c = e[t[0]], l = e[t[1]], u = e[t[2]], d = q(K(H(l, c), H(u, c))), f = [...t];
	G(d, s) < 0 && (f = [...t].reverse(), d = W(d, -1));
	let p = H(e[f[0]], s), m = q(H(p, W(d, G(p, d))));
	return {
		vertices: f,
		value: n,
		label: r,
		normal: d,
		center: s,
		up: m
	};
}
function xt(e) {
	let t = vt([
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
	], i = n.map((e, n) => bt(t, e, r[n], String(r[n])));
	return {
		dieType: "d4",
		sides: 4,
		radius: e * 1.12,
		readMode: "apex-up",
		vertices: t,
		faces: i,
		...yt(t, i)
	};
}
function St(e) {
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
	].map(([e, t]) => bt(n, e, t, String(t)));
	return {
		dieType: "d6",
		sides: 6,
		radius: e,
		readMode: "top-face",
		vertices: n,
		faces: r,
		...yt(n, r)
	};
}
function Ct(e) {
	let t = vt([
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
	].map(([e, n]) => bt(t, e, n, String(n)));
	return {
		dieType: "d8",
		sides: 8,
		radius: e * 1.05,
		readMode: "top-face",
		vertices: t,
		faces: n,
		...yt(t, n)
	};
}
function wt(e, t) {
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
		u.push(bt(s, [
			0,
			r,
			i,
			n
		], o, l));
	}
	for (let t = 0; t < 5; t++) {
		let n = 7 + t, r = 7 + (t + 1) % 5, i = 2 + (t + 1) % 5, a = l[t], o = e === "d100" ? a * 10 : a === 0 ? 10 : a, c = e === "d100" ? String(a * 10).padStart(2, "0") : String(a);
		u.push(bt(s, [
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
		...yt(s, u)
	};
}
function Tt(e) {
	let t = (1 + Math.sqrt(5)) / 2, n = 1 / t, r = vt([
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
	].map(q), a = [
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
			d: G(t, e)
		})).sort((e, t) => t.d - e.d).slice(0, 5).map((e) => e.idx), i = 0, o = 0, s = 0;
		for (let e of n) i += r[e][0], o += r[e][1], s += r[e][2];
		let c = [
			i / 5,
			o / 5,
			s / 5
		], l = q(K(Math.abs(e[1]) < .9 ? [
			0,
			1,
			0
		] : [
			1,
			0,
			0
		], e)), u = q(K(e, l));
		n.sort((e, t) => {
			let n = H(r[e], c), i = H(r[t], c);
			return Math.atan2(G(n, u), G(n, l)) - Math.atan2(G(i, u), G(i, l));
		});
		let d = a[t];
		return bt(r, n, d, String(d));
	});
	return {
		dieType: "d12",
		sides: 12,
		radius: e * 1.02,
		readMode: "top-face",
		vertices: r,
		faces: o,
		...yt(r, o)
	};
}
function Et(e) {
	let t = (1 + Math.sqrt(5)) / 2, n = vt([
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
	], a = r.map((e, t) => bt(n, e, i[t], String(i[t])));
	return {
		dieType: "d20",
		sides: 20,
		radius: e * 1.04,
		readMode: "top-face",
		vertices: n,
		faces: a,
		...yt(n, a)
	};
}
var Dt = /* @__PURE__ */ new Map();
function Ot(e, t = 1) {
	let n = `${e}:${t.toFixed(3)}`, r = Dt.get(n);
	if (r) return r;
	let i;
	switch (e) {
		case "d4":
			i = xt(t);
			break;
		case "d6":
			i = St(t);
			break;
		case "d8":
			i = Ct(t);
			break;
		case "d10":
			i = wt("d10", t);
			break;
		case "d100":
			i = wt("d100", t);
			break;
		case "d12":
			i = Tt(t);
			break;
		case "d20": i = Et(t);
	}
	return Dt.set(n, i), i;
}
function kt(e, t = "standard", n = 1) {
	let r = Ot(e, n), i = r.faces.map((e, t) => ({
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
function At(e, t) {
	let n = Ot(e), r = 0, i = -1e400;
	for (let e = 0; e < n.faces.length; e++) {
		let a = ot(t, n.faces[e].normal), o = n.readMode === "apex-up" ? -a[1] : a[1];
		o > i && (i = o, r = e);
	}
	return {
		value: n.faces[r].value,
		label: n.faces[r].label,
		faceIndex: r
	};
}
function jt(e, t) {
	let n = Ot(e), r = Math.max(0, Math.min(n.faces.length - 1, t)), i = n.faces[r], a = at(q(i.normal), n.readMode === "apex-up" ? [
		0,
		-1,
		0
	] : [
		0,
		1,
		0
	]), o = ot(a, i.up), s = Math.hypot(o[0], o[2]);
	return s > 1e-4 && (a = nt(at([
		o[0] / s,
		0,
		o[2] / s
	], [
		0,
		0,
		-1
	]), a)), a;
}
var Mt = 5, Nt = 4;
function Pt(e, t = "standard", n = 1) {
	let r = Ot(e, n), i = l.find((e) => e.id === t) ?? l[0], a = i.bevelInset, o = i.edgeDrop, s = i.faceRecess, c = [], u = 1e400, d = 1e400, f = 1e400, p = -1e400, m = -1e400, h = -1e400, g = (e, t, n, r, i) => {
		c.push(e[0], e[1], e[2], t[0], t[1], t[2], n[0], n[1], r, i[0], i[1], i[2], i[3]), e[0] < u && (u = e[0]), e[1] < d && (d = e[1]), e[2] < f && (f = e[2]), e[0] > p && (p = e[0]), e[1] > m && (m = e[1]), e[2] > h && (h = e[2]);
	}, _ = (e) => {
		let t = q(K(Math.abs(e[1]) < .9 ? [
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
		let t = r.faces[e], n = t.vertices, i = n.map((e) => W(U(W(r.vertices[e], 1 - a), W(t.center, a)), 1 - o * .25));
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
		let n = q(e), r = w > 0 ? .26 : C >= 3 ? .16 : .08;
		return q(U(W(t, 1 - r), W(n, r)));
	};
	for (let e = 0; e < r.faces.length; e++) {
		let t = r.faces[e], n = y[e], i = t.normal, a = t.up, c = q(K(a, i)), l = [
			c[0],
			c[1],
			c[2],
			-1
		], u = e % 5, d = Math.floor(e / 5), f = u / 5, p = d / 4, m = W(t.center, 1 - o * .25), h = s > 0 ? n.map((e) => H(U(W(e, .86), W(m, .14)), W(i, s))) : n, g = s > 0 ? H(m, W(i, s)) : w > 0 ? U(m, W(i, w)) : m, _ = .001;
		for (let e of h) {
			let t = H(e, g);
			_ = Math.max(_, Math.hypot(G(t, c), G(t, a)));
		}
		let b = h.length === 3 ? .36 : h.length === 4 ? .41 : .43, x = (e) => {
			let t = H(e, g), n = b / _, r = .5 + G(t, c) * n, i = .5 - G(t, a) * n;
			return [f + r * .2, p + i * .25];
		}, S = x(g), C = s > 0 ? .34 : .5;
		if (w > 0 && s === 0) {
			let e = h.map((e) => U(U(W(g, .46), W(e, .54)), W(i, w * .48)));
			for (let t = 0; t < h.length; t++) {
				let n = (t + 1) % h.length, r = e[t], a = e[n], o = h[t], s = h[n], c = q(U(W(i, .9), W(q(r), .1))), u = q(U(W(i, .9), W(q(a), .1))), d = T(o, i), f = T(s, i);
				v(g, r, a, i, c, u, S, x(r), x(a), 0, .24, .24, l), v(r, o, s, c, d, f, x(r), x(o), x(s), .24, C, C, l), v(r, s, a, c, f, u, x(r), x(s), x(a), .24, C, .24, l);
			}
		} else for (let e = 0; e < h.length; e++) {
			let t = (e + 1) % h.length, n = h[e], r = h[t];
			v(g, n, r, i, s > 0 ? i : T(n, i), s > 0 ? i : T(r, i), S, x(n), x(r), 0, C, C, l);
		}
	}
	let E = c.length / 13;
	if (s > 0) for (let e = 0; e < r.faces.length; e++) {
		let t = r.faces[e], n = y[e], i = t.normal, a = W(t.center, 1 - o * .25), c = n.map((e) => H(U(W(e, .86), W(a, .14)), W(i, s)));
		for (let e = 0; e < n.length; e++) {
			let t = (e + 1) % n.length, r = n[e], a = n[t], o = c[e], s = c[t], l = q(K(H(a, r), H(o, r))), u = G(l, i) >= 0 ? l : W(l, -1);
			v(r, a, s, u, u, u, S, S, S, .88, .88, .66), v(r, s, o, u, u, u, S, S, S, .88, .66, .66);
		}
	}
	for (let e of b.values()) {
		if (e.length !== 2) continue;
		let t = e[0], n = e[1], r = t.insetA, a = t.insetB, s = n.vA === t.vA ? n.insetA : n.insetB, c = n.vB === t.vB ? n.insetB : n.insetA, l = q(U(t.normal, n.normal)), u = K(H(s, r), H(c, r)), d = G(u, W(U(U(r, a), U(s, c)), .25)) >= 0;
		if (i.splitBevelNormals || C === 1) {
			let e = i.splitBevelNormals ? d ? q(u) : W(q(u), -1) : l, o = i.splitBevelNormals ? e : T(r, t.normal), f = i.splitBevelNormals ? e : T(a, t.normal), p = i.splitBevelNormals ? e : T(s, n.normal), m = i.splitBevelNormals ? e : T(c, n.normal), h = i.splitBevelNormals ? .96 : .5;
			d ? (v(r, s, c, o, p, m, S, S, S, h, h, h), v(r, c, a, o, m, f, S, S, S, h, h, h)) : (v(r, c, s, o, m, p, S, S, S, h, h, h), v(r, a, c, o, f, m, S, S, S, h, h, h));
		} else {
			let e = o * (C >= 3 ? .42 : .24), i = T(r, t.normal), u = T(a, t.normal), f = T(s, n.normal), p = T(c, n.normal), m = [], h = [], g = [], _ = [], y = [];
			for (let t = 0; t <= C; t++) {
				let n = t / C, o = Math.sin(n * Math.PI), d = U(W(r, 1 - n), W(s, n)), v = U(W(a, 1 - n), W(c, n)), b = U(d, W(l, o * e)), x = U(v, W(l, o * e));
				m.push(b), h.push(x);
				let S = q(U(W(i, 1 - n), W(f, n))), w = q(U(W(u, 1 - n), W(p, n)));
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
		let a = r.vertices[e], s = q(a), c = q(K(Math.abs(s[1]) < .9 ? [
			0,
			1,
			0
		] : [
			1,
			0,
			0
		], s)), l = q(K(s, c)), u = [...n].sort((e, t) => {
			let n = H(e.pt, a), r = H(t.pt, a);
			return Math.atan2(G(n, l), G(n, c)) - Math.atan2(G(r, l), G(r, c));
		}), d = 0, f = 0, p = 0;
		for (let e of u) d += e.pt[0], f += e.pt[1], p += e.pt[2];
		let m = [
			d / u.length,
			f / u.length,
			p / u.length
		], h = !i.splitBevelNormals && C > 1, g = o * (C >= 3 ? .42 : .24), _ = h ? U(m, W(s, g * 1.18)) : W(m, 1 + o * (t === "tumbled" ? .24 : .14)), y = (e) => i.splitBevelNormals ? s : T(e.pt, e.normal);
		for (let e = 0; e < u.length; e++) {
			let t = (e + 1) % u.length, n = u[e], r = u[t], a = n.pt, o = r.pt, c = y(n), l = y(r);
			if (h) {
				let e = q(U(n.normal, r.normal)), t = [], i = [], u = [];
				for (let n = 0; n <= C; n++) {
					let r = n / C, s = Math.sin(r * Math.PI), d = U(W(a, 1 - r), W(o, r));
					t.push(U(d, W(e, s * g))), i.push(q(U(W(c, 1 - r), W(l, r)))), u.push(.5 + s * .5);
				}
				for (let e = 0; e < C; e++) {
					let n = t[e], r = t[e + 1], a = i[e], o = i[e + 1], c = u[e], l = u[e + 1];
					G(K(H(n, _), H(r, _)), _) >= 0 ? v(_, n, r, s, a, o, S, S, S, 1, c, l) : v(_, r, n, s, o, a, S, S, S, 1, l, c);
				}
			} else {
				let e = i.splitBevelNormals ? .96 : .5;
				G(K(H(a, _), H(o, _)), _) >= 0 ? v(_, a, o, s, c, l, S, S, S, 1, e, e) : v(_, o, a, s, l, c, S, S, S, 1, e, e);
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
function Ft(e, t = 1) {
	let n = Ot(e, t), r = [], i = 1e400, a = 1e400, o = 1e400, s = -1e400, c = -1e400, l = -1e400, u = (e, t, n, u, d) => {
		r.push(e[0], e[1], e[2], t[0], t[1], t[2], n[0], n[1], u, d[0], d[1], d[2], d[3]), e[0] < i && (i = e[0]), e[1] < a && (a = e[1]), e[2] < o && (o = e[2]), e[0] > s && (s = e[0]), e[1] > c && (c = e[1]), e[2] > l && (l = e[2]);
	};
	for (let e = 0; e < n.faces.length; e++) {
		let t = n.faces[e], r = t.normal, i = t.up, a = q(K(i, r)), o = [
			a[0],
			a[1],
			a[2],
			-1
		], s = e % 5, c = Math.floor(e / 5), l = s / 5, d = c / 4, f = t.vertices.map((e) => n.vertices[e]), p = .001;
		for (let e of f) {
			let n = H(e, t.center);
			p = Math.max(p, Math.hypot(G(n, a), G(n, i)));
		}
		let m = f.length === 3 ? .36 : f.length === 4 ? .41 : .43, h = (e) => {
			let n = H(e, t.center), r = m / p, o = .5 + G(n, a) * r, s = .5 - G(n, i) * r;
			return [l + o * .2, d + s * .25];
		}, g = (e) => {
			let t = q(e);
			return q(U(W(r, .84), W(t, .16)));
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
var It = 5.75, Lt = 1.62, Rt = 6, zt = Math.PI / 6, Bt = 8, Vt = 32, Ht = 16, Ut = 64, Wt = {
	openFlat: 0,
	bendCurl: 0,
	placeLift: 0,
	cornerRelax: 0
};
function Gt(e, t) {
	return [
		e[0] - t[0],
		e[1] - t[1],
		e[2] - t[2]
	];
}
function Kt(e, t) {
	return [
		e[1] * t[2] - e[2] * t[1],
		e[2] * t[0] - e[0] * t[2],
		e[0] * t[1] - e[1] * t[0]
	];
}
function qt(e, t) {
	return e[0] * t[0] + e[1] * t[1] + e[2] * t[2];
}
function Jt(e) {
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
function Yt(e, t, n, r, i, a, o, s) {
	e.push(t[0], t[1], t[2], i[0], i[1], i[2], a[0], a[1]), e.push(n[0], n[1], n[2], i[0], i[1], i[2], o[0], o[1]), e.push(r[0], r[1], r[2], i[0], i[1], i[2], s[0], s[1]);
}
function Xt(e, t, n, r, i, a, o = [0, 0], s = [1, 0], c = [1, 1], l = [0, 1]) {
	let u = Kt(Gt(n, t), Gt(r, t)), d = Math.hypot(u[0], u[1], u[2]), f = Jt(a), p, m = !1;
	if (d < 1e-8) p = f;
	else {
		let e = [
			u[0] / d,
			u[1] / d,
			u[2] / d
		];
		qt(e, f) < 0 ? (m = !0, p = [
			-e[0],
			-e[1],
			-e[2]
		]) : p = e;
	}
	m ? (Yt(e, t, r, n, p, o, c, s), Yt(e, t, i, r, p, o, l, c)) : (Yt(e, t, n, r, p, o, s, c), Yt(e, t, r, i, p, o, c, l));
}
function Zt(e, t, n, r, i, a = 14) {
	let o = Jt(n), s = Jt(Kt(Math.abs(o[1]) < .92 ? [
		0,
		1,
		0
	] : [
		1,
		0,
		0
	], o)), c = Jt(Kt(o, s)), l = (e, n, r) => {
		let i = Math.cos(e) * n, a = Math.sin(e) * n;
		return [
			t[0] + s[0] * i + c[0] * a + o[0] * r,
			t[1] + s[1] * i + c[1] * a + o[1] * r,
			t[2] + s[2] * i + c[2] * a + o[2] * r
		];
	}, u = r * .78, d = i * .65, f = l(0, 0, i + .006), p = r * .44;
	for (let t = 0; t < a; t++) {
		let n = t * Math.PI * 2 / a, m = (t + 1) * Math.PI * 2 / a, h = (n + m) * .5, g = Jt([
			s[0] * Math.cos(h) + c[0] * Math.sin(h),
			s[1] * Math.cos(h) + c[1] * Math.sin(h),
			s[2] * Math.cos(h) + c[2] * Math.sin(h)
		]), _ = l(n, r, 0), v = l(m, r, 0), y = l(n, r, d), b = l(m, r, d), x = l(n, u, i), S = l(m, u, i), C = l(n, p, i + .005), w = l(m, p, i + .005);
		Xt(e, _, v, b, y, g), Xt(e, y, b, S, x, [
			g[0] * .68 + o[0] * .73,
			g[1] * .68 + o[1] * .73,
			g[2] * .68 + o[2] * .73
		]), Xt(e, x, S, w, C, o), qt(Kt(Gt(C, f), Gt(w, f)), o) >= 0 ? Yt(e, f, C, w, o, [.5, .5], [1, 0], [1, 1]) : Yt(e, f, w, C, o, [.5, .5], [1, 1], [1, 0]);
	}
}
function Qt(e, t, n, r, i, a = !1) {
	let o = e.createRadialGradient(t, n, 0, t, n, r * 2.1);
	a ? (o.addColorStop(0, `rgba(238, 222, 198, ${i * .68})`), o.addColorStop(.42, `rgba(192, 162, 206, ${i * .24})`), o.addColorStop(1, "rgba(130, 88, 150, 0)")) : (o.addColorStop(0, `rgba(232, 222, 242, ${i * .62})`), o.addColorStop(.42, `rgba(182, 154, 204, ${i * .22})`), o.addColorStop(1, "rgba(120, 82, 148, 0)")), e.fillStyle = o, e.beginPath(), e.arc(t, n, r * 2.1, 0, Math.PI * 2), e.fill();
	let s = r * 1.78, c = r * .3;
	e.fillStyle = a ? `rgba(242, 228, 206, ${Math.min(.95, i * .96)})` : `rgba(234, 226, 244, ${Math.min(.92, i * .92)})`, e.beginPath(), e.moveTo(t, n - s), e.lineTo(t + c, n - c), e.lineTo(t + s, n), e.lineTo(t + c, n + c), e.lineTo(t, n + s), e.lineTo(t - c, n + c), e.lineTo(t - s, n), e.lineTo(t - c, n - c), e.closePath(), e.fill();
}
function $t(e, t, n, r, i, a, o = !0) {
	if (!(t.length < 2)) {
		e.save(), e.lineCap = "round", e.lineJoin = "round", e.strokeStyle = "rgba(22, 7, 28, 0.45)", e.lineWidth = r * 1.9, e.beginPath(), e.moveTo(t[0][0] + 1.2, t[0][1] + 1.4);
		for (let n = 1; n < t.length; n++) e.lineTo(t[n][0] + 1.2, t[n][1] + 1.4);
		n && e.closePath(), e.stroke(), e.strokeStyle = "rgba(202, 174, 222, 0.22)", e.lineWidth = r * 2.1, e.beginPath(), e.moveTo(t[0][0], t[0][1]);
		for (let n = 1; n < t.length; n++) e.lineTo(t[n][0], t[n][1]);
		n && e.closePath(), e.stroke(), e.strokeStyle = a, e.lineWidth = r, e.beginPath(), e.moveTo(t[0][0], t[0][1]);
		for (let n = 1; n < t.length; n++) e.lineTo(t[n][0], t[n][1]);
		n && e.closePath(), e.stroke(), e.restore();
		for (let n = 0; n < t.length; n++) Qt(e, t[n][0], t[n][1], i, .84, o);
	}
}
function en() {
	let e = 1024, t = 1024, n = 1280;
	if (typeof document > "u") {
		let t = new Uint8Array(e * n * 4);
		for (let e = 0; e < t.length; e += 4) t[e] = 68, t[e + 1] = 31, t[e + 2] = 74, t[e + 3] = 255;
		return {
			width: e,
			height: n,
			rgba: t
		};
	}
	let r = document.createElement("canvas");
	r.width = e, r.height = n;
	let i = r.getContext("2d", { willReadFrequently: !0 }), a = i.createRadialGradient(512, 492, e * .04, 512, 512, e * .54);
	a.addColorStop(0, "#4a2450"), a.addColorStop(.44, "#3d1c43"), a.addColorStop(.78, "#2f1435"), a.addColorStop(1, "#210c26"), i.fillStyle = a, i.fillRect(0, 0, e, t), i.save();
	for (let t = 0; t < 10; t++) {
		let n = t * 2.399963 + .6, r = (.14 + t * 41 % 100 * .0031) * e, a = 512 + Math.cos(n) * r, o = 512 + Math.sin(n) * r, s = 150 + t * 47 % 120, c = t % 2 == 0, l = i.createRadialGradient(a, o, 0, a, o, s);
		l.addColorStop(0, c ? "rgba(104, 60, 112, 0.055)" : "rgba(20, 7, 26, 0.08)"), l.addColorStop(1, "rgba(54, 24, 62, 0)"), i.fillStyle = l, i.beginPath(), i.arc(a, o, s, 0, Math.PI * 2), i.fill();
	}
	i.restore();
	let o = i.createLinearGradient(0, t, 0, n);
	o.addColorStop(0, "#46214c"), o.addColorStop(.16, "#3d1c43"), o.addColorStop(.72, "#321638"), o.addColorStop(.9, "#230d28"), o.addColorStop(1, "#18071c"), i.fillStyle = o, i.fillRect(0, t, e, 256);
	let s = i.createLinearGradient(0, t, e * .16, t);
	s.addColorStop(0, "rgba(16, 5, 22, 0.42)"), s.addColorStop(.5, "rgba(16, 5, 22, 0.12)"), s.addColorStop(1, "rgba(16, 5, 22, 0)"), i.fillStyle = s, i.fillRect(0, t, e * .17, 256);
	let c = i.createLinearGradient(e, t, e * .84, t);
	c.addColorStop(0, "rgba(16, 5, 22, 0.42)"), c.addColorStop(.5, "rgba(16, 5, 22, 0.12)"), c.addColorStop(1, "rgba(16, 5, 22, 0)"), i.fillStyle = c, i.fillRect(e * .83, t, e * .17, 256), i.save(), i.strokeStyle = "rgba(20, 6, 26, 0.56)", i.lineWidth = 2.6, i.beginPath(), i.moveTo(0, 1044), i.lineTo(e, 1044), i.stroke(), i.strokeStyle = "rgba(132, 86, 146, 0.30)", i.lineWidth = 1.4, i.setLineDash([7, 5]), i.beginPath(), i.moveTo(0, 1048), i.lineTo(e, 1048), i.stroke(), i.restore();
	let l = i.getImageData(0, 0, e, n), u = l.data, d = 918273;
	for (let r = 0; r < n; r++) {
		let n = r >= t ? 1.6 : 2.6, i = Math.sin(r * .55) * 1.1;
		for (let t = 0; t < e; t++) {
			d = d * 1664525 + 0x3c6ef35f >>> 0;
			let a = ((d >>> 24) / 255 - .5) * 17.5, o = Math.cos(t * .55) * .9 + i, s = a + Math.sin(t * .026 + r * .019 + Math.cos(t * .009 - r * .014) * 2) * n + o * .55, c = (r * e + t) * 4;
			u[c] = Math.max(0, Math.min(255, u[c] + s * .92)), u[c + 1] = Math.max(0, Math.min(255, u[c + 1] + s * .56)), u[c + 2] = Math.max(0, Math.min(255, u[c + 2] + s * .96));
		}
	}
	i.putImageData(l, 0, 0);
	let f = e * .435;
	i.save(), i.strokeStyle = "rgba(14, 4, 20, 0.52)", i.lineWidth = 22, i.beginPath();
	for (let t = 0; t < 6; t++) {
		let n = t * Math.PI / 3, r = 512 + e * .472 * Math.cos(n), a = 512 + e * .472 * Math.sin(n);
		t === 0 ? i.moveTo(r, a) : i.lineTo(r, a);
	}
	i.closePath(), i.stroke(), i.strokeStyle = "rgba(206, 184, 224, 0.24)", i.lineWidth = 1.5, i.setLineDash([6, 6]), i.beginPath();
	for (let e = 0; e < 6; e++) {
		let t = e * Math.PI / 3, n = 512 + Math.cos(t) * f, r = 512 + Math.sin(t) * f;
		e === 0 ? i.moveTo(n, r) : i.lineTo(n, r);
	}
	i.closePath(), i.stroke(), i.setLineDash([]);
	let p = e * .398;
	i.strokeStyle = "rgba(216, 196, 232, 0.16)", i.lineWidth = 1.05, i.beginPath();
	for (let e = 0; e < 6; e++) {
		let t = e * Math.PI / 3, n = 512 + Math.cos(t) * p, r = 512 + Math.sin(t) * p;
		e === 0 ? i.moveTo(n, r) : i.lineTo(n, r);
	}
	i.closePath(), i.stroke();
	for (let e = 0; e < 6; e++) {
		let t = e * Math.PI / 3;
		Qt(i, 512 + Math.cos(t) * p, 512 + Math.sin(t) * p, 4, .56, e % 2 == 0);
	}
	i.strokeStyle = "rgba(214, 194, 230, 0.20)", i.lineWidth = 1.3, i.beginPath(), i.arc(512, 512, 306, 0, Math.PI * 2), i.stroke(), i.strokeStyle = "rgba(222, 204, 236, 0.16)", i.lineWidth = 1.1, i.setLineDash([4, 8]), i.beginPath(), i.arc(512, 512, 268, 0, Math.PI * 2), i.stroke(), i.setLineDash([]), i.strokeStyle = "rgba(216, 196, 232, 0.21)", i.lineWidth = 1.15;
	for (let e = 0; e < 36; e++) {
		let t = e * Math.PI * 2 / 36, n = e % 6 == 0, r = n ? 292 : 299, a = n ? 318 : 310;
		i.beginPath(), i.moveTo(512 + Math.cos(t) * r, 512 + Math.sin(t) * r), i.lineTo(512 + Math.cos(t) * a, 512 + Math.sin(t) * a), i.stroke();
	}
	let m = [], h = [];
	for (let e = 0; e < 6; e++) {
		let t = e * Math.PI / 3 - Math.PI / 2;
		m.push([512 + Math.cos(t) * 246, 512 + Math.sin(t) * 246]);
	}
	for (let e = 0; e < 3; e++) {
		let t = e * Math.PI * 2 / 3 - Math.PI / 2;
		h.push([512 + Math.cos(t) * 128, 512 + Math.sin(t) * 128]);
	}
	i.strokeStyle = "rgba(218, 198, 234, 0.26)", i.lineWidth = 1.5, i.beginPath();
	for (let e = 0; e < 6; e++) e === 0 ? i.moveTo(m[e][0], m[e][1]) : i.lineTo(m[e][0], m[e][1]);
	i.closePath(), i.stroke(), i.strokeStyle = "rgba(228, 212, 240, 0.22)", i.lineWidth = 1.35, i.beginPath(), i.moveTo(h[0][0], h[0][1]), i.lineTo(h[1][0], h[1][1]), i.lineTo(h[2][0], h[2][1]), i.closePath(), i.stroke(), i.strokeStyle = "rgba(210, 190, 228, 0.20)", i.lineWidth = 1.2;
	let g = [
		[h[0], m[0]],
		[h[0], m[1]],
		[h[0], m[5]],
		[h[1], m[1]],
		[h[1], m[2]],
		[h[1], m[3]],
		[h[2], m[3]],
		[h[2], m[4]],
		[h[2], m[5]]
	];
	for (let [e, t] of g) i.beginPath(), i.moveTo(e[0], e[1]), i.lineTo(t[0], t[1]), i.stroke();
	for (let e = 0; e < 6; e++) Qt(i, m[e][0], m[e][1], e % 2 == 0 ? 5.6 : 4.2, .74, e % 2 == 0);
	for (let e = 0; e < 3; e++) Qt(i, h[e][0], h[e][1], 5, .72, !0);
	let _ = "rgba(236, 224, 240, 0.78)", v = [
		[394, 459],
		[428, 483.44],
		[428, 528.56],
		[394, 553],
		[360, 528.56],
		[360, 483.44]
	];
	$t(i, v, !0, 2.7, 4.6, _, !0), i.strokeStyle = "rgba(222, 206, 236, 0.26)", i.lineWidth = 1.15, i.beginPath(), i.moveTo(v[0][0], v[0][1]), i.lineTo(394, 506), i.lineTo(v[3][0], v[3][1]), i.stroke(), Qt(i, 394, 506, 3.2, .62, !1);
	let y = [
		[485, 553],
		[485, 510],
		[485, 459]
	], b = [
		[485, 459],
		[528, 459],
		[547, 483.44],
		[528, 510],
		[485, 510]
	], x = [[518, 510], [549, 553]];
	$t(i, y, !1, 2.7, 4.6, _, !0), $t(i, b, !1, 2.7, 4.4, _, !0), $t(i, x, !1, 2.7, 4.8, _, !0);
	let S = [
		[663, 474.04],
		[636, 459],
		[601, 484.38],
		[601, 527.62],
		[636, 553],
		[663, 537.96]
	];
	$t(i, S, !1, 2.7, 4.6, _, !0), i.strokeStyle = "rgba(218, 198, 236, 0.27)", i.lineWidth = 1.15, i.setLineDash([4, 5]);
	let C = [
		[v[1], y[2]],
		[v[2], y[0]],
		[b[2], S[2]],
		[x[1], S[3]],
		[v[0], h[0]],
		[S[1], h[0]],
		[v[4], h[2]],
		[S[4], h[1]]
	];
	for (let [e, t] of C) i.beginPath(), i.moveTo(e[0], e[1]), i.lineTo(t[0], t[1]), i.stroke();
	i.setLineDash([]), i.font = "600 17px \"Cinzel\", Georgia, serif", i.textAlign = "center", i.textBaseline = "middle", i.fillStyle = "rgba(228, 214, 238, 0.46)", i.fillText("O P E N   R O L L   C L I E N T", 512, 670), Qt(i, 362, 670, 3.4, .66, !0), Qt(i, 662, 670, 3.4, .66, !0);
	let w = 424242, T = () => (w = w * 1664525 + 0x3c6ef35f >>> 0, (w >>> 8) / 16777216);
	for (let t = 0; t < 58; t++) {
		let n = T() * Math.PI * 2, r = 150 + T() * 260, a = 512 + Math.cos(n) * r, o = 512 + Math.sin(n) * r;
		if (!(Math.hypot(a - 512, o - 512) > e * .415)) {
			if (t % 10 == 0) Qt(i, a, o, 2.4 + T() * 1.2, .46, t % 20 == 0);
			else {
				let e = .9 + T() * 1.2;
				i.fillStyle = `rgba(226, 210, 240, ${.2 + T() * .28})`, i.beginPath(), i.arc(a, o, e, 0, Math.PI * 2), i.fill();
			}
		}
	}
	i.globalCompositeOperation = "source-atop", i.fillStyle = "rgba(60, 26, 68, 0.09)";
	for (let n = 0; n < t; n += 3) i.fillRect(0, n, e, 1);
	i.restore();
	let E = i.getImageData(0, 0, e, n).data;
	return {
		width: e,
		height: n,
		rgba: new Uint8Array(E)
	};
}
function tn() {
	if (typeof document > "u") {
		let e = /* @__PURE__ */ new Uint8Array(262144);
		for (let t = 0; t < e.length; t += 4) e[t] = 28, e[t + 1] = 27, e[t + 2] = 33, e[t + 3] = 255;
		return {
			width: 256,
			height: 256,
			rgba: e
		};
	}
	let e = document.createElement("canvas");
	e.width = 256, e.height = 256;
	let t = e.getContext("2d", { willReadFrequently: !0 });
	t.fillStyle = "#1b1b20", t.fillRect(0, 0, 256, 256);
	let n = t.getImageData(0, 0, 256, 256), r = n.data, i = 77113;
	for (let e = 0; e < 256; e++) for (let t = 0; t < 256; t++) {
		i = i * 1664525 + 0x3c6ef35f >>> 0;
		let n = ((i >>> 24) / 255 - .5) * 14, a = Math.sin(t * .68 + Math.cos(e * .58) * 1.4) * Math.cos(e * .68 + Math.sin(t * .58) * 1.4) * 7.8, o = Math.max(12, Math.min(54, Math.round(26 + a + n * .6))), s = (e * 256 + t) * 4;
		r[s] = o, r[s + 1] = o, r[s + 2] = Math.min(62, o + 3), r[s + 3] = 255;
	}
	t.putImageData(n, 0, 0), t.strokeStyle = "rgba(90, 88, 100, 0.54)", t.lineWidth = 1.6, t.setLineDash([7, 5]), t.beginPath(), t.moveTo(0, 14), t.lineTo(256, 14), t.moveTo(0, 242), t.lineTo(256, 242), t.stroke();
	let a = t.getImageData(0, 0, 256, 256).data;
	return {
		width: 256,
		height: 256,
		rgba: new Uint8Array(a)
	};
}
function nn(e, t, n, r, i) {
	let a = e.length / 8, o = new Float32Array(a * 16), s = Math.cos(Math.PI / 6), c = Math.PI / 3, l = t * s, u = Math.atan2(r, n - t), d = Math.cos(u), f = Math.sin(u);
	for (let t = 0; t < a; t++) {
		let r = t * 8, a = t * 16, s = e[r], u = e[r + 1], p = e[r + 2], m = e[r + 3], h = e[r + 4], g = e[r + 5], _ = Math.hypot(s, p), v = _ > 1e-6 ? s / _ : 1, y = _ > 1e-6 ? p / _ : 0, b = Math.atan2(p, s), x = (b % c + c) % c - c * .5, S = l / Math.max(.5, Math.cos(x)), C = _ - S, w = u, T = 0;
		u > .002 ? T = 1 : C > .01 && u > i + .015 && (T = Math.max(0, Math.min(1, (u - i) / Math.max(.01, -i))));
		let E = 0, D = 0, O = 0, k = 0, A = 0, ee = 0;
		if (T > 1e-4) {
			let e = C * d + w * f, t = -C * f + w * d, n = S + e, r = v * n, a = y * n, o = Math.max(i - .07, t);
			E = (r - s) * T, D = (o - u) * T, O = (a - p) * T;
			let c = m * v + g * y, l = m - v * c, _ = g - y * c, b = c * d + h * f, x = -c * f + h * d, te = l + v * b, j = x, M = _ + y * b;
			k = (te - m) * T, A = (j - h) * T, ee = (M - g) * T;
		}
		let te = s / 9, j = Math.cos(te), M = Math.sin(te), N = 9 - u, ne = M * N, re = 9 - j * N, ie = m * j - h * M, ae = m * M + h * j, P = Math.min(1.25, _ / (n + .5)), oe = 2.15 - P * P * .68 + Math.sin(b * 3) * .06 * P, se = -.055 * P, ce = Math.abs(x) / (c * .5), le = Math.max(0, Math.min(1, (ce - .56) / .44)), F = Math.max(0, Math.min(1, u / .55)), ue = le * le * (3 - 2 * le) * F;
		o[a] = E, o[a + 1] = D, o[a + 2] = O, o[a + 3] = k, o[a + 4] = A, o[a + 5] = ee, o[a + 6] = ne - s, o[a + 7] = re - u, o[a + 8] = 0, o[a + 9] = ie - m, o[a + 10] = ae - h, o[a + 11] = 0, o[a + 12] = v * se, o[a + 13] = oe, o[a + 14] = y * se, o[a + 15] = ue;
	}
	return o;
}
function rn() {
	let e = [], t = [], n = [], r = It, i = 6.43, a = Lt, o = 5.96, s = 6.6 + .05, c = -.15, l = (e) => e % 6 * Math.PI * 2 / 6, u = (e, t, n) => e + (t - e) * n, d = (e, t, n) => [
		u(e[0], t[0], n),
		u(e[1], t[1], n),
		u(e[2], t[2], n)
	], f = (e, t, n) => [u(e[0], t[0], n), u(e[1], t[1], n)], p = (e, t, n, r, i, a, o, s, c, l, u, p) => {
		let m = (e, a) => d(d(t, n, e), d(i, r, e), a), h = (e, t) => f(f(o, s, e), f(l, c, e), t);
		for (let t = 0; t < p; t++) {
			let n = t / p, r = (t + 1) / p;
			for (let t = 0; t < u; t++) {
				let i = t / u, o = (t + 1) / u;
				Xt(e, m(i, n), m(o, n), m(o, r), m(i, r), a, h(i, n), h(o, n), h(o, r), h(i, r));
			}
		}
	}, m = r * 1.008, h = .475;
	for (let n = 0; n < 6; n++) {
		let r = l(n), i = l(n + 1), a = [
			0,
			0,
			0
		], s = [
			Math.cos(r) * m,
			0,
			Math.sin(r) * m
		], u = [
			Math.cos(i) * m,
			0,
			Math.sin(i) * m
		], p = [.5, .4], g = [.5 + Math.cos(r) * h, (.5 + Math.sin(r) * h) * .8], _ = [.5 + Math.cos(i) * h, (.5 + Math.sin(i) * h) * .8], v = [
			0,
			c,
			0
		], y = [
			Math.cos(r) * o,
			c,
			Math.sin(r) * o
		], b = [
			Math.cos(i) * o,
			c,
			Math.sin(i) * o
		], x = (e, t, n, r, i, a, o, s) => {
			let c = Kt(Gt(n, t), Gt(r, t)), l = [
				0,
				s,
				0
			];
			c[1] * s >= 0 ? Yt(e, t, n, r, l, i, a, o) : Yt(e, t, r, n, l, i, o, a);
		}, S = (e, t, n, r, i) => {
			if (r === 0) return n;
			let a = r / 6, o = i / r, s = d(n, e, a), c = d(n, t, a);
			return d(s, c, o);
		}, C = (e, t) => {
			if (e === 0) return p;
			let n = e / 6, r = t / e, i = f(p, g, n), a = f(p, _, n);
			return f(i, a, r);
		};
		for (let n = 0; n < 6; n++) for (let r = 0; r <= n; r++) {
			let i = S(s, u, a, n, r), o = S(s, u, a, n + 1, r), c = S(s, u, a, n + 1, r + 1);
			x(e, i, o, c, C(n, r), C(n + 1, r), C(n + 1, r + 1), 1);
			let l = S(y, b, v, n, r), d = S(y, b, v, n + 1, r), f = S(y, b, v, n + 1, r + 1);
			x(t, l, d, f, [.5, .5], [1, 0], [1, 1], -1), r < n && (x(e, i, c, S(s, u, a, n, r + 1), C(n, r), C(n + 1, r + 1), C(n, r + 1), 1), x(t, l, f, S(y, b, v, n, r + 1), [.5, .5], [1, 1], [0, 1], -1));
		}
	}
	for (let n = 0; n < 6; n++) {
		let u = l(n), d = l(n + 1), f = n * Math.PI * 2 / 6 + zt, m = Math.cos(f), h = Math.sin(f), g = [
			Math.cos(u) * r,
			0,
			Math.sin(u) * r
		], _ = [
			Math.cos(d) * r,
			0,
			Math.sin(d) * r
		], v = [
			Math.cos(u) * i,
			a,
			Math.sin(u) * i
		], y = [
			Math.cos(d) * i,
			a,
			Math.sin(d) * i
		];
		p(e, v, y, _, g, [
			-m,
			.36,
			-h
		], [.02, .818], [.98, .818], [.98, .99], [.02, .99], 8, 3);
		let b = 6.505, x = 1.6560000000000001, S = [
			Math.cos(u) * b,
			x,
			Math.sin(u) * b
		], C = [
			Math.cos(d) * b,
			x,
			Math.sin(d) * b
		];
		p(e, v, y, C, S, [
			-m * .28,
			.96,
			-h * .28
		], [.04, .814], [.96, .814], [.96, .832], [.04, .832], 8, 1);
		let w = 6.614999999999999, T = [
			Math.cos(u) * w,
			1.6620000000000001,
			Math.sin(u) * w
		], E = [
			Math.cos(d) * w,
			1.6620000000000001,
			Math.sin(d) * w
		], D = [
			Math.cos(u) * s,
			1.6280000000000001,
			Math.sin(u) * s
		], O = [
			Math.cos(d) * s,
			1.6280000000000001,
			Math.sin(d) * s
		];
		p(t, S, C, E, T, [
			m * .08,
			.99,
			h * .08
		], [0, .04], [2.4, .04], [2.4, .14], [0, .14], 8, 1), p(t, T, E, O, D, [
			m * .65,
			.76,
			h * .65
		], [0, .14], [2.4, .14], [2.4, .22], [0, .22], 8, 1);
		let k = [
			Math.cos(u) * o,
			0,
			Math.sin(u) * o
		], A = [
			Math.cos(d) * o,
			0,
			Math.sin(d) * o
		];
		p(t, D, O, A, k, [
			m,
			-.34,
			h
		], [0, .05], [2.2, .05], [2.2, .95], [0, .95], 8, 3);
		let ee = [
			Math.cos(u) * o,
			c,
			Math.sin(u) * o
		];
		p(t, k, A, [
			Math.cos(d) * o,
			c,
			Math.sin(d) * o
		], ee, [
			m,
			-.15,
			h
		], [0, .84], [2.2, .84], [2.2, .98], [0, .98], 8, 1);
	}
	for (let r = 0; r < 6; r++) {
		let i = l(r), o = Math.cos(i), s = Math.sin(i), c = -s, u = o, d = (e, t, n) => [
			o * e + c * n,
			t,
			s * e + u * n
		], f = 5.92, p = 6.18, m = 7.109999999999999, h = .04, g = .24, _ = .155, v = .102, y = .088, b = .046;
		for (let e of [-1, 1]) {
			let n = e, r = d(f, h, n * g), i = d(6.59, 1.6640000000000001, n * g), a = d(6.08, .08, n * _), l = d(6.93, 1.6760000000000002, n * _), x = d(p, .12, n * v), S = d(m, 1.6820000000000002, n * v), C = [
				c * n * .92 + o * .34,
				.08,
				u * n * .92 + s * .34
			], w = [
				c * n * .84 + o * .52,
				.08,
				u * n * .84 + s * .52
			];
			Xt(t, i, l, a, r, C, [.04, .08], [.34, .08], [.34, .92], [.04, .92]), Xt(t, l, S, x, a, w, [.34, .08], [.62, .08], [.62, .92], [.34, .92]);
			let T = d(6.56, 1.6680000000000001, g * .56 * n), E = d(6.91, 1.6800000000000002, n * y), D = d(7.0649999999999995, 1.6860000000000002, n * b);
			Xt(t, i, l, E, T, [
				0,
				1,
				0
			], [.08, .04], [.35, .04], [.35, .16], [.08, .16]), Xt(t, l, S, D, E, [
				0,
				1,
				0
			], [.35, .04], [.62, .04], [.62, .16], [.35, .16]);
		}
		let x = d(m, 1.6820000000000002, -.102), S = d(m, 1.6820000000000002, v), C = d(p, .12, -.102), w = d(p, .12, v);
		Xt(t, x, S, w, C, [
			o,
			-.18,
			s
		], [.42, .08], [.58, .08], [.58, .92], [.42, .92]), Xt(t, d(7.0649999999999995, 1.6860000000000002, -.046), d(7.0649999999999995, 1.6860000000000002, b), S, x, [
			0,
			1,
			0
		], [.2, .04], [.8, .04], [.8, .16], [.2, .16]), Xt(t, d(f, h, -.24), d(f, h, g), w, C, [
			0,
			-1,
			0
		]);
		let T = d(6.41, 1.6520000000000001, -.13), E = d(6.41, 1.6520000000000001, .13), D = d(6.91, 1.681, -.088), O = d(6.91, 1.681, y), k = d(7.061999999999999, 1.687, -.046), A = d(7.061999999999999, 1.687, b);
		Xt(e, T, E, O, D, [
			0,
			1,
			0
		], [.1, .822], [.9, .822], [.76, .86], [.24, .86]), Xt(e, D, O, A, k, [
			0,
			1,
			0
		], [.24, .86], [.76, .86], [.64, .9], [.36, .9]);
		let ee = a * .72;
		for (let e of [-1, 1]) {
			let t = e;
			Zt(n, d(7.0304, ee, t * .19355), Jt([
				c * t * .92 + o * .34,
				.06,
				u * t * .92 + s * .34
			]), .145, .042, 14);
		}
	}
	let g = [], _ = 1.15;
	Xt(g, [
		-1.15,
		0,
		_
	], [
		_,
		0,
		_
	], [
		_,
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
	], [0, 0], [1, 0], [1, 1], [0, 1]);
	let v = new Float32Array(e), y = new Float32Array(t), b = new Float32Array(n);
	return {
		feltMesh: {
			vertices: v,
			vertexCount: v.length / 8,
			morphDeltas: nn(v, r, i, a, c)
		},
		woodMesh: {
			vertices: y,
			vertexCount: y.length / 8,
			morphDeltas: nn(y, r, i, a, c)
		},
		brassMesh: {
			vertices: b,
			vertexCount: b.length / 8,
			morphDeltas: nn(b, r, i, a, c)
		},
		shadowDiscMesh: {
			vertices: new Float32Array(g),
			vertexCount: g.length / 8
		},
		feltTexture: en(),
		woodTexture: tn()
	};
}
// src/orc-dice-foundry/geometry/tower.ts
var an = {
	shaftHalfW: 2.45,
	shaftZBack: -5.65,
	shaftZFront: -1.45,
	wallThick: .36,
	towerHeight: 9.2,
	battlementHeight: 9.88,
	exitArchHeight: 3.05,
	exitArchHalfW: 2.28,
	windowBottomY: 3.68,
	windowTopY: 7.92,
	windowHalfW: 1.72,
	catchHalfW: 4.9,
	catchZBack: -1.45,
	catchZFront: 5.85,
	catchChamfer: 1.28,
	catchWallH: 1.52,
	dropCenterX: 0,
	dropCenterZ: -3.55,
	dropStartY: 10.2,
	baffles: [
		{
			z0: -5.65,
			y0: 8.35,
			z1: -3.85,
			y1: 6.8,
			thickness: .2,
			anchor: "back"
		},
		{
			z0: -1.45,
			y0: 6.05,
			z1: -3.25,
			y1: 4.5,
			thickness: .2,
			anchor: "front"
		},
		{
			z0: -5.65,
			y0: 3.55,
			z1: -1.35,
			y1: .04,
			thickness: .22,
			anchor: "back"
		}
	]
};
function on(e, t) {
	return [
		e[0] - t[0],
		e[1] - t[1],
		e[2] - t[2]
	];
}
function sn(e, t) {
	return [
		e[1] * t[2] - e[2] * t[1],
		e[2] * t[0] - e[0] * t[2],
		e[0] * t[1] - e[1] * t[0]
	];
}
function cn(e, t) {
	return e[0] * t[0] + e[1] * t[1] + e[2] * t[2];
}
function ln(e) {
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
function un(e, t, n, r, i, a, o, s) {
	e.push(t[0], t[1], t[2], i[0], i[1], i[2], a[0], a[1]), e.push(n[0], n[1], n[2], i[0], i[1], i[2], o[0], o[1]), e.push(r[0], r[1], r[2], i[0], i[1], i[2], s[0], s[1]);
}
function J(e, t, n, r, i, a, o = [0, 0], s = [1, 0], c = [1, 1], l = [0, 1]) {
	let u = sn(on(n, t), on(r, t)), d = Math.hypot(u[0], u[1], u[2]), f = ln(a), p, m = !1;
	if (d < 1e-8) p = f;
	else {
		let e = [
			u[0] / d,
			u[1] / d,
			u[2] / d
		];
		cn(e, f) < 0 ? (m = !0, p = [
			-e[0],
			-e[1],
			-e[2]
		]) : p = e;
	}
	m ? (un(e, t, r, n, p, o, c, s), un(e, t, i, r, p, o, l, c)) : (un(e, t, n, r, p, o, s, c), un(e, t, r, i, p, o, c, l));
}
function Y(e, t, n, r, i, a, o, s = .45, c) {
	let l = Math.min(t, i), u = Math.max(t, i), d = Math.min(n, a), f = Math.max(n, a), p = Math.min(r, o), m = Math.max(r, o), h = u - l, g = f - d, _ = m - p, v = (e, t) => {
		if (c) return [
			[c[0], c[1]],
			[c[2], c[1]],
			[c[2], c[3]],
			[c[0], c[3]]
		];
		let n = Math.max(.15, e * s), r = Math.max(.15, t * s);
		return [
			[0, 0],
			[n, 0],
			[n, r],
			[0, r]
		];
	}, y = v(h, _);
	J(e, [
		l,
		f,
		p
	], [
		u,
		f,
		p
	], [
		u,
		f,
		m
	], [
		l,
		f,
		m
	], [
		0,
		1,
		0
	], ...y), J(e, [
		l,
		d,
		m
	], [
		u,
		d,
		m
	], [
		u,
		d,
		p
	], [
		l,
		d,
		p
	], [
		0,
		-1,
		0
	], ...y);
	let b = v(h, g);
	J(e, [
		l,
		f,
		m
	], [
		u,
		f,
		m
	], [
		u,
		d,
		m
	], [
		l,
		d,
		m
	], [
		0,
		0,
		1
	], ...b), J(e, [
		u,
		f,
		p
	], [
		l,
		f,
		p
	], [
		l,
		d,
		p
	], [
		u,
		d,
		p
	], [
		0,
		0,
		-1
	], ...b);
	let x = v(_, g);
	J(e, [
		u,
		f,
		m
	], [
		u,
		f,
		p
	], [
		u,
		d,
		p
	], [
		u,
		d,
		m
	], [
		1,
		0,
		0
	], ...x), J(e, [
		l,
		f,
		p
	], [
		l,
		f,
		m
	], [
		l,
		d,
		m
	], [
		l,
		d,
		p
	], [
		-1,
		0,
		0
	], ...x);
}
function dn(e, t, n, r, i, a = 10) {
	let o = ln(n), s = ln(sn(Math.abs(o[1]) < .92 ? [
		0,
		1,
		0
	] : [
		1,
		0,
		0
	], o)), c = ln(sn(o, s)), l = (e, n, r) => {
		let i = Math.cos(e) * n, a = Math.sin(e) * n;
		return [
			t[0] + s[0] * i + c[0] * a + o[0] * r,
			t[1] + s[1] * i + c[1] * a + o[1] * r,
			t[2] + s[2] * i + c[2] * a + o[2] * r
		];
	}, u = l(0, 0, i + .008), d = r * .72;
	for (let t = 0; t < a; t++) {
		let n = t * Math.PI * 2 / a, f = (t + 1) * Math.PI * 2 / a, p = (n + f) * .5, m = ln([
			s[0] * Math.cos(p) + c[0] * Math.sin(p),
			s[1] * Math.cos(p) + c[1] * Math.sin(p),
			s[2] * Math.cos(p) + c[2] * Math.sin(p)
		]), h = l(n, r, 0), g = l(f, r, 0), _ = l(n, d, i), v = l(f, d, i);
		J(e, h, g, v, _, [
			m[0] * .8 + o[0] * .6,
			m[1] * .8 + o[1] * .6,
			m[2] * .8 + o[2] * .6
		]), cn(sn(on(_, u), on(v, u)), o) >= 0 ? un(e, u, _, v, o, [.5, .5], [1, 0], [1, 1]) : un(e, u, v, _, o, [.5, .5], [1, 1], [1, 0]);
	}
}
function fn(e, t, n, r, i, a, o, s, c = 7) {
	let l = i - r;
	for (let i of [-1, 1]) for (let u = 0; u < c; u++) {
		let d = u / c, f = (u + 1) / c, p = i * n * (1 - d), m = i * n * (1 - f), h = r + l * Math.sin(d * Math.PI * .5) ** .78, g = r + l * Math.sin(f * Math.PI * .5) ** .78, _ = Math.min(p, m), v = Math.max(p, m), y = p < m ? h : g, b = p < m ? g : h;
		J(e, [
			_,
			a,
			s
		], [
			v,
			a,
			s
		], [
			v,
			b,
			s
		], [
			_,
			y,
			s
		], [
			0,
			0,
			1
		], [0, 0], [.45, 0], [.45, .5], [0, .5]), J(e, [
			v,
			a,
			o
		], [
			_,
			a,
			o
		], [
			_,
			y,
			o
		], [
			v,
			b,
			o
		], [
			0,
			0,
			-1
		], [0, 0], [.45, 0], [.45, .5], [0, .5]);
		let x = v - _, S = ln([
			b - y,
			-x,
			0
		]);
		J(e, [
			_,
			y,
			s
		], [
			v,
			b,
			s
		], [
			v,
			b,
			o
		], [
			_,
			y,
			o
		], S, [0, 0], [.45, 0], [.45, .3], [0, .3]);
		let C = (p + m) * .5, w = (h + g) * .5;
		u % 2 == 1 && dn(t, [
			C,
			w + .14,
			s + .01
		], [
			0,
			0,
			1
		], .068, .036, 10);
	}
	let u = .28, d = s + .055;
	Y(t, -.22 * .72, i - .04, s - .01, .22 * .72, i + u, d), dn(t, [
		0,
		i + u * .5,
		d
	], [
		0,
		0,
		1
	], .095, .042, 12);
}
function pn(e, t, n, r, i) {
	let { z0: a, y0: o, z1: s, y1: c, thickness: l } = r, u = s - a, d = c - o, f = Math.hypot(u, d), p = u >= 0 ? 1 : -1, m = ln([
		0,
		Math.abs(u) / f,
		-d * p / f
	]), h = [
		-m[0],
		-m[1],
		-m[2]
	], g = -m[1] * l, _ = -m[2] * l, v = .042, y = m[1] * v, b = m[2] * v, x = [
		-i,
		o + y,
		a + b
	], S = [
		i,
		o + y,
		a + b
	], C = [
		i,
		c + y,
		s + b
	], w = [
		-i,
		c + y,
		s + b
	];
	J(e, x, S, C, w, m, [.06, .825], [.94, .825], [.94, .965], [.06, .965]);
	let T = [
		-i,
		o + g,
		a + _
	], E = [
		i,
		o + g,
		a + _
	], D = [
		i,
		c + g,
		s + _
	], O = [
		-i,
		c + g,
		s + _
	];
	J(t, O, D, E, T, h, [0, 0], [1.4, 0], [1.4, 1.2], [0, 1.2]), J(t, w, C, D, O, ln([
		0,
		d,
		u
	]), [0, 0], [1.4, 0], [1.4, .2], [0, .2]);
	let k = .032, A = c + y * .4, ee = s + b * .4;
	Y(n, -i + .04, A - k, ee - k, i - .04, A + k, ee + k);
}
function mn(e) {
	let t = [], n = [], r = [], i = an, a = i.shaftHalfW, o = a + i.wallThick, s = i.shaftZBack, c = i.shaftZFront, l = s - i.wallThick, u = c + i.wallThick, d = i.towerHeight, f = -.18, p = i.catchHalfW;
	p + .24;
	let m = i.catchZBack, h = i.catchZFront;
	h + .24;
	let g = i.catchChamfer, _ = i.catchWallH, v = (m + h) * .5, y = (h - m) * .5, b = [
		[-p, m],
		[p, m],
		[p, h - g],
		[p - g, h],
		[-(p - g), h],
		[-p, h - g]
	], x = (e, t) => [.5 + e / (p * 1.12) * .455, (.5 + (t - v) / (y * 1.14) * .455) * .8], S = [
		0,
		0,
		v
	], C = x(0, v);
	for (let e = 0; e < b.length; e++) {
		let n = b[e], r = b[(e + 1) % b.length], i = [
			n[0],
			0,
			n[1]
		], a = [
			r[0],
			0,
			r[1]
		];
		sn(on(a, S), on(i, S))[1] >= 0 ? un(t, S, a, i, [
			0,
			1,
			0
		], C, x(r[0], r[1]), x(n[0], n[1])) : un(t, S, i, a, [
			0,
			1,
			0
		], C, x(n[0], n[1]), x(r[0], r[1]));
	}
	J(t, [
		-a,
		0,
		s
	], [
		a,
		0,
		s
	], [
		a,
		0,
		m + .05
	], [
		-a,
		0,
		m + .05
	], [
		0,
		1,
		0
	], [.08, .86], [.92, .86], [.92, .96], [.08, .96]);
	let w = -.045;
	Y(n, -(o + .34), f, l - .32, o + .34, w, u + .1, .35);
	let T = .24, E = [
		[-(p + T), m - T * .45],
		[p + T, m - T * .45],
		[p + T, h - g + .1],
		[p - g + .1, h + T],
		[-(p - g + .1), h + T],
		[-(p + T), h - g + .1]
	], D = [
		0,
		w,
		v
	], O = [
		0,
		f,
		v
	];
	for (let e = 0; e < E.length; e++) {
		let t = E[e], r = E[(e + 1) % E.length], i = [
			t[0],
			w,
			t[1]
		], a = [
			r[0],
			w,
			r[1]
		], o = [
			t[0],
			f,
			t[1]
		], s = [
			r[0],
			f,
			r[1]
		];
		sn(on(a, D), on(i, D))[1] >= 0 ? (un(n, D, a, i, [
			0,
			1,
			0
		], [.5, .5], [.6, .5], [.5, .6]), un(n, O, o, s, [
			0,
			-1,
			0
		], [.5, .5], [.5, .6], [.6, .5])) : (un(n, D, i, a, [
			0,
			1,
			0
		], [.5, .5], [.5, .6], [.6, .5]), un(n, O, s, o, [
			0,
			-1,
			0
		], [.5, .5], [.6, .5], [.5, .6]));
		let c = r[0] - t[0], l = r[1] - t[1], u = Math.hypot(c, l) || 1, d = l / u, p = -c / u;
		d * ((t[0] + r[0]) * .5) + p * ((t[1] + r[1]) * .5 - v) < 0 && (d = -d, p = -p), J(n, i, a, s, o, [
			d,
			0,
			p
		], [0, .1], [u * .4, .1], [u * .4, .9], [0, .9]);
	}
	let k = [
		{
			a: [-p, m],
			b: [-o, m],
			flare: .16
		},
		{
			a: [o, m],
			b: [p, m],
			flare: .16
		},
		{
			a: [p, m],
			b: [p, h - g],
			flare: .24
		},
		{
			a: [p, h - g],
			b: [p - g, h],
			flare: .24
		},
		{
			a: [p - g, h],
			b: [-(p - g), h],
			flare: .24
		},
		{
			a: [-(p - g), h],
			b: [-p, h - g],
			flare: .24
		},
		{
			a: [-p, h - g],
			b: [-p, m],
			flare: .24
		}
	], A = .22;
	for (let e of k) {
		let r = e.b[0] - e.a[0], i = e.b[1] - e.a[1], a = Math.hypot(r, i);
		if (a < 1e-4) continue;
		let o = i / a, s = -r / a, c = (e.a[0] + e.b[0]) * .5, l = (e.a[1] + e.b[1]) * .5;
		o * c + s * (l - v) < 0 && (o = -o, s = -s);
		let u = [
			e.a[0],
			0,
			e.a[1]
		], d = [
			e.b[0],
			0,
			e.b[1]
		], p = [
			e.a[0] + o * e.flare,
			_,
			e.a[1] + s * e.flare
		], m = [
			e.b[0] + o * e.flare,
			_,
			e.b[1] + s * e.flare
		];
		J(t, p, m, d, u, [
			-o,
			.28,
			-s
		], [.03, .818], [.97, .818], [.97, .99], [.03, .99]);
		let h = [
			p[0] + o * .08,
			_ + .04,
			p[2] + s * .08
		], g = [
			m[0] + o * .08,
			_ + .04,
			m[2] + s * .08
		];
		J(t, p, m, g, h, [
			-o * .2,
			.98,
			-s * .2
		], [.05, .816], [.95, .816], [.95, .835], [.05, .835]);
		let y = [
			h[0] + o * A,
			_ + .02,
			h[2] + s * A
		], b = [
			g[0] + o * A,
			_ + .02,
			g[2] + s * A
		], x = [
			e.a[0] + o * .28,
			f,
			e.a[1] + s * .28
		], S = [
			e.b[0] + o * .28,
			f,
			e.b[1] + s * .28
		];
		J(n, h, g, b, y, [
			o * .15,
			.98,
			s * .15
		], [0, .04], [a * .5, .04], [a * .5, .18], [0, .18]), J(n, y, b, S, x, [
			o,
			-.22,
			s
		], [0, .06], [a * .5, .06], [a * .5, .94], [0, .94]);
	}
	let ee = [
		[
			p + .14,
			h - g + .02,
			.85,
			.52
		],
		[
			p - g + .02,
			h + .14,
			.52,
			.85
		],
		[
			-(p - g + .02),
			h + .14,
			-.52,
			.85
		],
		[
			-(p + .14),
			h - g + .02,
			-.85,
			.52
		],
		[
			p + .14,
			m + .08,
			.85,
			-.52
		],
		[
			-(p + .14),
			m + .08,
			-.85,
			-.52
		]
	];
	for (let [e, t, i, a] of ee) Y(n, e - .18, f, t - .18, e + .18, _ + .06, t + .18, .6), dn(r, [
		e + i * .18,
		_ * .72,
		t + a * .18
	], [
		i,
		.15,
		a
	], .115, .044, 12), dn(r, [
		e,
		_ + .065,
		t
	], [
		0,
		1,
		0
	], .095, .036, 12);
	Y(n, -o, f, l, o, d, s, .42), J(t, [
		-a,
		d - .04,
		s + .015
	], [
		a,
		d - .04,
		s + .015
	], [
		a,
		.02,
		s + .015
	], [
		-a,
		.02,
		s + .015
	], [
		0,
		0,
		1
	], [.06, .825], [.94, .825], [.94, .985], [.06, .985]);
	let te = (s + c) * .5, j = te - .56, M = te + .56, N = i.exitArchHeight + .18, ne = i.windowTopY - .28;
	for (let e of [-1, 1]) {
		let i = e * a, l = e * o, u = Math.min(i, l), p = Math.max(i, l);
		Y(n, u, f, s, p, d, j, .42), Y(n, u, f, M, p, d, c, .42), Y(n, u, f, j, p, N, M, .42), Y(n, u, ne, j, p, d, M, .42);
		let m = i - e * .012, h = [
			-e,
			0,
			0
		];
		J(t, [
			m,
			d - .04,
			s
		], [
			m,
			d - .04,
			j
		], [
			m,
			.02,
			j
		], [
			m,
			.02,
			s
		], h, [.06, .825], [.46, .825], [.46, .985], [.06, .985]), J(t, [
			m,
			d - .04,
			M
		], [
			m,
			d - .04,
			c
		], [
			m,
			.02,
			c
		], [
			m,
			.02,
			M
		], h, [.54, .825], [.94, .825], [.94, .985], [.54, .985]), J(t, [
			m,
			N,
			j
		], [
			m,
			N,
			M
		], [
			m,
			.02,
			M
		], [
			m,
			.02,
			j
		], h, [.35, .86], [.65, .86], [.65, .985], [.35, .985]), Y(r, l - e * .02, N - .06, j - .1, l + e * .07, N + .06, M + .1), Y(r, l - e * .02, ne - .05, j - .1, l + e * .07, ne + .07, M + .1), Y(r, l - e * .01, N, j - .05, l + e * .05, ne, j + .04), Y(r, l - e * .01, N, M - .04, l + e * .05, ne, M + .05);
	}
	Y(n, -o, f, c, -i.exitArchHalfW, d, u, .42), Y(n, i.exitArchHalfW, f, c, o, d, u, .42);
	let re = i.exitArchHeight - .62;
	Y(n, -i.exitArchHalfW, re, c, -i.windowHalfW, d, u, .42), Y(n, i.windowHalfW, re, c, i.exitArchHalfW, d, u, .42), fn(n, r, i.exitArchHalfW, re, i.exitArchHeight, i.windowBottomY, c, u, 8), Y(n, -i.exitArchHalfW - .16, i.windowBottomY - .12, c, i.exitArchHalfW + .16, i.windowBottomY + .06, u + .16, .45), Y(r, -i.windowHalfW - .2, i.windowBottomY - .03, u + .11, i.windowHalfW + .2, i.windowBottomY + .06, u + .2);
	let ie = i.windowTopY - .72;
	fn(n, r, i.windowHalfW, ie, i.windowTopY, d, c, u, 8), J(t, [
		-a,
		i.windowBottomY,
		c - .012
	], [
		a,
		i.windowBottomY,
		c - .012
	], [
		a,
		i.exitArchHeight,
		c - .012
	], [
		-a,
		i.exitArchHeight,
		c - .012
	], [
		0,
		0,
		-1
	], [.1, .84], [.9, .84], [.9, .94], [.1, .94]);
	let ae = [
		[-o, l],
		[o, l],
		[-o, u],
		[o, u]
	];
	for (let [e, t] of ae) {
		let a = e < 0 ? -1 : 1, o = t < 0 ? -1 : 1;
		Y(n, e - .26, f, t - .26, e + .26 + a * .16, 2.35, t + .26 + o * .16, .45), Y(n, e - .24, 2.35, t - .24, e + .24 + a * .08, 5.2, t + .24 + o * .08, .45), Y(n, e - .23, 0, t - .23, e + .23, i.battlementHeight + .1, t + .23, .45), Y(r, e - .27, i.battlementHeight + .06, t - .27, e + .27, i.battlementHeight + .18, t + .27), dn(r, [
			e,
			i.battlementHeight + .18,
			t
		], [
			0,
			1,
			0
		], .14, .12, 12), Y(r, e - .27, 2.32, t - .27, e + .27, 2.45, t + .27), Y(r, e - .26, 5.18, t - .26, e + .26, 5.31, t + .26), Y(r, e - .26, d - 1.35, t - .26, e + .26, d - 1.22, t + .26);
	}
	let P = o + .16, oe = l - .16, se = u + .16;
	Y(n, -P, d - .24, oe, P, d + .06, s + .02, .5), Y(n, -P, d - .24, c - .02, P, d + .06, se, .5), Y(n, -P, d - .24, s, -a + .02, d + .06, c, .5), Y(n, a - .02, d - .24, s, P, d + .06, c, .5), Y(r, -P - .03, d - .16, oe - .03, P + .03, d - .07, oe + .04), Y(r, -P - .03, d - .16, se - .04, P + .03, d - .07, se + .03), Y(r, -P - .03, d - .16, oe, -P + .04, d - .07, se), Y(r, P - .04, d - .16, oe, P + .03, d - .07, se);
	let ce = .72, le = .38, F = a * .62;
	for (let e of [l + .14, u - .14]) for (let t of [
		-F,
		0,
		F
	]) Y(n, t - ce * .5, d, e - le * .5, t + ce * .5, i.battlementHeight, e + le * .5, .55), Y(r, t - ce * .5 - .02, i.battlementHeight - .03, e - le * .5 - .02, t + ce * .5 + .02, i.battlementHeight + .03, e + le * .5 + .02);
	let ue = (s + c) * .5, de = (c - s) * .31;
	for (let e of [-o + .14, o - .14]) for (let t of [
		ue - de,
		ue,
		ue + de
	]) Y(n, e - le * .5, d, t - ce * .48, e + le * .5, i.battlementHeight, t + ce * .48, .55), Y(r, e - le * .5 - .02, i.battlementHeight - .03, t - ce * .48 - .02, e + le * .5 + .02, i.battlementHeight + .03, t + ce * .48 + .02);
	let I = d + .1, fe = d - .52, L = .3;
	J(t, [
		-a - L,
		I,
		s - L
	], [
		a + L,
		I,
		s - L
	], [
		a,
		fe,
		s + .02
	], [
		-a,
		fe,
		s + .02
	], [
		0,
		.72,
		.7
	], [.06, .82], [.94, .82], [.94, .92], [.06, .92]), J(t, [
		a + L,
		I,
		c + L
	], [
		-a - L,
		I,
		c + L
	], [
		-a,
		fe,
		c - .02
	], [
		a,
		fe,
		c - .02
	], [
		0,
		.72,
		-.7
	], [.06, .82], [.94, .82], [.94, .92], [.06, .92]), J(t, [
		-a - L,
		I,
		c + L
	], [
		-a - L,
		I,
		s - L
	], [
		-a + .02,
		fe,
		s
	], [
		-a + .02,
		fe,
		c
	], [
		.7,
		.72,
		0
	], [.06, .82], [.94, .82], [.94, .92], [.06, .92]), J(t, [
		a + L,
		I,
		s - L
	], [
		a + L,
		I,
		c + L
	], [
		a - .02,
		fe,
		c
	], [
		a - .02,
		fe,
		s
	], [
		-.7,
		.72,
		0
	], [.06, .82], [.94, .82], [.94, .92], [.06, .92]);
	for (let e of i.baffles) pn(t, n, r, e, a - .015);
	let pe = [], me = 1.15;
	return J(pe, [
		-1.15,
		0,
		me
	], [
		me,
		0,
		me
	], [
		me,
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
	], [0, 0], [1, 0], [1, 1], [0, 1]), {
		feltMesh: {
			vertices: new Float32Array(t),
			vertexCount: t.length / 8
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
			vertices: new Float32Array(pe),
			vertexCount: pe.length / 8
		},
		feltTexture: e?.feltTexture ?? en(),
		woodTexture: e?.woodTexture ?? {
			width: 1,
			height: 1,
			rgba: new Uint8Array([
				28,
				27,
				33,
				255
			])
		}
	};
}
// src/orc-dice-foundry/geometry/numeralAtlas.ts
var X = 160, hn = null, gn = null, _n = null;
function vn(e, t, n) {
	if (e) return e.width !== t && (e.width = t), e.height !== n && (e.height = n), e;
	if (typeof OffscreenCanvas < "u") return new OffscreenCanvas(t, n);
	let r = document.createElement("canvas");
	return r.width = t, r.height = n, r;
}
function yn(e) {
	let t = e.getContext("2d", { willReadFrequently: !0 });
	if (!t) throw Error("ORC Dice Foundry failed to acquire 2D canvas context for numeral atlas baking.");
	return t;
}
function bn(e, t, n, r, i, a) {
	e.beginPath();
	for (let o = 0; o < r; o++) {
		let s = a + o * Math.PI * 2 / r, c = t + Math.cos(s) * i, l = n + Math.sin(s) * i;
		o === 0 ? e.moveTo(c, l) : e.lineTo(c, l);
	}
	e.closePath();
}
function xn(e, t, n, r, i, a, o, s, c) {
	if (o === "minimal") return;
	e.save(), e.strokeStyle = s, e.fillStyle = s, e.lineWidth = c, e.lineJoin = "round", e.lineCap = "round";
	let l = i === 3 ? X * .36 : i === 4 ? X * .38 : X * .39, u = -Math.PI / 2;
	if (o === "runic") {
		bn(e, t, n, i, l, u), e.setLineDash([8, 10]), e.stroke(), e.setLineDash([]);
		for (let r = 0; r < i; r++) {
			let a = u + r * Math.PI * 2 / i, o = t + Math.cos(a) * (l - 5), s = n + Math.sin(a) * (l - 5);
			e.beginPath(), e.arc(o, s, c * .85, 0, Math.PI * 2), e.fill();
		}
	} else o === "deco" && (bn(e, t, n, i, l * .96, u), e.stroke());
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
function Sn(e, t, n, r, i, a) {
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
function Cn(e, t, n, r, i, a, o, s, c) {
	if (n && Sn(e, t, r, i, a * .62, c)) return;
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
function wn(e, t, n) {
	if (n) return `700 ${Math.round(t * 1.04)}px "Apple Color Emoji", "Segoe UI Emoji", "Noto Color Emoji", "Cinzel", sans-serif`;
	switch (e) {
		case "serif": return `700 ${t}px "Cinzel", Georgia, "Times New Roman", serif`;
		case "runic": return `800 ${Math.round(t * .96)}px "Cinzel", Georgia, serif`;
		case "deco": return `600 ${Math.round(t * .98)}px "Cinzel", "Outfit", sans-serif`;
		case "minimal": return `700 ${t}px "Outfit", system-ui, sans-serif`;
	}
}
function Tn(e, t, n, r, i = "numerals", a) {
	let o = Ot(t), s = l.find((e) => e.id === n) ?? l[0], c = 5 * X, u = 4 * X;
	hn = vn(hn, c, u), gn = vn(gn, c, u), _n = vn(_n, c, u);
	let d = yn(hn), f = yn(gn), p = yn(_n);
	d.filter = "none", d.fillStyle = "#e0e0e0", d.fillRect(0, 0, c, u), f.fillStyle = "#000000", f.fillRect(0, 0, c, u), p.fillStyle = "#000000", p.fillRect(0, 0, c, u);
	let m = Math.round((t === "d20" ? 42 : t === "d100" ? 36 : t === "d12" ? 52 : t === "d10" ? 45 : t === "d8" ? 48 : t === "d4" ? 46 : 66) * (s.numeralScale / .62)), h = t === "d100" ? 0 : Math.max(...o.faces.map((e) => e.value));
	for (let e = 0; e < o.faces.length; e++) {
		let n = o.faces[e], s = e % 5, c = Math.floor(e / 5), l = s * X + X * .5, u = c * X + X * .5, g = x(t, e, n.value, n.label, h, i, a), _ = g.symbol, v = g.isCustomDecal, y = !v && (t === "d10" || t === "d12" || t === "d20") && (_ === "6" || _ === "9"), b = t === "d100" ? n.label === "00" : n.value === h, S = v && _.length > 2 ? Math.round(m * .72) : m, C = wn(r, S, v);
		xn(d, l, u, t, n.vertices.length, b, r, "#a8a8a8", 2), xn(f, l, u, t, n.vertices.length, b, r, "#ffffff", 2);
		let w = s * X, T = c * X;
		d.save(), d.beginPath(), d.rect(w, T, X, X), d.clip(), d.font = C, d.textAlign = "center", d.textBaseline = "middle", d.lineJoin = "round", d.lineCap = "round", d.filter = "blur(2.2px)", d.strokeStyle = "#929292", d.lineWidth = Math.max(4.5, Math.round(S * .13)), Cn(d, _, v, l, u, S, y, r, "stroke"), d.filter = "blur(0.9px)", d.strokeStyle = "#4e4e4e", d.lineWidth = Math.max(2, Math.round(S * .05)), Cn(d, _, v, l, u, S, y, r, "stroke"), d.fillStyle = "#404040", Cn(d, _, v, l, u, S, y, r, "fill"), d.filter = "none", d.fillStyle = "#181818", Cn(d, _, v, l, u, S, y, r, "fill"), d.restore(), p.save(), p.beginPath(), p.rect(w, T, X, X), p.clip(), p.font = C, p.textAlign = "center", p.textBaseline = "middle", p.lineJoin = "round", p.lineCap = "round", p.fillStyle = "#ffffff", Cn(p, _, v, l, u, S, y, r, "fill"), p.restore();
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
function En(e, t) {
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
function Dn(e, t, n, r) {
	let i = 2 * (r.y * n - r.z * t), a = 2 * (r.z * e - r.x * n), o = 2 * (r.x * t - r.y * e);
	return [
		e + r.w * i + (r.y * o - r.z * a),
		t + r.w * a + (r.z * i - r.x * o),
		n + r.w * o + (r.x * a - r.y * i)
	];
}
function On(e) {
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
function kn(e, t) {
	let n = Ot(e, 1), r = Math.max(0, Math.min(n.faces.length - 1, t)), i = n.faces[r].normal;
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
function An(e, t) {
	let n = Ot(e, 1), r = e === "d100" && t === 100 ? 0 : e === "d10" && t === 0 ? 10 : t;
	return n.faces.findIndex((e) => e.value === r);
}
function jn(e, t, n = 0) {
	let r = jt(e, t);
	return Math.abs(n) < 1e-6 ? r : V(nt(rt(0, 1, 0, n), r));
}
function Mn(e, t, n = 0) {
	let r = An(e, t);
	return jn(e, r >= 0 ? r : 0, n);
}
function Nn(e, t, n) {
	return V(at(kn(e, t), On(n)));
}
function Pn(e, t, n) {
	let r = An(e, t);
	return Nn(e, r >= 0 ? r : 0, n);
}
function Fn(e, t, n = [
	0,
	1,
	0
]) {
	let r = Ot(e, 1), i = On(n), a = V(t), o = r.readMode === "apex-up" ? -1 : 1, s = 0, c = -1e400;
	for (let e = 0; e < r.faces.length; e++) {
		let t = r.faces[e].normal, [n, l, u] = Dn(t[0] * o, t[1] * o, t[2] * o, a), d = n * i[0] + l * i[1] + u * i[2];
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
function In(e, t) {
	return Fn(e, t, [
		0,
		1,
		0
	]);
}
function Ln(e, t, n, r = [
	0,
	1,
	0
]) {
	let i = An(e, n), a = i >= 0 ? i : 0, o = V(t), s = kn(e, a), [c, l, u] = Dn(s[0], s[1], s[2], o), d = On(r), f = V(at([
		c,
		l,
		u
	], d)), p = V(nt(f, o)), m = Math.max(-1, Math.min(1, c * d[0] + l * d[1] + u * d[2]));
	return {
		faceIndex: a,
		correctionQuat: f,
		targetQuat: p,
		angleRadians: Math.acos(m)
	};
}
function Rn(e, t, n, r, i = [
	0,
	1,
	0
]) {
	let a = Math.max(0, Math.min(1, r));
	if (a <= 0) return V(t);
	let { targetQuat: o } = Ln(e, t, n, i);
	return a >= 1 ? o : st(V(t), o, a);
}
function zn(e, t, n, r = /* @__PURE__ */ new Float32Array(16)) {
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
function Bn(e) {
	let t = [], n = e | 0, r = !0;
	for (; r;) {
		let e = n & 127;
		n >>= 7, n === 0 && !(e & 64) || n === -1 && e & 64 ? r = !1 : e |= 128, t.push(e);
	}
	return t;
}
var Vn = /* @__PURE__ */ new ArrayBuffer(4), Hn = new Float32Array(Vn), Un = new Uint8Array(Vn);
function Wn(e) {
	return Hn[0] = e, [
		Un[0],
		Un[1],
		Un[2],
		Un[3]
	];
}
function Gn(e) {
	let t = [];
	for (let n = 0; n < e.length; n++) t.push(e.charCodeAt(n));
	return [...$(t.length), ...t];
}
function Kn(e, t) {
	return [
		e,
		...$(t.length),
		...t
	];
}
function qn(e) {
	let t = $(e.length);
	for (let n of e) for (let e = 0; e < n.length; e++) t.push(n[e]);
	return t;
}
function Jn(e, t) {
	return [
		96,
		...$(e.length),
		...e,
		...$(t.length),
		...t
	];
}
function Yn(e, t) {
	let n = [...$(e.length)];
	for (let [t, r] of e) n.push(...$(t), r);
	for (let e = 0; e < t.length; e++) n.push(t[e]);
	return n.push(Z.end), [...$(n.length), ...n];
}
var Xn = class {
	constructor() {
		this.b = [];
	}
	op(e) {
		this.b.push(e);
	}
	i32(e) {
		this.b.push(Z.i32_const, ...Bn(e));
	}
	f32(e) {
		this.b.push(Z.f32_const, ...Wn(e));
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
function Zn() {
	let e = new Xn(), t = {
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
	}), a(11, () => e.f32(0)), a(12, () => e.get(t.px)), a(13, () => e.get(t.py)), a(14, () => e.get(t.pz)), a(15, () => e.f32(1)), Yn([[12, Q.f32]], e.b);
}
function Qn() {
	let e = new Xn(), t = {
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
	return e.f32(2), e.get(t.qx), e.get(t.qy), e.op(Z.f32_mul), e.get(t.qw), e.get(t.qz), e.op(Z.f32_mul), e.op(Z.f32_add), e.op(Z.f32_mul), e.set(n.r1x), e.f32(1), e.f32(2), e.get(t.qx), e.get(t.qx), e.op(Z.f32_mul), e.get(t.qz), e.get(t.qz), e.op(Z.f32_mul), e.op(Z.f32_add), e.op(Z.f32_mul), e.op(Z.f32_sub), e.set(n.r1y), e.f32(2), e.get(t.qy), e.get(t.qz), e.op(Z.f32_mul), e.get(t.qw), e.get(t.qx), e.op(Z.f32_mul), e.op(Z.f32_sub), e.op(Z.f32_mul), e.set(n.r1z), e.get(t.apexUp), e.ifVoid(), e.get(n.r1x), e.op(Z.f32_neg), e.set(n.r1x), e.get(n.r1y), e.op(Z.f32_neg), e.set(n.r1y), e.get(n.r1z), e.op(Z.f32_neg), e.set(n.r1z), e.end(), e.f32(-1e9), e.set(n.bestScore), e.i32(0), e.set(n.bestIdx), e.i32(0), e.set(n.i), e.block(), e.loop(), e.get(n.i), e.get(t.count), e.op(Z.i32_ge_s), e.brIf(1), e.get(t.ptr), e.get(n.i), e.i32(12), e.op(Z.i32_mul), e.op(Z.i32_add), e.set(n.addr), e.get(n.r1x), e.get(n.addr), e.loadF32(0), e.op(Z.f32_mul), e.get(n.r1y), e.get(n.addr), e.loadF32(4), e.op(Z.f32_mul), e.op(Z.f32_add), e.get(n.r1z), e.get(n.addr), e.loadF32(8), e.op(Z.f32_mul), e.op(Z.f32_add), e.tee(n.score), e.get(n.bestScore), e.op(Z.f32_gt), e.ifVoid(), e.get(n.score), e.set(n.bestScore), e.get(n.i), e.set(n.bestIdx), e.end(), e.get(n.i), e.i32(1), e.op(Z.i32_add), e.set(n.i), e.br(0), e.end(), e.end(), e.get(n.bestIdx), Yn([[3, Q.i32], [5, Q.f32]], e.b);
}
function $n() {
	let e = new Xn(), t = {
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
	return e.i32(0), e.set(n.y), e.block(), e.loop(), e.get(n.y), e.get(t.h), e.op(Z.i32_ge_s), e.brIf(1), e.get(n.y), e.i32(0), e.op(Z.i32_gt_s), e.ifVoid(), e.get(n.y), e.i32(1), e.op(Z.i32_sub), e.set(n.ym1), e.elseOp(), e.i32(0), e.set(n.ym1), e.end(), e.get(n.y), e.get(t.h), e.i32(1), e.op(Z.i32_sub), e.tee(n.tmpI), e.op(Z.i32_lt_s), e.ifVoid(), e.get(n.y), e.i32(1), e.op(Z.i32_add), e.set(n.yp1), e.elseOp(), e.get(n.tmpI), e.set(n.yp1), e.end(), e.get(n.y), e.get(t.w), e.op(Z.i32_mul), e.set(n.rowOff), e.get(n.ym1), e.get(t.w), e.op(Z.i32_mul), e.set(n.rowUp), e.get(n.yp1), e.get(t.w), e.op(Z.i32_mul), e.set(n.rowDn), e.i32(0), e.set(n.x), e.block(), e.loop(), e.get(n.x), e.get(t.w), e.op(Z.i32_ge_s), e.brIf(1), e.get(n.rowOff), e.get(n.x), e.op(Z.i32_add), e.i32(2), e.op(Z.i32_shl), e.set(n.idx4), e.get(n.x), e.i32(0), e.op(Z.i32_gt_s), e.ifVoid(), e.get(n.x), e.i32(1), e.op(Z.i32_sub), e.set(n.xm1), e.elseOp(), e.i32(0), e.set(n.xm1), e.end(), e.get(n.x), e.get(t.w), e.i32(1), e.op(Z.i32_sub), e.tee(n.tmpI), e.op(Z.i32_lt_s), e.ifVoid(), e.get(n.x), e.i32(1), e.op(Z.i32_add), e.set(n.xp1), e.elseOp(), e.get(n.tmpI), e.set(n.xp1), e.end(), e.get(t.hPtr), e.get(n.idx4), e.op(Z.i32_add), e.loadU8(0), e.set(n.hC), r(n.rowUp, n.x), e.set(n.hT), r(n.rowDn, n.x), e.set(n.hB), r(n.rowOff, n.xm1), e.set(n.hL), r(n.rowOff, n.xp1), e.set(n.hR), e.get(t.iPtr), e.get(n.idx4), e.op(Z.i32_add), e.loadU8(0), e.set(n.ink), e.get(t.oPtr), e.get(n.idx4), e.op(Z.i32_add), e.loadU8(0), e.set(n.orn), e.get(n.hC), e.i32(224), e.op(Z.i32_eq), e.get(n.hT), e.i32(224), e.op(Z.i32_eq), e.op(Z.i32_and), e.get(n.hB), e.i32(224), e.op(Z.i32_eq), e.op(Z.i32_and), e.get(n.hL), e.i32(224), e.op(Z.i32_eq), e.op(Z.i32_and), e.get(n.hR), e.i32(224), e.op(Z.i32_eq), e.op(Z.i32_and), e.get(n.ink), e.i32(0), e.op(Z.i32_eq), e.op(Z.i32_and), e.get(n.orn), e.i32(0), e.op(Z.i32_eq), e.op(Z.i32_and), e.ifVoid(), e.get(t.nOut), e.get(n.idx4), e.op(Z.i32_add), e.i32(-32640), e.storeI32(0), e.get(t.dOut), e.get(n.idx4), e.op(Z.i32_add), e.i32(0), e.storeI32(0), e.elseOp(), r(n.rowUp, n.xp1), e.get(n.hR), e.i32(1), e.op(Z.i32_shl), e.op(Z.i32_add), r(n.rowDn, n.xp1), e.op(Z.i32_add), r(n.rowUp, n.xm1), e.get(n.hL), e.i32(1), e.op(Z.i32_shl), e.op(Z.i32_add), r(n.rowDn, n.xm1), e.op(Z.i32_add), e.op(Z.i32_sub), e.op(Z.f32_convert_i32_s), e.get(n.inv255), e.op(Z.f32_mul), e.set(n.gx), r(n.rowDn, n.xm1), e.get(n.hB), e.i32(1), e.op(Z.i32_shl), e.op(Z.i32_add), r(n.rowDn, n.xp1), e.op(Z.i32_add), r(n.rowUp, n.xm1), e.get(n.hT), e.i32(1), e.op(Z.i32_shl), e.op(Z.i32_add), r(n.rowUp, n.xp1), e.op(Z.i32_add), e.op(Z.i32_sub), e.op(Z.f32_convert_i32_s), e.get(n.inv255), e.op(Z.f32_mul), e.set(n.gy), e.get(n.gx), e.op(Z.f32_neg), e.get(t.str), e.op(Z.f32_mul), e.set(n.nx), e.get(n.gy), e.get(t.str), e.op(Z.f32_mul), e.set(n.ny), e.f32(1), e.get(n.nx), e.get(n.nx), e.op(Z.f32_mul), e.get(n.ny), e.get(n.ny), e.op(Z.f32_mul), e.op(Z.f32_add), e.f32(1), e.op(Z.f32_add), e.op(Z.f32_sqrt), e.op(Z.f32_div), e.set(n.invLen), e.get(t.nOut), e.get(n.idx4), e.op(Z.i32_add), e.set(n.tmpI), e.get(n.tmpI), e.get(n.nx), e.get(n.invLen), e.op(Z.f32_mul), e.f32(.5), e.op(Z.f32_mul), e.f32(.5), e.op(Z.f32_add), e.f32(255), e.op(Z.f32_mul), i(), e.storeU8(0), e.get(n.tmpI), e.get(n.ny), e.get(n.invLen), e.op(Z.f32_mul), e.f32(.5), e.op(Z.f32_mul), e.f32(.5), e.op(Z.f32_add), e.f32(255), e.op(Z.f32_mul), i(), e.storeU8(1), e.get(n.tmpI), e.get(n.invLen), e.f32(.5), e.op(Z.f32_mul), e.f32(.5), e.op(Z.f32_add), e.f32(255), e.op(Z.f32_mul), i(), e.storeU8(2), e.get(n.tmpI), e.i32(255), e.storeU8(3), e.get(t.dOut), e.get(n.idx4), e.op(Z.i32_add), e.set(n.tmpI), e.get(n.tmpI), e.get(n.ink), e.storeU8(0), e.get(n.tmpI), e.f32(.875), e.get(n.hC), e.op(Z.f32_convert_i32_s), e.get(n.inv255), e.op(Z.f32_mul), e.op(Z.f32_sub), e.f32(326.923065), e.op(Z.f32_mul), i(), e.storeU8(1), e.get(n.tmpI), e.get(n.orn), e.storeU8(2), e.get(n.gx), e.get(n.gx), e.op(Z.f32_mul), e.get(n.gy), e.get(n.gy), e.op(Z.f32_mul), e.op(Z.f32_add), e.op(Z.f32_sqrt), e.set(n.gradMag), e.get(n.tmpI), e.get(n.gradMag), e.f32(195), e.op(Z.f32_mul), e.f32(1), e.get(n.ink), e.op(Z.f32_convert_i32_s), e.get(n.inv255), e.op(Z.f32_mul), e.op(Z.f32_sub), e.op(Z.f32_mul), i(), e.storeU8(3), e.end(), e.get(n.x), e.i32(1), e.op(Z.i32_add), e.set(n.x), e.br(0), e.end(), e.end(), e.get(n.y), e.i32(1), e.op(Z.i32_add), e.set(n.y), e.br(0), e.end(), e.end(), Yn([[18, Q.i32], [8, Q.f32]], e.b);
}
function er() {
	let e = new Xn(), t = {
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
	return e.get(n.py), e.get(n.minY), e.f32(.03), e.op(Z.f32_add), e.op(Z.f32_le), e.ifVoid(), e.get(n.vx), e.get(n.vx), e.op(Z.f32_mul), e.get(n.vy), e.get(n.vy), e.op(Z.f32_mul), e.op(Z.f32_add), e.get(n.vz), e.get(n.vz), e.op(Z.f32_mul), e.op(Z.f32_add), e.f32(.25), e.get(n.wx), e.get(n.wx), e.op(Z.f32_mul), e.get(n.wy), e.get(n.wy), e.op(Z.f32_mul), e.op(Z.f32_add), e.get(n.wz), e.get(n.wz), e.op(Z.f32_mul), e.op(Z.f32_add), e.op(Z.f32_mul), e.op(Z.f32_add), e.f32(.045), e.op(Z.f32_lt), e.ifVoid(), e.f32(0), e.set(n.vx), e.f32(0), e.set(n.vy), e.f32(0), e.set(n.vz), e.f32(0), e.set(n.wx), e.f32(0), e.set(n.wy), e.f32(0), e.set(n.wz), e.get(n.addr), e.f32(0), e.storeF32(60), e.elseOp(), e.get(n.awakeCount), e.i32(1), e.op(Z.i32_add), e.set(n.awakeCount), e.end(), e.elseOp(), e.get(n.awakeCount), e.i32(1), e.op(Z.i32_add), e.set(n.awakeCount), e.end(), i(0, n.px), i(4, n.py), i(8, n.pz), i(16, n.qx), i(20, n.qy), i(24, n.qz), i(28, n.qw), i(32, n.vx), i(36, n.vy), i(40, n.vz), i(48, n.wx), i(52, n.wy), i(56, n.wz), e.end(), e.get(n.i), e.i32(1), e.op(Z.i32_add), e.set(n.i), e.br(0), e.end(), e.end(), e.get(n.awakeCount), Yn([[3, Q.i32], [24, Q.f32]], e.b);
}
function tr() {
	let e = qn([
		Jn([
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
		Jn([
			Q.i32,
			Q.i32,
			Q.f32,
			Q.f32,
			Q.f32,
			Q.f32,
			Q.i32
		], [Q.i32]),
		Jn([
			Q.i32,
			Q.i32,
			Q.i32,
			Q.i32,
			Q.i32,
			Q.i32,
			Q.i32,
			Q.f32
		], []),
		Jn([
			Q.i32,
			Q.i32,
			Q.f32,
			Q.f32,
			Q.f32,
			Q.f32,
			Q.f32
		], [Q.i32])
	]), t = qn([
		[0],
		[1],
		[2],
		[3]
	]), n = qn([[
		1,
		...$(192),
		...$(256)
	]]), r = qn([
		[
			...Gn("memory"),
			2,
			0
		],
		[
			...Gn("quatToMat4"),
			0,
			0
		],
		[
			...Gn("findBestFace"),
			0,
			1
		],
		[
			...Gn("bakeVCarveAtlas"),
			0,
			2
		],
		[
			...Gn("stepSwarmBodies"),
			0,
			3
		]
	]), i = qn([
		Zn(),
		Qn(),
		$n(),
		er()
	]), a = [
		0,
		97,
		115,
		109,
		1,
		0,
		0,
		0,
		...Kn(1, e),
		...Kn(3, t),
		...Kn(5, n),
		...Kn(7, r),
		...Kn(10, i)
	];
	return new Uint8Array(a);
}
var nr = 0, rr = 256, ir = 65536, ar = 16, or = 8192, sr = 0xa00000, cr = null;
function lr(e) {
	return e.memory instanceof WebAssembly.Memory && typeof e.quatToMat4 == "function" && typeof e.findBestFace == "function" && typeof e.bakeVCarveAtlas == "function" && typeof e.stepSwarmBodies == "function";
}
function ur() {
	return cr ||= (async () => {
		let e = tr(), t = new ArrayBuffer(e.byteLength);
		new Uint8Array(t).set(e);
		let n = await WebAssembly.compile(t), r = await WebAssembly.instantiate(n);
		if (!lr(r.exports)) throw Error("ORC Dice Foundry WASM kernel exports failed validation.");
		let i = r.exports, a = i.memory, o = new Uint8Array(a.buffer), s = new Float32Array(a.buffer), c = new Float32Array(a.buffer, sr, or * 16);
		return {
			memoryBytes: a.buffer.byteLength,
			swarmBodies: c,
			writeModelMatrix(e, t, n, r, a, o, c, l, u, d = 0) {
				i.quatToMat4(e, t, n, r, a, o, c, l, nr);
				for (let e = 0; e < 16; e++) u[d + e] = s[e];
			},
			findBestFaceIndex(e, t, n, r, a, o, c) {
				return s.set(e, 64), i.findBestFace(t, rr, n, r, a, o, +!!c);
			},
			bakeVCarveAtlas(e, t, n, r, a, s = 2.35) {
				let c = e * t * 4, l = ir, u = l + c, d = u + c, f = d + c, p = f + c;
				return o.set(n, l), o.set(r, u), o.set(a, d), i.bakeVCarveAtlas(e, t, l, u, d, f, p, s), {
					decalRgba: o.slice(f, f + c),
					normalRgba: o.slice(p, p + c)
				};
			},
			stepSwarmBodies(e, t, n, r, a, o) {
				let s = Math.min(e, or);
				return i.stepSwarmBodies(s, sr, t, n, r, a, o);
			}
		};
	})();
}
// src/orc-dice-foundry/shaders/appearEffects.ts
var dr = [
	{
		id: "crystal-condense",
		shaderMode: 0,
		name: "Crystal Condensation",
		shortLabel: "Crystal",
		description: "Faceted crystalline frost-prism sweep condensing glass & gem dice out of refracted light.",
		appearDurationSec: .72,
		disappearDurationSec: .56,
		edgeTintHex: "#bfe6ff"
	},
	{
		id: "ember-forge",
		shaderMode: 1,
		name: "Volcanic Ember Forge",
		shortLabel: "Ember",
		description: "Incandescent magma crust burning from white-hot fissures into cooled volcanic stone & dragon relics.",
		appearDurationSec: .8,
		disappearDurationSec: .62,
		edgeTintHex: "#ff7a1c"
	},
	{
		id: "metallic-cast",
		shaderMode: 2,
		name: "Molten Anvil Cast",
		shortLabel: "Forge Cast",
		description: "Crucible pour-line solidifying white-hot molten metal into forged steel, brass & gilded dice.",
		appearDurationSec: .68,
		disappearDurationSec: .52,
		edgeTintHex: "#ffd17a"
	},
	{
		id: "mercury-coalesce",
		shaderMode: 3,
		name: "Quicksilver Coalesce",
		shortLabel: "Mercury",
		description: "Organic liquid-metal droplets pulling together with mirror-chrome meniscus surface tension.",
		appearDurationSec: .74,
		disappearDurationSec: .58,
		edgeTintHex: "#b9e3ff"
	},
	{
		id: "spectral-mist",
		shaderMode: 4,
		name: "Astral Wisp Phase",
		shortLabel: "Spectral",
		description: "Swirling ethereal mist and constellation motes phasing spectral, shadow & cosmic dice into reality.",
		appearDurationSec: .82,
		disappearDurationSec: .64,
		edgeTintHex: "#c699ff"
	},
	{
		id: "stone-assemble",
		shaderMode: 5,
		name: "Runic Monolith Assemble",
		shortLabel: "Monolith",
		description: "Faceted faces slide inward along their normals and fuse along glowing carved runic seams.",
		appearDurationSec: .76,
		disappearDurationSec: .58,
		edgeTintHex: "#8ce6c2"
	},
	{
		id: "prism-shimmer",
		shaderMode: 6,
		name: "Chromatic Prism Shimmer",
		shortLabel: "Prism",
		description: "Spectral rainbow dispersion wave crystallizing iridescent opal, aurora & stained-glass dice.",
		appearDurationSec: .78,
		disappearDurationSec: .6,
		edgeTintHex: "#f6b8ff"
	},
	{
		id: "cyber-scan",
		shaderMode: 7,
		name: "Holographic Scanline",
		shortLabel: "Cyber Scan",
		description: "Precision laser scan-plane materializing cyber-circuit, storm & arcane lattice dice from wireframe.",
		appearDurationSec: .64,
		disappearDurationSec: .48,
		edgeTintHex: "#5ef2ff"
	}
], fr = {
	"crystal-condense": 0,
	"ember-forge": 1,
	"metallic-cast": 2,
	"mercury-coalesce": 3,
	"spectral-mist": 4,
	"stone-assemble": 5,
	"prism-shimmer": 6,
	"cyber-scan": 7
};
function pr(e) {
	switch (e) {
		case "magma":
		case "dragon-heart":
		case "sauron-eye":
		case "solar-eclipse":
		case "phoenix-feather": return "ember-forge";
		case "gilded":
		case "clockwork":
		case "clockwork-atelier":
		case "aether-boiler":
		case "damascus-steel":
		case "rust":
		case "starforged":
		case "obsidian-gold": return "metallic-cast";
		case "liquid-mercury":
		case "ooze":
		case "venom-vial":
		case "mana-elixir":
		case "abyssal-jelly": return "mercury-coalesce";
		case "spectral":
		case "spectral-dagger":
		case "shadow":
		case "ethereal-wisp":
		case "abyssal":
		case "abyssal-veil":
		case "deep-space":
		case "black-hole":
		case "black-dice":
		case "eldritch-grimoire": return "spectral-mist";
		case "runestone":
		case "bone":
		case "wood":
		case "fungal":
		case "jade-dragon":
		case "blood-marble":
		case "porcelain-cobalt":
		case "biolum-coral":
		case "amber-fossil":
		case "aether-paladin": return "stone-assemble";
		case "opal-prism":
		case "mother-of-pearl":
		case "abalone-shell":
		case "sakura-pearl":
		case "stained-cathedral":
		case "aurora-borealis":
		case "faewild-spore":
		case "sakura-glass": return "prism-shimmer";
		case "cyber-circuit":
		case "mercury-cyber":
		case "storm-core":
		case "spider-web":
		case "noir-cipher": return "cyber-scan";
		default: return "crystal-condense";
	}
}
function mr(e, t = "") {
	return dr[fr[e === "auto" ? pr(t) : e in fr ? e : pr(e)]] ?? dr[0];
}
// src/orc-dice-foundry/shaders/palette.ts
function hr(e, t) {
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
function gr(e, t = {}) {
	let n = _(e.layer), r = t.materialOverride?.surface ?? e.surface, i = t.interiorCoreOverride && t.interiorCoreOverride !== "auto", a = i ? t.interiorCoreOverride : n.mode, o = j[a] ?? 0, s = a === "solid" ? 0 : i && t.glassClarityOverride !== void 0 ? t.glassClarityOverride : n.clarity, c = M[t.labelVfxOverride && t.labelVfxOverride !== "auto" ? t.labelVfxOverride : v(e.layer)] ?? 0, l = te[t.inkFinish ?? "auto"] ?? 0;
	return {
		layerId: N[e.layer] ?? 0,
		archetypeIndex: ee(e.layer),
		tintLinear: ct(e.tint),
		accentLinear: ct(e.accent),
		glowLinear: ct(e.glow),
		numeralColorLinear: ct(e.numeralColor),
		numeralOutlineLinear: ct(e.numeralOutline),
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
function _r(e = o, t = new Float32Array(Ae), n = {}) {
	let r = Math.min(e.length, 64);
	for (let i = 0; i < r; i++) {
		let r = gr(e[i], n), a = i * 24;
		t[a + 0] = r.tintLinear[0], t[a + 1] = r.tintLinear[1], t[a + 2] = r.tintLinear[2], t[a + 3] = r.intensity, t[a + 4] = r.accentLinear[0], t[a + 5] = r.accentLinear[1], t[a + 6] = r.accentLinear[2], t[a + 7] = r.archetypeIndex, t[a + 8] = r.glowLinear[0], t[a + 9] = r.glowLinear[1], t[a + 10] = r.glowLinear[2], t[a + 11] = r.inkFinishId, t[a + 12] = r.numeralColorLinear[0], t[a + 13] = r.numeralColorLinear[1], t[a + 14] = r.numeralColorLinear[2], t[a + 15] = r.interiorModeId, t[a + 16] = r.surface.metalness, t[a + 17] = r.surface.roughness, t[a + 18] = r.surface.clearcoat, t[a + 19] = r.glassClarity, t[a + 20] = r.params[0], t[a + 21] = r.params[1], t[a + 22] = r.labelVfxId, t[a + 23] = r.surface.emissiveStrength;
	}
	return t;
}
// src/orc-dice-foundry/runtime/budget.ts
var vr = {
	maxHeroCost: Ve.maxHeroCost,
	maxHeroInstances: Ve.maxHeroInstances,
	maxTotalInstances: Ve.maxInstancedDice,
	stealLowestPriority: !0
}, yr = class {
	constructor(e = {}) {
		this.stealCount = 0, this.policy = {
			...vr,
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
function br() {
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
var xr = class {
	constructor(e = 256, t = 5e3) {
		this.activeHeroCount = 0, this.activeInstanceCount = 0, this.capacity = Math.max(1, e), this.commands = Array.from({ length: this.capacity }, br), this.instanceCapacity = Math.max(1, t), this.instanceBuffer = new Float32Array(this.instanceCapacity * 12);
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
function Sr(e) {
	let t = Math.imul(e | 0, 747796405) + 0xac564b05 | 0;
	return t = Math.imul(t >>> (t >>> 28) + 4 ^ t, 277803737), t = t >>> 22 ^ t, (t >>> 0) / 4294967296;
}
function Cr(e, t, n) {
	return t + (n - t) * Sr(e);
}
function wr(e, t) {
	let n = -e.x, r = -e.y, i = -e.z, a = e.w, o = 2 * -i, s = 2 * n;
	return t[0] = a * o + (r * s - i * 0), t[1] = 1 + a * 0 + (i * o - n * s), t[2] = a * s + (n * 0 - r * o), t;
}
var Tr = class {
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
			for (let t of e) wr(t.quaternion, t.localGravity);
			return;
		}
		this.visualSeconds = Math.max(0, t.seconds * n);
		let i = Math.exp(-r * 1.65 * n);
		for (let t of e) {
			wr(t.quaternion, t.localGravity);
			let e = .14 + Sr(t.seed ^ 5370206) * .06;
			t.agitation = e + Math.max(0, t.agitation - e) * i, t.sloshPhase = (t.sloshPhase + r * n * (1.35 + Math.min(t.agitation, 1) * 1.05)) % (Math.PI * 200);
		}
	}
}, Er = class extends Error {
	constructor(e) {
		super(e), this.name = "WebGPURequiredError";
	}
}, Dr = 512, Or = 512, kr = 256;
function Ar(e, t) {
	if (t || e.isFallbackAdapter === !0) return !0;
	let n = e.info;
	if (!n) return !1;
	let r = `${n.vendor ?? ""} ${n.architecture ?? ""} ${n.device ?? ""} ${n.description ?? ""}`.toLowerCase();
	return /swiftshader|llvmpipe|softpipe|lavapipe|warp|microsoft basic render|cpu|software/.test(r);
}
async function jr(e, t, n) {
	if (typeof navigator > "u" || !navigator.gpu) throw new Er("WebGPU is required to run ORC Dice Foundry. Please open this app in a WebGPU-enabled browser (Chrome 113+, Edge 113+, Safari 18+, or Firefox Nightly with WebGPU enabled).");
	let r = null, i = !1;
	try {
		r = await navigator.gpu.requestAdapter({ powerPreference: "high-performance" }), r ||= await navigator.gpu.requestAdapter(), r || (r = await navigator.gpu.requestAdapter({ forceFallbackAdapter: !0 }), i = !!r);
	} catch (e) {
		throw new Er(`WebGPU adapter negotiation failed: ${e instanceof Error ? e.message : String(e)}`);
	}
	if (!r) throw new Er("No WebGPU GPU adapter is available on this device or browser session. Enable hardware acceleration or switch to a WebGPU-capable browser.");
	let a = Ar(r, i), o;
	try {
		o = await r.requestDevice();
	} catch (e) {
		throw new Er(`Failed to initialize WebGPU device: ${e instanceof Error ? e.message : String(e)}`);
	}
	let s = navigator.gpu.getPreferredCanvasFormat(), c = a ? 1 : 4, l = o.createBindGroupLayout({ entries: [{
		binding: 0,
		visibility: GPUShaderStage.VERTEX | GPUShaderStage.FRAGMENT,
		buffer: { type: "uniform" }
	}] }), u = o.createBindGroupLayout({ entries: [{
		binding: 0,
		visibility: GPUShaderStage.VERTEX | GPUShaderStage.FRAGMENT,
		buffer: {
			type: "uniform",
			hasDynamicOffset: !0
		}
	}] }), d = o.createBindGroupLayout({ entries: [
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
	] }), f = o.createBindGroupLayout({ entries: [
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
	] }), p = o.createBindGroupLayout({ entries: [{
		binding: 0,
		visibility: GPUShaderStage.VERTEX | GPUShaderStage.FRAGMENT,
		buffer: {
			type: "uniform",
			hasDynamicOffset: !0
		}
	}] }), m = o.createBindGroupLayout({ entries: [{
		binding: 0,
		visibility: GPUShaderStage.VERTEX | GPUShaderStage.FRAGMENT,
		buffer: { type: "uniform" }
	}] }), h = o.createPipelineLayout({ bindGroupLayouts: [
		l,
		u,
		d
	] }), g = {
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
	}, _ = {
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
	}, v = {
		arrayStride: 48,
		stepMode: "instance",
		attributes: [{
			shaderLocation: 5,
			offset: 0,
			format: "float32x4"
		}]
	}, y = {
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
	}, b = {
		arrayStride: 64,
		attributes: [
			{
				shaderLocation: 3,
				offset: 0,
				format: "float32x3"
			},
			{
				shaderLocation: 4,
				offset: 12,
				format: "float32x3"
			},
			{
				shaderLocation: 5,
				offset: 24,
				format: "float32x3"
			},
			{
				shaderLocation: 6,
				offset: 36,
				format: "float32x3"
			},
			{
				shaderLocation: 7,
				offset: 48,
				format: "float32x4"
			}
		]
	}, x = async (e, t, n) => {
		o.pushErrorScope("validation");
		try {
			let r = o.createShaderModule({
				label: e,
				code: t
			}), i = (await r.getCompilationInfo()).messages.find((e) => e.type === "error");
			if (i) return console.warn(`[ORC Foundry WebGPU] ${e} WGSL error (${i.lineNum}:${i.linePos}): ${i.message}`), await o.popErrorScope(), null;
			let a = await o.createRenderPipelineAsync({
				label: e,
				layout: h,
				vertex: {
					module: r,
					entryPoint: "vs_main",
					buffers: [g]
				},
				fragment: {
					module: r,
					entryPoint: "fs_main",
					targets: [{ format: s }]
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
			}), c = await o.popErrorScope();
			return c ? (console.warn(`[ORC Foundry WebGPU] ${e} pipeline validation error: ${c.message}`), null) : a;
		} catch (t) {
			return await o.popErrorScope().catch(() => null), console.warn(`[ORC Foundry WebGPU] ${e} pipeline build failed:`, t), null;
		}
	}, S = o.createShaderModule({
		label: "tray-wgsl",
		code: re
	}), C = o.createShaderModule({
		label: "shadow-wgsl",
		code: ie
	}), w = o.createShaderModule({
		label: "wire-wgsl",
		code: ae
	}), T = o.createShaderModule({
		label: "instanced-dice-wgsl",
		code: Pe
	}), E = o.createShaderModule({
		label: "instanced-shadow-wgsl",
		code: Fe
	}), D = [
		["tray-wgsl", S],
		["shadow-wgsl", C],
		["wire-wgsl", w],
		["instanced-dice-wgsl", T],
		["instanced-shadow-wgsl", E]
	], O = await Promise.all(D.map(([, e]) => e.getCompilationInfo()));
	for (let e = 0; e < O.length; e++) {
		let t = O[e].messages.find((e) => e.type === "error");
		if (t) throw Error(`WebGPU ${D[e][0]} WGSL compile error (${t.lineNum}:${t.linePos}): ${t.message}`);
	}
	let k = async (e) => {
		o.pushErrorScope("validation");
		let [t, n, r, i, a, c] = await Promise.all([
			x("dice-solid-base", me(0, 0, 0, 0, !1), e).then((t) => t ?? x("dice-minimal-fallback", "\nstruct SceneUniforms {\n  viewProj: mat4x4<f32>,\n  cameraPosTime: vec4<f32>,\n  bgExposure: vec4<f32>,\n  trayAnim: vec4<f32>,\n  swarmAppear: vec4<f32>,\n  trayMorph: vec4<f32>,\n};\n\nstruct DieUniforms {\n  model: mat4x4<f32>,\n  tintIntensity: vec4<f32>,\n  accentLayer: vec4<f32>,\n  glowFinish: vec4<f32>,\n  params: vec4<f32>,\n  numColorDepth: vec4<f32>,\n  numOutlineCrit: vec4<f32>,\n  critColorMode: vec4<f32>,\n  surfacePbr: vec4<f32>,\n  interiorCtrl: vec4<f32>,\n  localGravity: vec4<f32>,\n  worldCenterScale: vec4<f32>,\n  sloshOptics: vec4<f32>,\n  appearCtrl: vec4<f32>,\n};\n\n@group(0) @binding(0) var<uniform> scene: SceneUniforms;\n@group(1) @binding(0) var<uniform> die: DieUniforms;\n@group(2) @binding(0) var decalSampler: sampler;\n@group(2) @binding(1) var decalTex: texture_2d<f32>;\n@group(2) @binding(2) var normalTex: texture_2d<f32>;\n\nstruct VertexIn {\n  @location(0) pos: vec3<f32>,\n  @location(1) normal: vec3<f32>,\n  @location(2) uv: vec2<f32>,\n  @location(3) edgeMask: f32,\n  @location(4) tangent: vec4<f32>,\n};\n\nstruct VertexOut {\n  @builtin(position) clipPos: vec4<f32>,\n  @location(0) worldPos: vec3<f32>,\n  @location(1) worldNormal: vec3<f32>,\n  @location(2) worldTangent: vec4<f32>,\n  @location(3) localPos: vec3<f32>,\n  @location(4) localNormal: vec3<f32>,\n  @location(5) uv: vec2<f32>,\n  @location(6) edgeMask: f32,\n};\n\n@vertex\nfn vs_main(v: VertexIn) -> VertexOut {\n  var out: VertexOut;\n  let wp = die.model * vec4<f32>(v.pos, 1.0);\n  out.clipPos = scene.viewProj * wp;\n  out.worldPos = wp.xyz;\n  let m3 = mat3x3<f32>(die.model[0].xyz, die.model[1].xyz, die.model[2].xyz);\n  out.worldNormal = normalize(m3 * v.normal);\n  out.worldTangent = vec4<f32>(normalize(m3 * v.tangent.xyz), v.tangent.w);\n  out.localPos = v.pos;\n  out.localNormal = v.normal;\n  out.uv = v.uv;\n  out.edgeMask = v.edgeMask;\n  return out;\n}\n\n@fragment\nfn fs_main(in: VertexOut) -> @location(0) vec4<f32> {\n  let decal = textureSample(decalTex, decalSampler, in.uv);\n  let nMap = textureSample(normalTex, decalSampler, in.uv).xyz * 2.0 - vec3<f32>(1.0);\n  let V = normalize(scene.cameraPosTime.xyz - in.worldPos);\n  let geoN = normalize(in.worldNormal);\n  let T = normalize(in.worldTangent.xyz - geoN * dot(geoN, in.worldTangent.xyz));\n  let B = cross(geoN, T) * in.worldTangent.w;\n  let faceMask = 1.0 - smoothstep(0.46, 0.52, in.edgeMask);\n  let nScale = 0.85 * die.numColorDepth.a * faceMask;\n  let N = normalize(T * (nMap.x * nScale) + B * (nMap.y * nScale) + geoN * max(nMap.z, 0.1));\n  let numFill = smoothstep(0.18, 0.72, decal.r) * faceMask;\n  let cavityAO = decal.g * faceMask;\n  let baseCol = mix(die.tintIntensity.rgb, die.accentLayer.rgb, in.edgeMask * 0.25);\n  let albedo = mix(baseCol * (1.0 - cavityAO * 0.45), die.numColorDepth.rgb, numFill * 0.92);\n  let keyL = vec3<f32>(0.360041, 0.828095, 0.432049);\n  let NdotL = max(dot(N, keyL), 0.0);\n  let NdotV = max(dot(N, V), 0.001);\n  let H = normalize(V + keyL);\n  let rough = clamp(die.surfacePbr.y, 0.08, 0.96);\n  let metal = clamp(die.surfacePbr.x, 0.0, 1.0);\n  let spec = pow(max(dot(N, H), 0.0), mix(96.0, 8.0, rough)) * mix(1.0, 0.12, rough);\n  let F0 = mix(vec3<f32>(0.04), albedo, metal);\n  let fres = pow(1.0 - NdotV, 4.0);\n  let hemi = mix(vec3<f32>(0.08, 0.09, 0.12), vec3<f32>(0.36, 0.40, 0.48), N.y * 0.5 + 0.5);\n  let lit = albedo * (1.0 - metal * 0.85) * (hemi + vec3<f32>(2.1, 2.0, 1.85) * NdotL * 0.42)\n    + (F0 + (vec3<f32>(1.0) - F0) * fres) * (spec * 1.45 * NdotL + hemi * 0.45)\n    + die.glowFinish.rgb * fres * 0.22 * die.tintIntensity.a;\n  let hdr = lit * scene.bgExposure.w;\n  let mapped = clamp((hdr * (2.51 * hdr + vec3<f32>(0.03))) / (hdr * (2.43 * hdr + vec3<f32>(0.59)) + vec3<f32>(0.14)), vec3<f32>(0.0), vec3<f32>(1.0));\n  return vec4<f32>(pow(mapped, vec3<f32>(1.0 / 2.2)), 1.0);\n}\n", e)),
			o.createRenderPipelineAsync({
				label: "wire-pipeline",
				layout: o.createPipelineLayout({ bindGroupLayouts: [l, u] }),
				vertex: {
					module: w,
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
					module: w,
					entryPoint: "fs_main",
					targets: [{
						format: s,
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
			o.createRenderPipelineAsync({
				label: "tray-pipeline",
				layout: o.createPipelineLayout({ bindGroupLayouts: [l, f] }),
				vertex: {
					module: S,
					entryPoint: "vs_main",
					buffers: [y, b]
				},
				fragment: {
					module: S,
					entryPoint: "fs_main",
					targets: [{ format: s }]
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
			o.createRenderPipelineAsync({
				label: "shadow-pipeline",
				layout: o.createPipelineLayout({ bindGroupLayouts: [l, p] }),
				vertex: {
					module: C,
					entryPoint: "vs_main",
					buffers: [y]
				},
				fragment: {
					module: C,
					entryPoint: "fs_main",
					targets: [{
						format: s,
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
			o.createRenderPipelineAsync({
				label: "instanced-dice-pipeline",
				layout: o.createPipelineLayout({ bindGroupLayouts: [
					l,
					m,
					d
				] }),
				vertex: {
					module: T,
					entryPoint: "vs_main",
					buffers: [g, _]
				},
				fragment: {
					module: T,
					entryPoint: "fs_main",
					targets: [{ format: s }]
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
			o.createRenderPipelineAsync({
				label: "instanced-shadow-pipeline",
				layout: o.createPipelineLayout({ bindGroupLayouts: [l] }),
				vertex: {
					module: E,
					entryPoint: "vs_main",
					buffers: [y, v]
				},
				fragment: {
					module: E,
					entryPoint: "fs_main",
					targets: [{
						format: s,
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
		]), h = await o.popErrorScope();
		return h || !t ? {
			ok: !1,
			error: h?.message ?? "baseSolid pipeline creation failed"
		} : {
			ok: !0,
			baseSolid: t,
			wirePipeline: n,
			trayPipeline: r,
			shadowPipeline: i,
			instancedDicePipeline: a,
			instancedShadowPipeline: c
		};
	}, A = await k(c);
	if (!A.ok && c > 1 && (c = 1, A = await k(1)), !A.ok) throw Error(`WebGPU pipeline initialization failed: ${A.error}`);
	let { baseSolid: ee, wirePipeline: te, trayPipeline: j, shadowPipeline: M, instancedDicePipeline: N, instancedShadowPipeline: ne } = A, F = /* @__PURE__ */ new Map(), ue = /* @__PURE__ */ new Set(), de = 1, I = !1, fe = (e, t) => {
		let n = F.get(e);
		if (n) return n.id;
		let r = de++;
		return F.set(e, {
			pipeline: t,
			id: r
		}), r;
	}, L = fe("s:0", ee), pe = (e, t, n, r, i, a) => {
		I || ue.has(e) || F.has(e) || (ue.add(e), (async () => {
			try {
				let o = null;
				if (i === 0) {
					let [e, t] = ce[r];
					o = await x(`dice-solid-b${r}`, me(0, 0, e, t, !1), c);
				} else if (a) {
					let [e, n] = P[i];
					o = await x(`dice-vol-b${i}-l${t}`, me(e, n, t, t, !1), c);
				} else {
					let [e, t] = P[i];
					o = await x(`dice-vol-b${i}`, me(e, t, 0, 55, !0), c);
				}
				!o && !I && (o = await x(`dice-exact-l${t}-m${n}`, me(n, n, t, t, !1), c)), !o && !I && n > 0 && (o = await x(`dice-surf-only-l${t}`, me(0, 0, t, t, !1), c)), I || fe(e, o ?? ee);
			} finally {
				ue.delete(e);
			}
		})());
	}, he = (e, t) => {
		let n = Math.max(0, Math.min(55, Math.round(e))), r = Math.max(0, Math.min(18, Math.round(t))), i = oe(r);
		if (i === 0) {
			let e = le(n), t = `s:${e}`;
			return F.get(t) || (pe(t, n, 0, e, 0, !1), {
				pipeline: ee,
				id: L
			});
		}
		let a = se.has(n), o = a ? `v:${i}:l:${n}` : `v:${i}`;
		return F.get(o) || (pe(o, n, r, 0, i, a), {
			pipeline: ee,
			id: L
		});
	}, ge = e.getContext("webgpu");
	if (!ge) throw new Er("Failed to acquire WebGPU canvas rendering context.");
	ge.configure({
		device: o,
		format: s,
		alphaMode: "opaque"
	});
	let _e = o.createSampler({
		magFilter: "linear",
		minFilter: "linear",
		addressModeU: "clamp-to-edge",
		addressModeV: "clamp-to-edge"
	}), ve = o.createSampler({
		magFilter: "linear",
		minFilter: "linear",
		addressModeU: "repeat",
		addressModeV: "repeat"
	}), ye = /* @__PURE__ */ new Uint8Array(), be = (e, t, n, r = 0, i) => {
		let a = "BYTES_PER_ELEMENT" in n && typeof n.BYTES_PER_ELEMENT == "number" ? n.BYTES_PER_ELEMENT : 1, s = n.byteOffset + r * a, c = i === void 0 ? Math.max(0, n.byteLength - r * a) : Math.min(i * a, Math.max(0, n.byteLength - r * a));
		c <= 0 || (n.buffer instanceof ArrayBuffer ? o.queue.writeBuffer(e, t, n.buffer, s, c) : (ye.byteLength < c && (ye = new Uint8Array(c)), ye.set(new Uint8Array(n.buffer, s, c), 0), o.queue.writeBuffer(e, t, ye.buffer, 0, c)));
	}, R = (e, t, n) => {
		let r = o.createTexture({
			size: [
				e,
				t,
				1
			],
			format: "rgba8unorm",
			usage: GPUTextureUsage.TEXTURE_BINDING | GPUTextureUsage.COPY_DST
		}), i = n.buffer instanceof ArrayBuffer ? new Uint8Array(n.buffer, n.byteOffset, n.byteLength) : new Uint8Array(n);
		return o.queue.writeTexture({ texture: r }, i, {
			bytesPerRow: e * 4,
			rowsPerImage: t
		}, [
			e,
			t,
			1
		]), r;
	}, xe = (e) => {
		let t = o.createBuffer({
			size: Math.max(16, e.byteLength + 3 & -4),
			usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST
		});
		return be(t, 0, e), t;
	}, Se = (e) => {
		let t = e.morphDeltas ?? new Float32Array(e.vertexCount * 16);
		return xe(t);
	}, Ce = xe(t.feltMesh.vertices), we = xe(t.woodMesh.vertices), Te = xe(t.brassMesh.vertices), Ee = Se(t.feltMesh), De = Se(t.woodMesh), Oe = Se(t.brassMesh), ke = xe(t.shadowDiscMesh.vertices), je = n ? xe(n.feltMesh.vertices) : null, Me = n ? xe(n.woodMesh.vertices) : null, Ie = n ? xe(n.brassMesh.vertices) : null, Le = n ? Se(n.feltMesh) : null, Re = n ? Se(n.woodMesh) : null, ze = n ? Se(n.brassMesh) : null, Be = R(t.feltTexture.width, t.feltTexture.height, t.feltTexture.rgba), Ve = R(t.woodTexture.width, t.woodTexture.height, t.woodTexture.rgba), He = R(1, 1, new Uint8Array([
		255,
		255,
		255,
		255
	])), z = /* @__PURE__ */ new Float32Array(12), Ue = (e, t, n, r, i, a, s, c) => {
		z[0] = t[0], z[1] = t[1], z[2] = t[2], z[3] = n, z[4] = r, z[5] = i, z[6] = a, z[7] = s, z[8] = c[0], z[9] = c[1], z[10] = c[2], z[11] = 1, o.queue.writeBuffer(e, 0, z.buffer, 0, z.byteLength);
	}, We = (e, t, n, r, i, a, s, c) => {
		let l = o.createBuffer({
			size: 48,
			usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST
		});
		return Ue(l, e, t, n, r, 0, i, a), {
			ub: l,
			bg: o.createBindGroup({
				layout: f,
				entries: [
					{
						binding: 0,
						resource: { buffer: l }
					},
					{
						binding: 1,
						resource: c
					},
					{
						binding: 2,
						resource: s.createView()
					}
				]
			})
		};
	}, Ge = $e("royal-velvet"), Ke = ct(Ge.glowHex), qe = We([
		1,
		1,
		1
	], 0, Ge.feltRoughness, 1, 0, Ke, Be, _e), Je = We([
		1,
		1,
		1
	], Ge.frameMetalness, Ge.frameRoughness, 1, 1, Ke, Ve, ve), Ye = We(ct(Ge.metalHex), Ge.metalMetalness, Ge.metalRoughness, 0, 2, Ke, He, _e), Xe = Ge.id, Ze = (e) => {
		let t = $e(e);
		if (t.id === Xe) return;
		Xe = t.id;
		let n = ct(t.glowHex), r = t.patternId === 0, i = r ? [
			1,
			1,
			1
		] : ct(t.feltHex), a = r ? [
			1,
			1,
			1
		] : ct(t.frameHex), o = ct(t.metalHex);
		Ue(qe.ub, i, 0, t.feltRoughness, 1, t.patternId, 0, n), Ue(Je.ub, a, t.frameMetalness, t.frameRoughness, 1, t.patternId, 1, n), Ue(Ye.ub, o, t.metalMetalness, t.metalRoughness, 0, t.patternId, 2, n);
	}, Qe = o.createBuffer({
		size: 144,
		usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST
	}), B = /* @__PURE__ */ new Float32Array(36), et = o.createBindGroup({
		layout: l,
		entries: [{
			binding: 0,
			resource: { buffer: Qe }
		}]
	}), tt = o.createBuffer({
		size: Dr * Or,
		usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST
	}), V = new Float32Array(Dr * Or / 4), nt = o.createBindGroup({
		layout: u,
		entries: [{
			binding: 0,
			resource: {
				buffer: tt,
				size: Or
			}
		}]
	}), rt = o.createBuffer({
		size: Dr * kr,
		usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST
	}), it = new Float32Array(Dr * kr / 4), at = o.createBindGroup({
		layout: p,
		entries: [{
			binding: 0,
			resource: {
				buffer: rt,
				size: kr
			}
		}]
	}), ot = o.createBuffer({
		size: Ae * 4,
		usage: GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST
	}), st = o.createBindGroup({
		layout: m,
		entries: [{
			binding: 0,
			resource: { buffer: ot }
		}]
	}), lt = o.createBuffer({
		size: Ne * 48,
		usage: GPUBufferUsage.VERTEX | GPUBufferUsage.COPY_DST
	}), ut = /* @__PURE__ */ new Int32Array(8), dt = /* @__PURE__ */ new Int32Array(8), ft = new Uint16Array(Dr), pt = new Int32Array(Dr), mt = Array(Dr).fill(null), ht = null, gt = null, H = null, U = null, W = 0, G = 0, K = (e, t) => {
		let n = Math.max(1, e), r = Math.max(1, t);
		(!H || W !== n || G !== r || c !== 1 && !ht) && (ht?.destroy(), H?.destroy(), ht = null, gt = null, W = n, G = r, c > 1 && (ht = o.createTexture({
			size: [
				n,
				r,
				1
			],
			sampleCount: c,
			format: s,
			usage: GPUTextureUsage.RENDER_ATTACHMENT
		}), gt = ht.createView()), H = o.createTexture({
			size: [
				n,
				r,
				1
			],
			sampleCount: c,
			format: "depth24plus",
			usage: GPUTextureUsage.RENDER_ATTACHMENT
		}), U = H.createView());
	}, _t = /* @__PURE__ */ new Map(), q = /* @__PURE__ */ new Map(), vt = 0;
	return {
		kind: "WebGPU",
		zeroToOneDepth: !0,
		isSoftware: a,
		sampleCount: c,
		resize(t, n, r) {
			let i = Math.max(.5, Math.min(r, a ? 1 : 1.75)), o = Math.max(1, Math.floor(t * i)), s = Math.max(1, Math.floor(n * i));
			e.width !== o && (e.width = o), e.height !== s && (e.height = s), K(o, s);
		},
		uploadDieMesh(e, t) {
			let n = _t.get(e);
			n && (n.vb.destroy(), n.wireIb.destroy());
			let r = xe(t.vertices), i = Math.max(4, t.wireIndices.byteLength + 3 & -4), a = o.createBuffer({
				size: i,
				usage: GPUBufferUsage.INDEX | GPUBufferUsage.COPY_DST
			});
			be(a, 0, t.wireIndices), _t.set(e, {
				vb: r,
				vertexCount: t.vertexCount,
				wireIb: a,
				wireCount: t.wireIndices.length
			});
		},
		uploadAtlas(e, t) {
			let n = q.get(e);
			n && (n.decalTex.destroy(), n.normalTex.destroy());
			let r = R(t.width, t.height, t.decalRgba), i = R(t.width, t.height, t.normalRgba), a = o.createBindGroup({
				layout: d,
				entries: [
					{
						binding: 0,
						resource: _e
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
			q.set(e, {
				decalTex: r,
				normalTex: i,
				bg: a
			});
		},
		uploadShaderPalette(e) {
			let t = Math.min(e.length, Ae);
			be(ot, 0, e, 0, t);
		},
		hasMesh: (e) => _t.has(e),
		hasAtlas: (e) => q.has(e),
		isFramePending: () => vt >= (a ? 1 : 2),
		hasPendingShaders: () => ue.size > 0,
		render(r) {
			if (I) return;
			K(e.width, e.height), B.set(r.viewProj, 0), B[16] = r.cameraPos[0], B[17] = r.cameraPos[1], B[18] = r.cameraPos[2], B[19] = r.time, B[20] = .055, B[21] = .058, B[22] = r.qualityTier, B[23] = r.exposure;
			let i = !!(r.showTower && n && je && Me && Ie), a = r.trayReveal ?? 1;
			B[24] = a, B[25] = r.trayFlash ?? 0, B[26] = +!!i, B[27] = 0, B[28] = r.swarmAppear ?? 1, B[29] = r.swarmAppearMode ?? -1, B[30] = 1, B[31] = .35;
			let s = r.trayMorph;
			B[32] = s ? s[0] : 0, B[33] = s ? s[1] : 0, B[34] = s ? s[2] : 0, B[35] = s ? s[3] : 0, o.queue.writeBuffer(Qe, 0, B.buffer, 0, B.byteLength), Ze(r.towerTheme);
			let l = Math.min(r.diceCount ?? r.dice.length, Dr), u = !1;
			for (let e = 0; e < l; e++) {
				let t = r.dice[e], n = e * Or / 4;
				V.set(t.modelMatrix, n), V[n + 16] = t.tint[0], V[n + 17] = t.tint[1], V[n + 18] = t.tint[2], V[n + 19] = t.intensity, V[n + 20] = t.accent[0], V[n + 21] = t.accent[1], V[n + 22] = t.accent[2], V[n + 23] = t.layerId, V[n + 24] = t.glow[0], V[n + 25] = t.glow[1], V[n + 26] = t.glow[2], V[n + 27] = t.inkFinish, V[n + 28] = t.params[0], V[n + 29] = t.params[1], V[n + 30] = t.params[2], V[n + 31] = t.params[3], V[n + 32] = t.numColor[0], V[n + 33] = t.numColor[1], V[n + 34] = t.numColor[2], V[n + 35] = t.numDepth, V[n + 36] = t.numOutline[0], V[n + 37] = t.numOutline[1], V[n + 38] = t.numOutline[2], V[n + 39] = t.critStrength, V[n + 40] = t.critColor[0], V[n + 41] = t.critColor[1], V[n + 42] = t.critColor[2], V[n + 43] = t.critMode, V[n + 44] = t.metalness, V[n + 45] = t.roughness, V[n + 46] = t.clearcoat, V[n + 47] = t.transmission, V[n + 48] = t.interiorMode, V[n + 49] = t.glassClarity, V[n + 50] = t.interiorFill, V[n + 51] = t.agitation, V[n + 52] = t.localGravity[0], V[n + 53] = t.localGravity[1], V[n + 54] = t.localGravity[2], V[n + 55] = t.labelVfxMode, V[n + 56] = t.worldCenter[0], V[n + 57] = t.worldCenter[1], V[n + 58] = t.worldCenter[2], V[n + 59] = t.dieScale, V[n + 60] = t.sloshPhase, V[n + 61] = t.viscosity, V[n + 62] = t.ior, V[n + 63] = t.dieSeed;
				let o = t.appear ?? 1;
				V[n + 64] = o, V[n + 65] = t.appearMode ?? 0, V[n + 66] = t.appearDir ?? 1, V[n + 67] = 0;
				let s = he(t.layerId, t.interiorMode);
				if (ft[e] = e, pt[e] = s.id, mt[e] = s.pipeline, t.wireframe && (u = !0), r.showShadows) {
					let n = e * kr / 4, s = r.showTray || i ? a : 1, c = o * Math.min(1, s * 1.25);
					it[n] = t.shadowX, it[n + 1] = .015, it[n + 2] = t.shadowZ, it[n + 3] = t.shadowScale * (.72 + .28 * o), it[n + 4] = t.shadowAlpha * c, it[n + 8] = t.shadowGlow[0], it[n + 9] = t.shadowGlow[1], it[n + 10] = t.shadowGlow[2], it[n + 11] = t.shadowGlowAlpha * c;
				}
			}
			for (let e = 1; e < l; e++) {
				let t = ft[e], n = pt[t], i = r.dice[t], a = e - 1;
				for (; a >= 0;) {
					let e = ft[a], t = pt[e];
					if (t < n) break;
					if (t === n) {
						let t = r.dice[e];
						if (t.atlasKey < i.atlasKey || t.atlasKey === i.atlasKey && t.meshKey <= i.meshKey) break;
					}
					ft[a + 1] = e, a--;
				}
				ft[a + 1] = t;
			}
			l > 0 && (o.queue.writeBuffer(tt, 0, V.buffer, 0, l * Or), r.showShadows && o.queue.writeBuffer(rt, 0, it.buffer, 0, l * kr));
			let d = r.instancedBatches, f = Math.min(d ? r.instancedBatchCount ?? d.length : 0, ut.length), p = 0;
			for (let e = 0; e < f; e++) {
				let t = d[e], n = Ne - p, r = Math.max(0, Math.min(t.instanceCount, n)), i = p * 48;
				ut[e] = i, dt[e] = r, r > 0 && (be(lt, i, t.instances, 0, r * 12), p += r);
			}
			let m = ge.getCurrentTexture().createView(), h = c > 1 ? {
				view: gt,
				resolveTarget: m,
				clearValue: {
					r: .055,
					g: .058,
					b: .072,
					a: 1
				},
				loadOp: "clear",
				storeOp: "discard"
			} : {
				view: m,
				clearValue: {
					r: .055,
					g: .058,
					b: .072,
					a: 1
				},
				loadOp: "clear",
				storeOp: "store"
			}, g = o.createCommandEncoder(), _ = g.beginRenderPass({
				colorAttachments: [h],
				depthStencilAttachment: {
					view: U,
					depthClearValue: 1,
					depthLoadOp: "clear",
					depthStoreOp: "discard"
				}
			});
			if (_.setBindGroup(0, et), i && a > .002 ? (_.setPipeline(j), _.setBindGroup(1, qe.bg), _.setVertexBuffer(0, je), _.setVertexBuffer(1, Le), _.draw(n.feltMesh.vertexCount), _.setBindGroup(1, Je.bg), _.setVertexBuffer(0, Me), _.setVertexBuffer(1, Re), _.draw(n.woodMesh.vertexCount), _.setBindGroup(1, Ye.bg), _.setVertexBuffer(0, Ie), _.setVertexBuffer(1, ze), _.draw(n.brassMesh.vertexCount)) : r.showTray && a > .002 && (_.setPipeline(j), _.setBindGroup(1, qe.bg), _.setVertexBuffer(0, Ce), _.setVertexBuffer(1, Ee), _.draw(t.feltMesh.vertexCount), _.setBindGroup(1, Je.bg), _.setVertexBuffer(0, we), _.setVertexBuffer(1, De), _.draw(t.woodMesh.vertexCount), _.setBindGroup(1, Ye.bg), _.setVertexBuffer(0, Te), _.setVertexBuffer(1, Oe), _.draw(t.brassMesh.vertexCount)), r.showShadows && l > 0) {
				_.setPipeline(M), _.setVertexBuffer(0, ke);
				for (let e = 0; e < l; e++) {
					let n = r.dice[e];
					(n.appear ?? 1) <= .002 || n.shadowAlpha <= .01 && n.shadowGlowAlpha <= .01 || (_.setBindGroup(1, at, [e * kr]), _.draw(t.shadowDiscMesh.vertexCount));
				}
			}
			if (l > 0) {
				let e = -1, t = "", n = "";
				for (let i = 0; i < l; i++) {
					let a = ft[i], o = r.dice[a];
					if ((o.appear ?? 1) <= .002) continue;
					let s = _t.get(o.meshKey), c = q.get(o.atlasKey);
					if (!s || !c) continue;
					let l = pt[a];
					l !== e && (_.setPipeline(mt[a]), e = l), _.setBindGroup(1, nt, [a * Or]), o.atlasKey !== t && (_.setBindGroup(2, c.bg), t = o.atlasKey), o.meshKey !== n && (_.setVertexBuffer(0, s.vb), n = o.meshKey), _.draw(s.vertexCount);
				}
				if (u) {
					_.setPipeline(te);
					let e = "";
					for (let t = 0; t < l; t++) {
						let n = r.dice[t];
						if (!n.wireframe || (n.appear ?? 1) <= .002) continue;
						let i = _t.get(n.meshKey);
						i && (_.setBindGroup(1, nt, [t * Or]), n.meshKey !== e && (_.setVertexBuffer(0, i.vb), _.setIndexBuffer(i.wireIb, "uint16"), e = n.meshKey), _.drawIndexed(i.wireCount));
					}
				}
			}
			if (f > 0 && p > 0) {
				if (r.showShadows) {
					let e = !1;
					for (let n = 0; n < f; n++) {
						let r = d[n], i = dt[n];
						!r.drawShadows || i <= 0 || (e ||= (_.setPipeline(ne), _.setVertexBuffer(0, ke), !0), _.setVertexBuffer(1, lt, ut[n], i * 48), _.draw(t.shadowDiscMesh.vertexCount, i));
					}
				}
				_.setPipeline(N), _.setBindGroup(1, st);
				let e = "", n = "";
				for (let t = 0; t < f; t++) {
					let r = d[t], i = dt[t];
					if (i <= 0) continue;
					let a = _t.get(r.meshKey), o = q.get(r.atlasKey);
					a && o && (r.atlasKey !== e && (_.setBindGroup(2, o.bg), e = r.atlasKey), r.meshKey !== n && (_.setVertexBuffer(0, a.vb), n = r.meshKey), _.setVertexBuffer(1, lt, ut[t], i * 48), _.draw(a.vertexCount, i));
				}
			}
			_.end(), vt++, o.queue.submit([g.finish()]), o.queue.onSubmittedWorkDone().then(() => {
				vt = Math.max(0, vt - 1);
			}, () => {
				vt = Math.max(0, vt - 1);
			});
		},
		dispose() {
			I = !0, ht?.destroy(), H?.destroy(), Ce.destroy(), we.destroy(), Te.destroy(), Ee.destroy(), De.destroy(), Oe.destroy(), ke.destroy(), je?.destroy(), Me?.destroy(), Ie?.destroy(), Le?.destroy(), Re?.destroy(), ze?.destroy(), Be.destroy(), Ve.destroy(), He.destroy(), qe.ub.destroy(), Je.ub.destroy(), Ye.ub.destroy(), Qe.destroy(), tt.destroy(), rt.destroy(), ot.destroy(), lt.destroy();
			for (let e of _t.values()) e.vb.destroy(), e.wireIb.destroy();
			for (let e of q.values()) e.decalTex.destroy(), e.normalTex.destroy();
			_t.clear(), q.clear(), F.clear(), ue.clear();
		}
	};
}
function Mr(e, t) {
	return `${e}:${t}`;
}
function Nr(e, t, n, r = "numerals", i = "") {
	return i ? `${e}:${t}:${n}:${r}:${i}` : `${e}:${t}:${n}:${r}`;
}
// src/orc-dice-foundry/runtime/realizer.ts
var Pr = 256, Fr = class e {
	constructor(e, t, n = {}) {
		this.packId = Le, this.cpuMeshCache = /* @__PURE__ */ new Map(), this.presetMap = /* @__PURE__ */ new Map(), this.presetIndexMap = /* @__PURE__ */ new Map(), this.paletteBuf = new Float32Array(Ae), this.instances = /* @__PURE__ */ new Map(), this.driver = new Tr(), this.nextSpawnOrder = 1, this.nextAutoId = 1, this.gpu = e, this.wasm = t, this.budget = new yr(n.budgetPolicy);
		let r = this.budget.getPolicy();
		this.pool = new xr(r.maxHeroInstances, r.maxTotalInstances), this.setPalette(n.presets ?? o, n.paletteOptions);
	}
	static async create(t, n = {}) {
		let r = rn(), [i, a] = await Promise.all([ur(), jr(t, r)]);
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
		_r(e, this.paletteBuf, t), this.gpu.uploadShaderPalette(this.paletteBuf);
	}
	ensureDieMesh(e, t = "standard") {
		let n = Mr(e, t);
		if (!this.gpu.hasMesh(n)) {
			let r = this.cpuMeshCache.get(n);
			r || (r = Pt(e, t, 1), this.cpuMeshCache.set(n, r)), this.gpu.uploadDieMesh(n, r);
		}
		return n;
	}
	ensureLowPolyLodMesh(e) {
		let t = `${e}:swarm-lod`;
		if (!this.gpu.hasMesh(t)) {
			let n = this.cpuMeshCache.get(t);
			n || (n = Ft(e, 1), this.cpuMeshCache.set(t, n)), this.gpu.uploadDieMesh(t, n);
		}
		return t;
	}
	ensureAtlas(e, t = "standard", n = "serif", r = "numerals", i = {}) {
		let a = Object.entries(i).filter(([, e]) => e && e.trim().length > 0).sort(([e], [t]) => Number(e) - Number(t)), o = Nr(e, t, n, r, a.length > 0 ? `${e}:${a.map(([e, t]) => `${e}=${t}`).join(",")}` : "");
		if (!this.gpu.hasAtlas(o)) {
			let a = Tn(this.wasm, e, t, n, r, i);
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
		wr(e.quaternion, c);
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
			sloshPhase: Cr(s, 0, Math.PI * 2),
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
			let r = gr(this.presetMap.get(e.presetId) ?? We(e.presetId), {
				materialOverride: e.materialOverride,
				interiorCoreOverride: e.interiorCore,
				glassClarityOverride: e.glassClarity,
				labelVfxOverride: e.labelVfx,
				inkFinish: e.inkFinish
			}), a = e.loadedTargetValue !== void 0 && e.loadedBlendAlpha > 0 ? Rn(e.dieType, e.quaternion, e.loadedTargetValue, e.loadedBlendAlpha) : e.quaternion;
			t.meshKey = this.ensureDieMesh(e.dieType, e.profile), t.atlasKey = this.ensureAtlas(e.dieType, e.profile, e.decalStyle, e.symbolPack, e.faceOverrides), zn(e.position, a, e.scale, t.modelMatrix), t.shadowX = e.position[0], t.shadowZ = e.position[2], t.shadowScale = e.scale * .96, t.shadowAlpha = .45 * Math.max(.1, 1 - Math.max(0, e.position[1] - .6) * .16), t.shadowGlow[0] = r.glowLinear[0], t.shadowGlow[1] = r.glowLinear[1], t.shadowGlow[2] = r.glowLinear[2], t.shadowGlowAlpha = r.interiorModeId > 0 && r.glassClarity > .1 ? .16 : 0, t.tint = r.tintLinear, t.accent = r.accentLinear, t.glow = r.glowLinear, t.intensity = r.intensity, t.layerId = r.layerId, t.inkFinish = r.inkFinishId, t.params[0] = r.params[0], t.params[1] = r.params[1], t.params[2] = r.params[2], t.params[3] = e.edgeSoftness, t.numColor = r.numeralColorLinear, t.numOutline = r.numeralOutlineLinear, t.numDepth = .78, t.critStrength = e.critStrength, t.critColor = e.critColor, t.critMode = e.critMode, t.metalness = r.surface.metalness, t.roughness = r.surface.roughness, t.clearcoat = r.surface.clearcoat, t.transmission = r.surface.transmission, t.interiorMode = r.interiorModeId, t.glassClarity = r.glassClarity, t.interiorFill = e.interiorFill ?? r.interiorFill, t.agitation = e.agitation, t.localGravity = e.localGravity, t.labelVfxMode = r.labelVfxId, t.worldCenter[0] = e.position[0], t.worldCenter[1] = e.position[1], t.worldCenter[2] = e.position[2], t.dieScale = e.scale, t.sloshPhase = e.sloshPhase, t.viscosity = r.viscosity, t.ior = r.ior, t.dieSeed = e.seed % 1e3 * .013 + 1, t.wireframe = e.wireframe;
		}
		let a = r ? [...r] : [];
		for (let [e, t] of i.entries()) {
			let n = this.pool.getActiveInstanceCount();
			for (let e of t) {
				let t = e.loadedTargetValue !== void 0 && e.loadedBlendAlpha > 0 ? Rn(e.dieType, e.quaternion, e.loadedTargetValue, e.loadedBlendAlpha) : e.quaternion, n = this.presetIndexMap.get(e.presetId) ?? 0;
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
		let r = Mr(e, t), i = this.cpuMeshCache.get(r);
		i || (i = Pt(e, t, 1), this.cpuMeshCache.set(r, i));
		let a = gr(We(n));
		return En(i, {
			baseColorRgb: a.tintLinear,
			metallic: a.surface.metalness,
			roughness: a.surface.roughness
		});
	}
	dispose() {
		this.clearAll(), this.gpu.dispose(), this.cpuMeshCache.clear();
	}
};
function Ir(e, t) {
	return Fr.create(e, t);
}
var Lr = class e {
	constructor(e, t, n = {}) {
		this.cpuMeshCache = /* @__PURE__ */ new Map(), this.presetMap = /* @__PURE__ */ new Map(), this.paletteBuf = new Float32Array(Ae), this.pool = new xr(Pr, 1), this.gpu = e, this.wasm = t, this.setPalette(n.presets ?? o, n.paletteOptions);
	}
	static async create(t, n = {}) {
		let r = rn(), [i, a] = await Promise.all([ur(), jr(t, r)]);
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
		_r(e, this.paletteBuf, t), this.gpu.uploadShaderPalette(this.paletteBuf);
	}
	ensureDieMesh(e, t = "standard") {
		let n = Mr(e, t);
		if (!this.gpu.hasMesh(n)) {
			let r = this.cpuMeshCache.get(n);
			r || (r = Pt(e, t, 1), this.cpuMeshCache.set(n, r)), this.gpu.uploadDieMesh(n, r);
		}
		return n;
	}
	ensureLowPolyLodMesh(e) {
		let t = `${e}:swarm-lod`;
		if (!this.gpu.hasMesh(t)) {
			let n = this.cpuMeshCache.get(t);
			n || (n = Ft(e, 1), this.cpuMeshCache.set(t, n)), this.gpu.uploadDieMesh(t, n);
		}
		return t;
	}
	ensureAtlas(e, t = "standard", n = "serif", r = "numerals", i = {}) {
		let a = Object.entries(i).filter(([, e]) => e && e.trim().length > 0).sort(([e], [t]) => Number(e) - Number(t)), o = Nr(e, t, n, r, a.length > 0 ? `${e}:${a.map(([e, t]) => `${e}=${t}`).join(",")}` : "");
		if (!this.gpu.hasAtlas(o)) {
			let a = Tn(this.wasm, e, t, n, r, i);
			this.gpu.uploadAtlas(o, a);
		}
		return o;
	}
	renderPoses(e, t, n) {
		this.pool.beginFrame();
		let r = Math.min(t.length, Pr);
		for (let e = 0; e < r; e++) {
			let n = t[e], r = this.pool.acquireHeroCommand();
			if (!r) break;
			let i = n.profile ?? "standard", a = n.decalStyle ?? "serif", s = n.symbolPack ?? "numerals", c = typeof n.preset == "string" ? this.presetMap.get(n.preset) ?? We(n.preset) : n.preset ?? o[0], l = n.scale ?? 1, u = gr(c, {
				materialOverride: n.materialOverride,
				interiorCoreOverride: n.interiorCore,
				glassClarityOverride: n.glassClarity,
				labelVfxOverride: n.labelVfx,
				inkFinish: n.inkFinish
			}), d = n.loadedTargetValue !== void 0 && (n.loadedBlendAlpha ?? 0) > 0 ? Rn(n.dieType, n.quaternion, n.loadedTargetValue, n.loadedBlendAlpha ?? 1) : n.quaternion;
			r.meshKey = this.ensureDieMesh(n.dieType, i), r.atlasKey = this.ensureAtlas(n.dieType, i, a, s, n.faceOverrides ?? {}), zn(n.position, d, l, r.modelMatrix), r.shadowX = n.position[0], r.shadowZ = n.position[2], r.shadowScale = l * .96, r.shadowAlpha = .45 * Math.max(.1, 1 - Math.max(0, n.position[1] - .6) * .16), r.shadowGlow[0] = u.glowLinear[0], r.shadowGlow[1] = u.glowLinear[1], r.shadowGlow[2] = u.glowLinear[2], r.shadowGlowAlpha = u.interiorModeId > 0 && u.glassClarity > .1 ? .16 : 0, r.tint = u.tintLinear, r.accent = u.accentLinear, r.glow = u.glowLinear, r.intensity = u.intensity, r.layerId = u.layerId, r.inkFinish = u.inkFinishId, r.params[0] = u.params[0], r.params[1] = u.params[1], r.params[2] = u.params[2], r.params[3] = n.edgeSoftness ?? 0, r.numColor = u.numeralColorLinear, r.numOutline = u.numeralOutlineLinear, r.numDepth = .78, r.critStrength = n.critStrength ?? 0, r.critColor = n.critColor ?? [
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
		let r = Mr(e, t), i = this.cpuMeshCache.get(r);
		i || (i = Pt(e, t, 1), this.cpuMeshCache.set(r, i));
		let a = gr(typeof n == "string" ? this.presetMap.get(n) ?? We(n) : n);
		return En(i, {
			baseColorRgb: a.tintLinear,
			metallic: a.surface.metalness,
			roughness: a.surface.roughness
		});
	}
	dispose() {
		this.pool.clear(), this.gpu.dispose(), this.cpuMeshCache.clear();
	}
};
export { fr as APPEAR_EFFECT_INDEX_MAP, Mt as ATLAS_COLS, Nt as ATLAS_ROWS, u as DECAL_STYLES, Ve as DEFAULT_BUDGETS, vr as DEFAULT_BUDGET_POLICY, Wt as DEFAULT_TRAY_MORPH_WEIGHTS, dr as DICE_APPEAR_EFFECTS, Te as DICE_COMPATIBILITY_MAPPINGS, Ce as DICE_ENTRIES, we as DICE_ENTRY_BY_SLUG, ve as DICE_RECIPES, ye as DICE_RECIPE_BY_ID, be as DICE_RECIPE_BY_PRESET_ID, ne as DICE_WGSL, he as DICE_WGSL_MINIMAL, i as DIE_SIDES_MAP, r as DIE_TYPES, ht as DIE_VERTEX_FLOATS, gt as DIE_VERTEX_STRIDE_BYTES, xr as DiceDrawCommandPool, yr as DiceVisualBudgetTracker, Tr as DiceVisualDriver, e as EDiceFamilyFlags, t as EDiceQualityTier, n as EDiceRenderBucket, Be as EXISTING_ORC_ENTRIES, Fr as FoundryDiceRealizer, d as INK_FINISHES, te as INK_FINISH_INDEX_MAP, Pe as INSTANCED_DICE_WGSL, Fe as INSTANCED_SHADOW_WGSL, Me as INSTANCE_STRIDE_BYTES, je as INSTANCE_STRIDE_FLOATS, p as INTERIOR_CORES, j as INTERIOR_MODE_INDEX_MAP, M as LABEL_VFX_INDEX_MAP, m as LABEL_VFX_PRESETS, N as LAYER_INDEX_MAP, De as MAX_PALETTE_ENTRIES, l as MODEL_PROFILES, O as MODULAR_SHADER_ARCHETYPES, Ht as MORPH_DELTA_FLOATS, Ut as MORPH_DELTA_STRIDE_BYTES, c as ORC_CRIT_HIGHLIGHTS, s as ORC_MATERIAL_PRESETS, o as ORC_SHADER_PRESETS, Lr as OrcDiceVisualRenderer, Re as PACKAGE_NAME, ze as PACKAGE_VERSION, Le as PACK_ID, Ae as PALETTE_BUFFER_FLOATS, ke as PALETTE_STRIDE_FLOATS, Oe as PALETTE_STRIDE_VEC4, g as QUICK_FACE_DECALS, ie as SHADOW_WGSL, se as SOLID_ONLY_SURFACE_LAYERS, Bt as STATIC_VERTEX_FLOATS, Vt as STATIC_VERTEX_STRIDE_BYTES, ce as SURFACE_SHADER_BUCKETS, ar as SWARM_BODY_FLOATS, or as SWARM_MAX_CAPACITY, h as SYMBOL_PACKS, f as THROW_STYLES, an as TOWER_DIMS, Ze as TOWER_THEMES, Qe as TOWER_THEME_BY_ID, It as TRAY_INNER_RADIUS, Rt as TRAY_SIDES, zt as TRAY_WALL_ANGLE_OFFSET, Lt as TRAY_WALL_HEIGHT, re as TRAY_WGSL, P as VOLUMETRIC_SHADER_BUCKETS, ae as WIRE_WGSL, Er as WebGPURequiredError, Tn as bakeNumeralAtlasWasm, Rn as blendLoadedDieRotation, Xe as buildDiceManifest, me as buildDiceWgsl, En as buildDieGlbBinary, E as buildOrcDieSpec, kt as buildOrcFaceManifest, mn as buildTowerGeometryBundle, rn as buildTrayGeometryBundle, zn as composeVisualMatrix4, Ln as computeLoadedDieAlignment, wr as computeLocalUpVector, T as computeOrcDieId, _e as computeRecipeVisualCost, Pt as createBeveledDieMeshData, hr as createCustomVisualPreset, br as createEmptyDieDrawCommand, Ir as createFoundryDiceRealizer, jr as createFoundryGpuBackend, Ft as createLowPolySwarmDieMeshData, Nr as dieAtlasKey, Mr as dieMeshKey, pt as extractFrustumPlanes, Ge as filterEntriesByArchetype, Ke as filterEntriesByFamily, Je as filterFeaturedRecipes, qe as filterVolumetricEntries, An as findFaceIndexForValue, D as generateAntigravityPackagingPrompt, ge as generatePortableShaderSnippet, mr as getDiceAppearEffectSpec, He as getEntryBySlug, Fn as getFaceTowardDirection, ur as getFoundryWasmKernel, kn as getLocalUpVectorForFace, Ot as getPolyhedronBlueprint, z as getRecipeById, A as getShaderArchetype, ee as getShaderArchetypeIndex, le as getSurfaceShaderBucket, In as getTopFaceFromQuaternion, $e as getTowerTheme, oe as getVolumetricShaderBucket, ct as hexToLinearRgb, mt as isSphereInFrustum, lt as mat4Invert, et as mat4LookAt, tt as mat4Multiply, B as mat4Perspective, _r as packShaderPaletteBuffer, S as parseDiceNotation, rt as quatFromAxisAngle, it as quatFromEulerXYZ, at as quatFromUnitVectors, nt as quatMultiply, V as quatNormalize, st as quatSlerp, Nn as quaternionForFaceToward, jt as quaternionForFaceUp, jn as quaternionForFaceUpWithYaw, Pn as quaternionForValueToward, Mn as quaternionForValueUp, ft as rayPlaneYIntersect, dt as raySphereIntersect, At as readDieFaceValue, Ue as resolveDiceRecipe, pr as resolveDieAppearEffect, gr as resolveDieVisualAppearance, x as resolveFaceDisplaySymbol, Ee as resolveLegacySlugMapping, _ as resolveShaderInterior, v as resolveShaderLabelVfx, We as resolveShaderPreset, Cr as seededRange, Sr as seededUnit, w as serializeOrcDieFingerprint, ut as unprojectScreenRay, Ye as validateDiceCatalog };

//# sourceMappingURL=index.js.map