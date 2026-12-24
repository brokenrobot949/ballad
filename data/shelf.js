// The words for the shelf, where ballads go when they're finished, or when somebody else's gets started.
const things = (n) => ['Nothing', 'One', 'Two', 'Three', 'Four', 'Five', 'Six', 'Seven', 'Eight', 'Nine', 'Ten'][n] || String(n);
export const SHELF = {
  name: 'The shelf', button: (n) => `${things(n)} ${n === 1 ? 'ballad' : 'ballads'}`,
  hint: 'Tap one, and it’ll come down.', bare: 'There’s nothing on it yet. There’s a ring where somebody’s put a mug.', off: 'Back to the table',
  landed: (name) => `*Thunk*. That’s ${name}’s. It’s still a bit warm.`,
  ended: 'How it went', ribbon: (where) => `There’s a ribbon in it, ${where}.`, table: 'It’s the one that’s on the table.', since: (day) => `Finished on ${day}.`,
  read: 'Read it from the beginning', readSmall: 'A page for every chapter', some: 'Read it so far', someSmall: (n) => (n > 1 ? `The first ${things(n).toLowerCase()} chapters` : 'Chapter One'),
  last: 'Open it at the last page', lastSmall: 'You can always change your mind about the end', on: 'Carry on with it', swap: (name) => `${name}’s will go on the shelf, with a ribbon in it.`, picture: 'As a picture', sheet: 'Character sheet',
  lose: 'Take it off for good', ask: (name) => `You won’t be able to get ${name}’s back. Nobody else knows the words.`, yes: 'Take it off for good', no: 'Leave it where it is', gone: 'There’s a gap, now, where it was.', back: 'Put it back',
  turn: 'Turn the page', shut: 'Shut the book', full: 'There isn’t any room', fullText: (name) => `This browser’s got no space left to put ${name}’s ballad on the shelf, so it’d be lost. Taking something else off the shelf might make enough.`, anyway: (name) => `Lose ${name}’s, and begin another`, leave: 'Leave it on the table',
};
