// Who the hero was before, and what they swore.
export const BACKGROUNDS = {
  baker: { name: 'Baker’s child', place: 'a bakery', skills: ['persuasion', 'insight'], keep: 'a rolling pin', icon: 'camp-cooking-pot', bard: '“A bakery. You know, there *is* a verse about loaves. We thought it was a mistake.”' },
  digger: { name: 'Gravedigger', place: 'a graveyard', skills: ['survival', 'search'], keep: 'a brass button', icon: 'tombstone', bard: '“A graveyard. Handy, in the end. Sorry. Go on.”' },
  acolyte: { name: 'Acolyte', place: 'a temple', skills: ['insight', 'lore'], keep: 'a string of prayer beads', icon: 'prayer', bard: '“A temple. They do say so, at the temple. Loudly, and with a collection plate.”' },
  criminal: { name: 'Criminal', place: 'a cell', skills: ['stealth', 'deception'], keep: 'somebody else’s ring', icon: 'padlock', bard: '“Born in a cell! I’m not singing that in front of the mayor.”' },
  sage: { name: 'Sage', place: 'a library', skills: ['lore', 'search'], keep: 'a very late library book', icon: 'open-book', bard: '“A library. Then who shouted all the way up the mountain?”' },
  soldier: { name: 'Soldier', place: 'an army camp', skills: ['athletics', 'intimidation'], keep: 'a dented cup', icon: 'spartan-helmet', bard: '“An army camp. That’s near enough a palace, if you’ve seen the palace.”' },
};
// A vow earns Inspiration when you keep it. tags: which choices count.
export const VOWS = {
  small: { name: 'Protect the small', swore: 'protect the small', icon: 'three-friends', tags: ['kind', 'spare'], bard: '“Nobody’s ever asked me who the small ones were.”' },
  kneel: { name: 'Never kneel', swore: 'never kneel', icon: 'footsteps', tags: ['proud'], bard: '“There’s a painting of you kneeling. Of *them* kneeling. It’s very big.”' },
  lies: { name: 'Tell no lies', swore: 'tell no lies', icon: 'open-palm', tags: ['honest'], bard: '“No lies. In a *ballad*. Oh dear.”' },
  behind: { name: 'Leave no one behind', swore: 'leave no one behind', icon: 'conversation', tags: ['kind', 'spare'], bard: '“But they went up that mountain alone. Everyone knows that. …Didn’t they?”' },
  laugh: { name: 'Laugh in the dark', swore: 'laugh in the dark', icon: 'sharp-smile', tags: ['joke'], bard: '“That’s not in any version. It ought to be.”' },
  finish: { name: 'Finish what you start', swore: 'finish it', icon: 'check-mark', tags: ['bold', 'finish'], bard: '“Hm. Then I suppose they’d be cross about the ending.”' },
  first: { name: 'Never strike first', swore: 'never strike first', icon: 'peace-dove', tags: ['patient', 'spare'], bard: '“The song *opens* with them striking first. And then there are four more verses of it.”' },
  debts: { name: 'Pay every debt', swore: 'pay every debt', icon: 'two-coins', tags: ['pay', 'honest'], bard: '“There’s a bar bill with that name on it behind this very counter. It’s framed.”' },
};
export const PRONOUNS = { she: { label: 'she / her', they: 'she', them: 'her', their: 'her', self: 'herself' }, he: { label: 'he / him', they: 'he', them: 'him', their: 'his', self: 'himself' }, they: { label: 'they / them', they: 'they', them: 'them', their: 'their', self: 'themself' } };
export const ARMS = 'Butterknife Morning Oathkeeper Old\u00a0Reliable Plain\u00a0Speaking Second\u00a0Thoughts The\u00a0Argument Widow\u2019s\u00a0Friend Kindly Last\u00a0Word Undertaker Sorry Tuesday Candlewright Emberly'.split(' ').map((s) => s.replaceAll('\u00a0', ' '));          // for whoever can't think what to call it
export const NAMES = {
  first: 'Adda Bram Corrie Dunstan Edwyn Fenna Garrick Hesper Idony Jory Katla Lorne Maud Nils Orla Perrin Quilla Rusk Sunniva Tamsin Ulla Verity Wilmot Yarrow Zeph Osk Thora Bexley Cade Ilse'.split(' '),
  last: 'Ashdown Birch Candlewick Dray Emberly Fallow Gorse Hollis Ironwood Kettle Larkin Merriweather Nettle Oakes Penhallow Quick Rook Stonebrook Thistle Underhay Vane Wick Yewdale'.split(' '),
};
