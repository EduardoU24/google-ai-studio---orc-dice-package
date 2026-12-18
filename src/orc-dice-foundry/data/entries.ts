/**
 * ORC-compatible IDiceEntry[] catalog for pack `orc-dice-foundry`.
 *
 * Every entry is deliberately namespaced as `dice.surface.<id>` so it never
 * collides with existing `orc-official` slugs, and carries natural localized
 * names and descriptions in all six ORC locales (en, es, de, fr, zh, jp).
 */

import {
  EDiceFamilyFlags,
  type IDiceEntry,
  type ILocalizedText,
  type ResolvedInteriorMode,
} from '../contracts/types';
import { DICE_RECIPES } from './recipes';

interface LocalizedPresetCopy {
  name: ILocalizedText;
  desc: ILocalizedText;
  flags: number;
}

const F = EDiceFamilyFlags;

const LOCALIZED_COPY: Readonly<Record<string, LocalizedPresetCopy>> = {
  'blood-glass': {
    name: { en: 'Blood Glass', es: 'Vidrio Sangriento', de: 'Blutglas', fr: 'Verre de Sang', zh: '血琉璃', jp: 'ブラッドグラス' },
    desc: {
      en: 'Optical glass filled with sloshing ruby blood and rising micro-bubbles.',
      es: 'Vidrio óptico lleno de sangre rubí en movimiento y microburbujas ascendentes.',
      de: 'Klares Glas gefüllt mit schwappendem Rubinblut und feinen Luftblasen.',
      fr: 'Verre optique empli de sang rubis ondoyant et de microbulles montantes.',
      zh: '晶莹剔透的光学玻璃，内蕴流动的红宝石鲜血与升腾气泡。',
      jp: '揺らめく深紅の液体と微細な気泡を封じた透明ガラス。',
    },
    flags: F.Shadow | F.Volumetric,
  },
  crystal: {
    name: { en: 'Cursed Crystal', es: 'Cristal Maldito', de: 'Verfluchter Kristall', fr: 'Cristal Maudit', zh: '诅咒水晶', jp: '呪われし水晶' },
    desc: {
      en: 'Royal amethyst prism enclosing a levitating octahedral heart and runic rings.',
      es: 'Prisma de amatista real con un corazón octaédrico levitante y anillos rúnicos.',
      de: 'Amethystprisma mit schwebendem Oktaederkern und kreisenden Runenringen.',
      fr: 'Prisme d’améthyste royale renfermant un cœur octaédrique et des anneaux runiques.',
      zh: '深邃紫晶棱体，悬浮八面体晶核与环绕符文光环。',
      jp: '浮遊する八面体コアとルーンの環を宿す深紫の水晶。',
    },
    flags: F.Arcane | F.Shadow | F.Volumetric,
  },
  magma: {
    name: { en: 'Magma', es: 'Magma', de: 'Magma', fr: 'Magma', zh: '熔岩', jp: 'マグマ' },
    desc: {
      en: 'Matte volcanic basalt split by deep glowing ember fissures.',
      es: 'Basalto volcánico mate hendido por profundas fisuras de brasas ardientes.',
      de: 'Matter Vulkanbasalt durchzogen von tiefen glühenden Glutrissen.',
      fr: 'Basalte volcanique mat fendu par de profondes crevasses incandescentes.',
      zh: '深色多孔火山玄武岩，裂隙深处透出炽热熔岩微光。',
      jp: '暗い火山玄武岩の深い亀裂から熾火が覗く溶岩ダイス。',
    },
    flags: F.Fire | F.Stone | F.Volumetric,
  },
  runestone: {
    name: { en: 'Runestone', es: 'Piedra Rúnica', de: 'Runenstein', fr: 'Pierre Runique', zh: '符文石', jp: 'ルーンストーン' },
    desc: {
      en: 'Carved temple slate bordered with recessed geometry and glowing cyan runes.',
      es: 'Pizarra de templo tallada con marcos geométricos y runas cian luminosas.',
      de: 'Behauener Tempelschiefer mit vertieften Rahmen und leuchtenden Cyan-Runen.',
      fr: 'Ardoise de temple sculptée ornée de bordures gravées et de runes cyan lumineuses.',
      zh: '神殿雕琢灰石板，饰以凹刻纹框与幽蓝发光符文。',
      jp: '幾何学模様と青白く光るルーンを刻んだ神殿のスレート石。',
    },
    flags: F.Arcane | F.Stone,
  },
  gilded: {
    name: { en: 'Gilded', es: 'Dorado Real', de: 'Vergoldet', fr: 'Dorure Royale', zh: '鎏金', jp: '純金仕上げ' },
    desc: {
      en: 'Solid brushed 24k bullion gold with bronze crevice patina and dark-lacquer numerals.',
      es: 'Oro macizo cepillado de 24 quilates con pátina de bronce y números lacados.',
      de: 'Gebürstetes 24-Karat-Gold mit antiker Bronzepatina und dunklen Lackziffern.',
      fr: 'Or massif brossé 24 carats patiné de bronze avec chiffres laqués sombres.',
      zh: '拉丝24K纯金质感，缝隙点缀古铜包浆与深漆数字。',
      jp: 'サテン仕上げの24金塊に古銅の風合いと黒漆の数字を配したダイス。',
    },
    flags: F.Light | F.Metal,
  },
  clockwork: {
    name: { en: 'Gilded Clockwork', es: 'Relojería Dorada', de: 'Goldenes Uhrwerk', fr: 'Horlogerie Dorée', zh: '鎏金发条', jp: '黄金の時計仕掛け' },
    desc: {
      en: 'Skeleton tourbillon under flat crystal with golden balance wheel and ruby pivot.',
      es: 'Tourbillon esqueletizado bajo cristal plano con volante dorado y pivote de rubí.',
      de: 'Skelett-Tourbillon unter flachem Glas mit goldener Unruh und Rubinlager.',
      fr: 'Tourbillon squelette sous cristal plat avec balancier doré et pivot en rubis.',
      zh: '镂空陀飞轮机芯置于平晶之下，配金色摆轮与红宝石轴心。',
      jp: '平面クリスタル越しに金のテンプとルビー軸受けが動くスケルトン機構。',
    },
    flags: F.Metal | F.Light | F.Volumetric,
  },
  frost: {
    name: { en: 'Frost', es: 'Escarcha', de: 'Frost', fr: 'Givre', zh: '寒霜', jp: 'フロスト' },
    desc: {
      en: 'Glacial ice core with crisp frosted rime edges and cold blue luminescence.',
      es: 'Núcleo de hielo glaciar con bordes escarchados y luminiscencia azul helada.',
      de: 'Gletschereiskern mit bereiften Kanten und kühlem blauem Schimmer.',
      fr: 'Cœur de glace glaciaire aux arêtes givrées et à la lueur bleu polaire.',
      zh: '极地冰川晶核，棱边凝霜并泛出幽冷冰蓝微光。',
      jp: '凍てつく縁と冷たい青の光を宿す氷河のクリスタル。',
    },
    flags: F.Frost | F.Volumetric,
  },
  spectral: {
    name: { en: 'Spectral', es: 'Espectral', de: 'Spektral', fr: 'Spectral', zh: '幽灵', jp: 'スペクトラル' },
    desc: {
      en: 'Translucent ectoplasmic turquoise veil with drifting ethereal wisps.',
      es: 'Velo ectoplasmático turquesa translúcido con volutas etéreas flotantes.',
      de: 'Durchscheinender türkiser Ektoplasmaschleier mit treibenden Geisterschwaden.',
      fr: 'Voile ectoplasmique turquoise translucide parcouru de volutes éthérées.',
      zh: '半透明青绿灵质薄雾，内部飘荡幽幽魂火微缕。',
      jp: '淡い青緑の霊気が揺蕩う半透明のスペクトルダイス。',
    },
    flags: F.Shadow | F.Arcane | F.Volumetric,
  },
  'spectral-dagger': {
    name: { en: 'Spectral Dagger', es: 'Daga Espectral', de: 'Spektralklinge', fr: 'Dague Spectrale', zh: '幽影短刃', jp: '霊刃鋼' },
    desc: {
      en: 'Quenched astral steel etched with Damascus ripples and bright edge sheen.',
      es: 'Acero astral templado con vetas de Damasco y brillo cortante en las aristas.',
      de: 'Gehärteter Astralstahl mit Damastwellen und scharfem Kantenlicht.',
      fr: 'Acier astral trempé gravé d’ondes damassées aux arêtes lumineuses.',
      zh: '淬火星界大马士革钢，刃缘泛起锐利冷冽的灵光。',
      jp: 'ダマスカス波紋と鋭いエッジ光を宿す星界鋼。',
    },
    flags: F.Metal | F.Arcane | F.Volumetric,
  },
  abyssal: {
    name: { en: 'Abyssal Void', es: 'Vacío Abisal', de: 'Abgrundleere', fr: 'Vide Abyssal', zh: '深渊虚空', jp: '深淵の虚空' },
    desc: {
      en: 'Cosmic indigo glass enclosing a rotating 3D constellation of polyhedral star filaments.',
      es: 'Vidrio índigo cósmico que encierra una constelación 3D giratoria de filamentos estelares.',
      de: 'Kosmisch-indigoblaues Glas mit rotierender 3D-Sternenkonstellation im Inneren.',
      fr: 'Verre indigo cosmique renfermant une constellation 3D tournoyante de filaments stellaires.',
      zh: '深邃宇宙靛蓝玻璃，内含旋转的三维多面体星图脉络。',
      jp: '回転する多面体の星座フィラメントを封じた深藍の虚空ガラス。',
    },
    flags: F.Shadow | F.Arcane | F.Volumetric,
  },
  'black-dice': {
    name: { en: 'Black Dice', es: 'Dado Negro', de: 'Schwarzwürfel', fr: 'Dé Noir', zh: '黑曜幽骰', jp: 'ブラックダイス' },
    desc: {
      en: 'Sleek pitch-black obsidian stealth finish with subtle charcoal depth and silver numerals.',
      es: 'Obsidiana negro azabache con sutil profundidad carbón y números plateados.',
      de: 'Tiefschwarzes Obsidian-Finish mit subtiler Tiefe und dezenten Silberziffern.',
      fr: 'Finition obsidienne noir jais au relief subtil et aux chiffres argentés discrets.',
      zh: '深黑隐秘黑曜石质感，泛起低调炭影与冷银数字。',
      jp: '漆黒の黒曜石に控えめな銀数字を刻んだステルス仕上げ。',
    },
    flags: F.Shadow | F.Stone | F.Volumetric,
  },
  shadow: {
    name: { en: 'Shadow', es: 'Sombra', de: 'Schatten', fr: 'Ombre', zh: '暗影', jp: 'シャドウ' },
    desc: {
      en: 'Billowing shadow ink smoke writhing inside smoked glass with drifting ash motes.',
      es: 'Humo de tinta sombría arremolinado en vidrio ahumado con motas de ceniza.',
      de: 'Wogender Schattenrauch in Rauchglas mit treibenden Aschefunken.',
      fr: 'Fumée d’encre ténébreuse tournoyant dans du verre fumé avec des cendres dérivantes.',
      zh: '烟熏玻璃中翻涌盘旋的暗影墨烟与飘零灰烬。',
      jp: 'スモークガラスの奥でうねる暗黒の墨煙と舞い散る灰。',
    },
    flags: F.Shadow | F.Volumetric,
  },
  rust: {
    name: { en: 'Rusted Iron', es: 'Hierro Oxidado', de: 'Rostiges Eisen', fr: 'Fer Rouillé', zh: '锈蚀铁块', jp: '錆びた鉄' },
    desc: {
      en: 'Heavy brushed gunmetal steel contrasted with matte terracotta rust blooms in recesses.',
      es: 'Acero pavonado cepillado en contraste con manchas de óxido terracota mate.',
      de: 'Schwerer gebürsteter Stahl im Kontrast zu matten Rostblüten in den Vertiefungen.',
      fr: 'Acier canon brossé contrastant avec des plaques de rouille terre cuite mate.',
      zh: '厚重枪灰锻钢表面与凹陷处哑光铁锈形成鲜明质感反差。',
      jp: '無骨なガンメタル鋼と窪みに広がる赤錆の質感。',
    },
    flags: F.Metal,
  },
  ooze: {
    name: { en: 'Necrotic Ooze', es: 'Cieno Necrótico', de: 'Nekrotischer Schleim', fr: 'Vase Nécrotique', zh: '死灵黏液', jp: 'ネクロティックウーズ' },
    desc: {
      en: 'Blown glass half-filled with translucent emerald necrotic slime and rising spores.',
      es: 'Vidrio soplado medio lleno de baba necrótica esmeralda y esporas ascendentes.',
      de: 'Mundgeblasenes Glas halb gefüllt mit smaragdgrünem nekrotischem Schleim.',
      fr: 'Verre soufflé à demi rempli de vase nécrotique émeraude et de spores montantes.',
      zh: '吹制玻璃半盛半透明翠绿死灵黏液与翻涌毒孢。',
      jp: '半透明の深緑スライムと胞子が揺れる吹きガラス容器。',
    },
    flags: F.Nature | F.Shadow | F.Volumetric,
  },
  bone: {
    name: { en: 'Antique Bone', es: 'Hueso Antiguo', de: 'Antiker Knochen', fr: 'Os Antique', zh: '古象牙骨', jp: 'アンティークボーン' },
    desc: {
      en: 'Carved bleached skeletal ivory with dark-umber patina and fine stress fractures.',
      es: 'Marfil óseo tallado y blanqueado con pátina oscura y finas grietas antiguas.',
      de: 'Geschnitztes gebleichtes Knochenbein mit dunkler Patina und feinen Haarrissen.',
      fr: 'Ivoire osseux sculpté et blanchi, patiné d’ombre foncée et parcouru de fines fissures.',
      zh: '雕琢泛白古骨，棱缝沉淀暗褐髓垢并带细密风化裂纹。',
      jp: '深褐色の古色と微細なひび割れが刻まれた彫刻骨ダイス。',
    },
    flags: F.Stone | F.Shadow,
  },
  fungal: {
    name: { en: 'Forest Fungal', es: 'Hongo del Bosque', de: 'Waldpilz', fr: 'Fongique Forestier', zh: '幽林蕈苔', jp: '森の菌糸' },
    desc: {
      en: 'Moss-draped dark bark overgrown with glowing turquoise caps and mycelium veins.',
      es: 'Corteza oscura cubierta de musgo, setas turquesa luminosas y venas de micelio.',
      de: 'Moosbewachsene Rinde mit leuchtend türkisen Pilzkappen und Myzeladern.',
      fr: 'Écorce sombre couverte de mousse, de champignons turquoise lumineux et de mycélium.',
      zh: '覆满翠绿绒苔的暗色林木，滋生发光青绿蘑菇与菌丝脉络。',
      jp: '苔むした樹皮に青緑の発光キノコと菌糸が這う森のダイス。',
    },
    flags: F.Nature,
  },
  wood: {
    name: { en: 'Corrupted Wood', es: 'Madera Corrupta', de: 'Verderbtes Holz', fr: 'Bois Corrompu', zh: '腐化古木', jp: '蝕まれし古木' },
    desc: {
      en: 'Seamless charred-oak heartwood rings split by arcane violet blight fissures.',
      es: 'Anillos de roble carbonizado hendidos por fisuras de plaga violeta arcana.',
      de: 'Verkohlte Eichenjahresringe durchzogen von violett glühenden Verderbnisrissen.',
      fr: 'Cernes de chêne calciné fendus par des crevasses violettes de fléau arcanique.',
      zh: '无缝三维焦黑橡木年轮，裂隙间渗出幽紫奥术腐光。',
      jp: '炭化した樫の年輪に紫の魔力枯れが走る古木ダイス。',
    },
    flags: F.Nature | F.Shadow,
  },
  art: {
    name: { en: 'Pack Art (Clean PBR)', es: 'Arte Base (PBR Limpio)', de: 'Basis-PBR', fr: 'Art de Base (PBR Pur)', zh: '标准纯净材质', jp: 'クリーンPBR' },
    desc: {
      en: 'Clean ORC baseline PBR resin finish ready for custom face art and decals.',
      es: 'Acabado base de resina PBR listo para arte personalizado y emblemas.',
      de: 'Klares ORC-Basis-PBR-Harz bereit für eigene Motive und Gravuren.',
      fr: 'Finition résine PBR de base prête pour des motifs et décalcomanies sur mesure.',
      zh: '纯净标准ORC物理树脂基底，适合定制面纹与徽记。',
      jp: 'カスタム模様やデカールに適したクリーンな標準PBRレジン。',
    },
    flags: F.None,
  },
  starforged: {
    name: { en: 'Starforged Nebula', es: 'Nebulosa Estelar', de: 'Sternennebel', fr: 'Nébuleuse Stellaire', zh: '星铸星云', jp: '星雲の鍛造' },
    desc: {
      en: 'Parallax cosmic nebula suspended inside polished astral glass with inlaid gold.',
      es: 'Nebulosa cósmica con paralaje suspendida en vidrio astral con oro incrustado.',
      de: 'Kosmischer Nebel mit Tiefenparallaxe in poliertem Astralglas mit Goldeinlagen.',
      fr: 'Nébuleuse cosmique en parallaxe suspendue dans un verre astral incrusté d’or.',
      zh: '抛光星辰玻璃中悬浮视差深空星云，缀以描金数字。',
      jp: '磨かれた星界ガラスに奥行きある星雲と金象嵌を封じたダイス。',
    },
    flags: F.Arcane | F.Light | F.Volumetric,
  },
  'obsidian-gold': {
    name: { en: 'Kintsugi Obsidian', es: 'Obsidiana Kintsugi', de: 'Kintsugi-Obsidian', fr: 'Obsidienne Kintsugi', zh: '金缮黑曜', jp: '金継ぎ黒曜石' },
    desc: {
      en: 'Volcanic black glass mended with raised liquid-gold kintsugi seams.',
      es: 'Vidrio volcánico negro reparado con vetas elevadas de oro líquido kintsugi.',
      de: 'Schwarzes Vulkanglas geflickt mit erhabenen Kintsugi-Goldnähten.',
      fr: 'Verre volcanique noir réparé par des veines d’or liquide kintsugi en relief.',
      zh: '漆黑火山黑曜石以凸起流动金缮纹路匠心修补。',
      jp: '漆黒の黒曜石を艶やかな金の継ぎ目で修復した金継ぎ意匠。',
    },
    flags: F.Stone | F.Metal | F.Light,
  },
  'opal-prism': {
    name: { en: 'Opal Prism', es: 'Prisma de Ópalo', de: 'Opalprisma', fr: 'Prisme d’Opale', zh: '欧泊棱彩', jp: 'オパールプリズム' },
    desc: {
      en: 'Precious crystal opal with vivid 3D cellular silica play-of-color from every angle.',
      es: 'Ópalo cristalino precioso con destellos celulares multicolores desde todo ángulo.',
      de: 'Edler Kristallopal mit lebhaftem zellulärem Farbenspiel aus jedem Blickwinkel.',
      fr: 'Opale cristalline précieuse aux feux cellulaires irisés visibles sous tout angle.',
      zh: '珍稀澳洲水晶欧泊，任意视角皆呈现灵动游彩火光。',
      jp: 'あらゆる角度から鮮烈な遊色効果が煌めく結晶オパール。',
    },
    flags: F.Light | F.Arcane,
  },
  'liquid-mercury': {
    name: { en: 'Liquid Mercury', es: 'Mercurio Líquido', de: 'Flüssiges Quecksilber', fr: 'Mercure Liquide', zh: '流银水银', jp: '液体水銀' },
    desc: {
      en: 'Mirror-chrome quicksilver with laser-etched obsidian numerals and fluid ripples.',
      es: 'Azogue cromado espejo con números grabados en obsidiana y ondas líquidas.',
      de: 'Spiegelblankes Quecksilber mit dunklen Gravurziffern und fließenden Wellen.',
      fr: 'Vif-argent chromé miroir aux chiffres gravés obsidienne et ondulations fluides.',
      zh: '镜面液态水银泛起柔波，配以深黑激光蚀刻数字。',
      jp: '波打つ鏡面クロームの液体水銀に漆黒の刻印数字。',
    },
    flags: F.Metal,
  },
  'jade-dragon': {
    name: { en: 'Imperial Jade', es: 'Jade Imperial', de: 'Kaiserjade', fr: 'Jade Impérial', zh: '御翠龙玉', jp: '翡翠龍玉' },
    desc: {
      en: 'Carved translucent celadon nephrite jade with misty veins and gilded carving.',
      es: 'Jade nefrita celadón translúcido con vetas brumosas y tallado dorado.',
      de: 'Durchscheinende Seladon-Jade mit wolkigen Adern und vergoldeten Ziffern.',
      fr: 'Jade néphrite céladon translucide veiné de brume et gravé à l’or.',
      zh: '温润青白和田翡翠，玉脉如雾并饰描金精雕。',
      jp: '柔らかな雲脈と金彫りを備えた半透明の翡翠ダイス。',
    },
    flags: F.Nature | F.Stone | F.Volumetric,
  },
  'damascus-steel': {
    name: { en: 'Damascus Forge', es: 'Forja de Damasco', de: 'Damastschmiede', fr: 'Forge de Damas', zh: '大马士革锻钢', jp: 'ダマスカス鍛鋼' },
    desc: {
      en: 'Pattern-welded folded carbon and nickel steel with blued temper bevel sheen.',
      es: 'Acero plegado al carbono y níquel con brillo templado azulado en biseles.',
      de: 'Gefalteter Damaststahl aus Kohlenstoff- und Nickelstahl mit gebläuten Kanten.',
      fr: 'Acier damassé forgé au carbone et nickel aux biseaux bleu-trempé.',
      zh: '折叠锻打碳镍大马士革钢，棱角带回火蓝钢光泽。',
      jp: '折り重ね鍛造の波紋と焼き入れ青光りが映えるダマスカス鋼。',
    },
    flags: F.Metal,
  },
  'biolum-coral': {
    name: { en: 'Abyssal Reef', es: 'Arrecife Abisal', de: 'Tiefseeriff', fr: 'Récif Abyssal', zh: '深海珊瑚', jp: '深海珊瑚礁' },
    desc: {
      en: 'Deep ocean basalt encrusted with pulsing magenta and cyan bioluminescent coral.',
      es: 'Basalto oceánico incrustado de coral bioluminiscente magenta y cian palpitante.',
      de: 'Tiefseebasalt bewachsen mit pulsierenden magenta- und cyanfarbenen Korallen.',
      fr: 'Basalte océanique incrusté de coraux bioluminescents magenta et cyan palpitants.',
      zh: '深海玄武岩覆满脉动洋红与青蓝荧光珊瑚。',
      jp: '深海の玄武岩に鮮やかな発光珊瑚が息づくダイス。',
    },
    flags: F.Nature | F.Volumetric,
  },
  'amber-fossil': {
    name: { en: 'Fossilized Amber', es: 'Ámbar Fosilizado', de: 'Fossiler Bernstein', fr: 'Ambre Fossilisé', zh: '远古琥珀', jp: '化石琥珀' },
    desc: {
      en: 'Warm translucent Baltic amber with suspended ancient organic inclusions.',
      es: 'Ámbar báltico cálido translúcido con antiguas inclusiones orgánicas suspendidas.',
      de: 'Warmer durchscheinender Ostseebernstein mit schwebenden urzeitlichen Einschlüssen.',
      fr: 'Ambre baltique chaud et translucide renfermant d’anciennes inclusions organiques.',
      zh: '温润澄澈波罗的海琥珀，封存远古自然内含物。',
      jp: '温かな透明感と古代の内包物を閉じ込めたバルト琥珀。',
    },
    flags: F.Nature | F.Light | F.Volumetric,
  },
  'porcelain-cobalt': {
    name: { en: 'Porcelain & Cobalt', es: 'Porcelana y Cobalto', de: 'Kobaltporzellan', fr: 'Porcelaine & Cobalt', zh: '青花瓷韵', jp: '染付白磁' },
    desc: {
      en: 'Kiln-fired bone porcelain glazed with cobalt brushwork and fine hairline crackle.',
      es: 'Porcelana fina horneada con pinceladas de cobalto y delicado craquelado.',
      de: 'Gebranntes Knochenporzellan mit Kobaltmalerei und feinem Glasurkrakelee.',
      fr: 'Porcelaine fine émaillée au pinceau bleu cobalt et finement craquelée.',
      zh: '窑烧骨瓷釉面，绘以青花钴蓝笔意与开片冰裂纹。',
      jp: '白磁に呉須の筆致と繊細な貫入を焼き付けた染付意匠。',
    },
    flags: F.Light | F.Stone,
  },
  'cyber-circuit': {
    name: { en: 'Aether Circuit', es: 'Circuito Etéreo', de: 'Ätherschaltkreis', fr: 'Circuit Éthéré', zh: '以太回路', jp: 'エーテル回路' },
    desc: {
      en: 'Machined carbon-titanium housing inlaid with pulsing orthogonal circuit traces.',
      es: 'Carcasa de carbono-titanio mecanizada con pistas de circuito ortogonales pulsantes.',
      de: 'Gefrästes Karbon-Titan-Gehäuse mit pulsierenden orthogonalen Leiterbahnen.',
      fr: 'Boîtier carbone-titane usiné incrusté de pistes de circuit lumineuses pulsantes.',
      zh: '精密碳钛外壳，嵌刻律动发光的正交魔导电路。',
      jp: 'カーボンチタン筐体に脈打つ回路パターンを刻んだ魔導工学ダイス。',
    },
    flags: F.Arcane | F.Metal | F.Storm | F.Volumetric,
  },
  'blood-marble': {
    name: { en: 'Carrara & Crimson', es: 'Carrara y Carmesí', de: 'Carrara & Karmin', fr: 'Carrare & Cramoisi', zh: '绯脉白玉石', jp: '深紅大理石' },
    desc: {
      en: 'Honed ivory Carrara marble streaked with smoky slate and deep burgundy veins.',
      es: 'Mármol de Carrara marfil pulido con vetas gris humo y borgoña profundo.',
      de: 'Geschliffener elfenbeinfarbener Carrara-Marmor mit Schiefer- und Weinrotadern.',
      fr: 'Marbre de Carrare ivoire adouci parcouru de veines ardoise et bordeaux profond.',
      zh: '温润象牙白卡拉拉大理石，交织烟灰与深绯纹理。',
      jp: '象牙色のカラーラ大理石に煙灰と深紅の脈が走る石材。',
    },
    flags: F.Stone,
  },
  'solar-eclipse': {
    name: { en: 'Solar Eclipse', es: 'Eclipse Solar', de: 'Sonnenfinsternis', fr: 'Éclipse Solaire', zh: '日冕蚀影', jp: '皆既日食' },
    desc: {
      en: 'Umbral matte black core encircled by a blazing golden solar-corona rim.',
      es: 'Núcleo negro umbral mate rodeado por un aro ardiente de corona solar dorada.',
      de: 'Tiefschwarzer Kern umgeben von einem glühenden goldenen Sonnenkorona-Rand.',
      fr: 'Cœur noir d’ombre mat ceint d’un halo brûlant de couronne solaire dorée.',
      zh: '哑光本影黑核，外缘环绕炽烈鎏金日冕光环。',
      jp: '漆黒の本影を黄金のコロナ光輪が縁取る日食ダイス。',
    },
    flags: F.Fire | F.Light | F.Shadow | F.Volumetric,
  },
  'sauron-eye': {
    name: { en: 'Eye of Sauron', es: 'Ojo Ardiente', de: 'Flammendes Auge', fr: 'Œil Ardent', zh: '魔君烈瞳', jp: '炎の魔眼' },
    desc: {
      en: 'Charred obsidian housing a lidless 3D burning eye that tracks the viewer.',
      es: 'Obsidiana carbonizada con un ojo ardiente 3D sin párpado que sigue la mirada.',
      de: 'Verkohlter Obsidian mit einem lidlosen brennenden 3D-Auge, das dem Blick folgt.',
      fr: 'Obsidienne calcinée renfermant un œil de feu 3D sans paupière qui suit le regard.',
      zh: '焦黑黑曜石中悬嵌追随视线的三维炽焰竖瞳。',
      jp: '見る者を追う瞼なき立体炎眼を封じた黒曜石ダイス。',
    },
    flags: F.Fire | F.Shadow | F.Volumetric,
  },
  'black-hole': {
    name: { en: 'Singularity', es: 'Singularidad', de: 'Singularität', fr: 'Singularité', zh: '黑洞奇点', jp: '特異点' },
    desc: {
      en: 'Optical prism suspending a 3D event horizon with warped golden accretion disk.',
      es: 'Prisma óptico que suspende un horizonte de sucesos 3D con disco de acreción dorado.',
      de: 'Optisches Prisma mit 3D-Ereignishorizont und gekrümmter goldener Akkretionsscheibe.',
      fr: 'Prisme optique suspendant un horizon des événements 3D et son disque d’accrétion doré.',
      zh: '深空棱镜封存三维黑洞视界与引力弯折金色吸积盘。',
      jp: '重力で歪む黄金の降着円盤と事象の地平面を宿す光学プリズム。',
    },
    flags: F.Shadow | F.Arcane | F.Light | F.Volumetric,
  },
  'storm-core': {
    name: { en: 'Tempest Bottle', es: 'Botella de Tempestad', de: 'Sturmflasche', fr: 'Flacon de Tempête', zh: '瓶中雷暴', jp: '封じられた嵐' },
    desc: {
      en: 'Smoked storm-glass trapping churning dark thunderclouds and violet-white lightning.',
      es: 'Vidrio ahumado de tormenta que atrapa nubarrones oscuros y relámpagos violeta.',
      de: 'Rauchiges Sturmglas mit wirbelnden Gewitterwolken und violett-weißen Blitzen.',
      fr: 'Verre d’orage fumé emprisonnant des nuages tourmentés et des éclairs violet-blanc.',
      zh: '烟灰风暴玻璃封存翻滚雷云与紫白电弧闪光。',
      jp: 'スモークガラスの中で雷雲と紫白の稲妻が渦巻く嵐の瓶。',
    },
    flags: F.Storm | F.Volumetric,
  },
  'dragon-heart': {
    name: { en: 'Dragon Heart', es: 'Corazón de Dragón', de: 'Drachenherz', fr: 'Cœur de Dragon', zh: '真龙之心', jp: '竜の心臓' },
    desc: {
      en: 'Volcanic obsidian glass suspending a living beating 3D fiery dragon heart.',
      es: 'Vidrio de obsidiana volcánica con un corazón de dragón 3D ardiente y palpitante.',
      de: 'Vulkanisches Obsidianglas mit einem schlagenden feurigen 3D-Drachenherz.',
      fr: 'Verre d’obsidienne volcanique renfermant un cœur de dragon 3D brûlant et palpitant.',
      zh: '火山黑曜玻璃中悬跳着脉动熔火动脉的三维龙心。',
      jp: '溶岩の脈を打つ生きた立体竜心を封じた火山黒曜ガラス。',
    },
    flags: F.Fire | F.Volumetric,
  },
  'mana-elixir': {
    name: { en: 'Mana Elixir', es: 'Elixir de Maná', de: 'Mana-Elixier', fr: 'Élixir de Mana', zh: '魔力灵药', jp: 'マナエリクサー' },
    desc: {
      en: 'Low-viscosity sapphire mana potion sloshing briskly inside clear crystal.',
      es: 'Poción de maná zafiro fluida que se agita vivamente dentro de cristal puro.',
      de: 'Dünnflüssiger Saphir-Manatrank, der lebhaft in klarem Kristall schwappt.',
      fr: 'Potion de mana saphir fluide ondoyant vivement dans un cristal limpide.',
      zh: '清澈水晶中轻盈晃动的湛蓝魔力药剂与细密灵泡。',
      jp: '透明結晶の中で軽やかに揺らぐ蒼いマナポーション。',
    },
    flags: F.Arcane | F.Volumetric,
  },
  'venom-vial': {
    name: { en: 'Venom Vial', es: 'Frasco de Veneno', de: 'Giftphiole', fr: 'Fiole de Venin', zh: '剧毒药瓶', jp: '毒液の瓶' },
    desc: {
      en: 'High-viscosity syrupy alchemical venom with heavy slow waves and toxic globules.',
      es: 'Veneno alquímico espeso con olas lentas pesadas y glóbulos tóxicos flotantes.',
      de: 'Zähflüssiges alchemistisches Gift mit trägen Wellen und schwebenden Tropfen.',
      fr: 'Venin alchimique sirupeux aux vagues lentes et lourdes chargées de globules toxiques.',
      zh: '粘稠炼金毒液缓缓翻涌，伴随厚重液面与悬浮毒珠。',
      jp: '重く粘性のある錬金毒液と毒の雫がゆっくり揺れる小瓶。',
    },
    flags: F.Nature | F.Shadow | F.Volumetric,
  },
  'faewild-spore': {
    name: { en: 'Faewild Spore', es: 'Espora Feérica', de: 'Feenwild-Spore', fr: 'Spore Féerique', zh: '妖境灵孢', jp: '妖精界の胞子' },
    desc: {
      en: 'Emerald-teal glass suspending drifting bioluminescent mint spores and tendrils.',
      es: 'Vidrio esmeralda que suspende esporas menta bioluminiscentes y zarcillos etéreos.',
      de: 'Smaragdblaues Glas mit schwebenden biolumineszenten Minzsporen und Ranken.',
      fr: 'Verre émeraude renfermant des spores menthe bioluminescentes et des vrilles lumineuses.',
      zh: '翠青玻璃中悬浮闪烁薄荷荧光的妖境孢子与纤丝。',
      jp: '翠緑のガラスに発光ミント胞子と光の蔓が漂う妖精ダイス。',
    },
    flags: F.Nature | F.Arcane | F.Volumetric,
  },
  'spider-web': {
    name: { en: 'Widow Silk', es: 'Seda de Viuda', de: 'Witwenseide', fr: 'Soie de Veuve', zh: '寡妇银丝', jp: '黒後家の銀糸' },
    desc: {
      en: 'Midnight obsidian glass suspending crisp 3D silver spiderweb strands and dewdrops.',
      es: 'Vidrio obsidiana nocturno con finas hebras de telaraña plateada 3D y gotas de rocío.',
      de: 'Mitternachtsglas mit feinen silbernen 3D-Spinnenfäden und glitzernden Tautropfen.',
      fr: 'Verre obsidienne nocturne suspendant une toile d’araignée 3D argentée et sa rosée.',
      zh: '午夜黑曜玻璃内悬织精致三维银色蛛网与晶莹露珠。',
      jp: '漆黒ガラスの中に繊細な立体銀糸の蜘蛛の巣と露を封じたダイス。',
    },
    flags: F.Shadow | F.Volumetric,
  },
  'clockwork-atelier': {
    name: { en: 'Clockwork Atelier', es: 'Atelier de Relojería', de: 'Uhrmacher-Atelier', fr: 'Atelier Horloger', zh: '精工钟表坊', jp: '時計工房' },
    desc: {
      en: 'Openworked skeleton tourbillon with dual-depth rose-gold and brass gear trains.',
      es: 'Tourbillon abierto con trenes de engranajes de oro rosa y latón a doble profundidad.',
      de: 'Offenes Skelett-Tourbillon mit zweilagigem Rotgold- und Messingräderwerk.',
      fr: 'Tourbillon ajouré à double profondeur d’engrenages en or rose et laiton.',
      zh: '双层景深玫瑰金与黄铜啮合齿轮组，配午夜蓝玑镂表盘。',
      jp: '二重深度のローズゴールドと真鍮歯車が噛み合う高級時計機構。',
    },
    flags: F.Metal | F.Light | F.Volumetric,
  },
  'abyssal-veil': {
    name: { en: 'Abyssal Veil', es: 'Velo Abisal', de: 'Abgrundschleier', fr: 'Voile Abyssal', zh: '深渊轻纱', jp: '深淵のヴェール' },
    desc: {
      en: 'Refined subtle Abyssal Void variant with whisper-thin silver-violet star filaments.',
      es: 'Variante sutil del Vacío Abisal con finísimos filamentos estelares plata-violeta.',
      de: 'Feinere Variante der Abgrundleere mit hauchdünnen silber-violetten Sternfäden.',
      fr: 'Variante subtile du Vide Abyssal aux filaments stellaires argent-violet très fins.',
      zh: '深渊虚空雅致变体，银紫星丝纤细柔和且读数清晰。',
      jp: '銀紫の極細星座フィラメントが静かに瞬く深淵の繊細版。',
    },
    flags: F.Shadow | F.Arcane | F.Volumetric,
  },
  'mercury-cyber': {
    name: { en: 'Neon Quicksilver', es: 'Azogue Neón', de: 'Neon-Quecksilber', fr: 'Vif-Argent Néon', zh: '霓虹流银', jp: 'ネオン水銀' },
    desc: {
      en: 'Mirror-chrome liquid mercury paired with glowing electric ice-cyan carved numerals.',
      es: 'Mercurio líquido espejo combinado con números tallados en cian eléctrico brillante.',
      de: 'Spiegelndes Quecksilber kombiniert mit elektrisch leuchtenden eisblauen Ziffern.',
      fr: 'Mercure liquide chromé miroir rehaussé de chiffres gravés cyan électrique.',
      zh: '镜面流银融合电光冰蓝发光蚀刻数字，科幻感十足。',
      jp: '鏡面の液体水銀に電光シアンの発光数字を組み合わせた変種。',
    },
    flags: F.Metal | F.Storm,
  },
  'widow-crimson': {
    name: { en: 'Widow Silk: Blood Sigil', es: 'Seda de Viuda: Sello Sangre', de: 'Witwenseide: Blutsiegel', fr: 'Soie de Veuve : Sceau Sang', zh: '寡妇银丝·赤印', jp: '黒後家の銀糸・紅印' },
    desc: {
      en: 'Widow Silk variant pairing the 3D silver web with glowing blood-crimson numerals.',
      es: 'Variante de Seda de Viuda que une la telaraña plateada 3D con números carmesí ardientes.',
      de: 'Variante der Witwenseide mit silbernem 3D-Netz und glühend blutroten Ziffern.',
      fr: 'Variante de Soie de Veuve associant la toile argentée 3D à des chiffres cramoisis ardents.',
      zh: '寡妇银丝绯红变体，三维银网搭配灼亮血红沙漏数字。',
      jp: '立体の銀蜘蛛の巣に灼熱の深紅数字を合わせた特別変種。',
    },
    flags: F.Shadow | F.Fire | F.Volumetric,
  },
  'deep-space': {
    name: { en: 'Deep Space Stardust', es: 'Polvo Estelar Profundo', de: 'Tiefraum-Sternenstaub', fr: 'Poussière d’Étoiles', zh: '深空星尘', jp: '深宇宙スターダスト' },
    desc: {
      en: 'Multi-depth cosmic void with violet-teal galactic dust lanes and golden stardust.',
      es: 'Vacío cósmico profundo con franjas galácticas violeta-turquesa y polvo estelar dorado.',
      de: 'Tiefenräumliche Kosmosleere mit violett-türkisen Galaxienbändern und Goldstaub.',
      fr: 'Vide cosmique profond traversé de nuées galactiques violet-sarcelle et de poussière d’or.',
      zh: '多景深浩瀚深空，紫青星系尘带与流金星屑璀璨闪烁。',
      jp: '紫青の銀河塵と黄金の星屑が奥深く煌めく深宇宙ガラス。',
    },
    flags: F.Arcane | F.Shadow | F.Light | F.Volumetric,
  },
  'sakura-glass': {
    name: { en: 'Sakura Blossom', es: 'Flor de Cerezo', de: 'Kirschblüte', fr: 'Fleur de Cerisier', zh: '落樱水晶', jp: '桜花ガラス' },
    desc: {
      en: 'Clear rose-quartz glass suspending tumbling 3D cherry-blossom petals and gold pollen.',
      es: 'Vidrio cuarzo rosa claro con pétalos de cerezo 3D flotantes y polen dorado.',
      de: 'Klares Rosenquarzglas mit schwebenden 3D-Kirschblütenblättern und Goldpollen.',
      fr: 'Verre quartz rose limpide renfermant des pétales de cerisier 3D et du pollen doré.',
      zh: '澄澈粉晶玻璃内悬浮轻舞的三维樱花花瓣与点点金粉。',
      jp: '淡紅の水晶ガラスに舞う立体桜花びらと金色の花粉。',
    },
    flags: F.Nature | F.Light | F.Volumetric,
  },
  'aurora-borealis': {
    name: { en: 'Aurora Borealis', es: 'Aurora Boreal', de: 'Nordlicht', fr: 'Aurore Boréale', zh: '北极极光', jp: 'オーロラ' },
    desc: {
      en: 'Arctic night-sky crystal encapsulating undulating 3D emerald and violet aurora curtains.',
      es: 'Cristal nocturno ártico que encapsula cortinas ondulantes de aurora esmeralda y violeta.',
      de: 'Arktischer Nachtkristall mit wogenden smaragdgrünen und violetten Nordlichtschleiern.',
      fr: 'Cristal nocturne arctique renfermant des voiles ondulants d’aurore émeraude et violette.',
      zh: '极夜水晶中流转着三维翡翠、青蓝与紫罗兰极光帷幕。',
      jp: '極夜の結晶に揺らめく翠と紫の立体オーロラカーテン。',
    },
    flags: F.Frost | F.Light | F.Storm | F.Volumetric,
  },
  'phoenix-feather': {
    name: { en: 'Phoenix Plume', es: 'Pluma de Fénix', de: 'Phönixfeder', fr: 'Plume de Phénix', zh: '凤凰火羽', jp: '不死鳥の羽根' },
    desc: {
      en: 'Smoked amber crystal suspending a swaying luminous golden-scarlet 3D flame feather.',
      es: 'Cristal ámbar ahumado que suspende una pluma de fuego 3D dorada y escarlata.',
      de: 'Rauchiger Bernsteinkristall mit einer schwebenden gold-scharlachroten 3D-Flammenfeder.',
      fr: 'Cristal ambré fumé suspendant une plume de flamme 3D or et écarlate ondoyante.',
      zh: '烟琥珀水晶中轻曳着流光赤金三维凤凰火羽与余烬。',
      jp: '燻し琥珀の中に揺れる金紅の不死鳥の炎羽と舞う火の粉。',
    },
    flags: F.Fire | F.Light | F.Volumetric,
  },
  'abyssal-jelly': {
    name: { en: 'Abyssal Jellyfish', es: 'Medusa Abisal', de: 'Tiefseequalle', fr: 'Méduse Abyssale', zh: '深海萤母', jp: '深海クラゲ' },
    desc: {
      en: 'Midnight-ocean glass enclosing a pulsing bioluminescent cyan-magenta jellyfish.',
      es: 'Vidrio marino nocturno con una medusa bioluminiscente cian y magenta palpitante.',
      de: 'Tiefseeglas mit einer pulsierenden biolumineszenten Cyan-Magenta-Qualle.',
      fr: 'Verre d’océan nocturne renfermant une méduse bioluminescente cyan et magenta.',
      zh: '午夜深海玻璃中游弋着脉动青紫荧光触须的水母。',
      jp: '漆黒の海ガラスに青紫の発光クラゲが脈打つ幻想ダイス。',
    },
    flags: F.Nature | F.Arcane | F.Volumetric,
  },
  'stained-cathedral': {
    name: { en: 'Cathedral Glass', es: 'Vitral de Catedral', de: 'Kathedralglas', fr: 'Vitrail de Cathédrale', zh: '圣堂彩窗', jp: '大聖堂ステンドグラス' },
    desc: {
      en: 'Forged lead-came stained glass holding sunlit ruby, sapphire, emerald, and gold panes.',
      es: 'Vitral emplomado forjado con paneles luminosos de rubí, zafiro, esmeralda y oro.',
      de: 'Bleigefasstes Buntglas mit leuchtenden Rubin-, Saphir-, Smaragd- und Goldfeldern.',
      fr: 'Vitrail serti de plomb aux verres rubis, saphir, émeraude et or baignés de soleil.',
      zh: '锻造铅框镶嵌红蓝绿金瑰丽圣堂彩绘宝石玻璃。',
      jp: '鉛枠に紅・蒼・翠・金の宝石ガラスを嵌めた大聖堂のステンドグラス。',
    },
    flags: F.Light | F.Metal,
  },
  'eldritch-grimoire': {
    name: { en: 'Eldritch Grimoire', es: 'Grimorio Arcano', de: 'Eldritch-Grimoire', fr: 'Grimoire Indicible', zh: '古神魔典', jp: '邪神の魔導書' },
    desc: {
      en: 'Cursed obsidian seams pulsing with crimson-violet eldritch sigils and swirling abyssal miasma.',
      es: 'Obsidiana maldita recorrida por sigilos carmesí-violeta y miasma abisal arremolinado.',
      de: 'Verfluchte Obsidianrisse mit pulsierenden karminroten Sigillen und wirbelndem Abgrundnebel.',
      fr: 'Obsidienne maudite parcourue de sceaux pourpres pulsants et de miasmes abyssaux.',
      zh: '诅咒黑曜裂隙涌动暗红古神秘纹，内蕴翻涌深渊黑雾。',
      jp: '呪われた黒曜の裂け目に深紅の禁忌紋が脈打ち深淵の霧が渦巻く。',
    },
    flags: F.Shadow | F.Arcane | F.Volumetric,
  },
  'noir-cipher': {
    name: { en: 'Noir Cipher', es: 'Cifrado Noir', de: 'Noir-Chiffre', fr: 'Chiffre Noir', zh: '暗夜密纹', jp: 'ノワール暗号' },
    desc: {
      en: 'Rain-slick brushed gunmetal titanium etched with amber detective cipher traces and crimson edge glints.',
      es: 'Titanio gris cañón mojado por la lluvia con trazos ámbar de cifrado y destellos carmesí.',
      de: 'Regennasses gebürstetes Gunmetal-Titan mit bernsteinfarbenen Chiffre-Linien und kühlem Glanz.',
      fr: 'Titane gris canon luisant de pluie, gravé de lignes chiffrées ambre aux reflets cramoisis.',
      zh: '雨夜拉丝枪灰钛金，蚀刻琥珀侦探密纹与暗红微芒。',
      jp: '雨に濡れたガンメタルチタンに琥珀の暗号線と紅の縁光が走る。',
    },
    flags: F.Metal | F.Shadow,
  },
  'aether-paladin': {
    name: { en: 'Elven Sanctum', es: 'Santuario Élfico', de: 'Elfenheiligtum', fr: 'Sanctuaire Elfique', zh: '精灵圣殿', jp: 'エルフの聖域' },
    desc: {
      en: 'Carved pale moonstone inlaid with emerald-gold elven filigree and a radiant starlight arcane core.',
      es: 'Piedra lunar tallada con filigrana élfica en esmeralda y oro y un núcleo estelar radiante.',
      de: 'Behauener Mondstein mit smaragdgoldener Elfenfiligranarbeit und strahlendem Sternenkern.',
      fr: 'Pierre de lune sculptée incrustée de filigranes émeraude et or au cœur stellaire rayonnant.',
      zh: '雕琢月光白玉镶嵌翡翠鎏金精灵纹饰，内含星辉奥术晶核。',
      jp: '月長石の彫刻に翠金のエルフ細工と星光の魔力核を宿す聖域ダイス。',
    },
    flags: F.Light | F.Arcane | F.Stone | F.Volumetric,
  },
  'aether-boiler': {
    name: { en: 'Aether Boiler', es: 'Caldera de Éter', de: 'Ätherkessel', fr: 'Chaudière d’Éther', zh: '以太锅炉', jp: 'エーテル機関' },
    desc: {
      en: 'Riveted burnished brass and copper boiler hull revealing glowing furnace-lit clockwork gears.',
      es: 'Casco remachado de latón y cobre bruñido que revela engranajes iluminados por el horno.',
      de: 'Genietetes Messing- und Kupferkesselgehäuse mit glühendem Uhrwerk im Ofenlicht.',
      fr: 'Coque rivetée en laiton et cuivre bruni dévoilant des rouages embrasés par la fournaise.',
      zh: '铆接古铜与黄铜蒸汽锅炉壳体，透出熔炉暖光照耀的发条齿轮。',
      jp: 'リベット留めの真鍮と銅の機関殻に炉火で輝く歯車機構を内蔵。',
    },
    flags: F.Metal | F.Fire | F.Volumetric,
  },
  'ethereal-wisp': {
    name: { en: 'Ethereal', es: 'Etéreo', de: 'Ätherisch', fr: 'Éthéré', zh: '空灵幽雾', jp: 'エーテリアル' },
    desc: {
      en: 'Billowing indigo-silver spirit smoke writhing inside smoked glass with drifting astral motes and an eclipse rim.',
      es: 'Humo espiritual índigo-plata arremolinado en vidrio ahumado con motas astrales y halo eclipse.',
      de: 'Wogender indigosilberner Geisterrauch in Rauchglas mit schwebenden Astralpartikeln und Finsternisrand.',
      fr: 'Fumée spirituelle indigo-argent tournoyant dans un verre fumé aux poussières astrales et halo d’éclipse.',
      zh: '烟晶中翻涌靛蓝银辉灵雾，点缀星尘微粒与日蚀流光边缘。',
      jp: '燻しガラスの中で藍銀の霊煙が揺らめき星屑と蝕の縁光が輝く。',
    },
    flags: F.Arcane | F.Shadow | F.Light | F.Volumetric,
  },
  'mother-of-pearl': {
    name: { en: 'Mother of Pearl', es: 'Nácar Perlado', de: 'Perlmutt', fr: 'Nacre de Perle', zh: '瑰丽贝母', jp: 'マザーオブパール' },
    desc: {
      en: 'Warm ivory-blush nacre shell with flowing lamellar bands, pastel rose-aqua-gold iridescence, and rose-gold numerals.',
      es: 'Concha de nácar marfil rosado con bandas iridiscentes pastel rosa-agua-oro y números en oro rosa.',
      de: 'Warmes elfenbein-roséfarbenes Perlmutt mit fließenden Bändern, Pastell-Irisieren und Roségold-Ziffern.',
      fr: 'Nacre ivoire-rosé aux ondes nacrées irisées pastel rose-aqua-or et chiffres en or rose.',
      zh: '温润象牙粉白贝母，流转柔粉青金珠光虹彩与玫瑰金雕字。',
      jp: '淡い象牙と薔薇色の真珠層にパステル虹彩とローズゴールド数字が映える。',
    },
    flags: F.Light | F.Nature,
  },
  'abalone-shell': {
    name: { en: 'Abalone Shell', es: 'Concha de Abulón', de: 'Abalone-Muschel', fr: 'Coquille d’Ormeau', zh: '孔雀鲍鱼贝', jp: 'アバロンシェル' },
    desc: {
      en: 'Polished Paua abalone shell with dark organic growth veins framing vivid peacock-teal, violet, and magenta iridescence.',
      es: 'Concha Paua pulida con vetas oscuras que enmarcan ondas iridiscentes turquesa pavo real, violeta y magenta.',
      de: 'Polierte Paua-Abalone mit dunklen Wachstumslinien und leuchtendem Pfauen-Türkis, Violett und Magenta.',
      fr: 'Ormeau Paua poli aux veines sombres encadrant des reflets paon sarcelle, violet et magenta éclatants.',
      zh: '抛光新西兰孔雀鲍鱼贝，深色生长纹映衬孔雀青、皇紫与洋红炫彩。',
      jp: '磨かれたパウア貝の縞模様に孔雀青・紫・マゼンタの極彩虹光が渦巻く。',
    },
    flags: F.Light | F.Nature | F.Arcane,
  },
  'sakura-pearl': {
    name: { en: 'Rose Quartz Pearl', es: 'Perla Cuarzo Rosa', de: 'Rosenquarz-Perle', fr: 'Perle Quartz Rose', zh: '星砂粉晶珠', jp: 'ローズクォーツパール' },
    desc: {
      en: 'Translucent pastel blush-pink and lilac fairy-pearl crystal with gossamer rainbow holographic sheen and diamond dust.',
      es: 'Cristal perla rosa pastel y lila translúcido con brillo holográfico arcoíris y destellos de polvo de diamante.',
      de: 'Durchscheinender pastellrosafarbener und fliederfarbener Feenperlen-Kristall mit holografischem Regenbogen-Schimmer.',
      fr: 'Cristal perle rose pastel et lilas translucide au reflet holographique arc-en-ciel et poussière de diamant.',
      zh: '通透樱粉淡紫仙女珠晶，流淌梦幻彩虹幻彩光晕与香槟碎钻微闪。',
      jp: '透き通る桜ピンクと藤色の真珠結晶に虹色ホログラムと星屑が煌めく。',
    },
    flags: F.Light | F.Arcane | F.Volumetric,
  },
};

