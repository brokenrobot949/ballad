// Everything a hero can do in a fight.
// use: action, bonus, free, or auto (offered when it would help). cost: Embers. vs: the foe's number to beat (ac, reflex, will). dmg: dice. add: ability bonus goes on the damage.
// near: only reaches a foe that's close. push: sends it back out of reach. {m} in a text is the ability bonus.
export const MOVES = {
  longsword: { near: true, name: 'Longsword', short: '1d8 + {m}', icon: 'broadsword', use: 'action', vs: 'ac', dmg: '1d8', add: true, look: 'cut', text: '1d8 + {m} damage.' },
  sweep: { near: true, name: 'Low sweep', short: '1d6, knocks it down', icon: 'sword-spin', use: 'action', vs: 'ac', dmg: '1d6', prone: true, look: 'cut', text: '1d6 damage and it falls Prone.' },
  secondWind: { name: 'Second Wind', short: 'Heal 1d10 + 2', icon: 'healing', use: 'bonus', cost: 1, heal: '1d10', plus: 2, look: 'heal', text: 'Get back 1d10 + 2 Hit Points.' },
  surge: { name: 'Action Surge', short: 'One more action', icon: 'sprint', use: 'free', cost: 2, extra: true, look: 'surge', text: 'Take one more action this turn.' },

  shortsword: { near: true, name: 'Shortsword', short: '1d6 + {m}', icon: 'gladius', use: 'action', vs: 'ac', dmg: '1d6', add: true, sneak: true, look: 'cut', text: '1d6 + {m} damage. With advantage, 1d6 more.' },
  offhand: { name: 'Off-hand dagger', short: '1d4 more', icon: 'plain-dagger', use: 'bonus', vs: 'ac', dmg: '1d4', sneak: true, look: 'cut', text: '1d4 damage, on top of your action.' },
  hide: { name: 'Hide', short: 'Stealth, for advantage', icon: 'domino-mask', use: 'bonus', skill: 'stealth', target: 15, hide: true, look: 'hide', text: 'Stealth, Medium. Your next attack has advantage, and it can’t see you.' },
  cheapShot: { near: true, name: 'Cheap shot', short: '2d6 + {m}, advantage', icon: 'cloak-dagger', use: 'action', cost: 1, vs: 'ac', dmg: '1d6', add: true, sneak: true, adv: 'Cheap shot', look: 'cut', text: 'Attack with advantage: 2d6 + {m} damage.' },

  sacredFlame: { name: 'Sacred Flame', short: '1d8, ignores armor', icon: 'candle-flame', use: 'action', vs: 'reflex', dmg: '1d8', look: 'holy', text: '1d8 radiant damage. Beats its Reflex, not its armor.' },
  mace: { near: true, name: 'Mace', short: '1d6 + {s}', icon: 'flanged-mace', use: 'action', vs: 'ac', by: 'str', dmg: '1d6', add: true, look: 'cut', text: '1d6 + {s} damage.' },
  healingWord: { name: 'Healing Word', short: 'Heal 2d4 + {m}', icon: 'healing', use: 'bonus', cost: 1, heal: '2d4', plus: 'mod', look: 'heal', text: 'Get back 2d4 + {m} Hit Points.' },
  guidingBolt: { name: 'Guiding Bolt', short: '4d6, then advantage', icon: 'sun', use: 'action', cost: 1, vs: 'ac', dmg: '4d6', lit: true, look: 'holy', text: '4d6 radiant damage, and your next attack has advantage.' },
  bless: { name: 'Bless', short: '+1d4 on your rolls', icon: 'prayer', use: 'bonus', cost: 1, bless: true, look: 'bless', text: 'Add 1d4 to every attack and defense for the rest of the fight.' },

  fireBolt: { name: 'Fire Bolt', short: '1d10', icon: 'fireball', use: 'action', vs: 'ac', dmg: '1d10', look: 'fire', text: '1d10 fire damage.' },
  magicMissile: { name: 'Magic Missile', short: '3d4 + 3, never misses', icon: 'missile-swarm', use: 'action', cost: 1, dmg: '3d4', flat: 3, look: 'missile', text: '3d4 + 3 damage. It never misses.' },
  sleep: { name: 'Sleep', short: 'It loses a turn', icon: 'night-sleep', use: 'action', cost: 2, vs: 'will', stun: true, look: 'sleep', text: 'It loses its next turn, and you attack with advantage until then.' },
  shield: { name: 'Shield', short: 'Offered when it helps', icon: 'bolt-shield', use: 'auto', cost: 1, look: 'bless', text: 'When you’re about to be hit: +5 to defend until your next turn.' },

  // one of these comes back to you at camp
  greatswing: { near: true, name: 'Two-handed swing', short: '2d6 + {m}, hurts anyway', icon: 'axe-swing', use: 'action', cost: 1, vs: 'ac', dmg: '2d6', add: true, graze: true, look: 'cut', text: '2d6 + {m} damage. If you miss, it still takes {m}.' },
  bash: { near: true, name: 'Shield bash', short: '1d4, shoves it back', icon: 'push', use: 'bonus', vs: 'ac', dmg: '1d4', push: true, look: 'cut', text: '1d4 damage, and it ends up Far.' },
  aim: { name: 'Steady aim', short: 'Next attack: advantage', icon: 'on-target', use: 'bonus', aim: true, look: 'hide', text: 'Your next attack has advantage. You can’t move this turn.' },
  uncanny: { name: 'Uncanny Dodge', short: 'Offered when it helps', icon: 'running-ninja', use: 'auto', cost: 1, look: 'hide', text: 'When you’re hit: take half the damage.' },
  spirit: { name: 'Spiritual Weapon', short: '1d6 a turn, three turns', icon: 'thor-hammer', use: 'bonus', cost: 1, spirit: true, look: 'bless', text: 'A hammer made of light hits for 1d6 at the end of your next three turns. It never misses.' },
  wounds: { near: true, name: 'Inflict Wounds', short: '2d10, half if you miss', icon: 'hand', use: 'action', cost: 1, vs: 'will', dmg: '2d10', half: true, look: 'arcane', text: '2d10 necrotic damage. Half if you miss.' },
  thunder: { name: 'Thunderwave', short: '2d8, shoves it back', icon: 'thunder-struck', use: 'action', cost: 1, vs: 'reflex', dmg: '2d8', half: true, push: true, look: 'thunder', text: '2d8 thunder damage, and it ends up Far. Half if you miss.' },
  misty: { name: 'Misty Step', short: 'Away, and hard to hit', icon: 'teleport', use: 'bonus', cost: 1, misty: true, look: 'arcane', text: 'You’re Far without it getting a swing, and you defend with advantage until your next turn.' },

  // from behind the door you chose (data/paths.js)
  holdLine: { name: 'Hold the line', short: '+2 to defend, hit back', icon: 'shield-reflect', use: 'bonus', cost: 1, line: 2, riposte: '1d8', look: 'hide', text: '+2 to defend until your next turn. If it misses you up close, you hit it for 1d8 + {m}.' },
  lightFingers: { near: true, name: 'Light Fingers', short: 'Steal what it’s got', icon: 'hand', use: 'bonus', once: true, skill: 'stealth', target: 15, steal: true, look: 'hide', text: 'Stealth, Medium. Its next attack is bare-handed: half damage, and nothing else happens. Once a fight.' },
  pinchOut: { name: 'Pinch it out', short: 'You’re hidden. No roll', icon: 'candle-holder', use: 'free', cost: 1, dark: true, hide: true, look: 'hide', text: 'Put out your own light for a moment. You’re hidden, without a roll.' },
  preserve: { name: 'Preserve Life', short: 'Up to half, at least', icon: 'heart-plus', use: 'bonus', once: true, healTo: 0.5, look: 'heal', text: 'Go straight back up to half your Hit Points. Once a fight.' },
  morning: { name: 'Morning', short: '5d6, half if you miss', icon: 'sunrise', use: 'action', cost: 2, vs: 'reflex', dmg: '5d6', half: true, burn: true, look: 'holy', text: '5d6 radiant damage and it burns. Half if you miss.' },
  scorching: { name: 'Scorching Ray', short: '6d6, and it burns', icon: 'fire-ray', use: 'action', cost: 2, vs: 'ac', dmg: '6d6', burn: true, look: 'fire', text: '6d6 fire damage, and it burns.' },
  smaller: { name: 'Write it smaller', short: 'Half damage, 3 attacks', icon: 'quill-ink', use: 'bonus', cost: 1, vs: 'will', shrink: 3, look: 'arcane', text: 'Its next three attacks do half damage. It’s also adorable.' },
  // and one more of these comes back at the second camp
  throwAxe: { name: 'Throwing axe', short: '1d6 + {m}, from anywhere', icon: 'sharp-axe', use: 'action', vs: 'ac', dmg: '1d6', add: true, look: 'throw', text: '1d6 + {m} damage, Near or Far.' },
  vial: { name: 'Nasty little bottle', short: '2d6 on your next hit', icon: 'poison-bottle', use: 'bonus', cost: 1, coat: '2d6', look: 'hide', text: 'Your next hit does 2d6 more poison damage.' },
  faith: { name: 'Shield of Faith', short: '+2 to defend, all fight', icon: 'aura', use: 'bonus', cost: 1, ward: 2, look: 'bless', text: '+2 to defend for the rest of the fight.' },
  mirror: { name: 'Mirror Image', short: 'It hits a copy instead', icon: 'mirror-mirror', use: 'bonus', cost: 1, double: true, look: 'arcane', text: 'There are two of you for a while. The next hit lands on the wrong one.' },

  // a hundred years ago, at the height of your powers
  cuts20: { near: true, name: 'Four cuts', short: '4d8 + 20', icon: 'sword-spin', use: 'action', vs: 'ac', dmg: '4d8', plus: 20, look: 'cut', text: '4d8 + 20 damage.' },
  all20: { near: true, name: 'Everything you have', short: '8d8 + 20', icon: 'crossed-swords', use: 'action', cost: 4, vs: 'ac', dmg: '8d8', plus: 20, graze: true, look: 'cut', text: '8d8 + 20 damage.' },
  wind20: { name: 'Second Wind', short: 'Heal 1d10 + 20', icon: 'healing', use: 'bonus', cost: 1, heal: '1d10', plus: 20, look: 'heal', text: 'Get back 1d10 + 20 Hit Points.' },
  sneak20: { near: true, name: 'Sneak Attack', short: '8d6 + 5', icon: 'cloak-dagger', use: 'action', vs: 'ac', dmg: '8d6', plus: 5, look: 'cut', text: '8d6 + 5 damage.' },
  luck20: { name: 'Stroke of Luck', short: '10d6 + 20, can’t miss', icon: 'falling-star', use: 'action', cost: 4, dmg: '10d6', flat: 20, look: 'cut', text: '10d6 + 20 damage. It can’t miss.' },
  flame20: { name: 'Sacred Flame', short: '4d8 + 10', icon: 'candle-flame', use: 'action', vs: 'reflex', dmg: '4d8', plus: 10, look: 'holy', text: '4d8 + 10 radiant damage.' },
  storm20: { name: 'Fire Storm', short: '7d10 + 20, half if you miss', icon: 'fire-wave', use: 'action', cost: 4, vs: 'reflex', dmg: '7d10', plus: 20, half: true, look: 'meteor', text: '7d10 + 20 fire damage. Half if you miss.' },
  heal20: { name: 'Heal', short: 'Heal 4d8 + 40', icon: 'healing', use: 'bonus', cost: 3, heal: '4d8', plus: 40, look: 'heal', text: 'Get back 4d8 + 40 Hit Points.' },
  bolt20: { name: 'Fire Bolt', short: '4d10 + 5', icon: 'fireball', use: 'action', vs: 'ac', dmg: '4d10', plus: 5, look: 'fire', text: '4d10 + 5 fire damage.' },
  meteor20: { name: 'Meteor Swarm', short: '10d6 + 40, half if you miss', icon: 'burning-meteor', use: 'action', cost: 5, vs: 'reflex', dmg: '10d6', plus: 40, half: true, look: 'meteor', text: '10d6 + 40 damage. Half if you miss.' },
  stop20: { name: 'Time Stop', short: 'Two more actions', icon: 'stopwatch', use: 'free', cost: 4, extra: 2, look: 'surge', text: 'Take two more actions this turn.' },

  breath: { name: 'Dragon’s Breath', short: '2d6, and it burns', icon: 'dragon-breath', use: 'action', once: true, vs: 'reflex', by: 'con', dmg: '2d6', half: true, burn: true, look: 'breath', text: '2d6 fire damage and it burns. Half if you miss. Once a fight.' },
  dodge: { name: 'Dodge', short: 'Defend with advantage', icon: 'dodge', use: 'action', dodge: true, look: 'hide', text: 'Defend with advantage until your next turn.' },
  statue: { name: 'Pull the statue', short: '2d6, knocks it down', icon: 'stone-bust', use: 'bonus', once: true, prop: true, skill: 'athletics', target: 10, dmg: '2d6', prone: true, look: 'statue', text: 'Athletics, Easy. 2d6 damage and it falls Prone.' },
  lamp: { name: 'Drop the lamp', short: '2d6, sets it on fire', icon: 'old-lantern', use: 'bonus', once: true, prop: true, skill: 'nimble', target: 10, dmg: '2d6', burn: true, look: 'fire', text: 'Athletics or Acrobatics, Easy. 2d6 fire damage and they burn.' },
  bell: { name: 'Ring the bell', short: '1d6, it loses a turn', icon: 'ringing-bell', use: 'bonus', once: true, prop: true, skill: 'nimble', target: 10, dmg: '1d6', stun: true, look: 'bell', text: 'Athletics or Acrobatics, Easy. 1d6 thunder damage and it’s Stunned.' },
  brazier: { name: 'Tip the brazier', short: '1d8, sets it on fire', icon: 'camp-cooking-pot', use: 'bonus', once: true, prop: true, skill: 'nimble', target: 10, dmg: '1d8', burn: true, look: 'fire', text: 'Athletics or Acrobatics, Easy. 1d8 fire damage and it burns.' },
  trolley: { name: 'Shove the tea trolley', short: '2d6, knocks them down', icon: 'coffee-cup', use: 'bonus', once: true, prop: true, skill: 'nimble', target: 10, dmg: '2d6', prone: true, look: 'cut', text: 'Athletics or Acrobatics, Easy. 2d6 damage and they fall Prone.' },
  trapdoor: { name: 'Pull the trapdoor', short: '2d6, knocks it down', icon: 'lever', use: 'bonus', once: true, prop: true, skill: 'nimble', target: 10, dmg: '2d6', prone: true, look: 'cut', text: 'Athletics or Acrobatics, Easy. 2d6 damage and it falls Prone.' },
  limelight: { name: 'Swing the limelight', short: 'You won’t have a shadow', icon: 'light-projector', use: 'bonus', once: true, prop: true, skill: 'nimble', target: 10, noShadow: true, look: 'holy', text: 'Athletics or Acrobatics, Easy. It can’t use your shadow for the rest of the fight.' },
  potion: { name: 'Potion of Healing', short: 'Heal 2d4 + 2', icon: 'health-potion', use: 'bonus', once: true, heal: '2d4', plus: 2, look: 'heal', text: 'Get back 2d4 + 2 Hit Points. You’ve got one.' },
  warm: { name: 'Warm yourself up', short: 'Your color comes back', icon: 'candle-light', use: 'bonus', warm: true, look: 'heal', text: 'You stop being Faded.' },
  breakFree: { name: 'Break free', short: 'Get out from under it', icon: 'breaking-chain', use: 'bonus', skill: 'nimble', target: 10, free: true, look: 'cut', text: 'Athletics or Acrobatics, Easy.' },
  mercy: { name: 'Offer it a way out', short: 'End it kindly', icon: 'open-palm', use: 'action', skill: 'best', target: 10, mercy: true, look: 'talk', text: 'Easy. End the fight without another blow.' },
};
export const CONDITIONS = {
  prone: { name: 'Prone', icon: 'falling', text: 'Attacks against it have advantage, and its own next attack has disadvantage.', you: 'You’re on the floor. Getting up takes your bonus action.' },
  frightened: { name: 'Frightened', icon: 'ghost', text: 'Its attacks have disadvantage, so you defend with advantage.' },
  stunned: { name: 'Stunned', icon: 'night-sleep', text: 'It loses its next turn, and attacks against it have advantage.' },
  caught: { name: 'Restrained', icon: 'breaking-chain', text: '', you: 'You’re under the cap. You attack and defend with disadvantage until you break free.' },
  burning: { name: 'Burning', icon: 'small-fire', text: 'It takes 1d4 fire damage at the start of its turn.' },
  faded: { name: 'Faded', icon: 'ghost', text: '', you: 'Your color’s gone. You attack with disadvantage until you heal, warm yourself up, or hit something with fire or light.' },
  bare: { name: 'Empty-handed', icon: 'hand', text: 'You’ve got its weapon. Its next attack does half damage, and nothing else.' },
  small: { name: 'Small', icon: 'quill-ink', text: 'Its attacks do half damage.' },
};
// Walking about. It's free, once a turn.
export const STEPS = {
  closeIn: { name: 'Close in', short: 'Get within reach', icon: 'walking-boot' },
  fallBack: { name: 'Fall back', short: 'It gets a swing', icon: 'return-arrow' },
};
// What the people beside you can do. One card each, every turn, and it never needs a roll.
export const CARDS = {
  shoulder: { who: 'friend', name: 'Shoulder to shoulder', short: 'Advantage, next attack', icon: 'three-friends', aim: 'Shoulder to shoulder' },
  lampUp: { who: 'bram', name: 'Lamp up', short: '+2 to defend', icon: 'old-lantern', guard: 2 },
  stepIn: { who: 'bram', name: 'Step in', short: 'Takes the next hit', icon: 'shield', cover: true, once: true },
  lob: { who: 'pockets', name: 'Throw it', short: '1d4 damage', icon: 'swap-bag', dmg: '1d4' },
  ankles: { who: 'pockets', name: 'Trip it', short: 'It falls Prone', icon: 'falling', prone: true, once: true },
  flourish: { who: 'dorrie', name: 'Flourish', short: '+1d4 to hit, next attack', icon: 'theater-curtains', flourish: true },
  voice: { who: 'dorrie', name: 'The Voice', short: 'It’s Frightened, 2 turns', icon: 'shouting', fear: 2, once: true },
};
export const FRIENDS = { friend: { name: 'Your friend', cards: ['shoulder'] }, bram: { name: 'Bram', cards: ['lampUp', 'stepIn'] }, pockets: { name: 'Pockets', cards: ['lob', 'ankles'] }, dorrie: { name: 'Dorrie', cards: ['flourish', 'voice'] } };
