// Who's on the other side. to beat: ac for weapons, reflex and will for magic. atk: added to 12 for the number you need to defend.
// turns: what it does, in order, round and round. The first one is also what you get if you turn your back. heavy ones are announced a turn early.
// each, count: a crowd that attacks as one. It gets weaker as it gets smaller, so its attacks say per (one die for every two of them, or for every one if it says every).
// fades: takes your color. copy: does whatever you did last, with your dice. regen: Hit Points back at the start of its turn, unless it's burning or fire or light has just hit it.
// later: what it does once it's Bloodied, in place of turns. shut: it goes indoors, and everything does half damage until its next turn. wise: use the same attack twice running and it's seen it.
// flops: it's Prone afterward, whether it hit you or not. panes: a third of the way down it loses its last trick, and at two thirds the one before, but what's left hits harder. hymn: it only gets Hit Points back while they're singing.
// drags: it pulls you in close. even: half of whatever you've done to it since its last turn, straight back (nothing, if you did nothing). grows: everything it does goes up by this much, every round, until somebody rubs it out.
// reach 'far': it can do that from across the page. Otherwise it has to come to you, and a heavy one is wasted if you've stepped away.
export const FOES = {
  goblin: { name: 'Grave Robber', kind: 'Goblin', it: 'it', spr: 'goblin', size: 0.92, color: '#5a3a30', hp: 36, ac: 13, reflex: 16, will: 13, atk: 5, first: 2,
    turns: [
      { name: 'Rusty knife', dmg: '1d6', plus: 3, icon: 'plain-dagger' },
      { name: 'Sack of candlesticks', dmg: '2d6', plus: 3, prone: true, heavy: true, icon: 'swap-bag' },
      { name: 'Rusty knife', dmg: '1d6', plus: 3, icon: 'plain-dagger' },
    ] },
  dark: { name: 'The Dark', kind: 'The Dark', it: 'it', spr: 'dark', size: 3, color: '#1a1428', hp: 150, ac: 18, reflex: 17, will: 19, atk: 11, first: 0,
    turns: [
      { name: 'A claw as long as a road', dmg: '2d10', plus: 8, reach: 'far', icon: 'claw-slashes' },
      { name: 'The whole sky', dmg: '5d10', plus: 8, prone: true, heavy: true, reach: 'far', icon: 'night-sky' },
    ] },
  moths: { name: 'Wickmoths', kind: 'The Wickmoths', it: 'them', many: true, spr: 'moth', size: 0.8, color: '#3b3348', fly: 0.75, each: 8, count: 5, ac: 13, reflex: 14, will: 11, atk: 5, first: 3,
    turns: [
      { name: 'Wings and small teeth', per: 'd4', plus: 2, icon: 'moon-bats' },
      { name: 'Wings and small teeth', per: 'd4', plus: 2, icon: 'moon-bats' },
      { name: 'All of them, at your light', per: 'd6', plus: 3, eats: true, heavy: true, icon: 'candle-light' },
    ] },
  snuffer: { name: 'The Snuffer', kind: 'The Snuffer', it: 'it', spr: 'snuffer', size: 1.85, color: '#22202c', hp: 44, ac: 14, reflex: 13, will: 14, atk: 6, first: 1,
    turns: [
      { name: 'The long hook', dmg: '1d8', plus: 3, icon: 'meat-hook' },
      { name: 'A handful of dark', dmg: '1d8', plus: 2, reach: 'far', icon: 'night-sky' },
      { name: 'The cap', dmg: '2d6', plus: 3, catches: true, heavy: true, icon: 'candle-holder' },
    ] },
  troll: { name: 'The Toll-Keeper', kind: 'The Troll', it: 'her', she: true, spr: 'troll', size: 1.75, color: '#4a5a3a', hp: 58, ac: 13, reflex: 12, will: 13, atk: 8, first: 0, regen: 4,
    turns: [
      { name: 'The toll pole', dmg: '1d10', plus: 4, icon: 'wood-club' },
      { name: 'A lantern, thrown', dmg: '1d8', plus: 3, reach: 'far', icon: 'old-lantern' },
      { name: 'Picks you up by the leg', dmg: '2d8', plus: 4, prone: true, heavy: true, icon: 'grab' },
    ] },
  hounds: { name: 'Dusk Hounds', kind: 'The Dusk Hounds', it: 'them', many: true, spr: 'hound', size: 1.05, color: '#1c1a28', each: 20, count: 3, every: true, ac: 13, reflex: 14, will: 12, atk: 9, first: 3,
    turns: [
      { name: 'Teeth', per: 'd6', plus: 1, icon: 'wolf-head' },
      { name: 'Cold teeth', per: 'd6', plus: 1, fades: true, icon: 'ghost' },
      { name: 'All of them, at once', per: 'd8', plus: 3, fades: true, heavy: true, icon: 'wolf-head' },
    ] },
  cutter: { name: 'The Cutter', kind: 'The Cutter', it: 'it', spr: 'cutter', size: 1.7, color: '#15131f', hp: 76, ac: 14, reflex: 14, will: 13, atk: 9, first: 2,
    turns: [
      { name: 'Scissors', dmg: '1d10', plus: 3, icon: 'scissors' },
      { name: 'Your own shadow', copy: true, plus: 0, reach: 'far', icon: 'shadow-follower' },
      { name: 'Cut along the line', dmg: '3d6', plus: 4, heavy: true, icon: 'scissors' },
    ] },
  order: { name: 'Knights', kind: 'The Knights', it: 'them', many: true, spr: 'knight', size: 1.12, color: '#a8842e', each: 20, count: 4, ac: 15, reflex: 13, will: 13, atk: 10, first: 1,
    turns: [
      { name: 'Very careful hands', per: 'd10', plus: 7, icon: 'grab' },
      { name: 'A hymn, all of it', per: 'd8', plus: 7, reach: 'far', icon: 'musical-notes' },
      { name: 'Into the box', per: 'd12', plus: 11, catches: true, heavy: true, icon: 'open-chest' },
    ] },
  butler: { name: 'Latch', kind: 'Latch', it: 'him', he: true, spr: 'latch', size: 1.75, color: '#4a4652', hp: 84, ac: 15, reflex: 11, will: 14, atk: 9, first: -1,
    turns: [
      { name: 'A white glove', dmg: '1d12', plus: 12, icon: 'mailed-fist' },
      { name: 'The silver tray, thrown', dmg: '1d10', plus: 10, reach: 'far', icon: 'meal' },
      { name: 'Both arms, coming down', dmg: '3d8', plus: 19, prone: true, heavy: true, icon: 'stomp' },
    ] },
  gloam: { name: 'Lady Gloam', kind: 'Lady Gloam', it: 'her', she: true, spr: 'gloam', size: 1.32, color: '#3c4058', hp: 100, ac: 15, reflex: 14, will: 15, atk: 8, first: 3,
    turns: [
      { name: 'A very long spoon', dmg: '1d12', plus: 7, icon: 'spoon' },
      { name: 'The jar, with the lid off', dmg: '1d10', plus: 5, eats: true, reach: 'far', icon: 'mason-jar' },
      { name: 'Every lamp in the room', dmg: '3d8', plus: 11, heavy: true, icon: 'unlit-candelabra' },
    ],
    later: [
      { name: 'The Dark, at the window', dmg: '1d12', plus: 7, fades: true, reach: 'far', icon: 'night-sky' },
      { name: 'A very long spoon', dmg: '1d12', plus: 8, icon: 'spoon' },
      { name: 'Every lamp in the room', dmg: '3d8', plus: 16, eats: true, heavy: true, icon: 'unlit-candelabra' },
    ] },
  // the realms. These are the numbers for a hero of level 4: whoever comes later finds them bigger (see GROW in battle.js)
  crab: { name: 'The House', kind: 'The House', it: 'it', spr: 'crab', size: 1.95, color: '#7a4a34', hp: 114, ac: 15, reflex: 13, will: 13, atk: 9, first: 1,
    turns: [
      { name: 'A claw like a gate', dmg: '1d12', plus: 14, icon: 'crab-claw' },
      { name: 'Indoors, and shuts the door', shut: true, icon: 'locked-door' },
      { name: 'Both claws at once', dmg: '4d8', plus: 19, catches: true, heavy: true, icon: 'crab-claw' },
    ] },
  keeper: { name: 'The Keeper', kind: 'The Keeper', it: 'them', many: true, wise: true, spr: 'keeper', size: 1.14, color: '#b8902e', hp: 100, ac: 15, reflex: 14, will: 13, atk: 9, first: 3,
    turns: [
      { name: 'The wet end', dmg: '1d12', plus: 10, icon: 'broom' },
      { name: 'The soap, thrown', dmg: '1d10', plus: 9, reach: 'far', icon: 'soap' },
      { name: 'Your own best trick', dmg: '4d8', plus: 11, prone: true, heavy: true, icon: 'boot-kick' },
    ] },
  maud: { name: 'Maud', kind: 'Maud', it: 'her', she: true, spr: 'maud', size: 2.5, color: '#4a3a5a', hp: 140, ac: 14, reflex: 13, will: 11, atk: 9, first: 0,
    turns: [
      { name: 'One arm', dmg: '1d12', plus: 15, icon: 'kraken-tentacle' },
      { name: 'A fishing boat, thrown', dmg: '1d12', plus: 13, reach: 'far', icon: 'fishing-boat' },
      { name: 'All the arms, coming down', dmg: '4d8', plus: 20, prone: true, heavy: true, icon: 'tentacle-strike' },
    ],
    later: [
      { name: 'A faceful of ink', dmg: '1d12', plus: 15, eats: true, reach: 'far', icon: 'droplet-splash' },
      { name: 'One arm', dmg: '1d12', plus: 16, icon: 'kraken-tentacle' },
      { name: 'A great big hug', dmg: '4d8', plus: 22, catches: true, heavy: true, icon: 'tentacles-barrier' },
    ] },
  relics: { name: 'The Relics', kind: 'The Relics', it: 'it', spr: 'relics', size: 1.7, color: '#8a7d62', hp: 116, ac: 14, reflex: 13, will: 13, atk: 9, first: 2,
    turns: [
      { name: 'Three left hands', dmg: '1d12', plus: 13, icon: 'skeletal-hand' },
      { name: 'Somebody’s kneecap, thrown', dmg: '1d10', plus: 11, reach: 'far', icon: 'knee-cap' },
      { name: 'Falls on you, all of it', dmg: '4d8', plus: 16, prone: true, heavy: true, flops: true, icon: 'crossed-bones' },
    ] },
  pane: { name: 'The Window', kind: 'The Knight', it: 'it', spr: 'pane', stages: ['pane', 'paneLess', 'paneLeast'], size: 2.05, color: '#3a4a7a', hp: 108, ac: 15, reflex: 13, will: 12, atk: 9, first: 3, panes: true,
    turns: [
      { name: 'The red sword', dmg: '1d12', plus: 10, icon: 'shard-sword' },
      { name: 'A piece of the sky, thrown', dmg: '1d10', plus: 10, reach: 'far', icon: 'cracked-glass' },
      { name: 'The sun, out of its own hands', dmg: '4d8', plus: 14, heavy: true, icon: 'sun' },
    ] },
  aldous: { name: 'Sir Aldous', kind: 'Sir Aldous', it: 'him', he: true, spr: 'aldousStone', size: 2.7, color: '#6d6a72', hp: 122, ac: 14, reflex: 12, will: 11, atk: 9, first: -1, regen: 4, hymn: true,
    turns: [
      { name: 'One finger', dmg: '1d12', plus: 12, icon: 'pointing' },
      { name: 'A gargoyle, thrown', dmg: '1d12', plus: 11, reach: 'far', icon: 'gargoyle' },
      { name: 'Both hands, coming together', dmg: '4d8', plus: 17, prone: true, heavy: true, icon: 'prayer' },
    ],
    later: [
      { name: 'Every prayer there ever was', dmg: '1d12', plus: 14, reach: 'far', icon: 'sonic-shout' },
      { name: 'One finger', dmg: '1d12', plus: 14, icon: 'pointing' },
      { name: 'Picks you up, to keep', dmg: '4d8', plus: 18, catches: true, heavy: true, icon: 'grab' },
    ] },
  suit: { name: 'The Terrible Dragon', kind: 'The Dragon', it: 'it', spr: 'suit', size: 1.9, color: '#3f7a45', hp: 112, ac: 14, reflex: 13, will: 12, atk: 9, first: 1, panes: true, stages: ['suit', 'suitLess', 'suitLeast'],
    turns: [
      { name: 'Teeth, and a hammer', dmg: '1d12', plus: 12, icon: 'fangs' },
      { name: 'A great whoosh of fire', dmg: '1d10', plus: 12, reach: 'far', icon: 'dragon-breath' },
      { name: 'Rears up, and comes down', dmg: '4d8', plus: 18, prone: true, heavy: true, flops: true, icon: 'dragon-head' },
    ] },
  harriet: { name: 'Dame Harriet', kind: 'Dame Harriet', it: 'her', she: true, spr: 'harriet', size: 1.18, color: '#8a94a8', hp: 108, ac: 15, reflex: 13, will: 13, atk: 9, first: 2,
    turns: [
      { name: 'A very long lance', dmg: '1d12', plus: 12, icon: 'spears' },
      { name: 'A net, out of a bucket', dmg: '1d10', plus: 9, catches: true, reach: 'far', icon: 'fishing-net' },
      { name: 'Gerald', dmg: '4d8', plus: 18, heavy: true, reach: 'only', icon: 'crossbow' },
    ] },
  ingle: { name: 'Ingle', kind: 'Ingle', it: 'her', she: true, spr: 'ingle', size: 2.9, color: '#3f7a45', hp: 128, ac: 14, reflex: 11, will: 12, atk: 9, first: 0,
    turns: [
      { name: 'A claw, feeling about', dmg: '1d12', plus: 14, icon: 'dragon-spiral' },
      { name: 'Her tail, coming round', dmg: '1d12', plus: 11, shoves: true, reach: 'far', icon: 'spiked-dragon-head' },
      { name: 'One very big breath', dmg: '4d8', plus: 19, eats: true, heavy: true, reach: 'only', icon: 'wind-slap' },
    ],
    later: [
      { name: 'A wing, as big as a field', dmg: '1d12', plus: 14, reach: 'far', icon: 'spiked-dragon-head' },
      { name: 'A claw, feeling about', dmg: '1d12', plus: 15, icon: 'dragon-spiral' },
      { name: 'Lies down, without looking', dmg: '4d8', plus: 21, prone: true, heavy: true, icon: 'dragon-head' },
    ] },
  arm: { name: 'The Long Arm', kind: 'The Long Arm', it: 'it', spr: 'arm', size: 1.9, color: '#4a5a7a', hp: 112, ac: 15, reflex: 12, will: 12, atk: 9, first: 1,
    turns: [
      { name: 'A clip round the ear', dmg: '1d12', plus: 14, icon: 'mailed-fist' },
      { name: 'Feels your collar', dmg: '1d10', plus: 11, drags: true, catches: true, reach: 'far', icon: 'handcuffs' },
      { name: 'Throws the Book at you', dmg: '4d8', plus: 20, prone: true, heavy: true, reach: 'only', icon: 'book-cover' },
    ] },
  justice: { name: 'Justice', kind: 'Justice', it: 'her', she: true, spr: 'justice', size: 2.1, color: '#b9b4ae', hp: 116, ac: 15, reflex: 11, will: 13, atk: 9, first: 0,
    turns: [
      { name: 'The flat of the sword', dmg: '1d12', plus: 12, icon: 'broadsword' },
      { name: 'Fair’s fair', even: true, reach: 'far', icon: 'scales' },
      { name: 'Passes sentence', dmg: '4d8', plus: 20, prone: true, heavy: true, icon: 'gavel' },
    ] },
  interest: { name: 'The Interest', kind: 'The Interest', it: 'it', spr: 'interest', size: 2.6, color: '#b89a5a', hp: 138, ac: 14, reflex: 12, will: 12, atk: 9, first: 1, grows: 1,
    turns: [
      { name: 'Adds it up', dmg: '1d12', plus: 8, icon: 'abacus' },
      { name: 'Takes something on account', dmg: '1d10', plus: 8, eats: true, reach: 'far', icon: 'two-coins' },
      { name: 'It all comes due', dmg: '4d8', plus: 13, heavy: true, icon: 'scroll-unfurled' },
    ],
    later: [
      { name: 'Red ink, everywhere', dmg: '1d12', plus: 11, reach: 'far', icon: 'quill-ink' },
      { name: 'Adds it up, twice', dmg: '2d8', plus: 9, icon: 'abacus' },
      { name: 'It all comes due', dmg: '4d8', plus: 14, prone: true, heavy: true, icon: 'scroll-unfurled' },
    ] },
  // Chapter Eight. mends: it gets this many Hit Points back instead of hitting you, unless it's Prone or Restrained. holes: 1 less Armor, until the end of the fight. as: whatever she's come as
  coat: { name: 'The Coat', kind: 'The Coat', it: 'it', spr: 'coat', size: 2.7, color: '#8d8a94', hp: 136, ac: 13, reflex: 12, will: 12, atk: 11, first: 0,
    turns: [
      { name: 'A sleeve, with nobody’s arm in it', dmg: '4d12', plus: 32, reach: 'far', icon: 'wool' },
      { name: 'Gets up', mends: 12, icon: 'sunrise' },
      { name: 'Lies down on everything', dmg: '8d8', plus: 42, catches: true, flops: true, heavy: true, icon: 'night-sleep' },
    ] },
  wool: { name: 'Clothes Moths', kind: 'Clothes Moths', it: 'them', many: true, spr: 'woolmoth', size: 1.05, color: '#a8a2b4', fly: 0.55, hp: 0, each: 34, count: 4, ac: 14, reflex: 13, will: 11, atk: 11, first: 2,
    turns: [
      { name: 'Munch', per: 'd8', dmg: '2d8', plus: 24, holes: true, icon: 'shark-bite' },
      { name: 'Wind you up in your own thread', per: 'd6', dmg: '2d6', plus: 20, catches: true, reach: 'far', icon: 'rope-coil' },
      { name: 'All of them, on you, at once', dmg: '6d8', plus: 34, holes: true, heavy: true, icon: 'butterfly' },
    ] },
  mare: { name: 'The Night Mare', kind: 'The Night Mare', it: 'her', she: true, spr: 'mare', size: 2.3, color: '#2a2438', hp: 192, ac: 14, reflex: 13, will: 12, atk: 12, first: 3,
    turns: [
      { name: 'Hooves', dmg: '4d12', plus: 32, as: true, icon: 'horseshoe' },
      { name: 'Teeth', dmg: '4d12', plus: 32, as: true, icon: 'horse-head' },
      { name: 'Straight over the top of you', dmg: '8d8', plus: 42, prone: true, heavy: true, icon: 'horseshoe' },
    ],
    later: [
      { name: 'It’s very close in here', dmg: '5d8', plus: 36, fades: true, reach: 'far', icon: 'coffin' },
      { name: 'Hooves, in the dark', dmg: '4d12', plus: 34, reach: 'far', icon: 'horseshoe' },
      { name: 'The lid comes down', dmg: '8d8', plus: 46, prone: true, heavy: true, icon: 'coffin' },
    ] },
  // Chapter Nine. lifts: it's got one foot in the air, so knock it down now and it goes right over. doubts: a hit leaves one on your back. snuffs: a hit puts your lamp out. seeks: it's after your light, and it goes past you if there isn't one
  foothill: { name: 'A Foothill', kind: 'The Foothill', it: 'it', spr: 'foothill', size: 3.1, color: '#6f8a5a', hp: 146, ac: 13, reflex: 11, will: 13, atk: 11, first: 0,
    turns: [
      { name: 'Stubs a toe on you', dmg: '4d12', plus: 50, reach: 'far', icon: 'barefoot' },
      { name: 'Scrunches them up', dmg: '4d12', plus: 48, catches: true, icon: 'foot-trip' },
      { name: 'Puts its foot down', dmg: '8d8', plus: 60, lifts: true, prone: true, heavy: true, icon: 'stomp' },
    ] },
  doubts: { name: 'Second Thoughts', kind: 'Second Thoughts', it: 'them', many: true, spr: 'doubt', size: 1, color: '#8d8f9a', hp: 0, each: 28, count: 5, ac: 13, reflex: 13, will: 12, atk: 11, first: 3,
    turns: [
      { name: '“Are you <i>sure?</i>”', per: 'd8', dmg: '3d8', plus: 48, doubts: true, reach: 'far', icon: 'conversation' },
      { name: 'Climbs on your back', per: 'd8', dmg: '3d8', plus: 48, doubts: true, catches: true, icon: 'shadow-follower' },
      { name: 'Everything you’ve ever done, in order', dmg: '7d8', plus: 58, doubts: true, heavy: true, icon: 'tally-mark-5' },
    ] },
  wind: { name: 'The North Wind', kind: 'The North Wind', it: 'it', spr: 'wind', size: 3, color: '#a9c4d8', fly: 0.6, hp: 188, ac: 14, reflex: 13, will: 12, atk: 12, first: 2,
    turns: [
      { name: 'A good hard puff', dmg: '4d12', plus: 50, snuffs: true, reach: 'far', icon: 'wind-slap' },
      { name: 'Straight in the face', dmg: '4d12', plus: 52, shoves: true, icon: 'windsock' },
      { name: 'Every candle on the cake', dmg: '8d8', plus: 62, seeks: true, snuffs: true, reach: 'far', heavy: true, icon: 'candles' },
    ],
    later: [
      { name: 'The one it was saving', dmg: '8d8', plus: 66, seeks: true, snuffs: true, reach: 'far', heavy: true, icon: 'candles' },
      { name: 'Down the back of your neck', dmg: '4d12', plus: 52, snuffs: true, reach: 'far', icon: 'wind-slap' },
      { name: 'Blows you into a drift', dmg: '4d12', plus: 52, catches: true, reach: 'far', icon: 'snowflake-1' },
    ] },
  // Chapter Ten. noise: all that you get to hear of it, in the dark. idle: it does nothing (still: what to say about that)
  corner: { name: 'Something in the Corner', kind: 'The Something', it: 'it', spr: 'corner', size: 2.1, color: '#1c1a28', hp: 160, ac: 13, reflex: 12, will: 11, atk: 13, first: 2,
    turns: [
      { name: 'Puts an arm round you', noise: 'Rustle, rustle', dmg: '4d12', plus: 52, catches: true, reach: 'far', icon: 'shirt-button' },
      { name: 'Falls on top of you', noise: 'Creeeeeak', dmg: '8d8', plus: 64, prone: true, heavy: true, icon: 'falling' },
      { name: 'Stands there', noise: '…', idle: true, still: true, icon: 'ghost' },
      { name: 'Gets you on the shin', noise: 'Tock', dmg: '4d12', plus: 54, reach: 'far', icon: 'knee-cap' },
    ] },
  box: { name: 'Your Box', kind: 'The Box', it: 'it', spr: 'box', size: 2.3, color: '#8d8a88', hp: 158, ac: 14, reflex: 11, will: 12, atk: 13, first: 1,
    turns: [
      { name: 'Puts you to bed', dmg: '4d12', plus: 52, catches: true, icon: 'coffin' },
      { name: 'Pulls its lid down', shut: true, icon: 'padlock' },
      { name: 'Comes down on you, end first', dmg: '8d8', plus: 66, prone: true, heavy: true, icon: 'stone-tablet' },
      { name: 'Slams its lid', dmg: '4d12', plus: 54, reach: 'far', icon: 'tombstone' },
    ] },
  theend: { name: 'The End', kind: 'The End', it: 'it', spr: 'theend', size: 3.2, color: '#2a2630', hp: 198, ac: 14, reflex: 13, will: 13, atk: 12, first: 3,
    turns: [
      { name: 'Puts a full stop on you', dmg: '4d12', plus: 32, reach: 'far', icon: 'ball-pyramid' },
      { name: 'Comes down like a stamp', dmg: '4d12', plus: 32, prone: true, icon: 'thor-hammer' },
      { name: 'Right across the page, in capitals', dmg: '8d8', plus: 46, heavy: true, icon: 'quill-ink' },
    ],
    later: [
      { name: 'Rubs out where you’re standing', dmg: '4d12', plus: 32, reach: 'far', icon: 'pencil' },
      { name: 'And they all went home', dmg: '4d12', plus: 32, reach: 'far', icon: 'house' },
      { name: 'Right across the page, in capitals', dmg: '8d8', plus: 48, heavy: true, icon: 'quill-ink' },
    ] },
};
// How hard the fights are. It only changes the other side.
export const DIFF = { story: { name: 'Story', hp: 0.7, atk: -2, text: 'Foes are weaker. For the tale.' }, hero: { name: 'Hero', hp: 1, atk: 0, text: 'You’ll win most of the time, and feel it.' }, legend: { name: 'Legend', hp: 1.25, atk: 2, text: 'For people who like the word “lost”.' } };
