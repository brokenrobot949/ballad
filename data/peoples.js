// The nine peoples. base: the two builds to choose from. size: how tall the paper figure stands (1 = human).
// tones: skin, scale or hide colors. over: extra bits drawn over the hair (ears, horns, tusks) in the skin color, or as drawn if plain.
// gift: the one thing each people brings to the game. How gifts work is in js/engine/battle.js, under the same ids.
const SKIN = ['#ffd9bd', '#f2b58f', '#d99a6c', '#b87748', '#8c5631', '#5e3820'];
export const PEOPLES = {
  human: { name: 'Human', size: 1, base: ['base/human_female', 'base/human_male'], tones: SKIN, hair: true,
    gift: ['Resourceful', 'You start each chapter with Inspiration.'],
    bard: '“Human. There. I do get some of it right.”' },
  dwarf: { name: 'Dwarf', size: 0.86, base: ['base/dwarf_female', 'base/dwarf_male'], tones: SKIN, hair: true, beard: 'beard/long_white',
    gift: ['Tough as Stone', '2 more Hit Points at every level.'],
    bard: '“A dwarf? The song has a whole verse about towering over the enemy. I’ll… look at that verse.”' },
  elf: { name: 'Elf', size: 1.02, base: ['base/elf_female', 'base/elf_male'], tones: ['#ffe6d2', '#f2c3a0', '#cf9a70', '#a06a45', '#6f4a34', '#a9b3cc'], hair: true, over: ['own/ears'],
    gift: ['Quick as Light', 'Advantage when you roll to go first.'],
    bard: '“An elf. That explains the nine verses about trees.”' },
  halfling: { name: 'Halfling', size: 0.82, base: ['base/halfling_female', 'base/halfling_male'], tones: SKIN, hair: true,
    gift: ['Lucky', 'When you roll a 1 on the d20, roll it again.'],
    bard: '“A halfling. So where it says ‘the giant fell’… no. No, that’s better, actually.”' },
  gnome: { name: 'Gnome', size: 0.8, base: ['base/gnome_female', 'base/gnome_male'], tones: SKIN, hair: true, over: ['own/ears-small'],
    gift: ['Cunning', 'Advantage on Lore, Insight, Persuasion, Deception and Intimidation.'],
    bard: '“A gnome! Seven feet tall, I’ve been singing. For thirty years.”' },
  goliath: { name: 'Goliath', size: 1.2, base: ['base/ogre_female', 'base/ogre_male'], tones: ['#b9b6b0', '#97938f', '#a8886c', '#7d6a5c', '#6f7a86', '#55504c'], hair: true,
    gift: ['Stone’s Endurance', 'Once a fight, the first hit you take is cut by 1d12.'],
    bard: '“A goliath. Well, somebody had to fit the statue.”' },
  dragonborn: { name: 'Dragonborn', size: 1.08, base: ['base/draconian_gray_female', 'base/draconian_gray_male'], tones: ['#d9a92e', '#c23a2a', '#2f8a45', '#3f6fc4', '#8a8f98', '#e4e9ee', '#4a4650', '#b06a34'], hair: false, over: ['draconic_head/draconic_head_white'],
    gift: ['Dragon’s Breath', 'Once a fight, breathe fire: 2d6 damage, and the foe burns.'],
    bard: '“A dragonborn. And nobody thought to mention the *scales*?”' },
  orc: { name: 'Orc', size: 1.06, base: ['base/orc_female', 'base/orc_male'], tones: ['#8fae5a', '#6b8f4a', '#4f7350', '#9a9a62', '#8a8f86', '#b08a62'], hair: true, plain: ['own/tusks'],
    gift: ['Relentless', 'Once a fight, when you’d drop to 0 Hit Points, you have 1 instead.'],
    bard: '“An orc. My grandmother always said so. We told her to hush.”' },
  tiefling: { name: 'Tiefling', size: 1, base: ['base/demonspawn_red_female', 'base/demonspawn_red_male'], tones: ['#c8433c', '#e07a6a', '#8e4f9e', '#5b62b4', '#7f8fa8', '#6b3a4c'], hair: true, plain: ['own/horns'],
    gift: ['Hellish Rebuke', 'The first time you’re hit in a fight, whoever did it takes 1d10 fire damage.'],
    bard: '“A tiefling. The temple isn’t going to like that. Keep talking.”' },
};
export const HAIR = {      // styles; any of them can be any color
  none: null, short: 'hair/short_white', cropped: 'hair/boromir', tidy: 'hair/brown_1', loose: 'hair/aragorn', shaggy: 'hair/pj', long: 'hair/long_white', straight: 'hair/arwen', elven: 'hair/elf_white',
  swept: 'hair/fem_white', ponytail: 'hair/ponytail_yellow', knot: 'hair/knot_red', bunches: 'hair/pigtails_brown', braids: 'hair/pigtail_red', crest: 'hair/tengu_comb',
};
export const HAIR_COLORS = ['#2c2622', '#5b3a22', '#8a5427', '#c96a2a', '#c23a28', '#e6bf55', '#f3ead2', '#a7a9ad', '#4d7fb5', '#5a9a5c', '#a45aa8'];
export const BEARDS = { none: null, short: 'beard/short_white', long: 'beard/long_white', mustache: 'beard/pj' };
export const CLOAKS = { none: null, red: 'cloak/red', blue: 'cloak/blue', green: 'cloak/green', white: 'cloak/white', gray: 'cloak/gray', black: 'cloak/black', brown: 'cloak/brown', yellow: 'cloak/yellow', purple: 'cloak/magenta', teal: 'cloak/cyan' };
export const CLOAK_COLORS = { red: '#a3222a', blue: '#23309a', green: '#1f7a2c', white: '#e6e6e2', gray: '#7c7f83', black: '#34343a', brown: '#5a4a1c', yellow: '#b9a532', purple: '#8a1f86', teal: '#1f8f92' };

