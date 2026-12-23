// Who's on the other side. to beat: ac for weapons, reflex and will for magic. atk: added to 12 for the number you need to defend.
// turns: what it does, in order, round and round. The first one is also what you get if you turn your back. heavy ones are announced a turn early.
// each, count: a crowd that attacks as one. It gets weaker as it gets smaller, so its attacks say per (one die for every two of them).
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
};
// How hard the fights are. It only changes the other side.
export const DIFF = { story: { name: 'Story', hp: 0.7, atk: -2, text: 'Foes are weaker. For the tale.' }, hero: { name: 'Hero', hp: 1, atk: 0, text: 'You’ll win most of the time, and feel it.' }, legend: { name: 'Legend', hp: 1.25, atk: 2, text: 'For people who like the word “lost”.' } };
