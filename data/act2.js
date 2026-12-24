// Act II: four realms, one in each corner of the map, in whatever order you like. Each is a chapter of its own (Four to Seven, by when you get to it), with a file of its own.
// To add one: write its file the way shore.js is written, put it in REALM here, its fights in fights.js and its pages in js/ui/book.js. The map finds out by itself.
import * as SHORE from './shore.js';
import * as STEPS from './steps.js';
import * as STAIR from './stair.js';
export const REALM = { shore: SHORE, steps: STEPS, stair: STAIR };          // the ones that are written so far
export const CORNERS = ['shore', 'steps', 'stair', 'crown'];
// The page every chapter in Act II begins on.
export const PAGES = {
  choose: { title: 'Which First?', text: (x) => (x.left.length > 3 ? ['Nobody’s been to bed. The map’s still standing up on the big table at the Evening Court, with everybody’s elbows round the edge of it. Somebody’s put a soup bowl down in the sea.', `“You can go in any order,” says Lady Gloam. She’s got a pencil behind each ear. “I’ve done the sums. They’re all *exactly* too far.”`] : ['You put the map down on the ground, and undo the ribbon, and step back. It’s got used to you by now. It hardly creaks.', 'There’s a small warm light in the corner that you’ve just come from. The rest of it’s still waiting.']), go: 'Look closer' },
};
export const MAP = { hint: 'Tap a corner to see it. You can go to them in any order.', go: 'Go there', been: 'You’ve been here. They’d be glad to see you. *Later*.',
  soon: ['You lean in, to see. The paper’s still wet here. Somebody’s got as far as pencil, and there’s a small note in the margin. *Not yet,* it says. *Mind the glue.*'], soonest: 'This corner isn’t finished yet. It’s on its way.' };
// Setting off.
export const GOING = {
  shore: (x) => ['“That’s the one that knocked,” you say, and you put your finger on it. It’s warm.', `“I’ll *drive*,” says Dorrie, before anybody else can. Bram’s already packing sandwiches. They’re mushroom.${x.friend('pockets') ? ' Pockets has packed as well. It’s mostly spoons.' : ''} And Inky brings you the saucepan lid. “It’s a *lend*,” she says.`, 'The moths take you over the hills, and down the other side, and as far as the last tree. Then they stop. They can smell salt. They look at you, very sorry, and shake their heads.'],
  stair: (x) => ['“There’s a *dragon* on it,” says Bram, in a voice that he’s trying to keep steady. “It’s a very good drawing,” says Dorrie. The very good drawing breathes out. The ribbon blows off the table.', `You remember her eyes. You remember putting your weapon down. “Everybody told me to *kill* her,” you say. “And did you?” says ${x.friend('pockets') ? 'Pockets' : 'Dorrie'}. Everybody waits. “I don’t think that I *said*,” you say.`, 'It’s four days west, and you can see it for three of them. The moths go slower and slower, and closer and closer together. They put you down by the first stair, very politely. Then they’re gone.'],
  steps: (x) => ['“There’s a *face* on it,” says Bram, with his nose nearly touching the paper. “Is that meant to be…?” Nobody answers him. Dorrie’s put a hand up to her own chin.', x.left.length > 3 ? '“They’ll be very *kind* to you,” says Lady Gloam. “I’d watch out for that.” Inky’s brought you the saucepan lid. “It’s a *lend*,” she says.' : '“They’ll be ever so *kind*,” says Dorrie. “That’s what worries me.”', 'It’s three days south, and it’s uphill for all of them. The moths don’t mind the cold. What they don’t like is the *singing*. You can hear it from the bottom of the mountain. It’s about you, and it’s got a horse in it.'],
};