// What the song says, and what's on the statue. It's wrong about nearly everything.
export const LEGEND = ['cloak/red', 'base/human_male', 'legs/leg_armor_1', 'boots/middle_gray', 'body/plate', 'hair/short_yellow', 'head/crown_gold_1', 'hand_left/shield_kite_3', 'hand_right/great_sword'];
// Everybody else, dressed from the same box.
export const CAST = {
  marlo: ['base/human_male', 'legs/pants_short_brown', 'boots/middle_brown_3', 'body/merry', 'beard/long_white', 'head/feather_green', 'hand_right/misc/horn'],
  patron1: ['base/dwarf_male', 'legs/pants_brown', 'body/leather_heavy', 'beard/long_red', 'hair/short_red', 'hand_right/misc/bottle'],
  patron2: ['cloak/brown', 'base/human_female', 'body/dress_green', 'hair/pigtails_brown'],
  goblin: ['monster/goblin_new'], pockets: ['monster/goblin_new'],
  friend: ['cloak/gray', 'base/human_male', 'legs/leg_armor_1', 'boots/middle_gray', 'body/chainmail', 'hair/long_white', 'hand_right/staff_mage'],          // only ever seen as a burn in the shape of somebody
  bram: [['base/human_male', '#d99a6c'], 'legs/pants_brown', 'boots/middle_brown_3', 'body/sam', ['beard/short_white', '#c96a2a'], 'head/cap_black_1', 'hand_right/misc/lantern'],
  posy: [['base/human_female', '#b87748'], ['body/dress_white', '#e8c65a'], ['hair/pigtails_brown', '#2c2622']],
  kettle: ['cloak/ratskin', ['base/gnome_male', '#f2b58f'], 'legs/pants_black', 'boots/middle_purple', 'body/robe_misfortune', ['beard/pj', '#5b3a22'], 'head/turban_purple'],
  mayor: [['base/human_female', '#8c5631'], 'body/robe_purple', ['hair/fem_white', '#e4e0d8'], 'head/feather_white'],
  folk1: [['base/dwarf_male', '#d99a6c'], 'legs/pants_brown', 'body/leather_heavy', ['beard/long_white', '#8a5427']], folk2: ['cloak/brown', ['base/human_female', '#f2b58f'], 'body/dress_green', ['hair/pigtails_brown', '#c96a2a']], folk3: [['base/orc_male', '#8fae5a'], 'legs/pants_black', 'body/jacket_2', 'head/straw'],
  folk4: [['base/halfling_female', '#5e3820'], 'body/skirt_onep_grey', ['hair/knot_red', '#2c2622']], folk5: [['base/elf_male', '#cf9a70'], 'legs/pants_blue', 'body/shirt_vest', ['hair/long_white', '#e6bf55']], folk6: [['base/demonspawn_red_female', '#8e4f9e'], ['body/dress_white', '#b8443a'], ['hair/arwen', '#2c2622'], 'own/horns'],
  rider: ['cloak/red', ['base/human_male', '#8c5631'], 'legs/pants_black', 'boots/middle_brown_3', 'body/jacket_2', ['hair/short_yellow', '#2c2622'], 'head/feather_red', 'hand_right/misc/horn'],
  moth: [['monster/animals/ghost_moth_new', '#8d86a8']], snuffer: ['monster/demons/shadow_demon', 'own/snuffer'], dark: ['monster/demons/shadow_fiend_new'],
  // Chapter Two
  peddler: ['cloak/brown', ['base/human_female', '#d99a6c'], ['body/dress_white', '#3f6fc4'], ['hair/knot_red', '#8a5427'], 'head/straw'],
  troll: ['monster/troll', 'own/daisies'], hound: ['monster/animals/hound'], dog: ['monster/animals/jackal_new', 'own/dog-crown'],
  captain: ['cloak/blue', ['base/human_female', '#a06a45'], 'legs/leg_armor_1', 'boots/middle_gray', 'body/plate_and_cloth', ['hair/short_yellow', '#2c2622'], 'hand_right/lance'],
  tallow: [['base/halfling_male', '#ffd9bd'], 'legs/pants_black', 'boots/middle_brown', 'body/shirt_vest', ['hair/short_white', '#5b3a22'], ['beard/pj', '#5b3a22'], 'hand_right/misc/light_yellow'],
  flitch: [['base/dwarf_female', '#8c5631'], 'body/robe_black', ['hair/fem_white', '#a7a9ad'], 'hand_left/misc/book_white'],
  nib: [['base/halfling_male', '#8c5631'], 'legs/pants_black', 'boots/middle_brown', 'body/coat_black', 'head/cap_black_1'],
  nine1: ['cloak/red', ['base/human_male', '#f2b58f'], 'legs/leg_armor_1', 'boots/middle_gray', 'body/plate', 'beard/long_white', 'head/crown_gold_2'],
  nine2: ['cloak/red', ['base/dwarf_male', '#d99a6c'], 'legs/pants_brown', 'body/leather_heavy', ['beard/long_white', '#2c2622'], 'head/crown_gold_1'], nine3: ['cloak/yellow', ['base/orc_female', '#8fae5a'], ['body/dress_white', '#d9b65c'], ['hair/pigtail_red', '#2c2622'], 'head/crown_gold_1', 'own/tusks'],
  nine4: ['cloak/red', ['base/elf_male', '#a06a45'], 'legs/leg_armor_1', ['hair/long_white', '#e6bf55'], 'head/crown_gold_3'], nine5: ['cloak/red', ['base/elf_male', '#a06a45'], 'legs/pants_blue', 'body/plate', ['hair/long_white', '#e6bf55'], 'head/crown_gold_3'], nine6: [['base/gnome_male', '#ffd9bd'], 'body/robe_yellow', 'beard/short_white', 'head/crown_gold_1'],
  nine7: ['cloak/blue', ['base/halfling_female', '#b87748'], 'body/shirt_vest', 'legs/pants_brown', ['hair/pigtails_brown', '#c96a2a'], 'head/crown_gold_2'], nine8: ['cloak/red', ['base/human_female', '#8c5631'], 'legs/pants_darkgreen', 'body/chainmail', ['hair/fem_white', '#2c2622'], 'head/crown_gold_1'],
  tam: [['base/human_male', '#ffd9bd'], 'body/robe_white', ['hair/pj', '#d9622a'], 'own/mitten'], bed1: [['base/human_female', '#8c5631'], ['body/dress_white', '#c9d2dc'], ['hair/long_white', '#2c2622']], bed2: [['base/dwarf_male', '#f2b58f'], ['body/dress_white', '#c9d2dc'], ['beard/long_white', '#c96a2a']], bed3: [['base/orc_male', '#8fae5a'], ['body/dress_white', '#c9d2dc'], 'own/tusks'],
  dorrie: ['cloak/red', ['base/human_female', '#b87748'], 'legs/leg_armor_1', 'boots/middle_gray', 'body/plate', ['hair/fem_white', '#b9bbc0'], 'hand_left/shield_kite_3'], aldous: ['cloak/red', 'base/human_male', 'legs/leg_armor_1', 'boots/middle_gray', 'body/plate', 'hair/short_yellow', 'own/chin', 'head/crown_gold_1', 'hand_left/shield_kite_3', 'hand_right/great_sword'],
  cutter: ['cloak/black', ['base/human_male', '#3a3448'], 'legs/pants_black', 'boots/middle_gray', ['body/coat_black', '#3d3654'], 'head/hat_black', 'own/eyes', 'own/scissors'],
  // Chapter Three. People from the Evening Court have never been out in the sun, and look it.
  coachman: ['cloak/black', ['base/human_male', '#cdbfe0'], 'legs/pants_black', 'boots/middle_gray', ['body/coat_black', '#5a4a78'], 'own/muffler', 'own/spectacles', 'head/hat_black'],
  steed: [['monster/animals/ghost_moth_new', '#e4e2f6']], snail: ['monster/animals/giant_snail'], bear: [['monster/animals/grizzly_bear', '#a8764a']],
  knight: ['monster/holy/paladin'], latch: ['monster/unique/iron_giant', 'own/bow-tie'],
  gloam: ['cloak/black', ['base/elf_female', '#d9cfe8'], 'body/arwen', ['hair/fem_white', '#8a84b4'], 'own/spectacles', 'own/crown-moon'],
  gardener: [['base/dwarf_female', '#c4b9dc'], ['body/dress_white', '#6a8a78'], ['hair/knot_red', '#e4e0ee'], 'head/straw'],
  inky: [['base/halfling_female', '#d5c8e6'], ['body/dress_white', '#4a4668'], ['hair/pigtails_brown', '#2a2440'], 'own/saucepan'],
  cook: [['base/human_male', '#cbbede'], 'legs/pants_black', 'body/shirt_white_3', ['beard/pj', '#3a3050'], 'head/taiso_white', 'own/ladle'],
  clock: [['base/gnome_male', '#d9cfe8'], 'legs/pants_black', 'boots/middle_brown', ['body/coat_black', '#5a4a3a'], ['beard/long_white', '#e4e0ee']],
  guest1: [['base/elf_male', '#c4b9dc'], 'legs/pants_black', 'boots/middle_gray', 'body/vanhel_1', ['hair/long_white', '#4a4270']], guest2: [['base/human_female', '#d9cfe8'], ['body/dress_white', '#5a7ab0'], ['hair/fem_white', '#e4e0ee']],
  guest3: [['base/dwarf_male', '#cbbede'], 'legs/pants_black', ['body/coat_black', '#6a4a78'], ['beard/long_white', '#8a80a8']], guest4: ['cloak/magenta', ['base/orc_female', '#a9b4c0'], ['body/dress_white', '#8a5a88'], ['hair/pigtail_red', '#2a2440'], 'own/tusks'],
  // The Last Shore
  ferry: [['base/human_male', '#c98a5e'], 'legs/pants_black', 'boots/middle_brown_3', ['body/shirt_white_3', '#c9c2b0'], ['beard/short_white', '#d9d4c8'], 'own/hull', 'head/cap_black_1'],
  crab: ['monster/animals/fire_crab', 'own/cottage'], crabBare: [['monster/animals/fire_crab', '#e9a08a']], crabBoat: ['monster/animals/fire_crab', 'own/boat-hat'],
  whelk: [['base/halfling_female', '#f2b58f'], ['body/dress_white', '#c98ab0'], ['hair/knot_red', '#d9d4dc']],
  skipper: [['base/dwarf_female', '#a06a45'], 'legs/pants_brown', 'boots/middle_brown_3', ['body/coat_black', '#d9a52a'], ['hair/pigtails_brown', '#c96a2a'], 'own/souwester'],
  nessa: ['monster/mermaid_water'], post: ['monster/undead/missing_ghost', 'own/post'],
  wrecker: ['cloak/black', ['base/human_male', '#d99a6c'], 'legs/pants_black', 'boots/middle_brown_3', ['body/jacket_2', '#5a6a5a'], ['beard/pj', '#2c2622'], 'head/bandana_ybrown', 'hand_right/misc/lantern'],
  keeper: ['cloak/yellow', ['base/human_male', '#d9a888'], 'legs/pants_black', 'boots/middle_brown_3', ['body/coat_black', '#d9a52a'], 'gloves/glove_brown', ['hair/long_white', '#eeeae2'], 'own/muffler', 'own/souwester', 'own/mop'],
  old: ['cloak/gray', ['base/human_male', '#d9a888'], 'legs/pants_brown', 'boots/middle_brown_3', ['body/shirt_check', '#6a8aa0'], 'gloves/glove_brown', ['hair/long_white', '#eeeae2']],
  maud: [['monster/aquatic/kraken_head_old', '#9a74a4'], 'own/maud-eyes'],
  // A Thousand Steps
  jory: ['cloak/yellow', ['base/human_male', '#f2c8a4'], ['own/jug-ears', '#f2c8a4'], ['legs/leg_armor_1', '#d9b04a'], 'boots/middle_gray', ['body/plate', '#e0b84e'], ['hair/short_yellow', '#8a5427']],
  joryVest: [['base/human_male', '#f2c8a4'], ['own/jug-ears', '#f2c8a4'], 'legs/pants_brown', 'boots/middle_gray', ['body/shirt_white_3', '#f0e8d8'], ['hair/short_yellow', '#8a5427']],
  marrow: [['base/human_male', '#d99a6c'], 'legs/pants_black', 'boots/middle_brown', ['body/coat_black', '#7a4a6a'], ['beard/pj', '#2c2622'], 'head/turban_brown'],
  relics: ['own/spare-hand', ['monster/undead/skeletons/skeleton_humanoid_large_old', '#efe4c8'], 'own/tags'], biscuit: ['monster/animals/jackal_new'],
  dunnock: [['base/human_male', '#e0a080'], 'legs/pants_brown', 'boots/middle_brown_3', ['body/coat_black', '#6a7a4a'], ['beard/short_white', '#8a5427'], 'head/cap_black_1', 'own/goose-held'], goose: ['own/goose'], goat: ['own/goat'], badger: ['own/badger'], thumb: ['own/thumb'],
  ambrose: ['cloak/gray', ['base/human_female', '#e8b898'], ['body/dress_white', '#7a5a92'], ['hair/knot_red', '#ece8ee'], 'own/bonnet'],
  twins: [['base/halfling_female', '#c98a5e'], ['body/dress_white', '#c8403a'], ['hair/pigtails_brown', '#2c2622'], 'own/mitten'], twin2: [['base/halfling_female', '#c98a5e'], ['body/dress_white', '#3a6ab8'], ['hair/pigtails_brown', '#2c2622']],
  mason: [['base/human_female', '#8c5631'], 'legs/pants_brown', 'boots/middle_brown_3', ['body/leather_heavy', '#a89a88'], ['hair/knot_red', '#8a8078'], 'own/mallet'],
  tally: [['base/elf_male', '#e8c0a0'], 'legs/pants_black', 'boots/middle_brown', ['body/shirt_vest', '#5a7a8a'], ['hair/short_white', '#8a7a6a'], 'own/spectacles', 'hand_left/misc/book_white'],
  orrin: ['cloak/yellow', ['base/human_female', '#d9a888'], ['legs/leg_armor_1', '#d9b04a'], 'boots/middle_gray', ['body/plate', '#e0b84e'], ['hair/fem_white', '#dcdce4'], 'own/broom'],
  plinth: [['base/gnome_male', '#f2c8a8'], ['body/robe_brown', '#8a6a4a'], ['beard/long_white', '#f4f0ea'], 'own/duster'], monk: [['base/human_male', '#c98a5e'], ['body/robe_brown', '#7a5a40']],
  pane: ['own/pane'], paneLess: ['own/pane-less'], paneLeast: ['own/pane-least'], sheep: [['monster/animals/sheep', '#fbf6ea']],
  // The Dragon's Stair. Everybody in Underfoot's a kobold
  cob: ['monster/kobold_old', 'own/official'], snib: ['monster/kobold_new', 'own/snib', 'own/ruff'], nan: ['monster/big_kobold_old', 'own/kerchief'], purl: [['monster/kobold_new', '#c9a9b4'], 'own/knitting'],
  mould: ['monster/kobold_demonologist', 'own/half-moons', 'own/volume'], tumble: [['monster/kobold_old', '#b9a68e'], 'own/nightcap', 'own/baby'], wat: [['monster/big_kobold_new', '#b0b48a'], 'own/crook'], dot: ['monster/kobold_new', 'own/mister-flat'],
  kob1: ['monster/kobold_new'], kob2: ['monster/big_kobold_new'], kob3: [['monster/kobold_old', '#a9b9a0']], yak: ['monster/animals/yak_new'],
  harriet: ['cloak/green', ['base/human_female', '#eec4a4'], 'legs/leg_armor_1', 'boots/middle_gray', ['body/crystal_plate', '#d9deea'], ['hair/fem_white', '#dfe2ea'], 'own/gorget', 'hand_right/lance'],
  suit: ['own/costume'], suitLess: ['own/costume-less'], suitLeast: ['own/costume-least'], ingle: ['monster/dragons/dragon'],
  // Aldermark
  peebles: [['base/human_female', '#eec4a4'], 'legs/pants_black', 'boots/middle_brown_3', ['body/coat_black', '#4a5c96'], ['hair/pigtails_brown', '#c96a2a'], 'own/helmet'],
  boot: [['base/dwarf_male', '#e8a884'], 'legs/pants_black', 'boots/middle_brown_3', ['body/coat_black', '#3f5088'], ['beard/short_white', '#8a5a34'], 'own/stripes', 'own/helmet'],
  ada: [['base/human_female', '#c98a5e'], 'legs/pants_brown', 'boots/middle_brown_3', ['body/coat_black', '#6a7a52'], ['hair/fem_white', '#8a5a3a'], 'own/scarf', 'own/lamp-pole'],
  lou: ['cloak/black', ['base/human_male', '#e8b898'], 'legs/pants_black', 'boots/middle_gray', ['body/shirt_white_3', '#4a4660'], 'head/ninja_black', 'own/purr'],
  batch: [['base/human_male', '#e8a884'], 'legs/pants_brown', 'boots/middle_brown_3', ['body/robe_white', '#f4ead8'], ['beard/short_white', '#b8763a'], 'head/taiso_white', 'own/loaf'],
  chip: [['base/dwarf_male', '#d9a888'], 'legs/pants_brown', 'boots/middle_brown_3', ['body/leather_heavy', '#a89a88'], ['beard/long_white', '#cfc8bc'], 'head/cap_blue', 'own/slab', 'own/chisel'],
  lark: [['base/human_female', '#f0c8b0'], ['body/dress_white', '#c87a9a'], ['hair/knot_red', '#e8e4ea'], 'own/mittens'], finch: [['base/human_male', '#e0b090'], 'legs/pants_black', 'boots/middle_brown', ['body/coat_black', '#4a7a6a'], ['beard/short_white', '#e8e4dc'], ['hair/short_white', '#e8e4dc'], 'own/spectacles'],
  pip: [['base/halfling_male', '#b87748'], 'legs/pants_short_brown', 'boots/middle_brown', ['body/shirt_check', '#c8503a'], ['hair/pj', '#2c2622'], 'own/stick'], pipHands: [['base/halfling_male', '#b87748'], 'legs/pants_short_brown', 'boots/middle_brown', ['body/shirt_check', '#c8503a'], ['hair/pj', '#2c2622'], 'own/mittens'],
  perch: ['cloak/magenta', ['base/dwarf_female', '#e8b898'], ['body/dress_white', '#8a9a5a'], ['hair/knot_red', '#b0a8a4'], 'own/spectacles', 'own/eggs'], hen: ['own/hen'],
  penny: [['base/elf_male', '#ead4c0'], 'legs/pants_black', 'boots/middle_gray', ['body/coat_black', '#4a4658'], ['hair/short_white', '#a8a2a0'], 'own/spectacles', 'own/ledger'],
  tib: ['cloak/magenta', ['base/halfling_female', '#f0ccb4'], ['body/dress_white', '#a884c8'], ['hair/fem_white', '#f8f6f4'], 'own/tib-crown'], tibDuck: ['cloak/magenta', ['base/halfling_female', '#f0ccb4'], ['body/dress_white', '#a884c8'], ['hair/fem_white', '#f8f6f4'], 'own/tib-crown', 'own/duck'],
  tibSmall: [['base/halfling_female', '#f0ccb4'], ['body/dress_white', '#f4efe4'], ['hair/pigtails_brown', '#c9883a'], 'own/duck'],
  bramWig: [['base/human_male', '#d99a6c'], 'legs/pants_brown', 'boots/middle_brown_3', 'body/sam', ['beard/short_white', '#c96a2a'], 'own/wig', 'hand_right/misc/lantern'], bramMop: [['base/human_male', '#d99a6c'], 'legs/pants_brown', 'boots/middle_brown_3', 'body/sam', ['beard/short_white', '#c96a2a'], 'own/mop', 'hand_right/misc/lantern'],
  enid: [['base/halfling_female', '#d9a07a'], ['body/dress_white', '#f0ece0'], ['hair/pigtails_brown', '#4a3020'], 'own/night-candle'],
  justice: [['cloak/white', '#f0ece4'], ['base/human_female', '#f2eee6'], ['body/dress_white', '#f6f3ec'], ['hair/fem_white', '#dcd8d0'], 'own/blindfold', ['hand_right/great_sword', '#e6e8ee'], 'own/balance'], justiceSees: [['cloak/white', '#f0ece4'], ['base/human_female', '#f2eee6'], ['body/dress_white', '#f6f3ec'], ['hair/fem_white', '#dcd8d0'], ['hand_right/great_sword', '#e6e8ee'], 'own/balance'],
  corner: ['own/corner'], chair10: ['own/chair'], box: ['own/box'], boxShut: ['own/box-shut'], theend: ['own/the-end'], then: ['own/then'], hush: ['own/hush'],
  foothill: ['own/foothill'], wind: ['own/wind'], thaw: ['own/yeti'], doubt: [['base/human_male', '#9a9ca6'], ['legs/pants_black', '#8a8c96'], ['body/coat_black', '#a4a6b0'], ['hair/long_white', '#b0b2bc']],
  coat: ['own/coat'], woolmoth: ['own/woolmoth'], mare: ['own/mare'], farmer: [['base/human_male', '#e0a080'], 'legs/pants_brown', 'boots/middle_brown_3', ['body/shirt_white_3', '#b8574a'], ['beard/short_white', '#d9b070'], 'head/straw'],
  keeperIn: ['cloak/yellow', ['base/human_male', '#d9a888'], 'legs/pants_black', 'boots/middle_brown_3', ['body/coat_black', '#d9a52a'], 'gloves/glove_brown', ['hair/long_white', '#eeeae2'], 'own/muffler'],
  keeperHome: ['cloak/yellow', ['base/human_male', '#d9a888'], 'legs/pants_black', 'boots/middle_brown_3', ['body/coat_black', '#d9a52a'], 'gloves/glove_brown', ['hair/long_white', '#eeeae2'], 'own/muffler', 'own/souwester', 'own/suitcase'],
  arm: ['own/long-arm'], armLess: ['own/long-arm-less'], armLeast: ['own/long-arm-least'], interest: ['own/interest'], interestRed: ['own/interest-red'], interestSmall: ['own/interest-small'],
  aldousStone: ['cloak/red', 'base/human_male', 'legs/leg_armor_1', 'boots/middle_gray', 'body/plate', 'hair/short_yellow', 'own/big-chin', 'head/crown_gold_1', 'own/snow'], aldousClean: ['cloak/red', 'base/human_male', 'legs/leg_armor_1', 'boots/middle_gray', 'body/plate', 'hair/short_yellow', 'own/big-chin', 'head/crown_gold_1'],
  guest5: [['base/halfling_male', '#d5c8e6'], 'legs/pants_black', 'boots/middle_brown', 'body/robe_blue_white', ['hair/short_white', '#5a4a78']], guest6: [['base/demonspawn_red_female', '#a9a0d0'], 'body/robe_black_gold', ['hair/arwen', '#e4e0ee'], 'own/horns'],
};
// How some of them are drawn: pale (their color's gone) ink (cut out of black paper) or carved (out of a cathedral).
export const DRAWN = { peddler: 'pale', nib: 'pale', tam: 'pale', bed1: 'pale', bed2: 'pale', bed3: 'pale', hound: 'ink', cutter: 'ink', doubt: 'carved', aldousStone: 'carved', aldousClean: 'carved' };
// What a hero wears until there's a class to dress them.
export const PLAIN = ['legs/pants_brown', 'body/pj'];