function makeCueNote(archetype: string, interiorMode: ResolvedInteriorMode): string {
  if (interiorMode === 'solid') {
    return `Original procedural WGSL PBR surface (${archetype} archetype, solid pass).`;
  }
  return `Original procedural WGSL PBR + volumetric interior (${archetype} archetype, core: ${interiorMode}).`;
}

export const DICE_ENTRIES: readonly IDiceEntry[] = DICE_RECIPES.map((recipe) => {
  const copy = LOCALIZED_COPY[recipe.presetId];
  if (!copy) {
    throw new Error(`Missing localized entry copy for preset "${recipe.presetId}"`);
  }
  const priority = recipe.featured ? 80 : recipe.category === 'orc-official' ? 65 : 50;
  return {
    slug: `dice.${recipe.id}`,
    pack: 'orc-dice-foundry',
    recipeId: recipe.id,
    presetId: recipe.presetId,
    layer: recipe.layer,
    category: recipe.category,
    name: copy.name,
    desc: copy.desc,
    contents: makeCueNote(recipe.archetype, recipe.interiorMode),
    archetype: recipe.archetype,
    interiorMode: recipe.interiorMode,
    labelVfx: recipe.labelVfx,
    cost: recipe.cost,
    priority,
    preload: recipe.featured || recipe.category === 'orc-official',
    flags: copy.flags,
    recommendedSound: recipe.recommendedSound,
  };
});

export const DICE_ENTRY_BY_SLUG: ReadonlyMap<string, IDiceEntry> = new Map(
  DICE_ENTRIES.map((e) => [e.slug, e]),
);
