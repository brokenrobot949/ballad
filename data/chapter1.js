// Chapter One, apart from the fights: every page, everybody in it, and what they say.
// Text can be words, or a function of x: { h: the hero, name, people, cls, keep, has(flag), friend(id), P: pronouns }. *Stars* make italics.
// A choice: skill and target make it a roll (yes and no are what happens); without them it just happens (yes).
// yes and no can hold: text, say, help (a die for the Big Roll), join (a companion), flag, relight (that visit costs no lamp), heal.
// tags: which vows it keeps. if: when it's offered at all.
const STATUE = {
  human: 'He’s human, at least. After that they just guessed.', dwarf: 'You come up to about his knee.', elf: 'They’ve given him ordinary ears. It’s oddly hurtful.', halfling: 'You come up to his shin. There’s a pigeon on him the size of your head.',
  gnome: 'You could live in his boot.', goliath: 'He’s the first person here who’s your size.', dragonborn: 'Nobody seems to have mentioned the scales. Or the snout. Or the fire.', orc: 'No tusks. Somebody must have left them off on purpose.', tiefling: 'There are two little stumps on his head, where somebody has sanded the horns off.',
};
const VOWED = {
  small: '“You go for the little ones first,” says Bram. “Not *at* them. In front of them.”', kneel: '“You don’t half stand up straight,” says Bram. “I’ve been trying it. It hurts.”', lies: '“You could have just told them you were the hero’s cousin,” says Bram. “Would’ve saved ever such a lot of bother.”', behind: '“You keep looking round,” says Bram. “Like you’re counting us.”',
  laugh: '“You were laughing,” says Bram. “In the middle of it. I thought, well, if they’re laughing.”', finish: '“You’re going up there whether we come or not,” says Bram. “Aren’t you.”', first: '“You waited,” says Bram. “You always wait and see if they mean it.”', debts: '“You went back and paid for that table,” says Bram. “Nobody *saw* you break it.”',
};
export const PAGES = {
  mountain: { chapter: 'Before the first page', title: 'The Mountain', text: (x) => [`A hundred years ago: the top of the world, and the last hour of the last day. The sun is going out over your head, a piece at a time, and the dark is coming up the mountain to watch.`, `You’re ${x.name}, at the height of your powers. Nobody ever knows that at the time. Somebody you’d trust with anything is standing at your shoulder. There’s a burn in the page where their face should be.`], go: 'Stand up', skip: 'Skip to a hundred years later' },
  torn: { chapter: '', title: '', text: ['The next page has been cut out.', 'It wasn’t an accident. Somebody used a ruler.'], go: 'Turn to the page after' },
  tomb: { chapter: 'Page One', title: 'The Tomb', text: ['You wake up on cold stone, with your hands folded and your boots polished. It’s dark. Then it isn’t. Something small and warm is burning behind your ribs, and the light of it leaks out between your buttons.'], go: 'Sit up and look around', scene: 'People have been leaving candles here for a hundred years. Somebody short is putting them in a sack.' },
  leaving: { chapter: 'Page One', title: 'The way out', text: (x) => ['The door is solid stone, and there’s a bolt on it as thick as your arm. It’s on the *outside*. To keep the thieves out, you suppose.', `The walls are warm. All of it’s warm, the floor, the roof, the slab with your shape worn into it. Warm as a loaf.${x.friend('pockets') ? ' “Best place in town to nap,” says Pockets.' : ''}`], go: 'Go up into the morning' },
  square: { chapter: 'Page Two', title: 'Restwell', text: ['There used to be a field here. Now there’s a town, built round your grave like a crowd round an accident. RESTWELL, says the sign. FINAL RESTING PLACE OF THE DAWNBRINGER. NO REFUNDS.', 'It’s ten in the morning and black as a boot. Nobody has said so out loud yet. Three lamps are still lit. There were four a minute ago.'], go: 'Look around' },
  inn: { chapter: 'Page Two', title: 'The Dawnbringer’s Arms' },
  camp: { chapter: 'Page Four', title: 'Halfway Up', text: (x) => ['The path up Bell Hill is longer in the dark. Halfway there you find a hollow out of the wind, and stop. There’s one tent. Bram says he wasn’t going to sleep anyway.', `You sit down by the fire, and everything you’ve got comes back to you.${x.friend('pockets') ? ' Pockets cooks. It’s best not to ask.' : ''}`], go: 'Warm your hands' },
  lampside: { chapter: 'Page Six', title: 'The Great Lamp', text: (x) => ['On top of the statue in Restwell there’s a lamp the size of a cart. They say it was lit from your funeral, and it has never once gone out. It’s out.', `The dark is coming down off the hills now like water into a bath. The whole town is in the square, holding hands, and nobody’s got a light but you.`, 'You climb the statue. It’s easier with the crown to hold on to.'], go: 'Put your hand on the lamp' },
};
// What there is to do in the square. You've time for three.
export const SPOTS = {
  posy: { name: 'A child at the statue', icon: 'daisy', who: 'posy' },
  stall: { name: 'Kettle’s Genuine Relics', icon: 'price-tag', who: 'kettle' },
  bram: { name: 'A man up a ladder', icon: 'ladder', who: 'bram' },
  mayor: { name: 'The Mayor, on the steps', icon: 'crown', who: 'mayor' },
  stocks: { name: 'Your goblin, in the stocks', icon: 'imprisoned', who: 'pockets', if: (x) => x.has('beaten') },
};
export const SCENES = {
  posy: { who: 'posy',
    text: (x) => [`The statue is eleven feet tall, with a chin. SIR ALDOUS GOODHELM, it says. THE DAWNBRINGER. HE DIED FOR US. ${STATUE[x.h.people]}`, 'A girl of about nine is putting a daisy on its foot. It’s shut up tight, for the dark. She looks at you. She looks at the light coming through your shirt.'], say: '“You’re *late*,” she says.',
    choices: [
      { id: 'sorry', name: '“Sorry. I got held up.”', icon: 'conversation', skill: 'persuasion', target: 10, tags: ['kind', 'honest'],
        yes: { say: '“Gran said you’d come back,” says Posy. “She said the song’s got a hole in it where the end should be.”', text: 'She gives you the daisy. It opens in your hand.', help: 'posy' }, no: { say: '“That’s what the last one said. There’s been *nine* of you. They all wanted money.”', text: 'She watches you all the way across the square.' } },
      { id: 'pose', name: 'Strike the same pose', icon: 'stone-bust', skill: 'acrobatics', target: 10, tags: ['joke', 'proud'],
        yes: { text: 'One foot on a bucket, chin out, one arm up. Posy looks at the statue, and at you, and at the statue.', say: '“He’s holding it wrong,” she says at last. She gives you the daisy. It opens in your hand.', help: 'posy' }, no: { text: 'The bucket goes over, and so do you.', say: '“He never does *that*,” says Posy.' } },
      { id: 'alone', name: 'Ask why she’s out here alone', icon: 'three-friends', skill: 'insight', target: 10, tags: ['kind'],
        yes: { say: '“Somebody’s got to do it every morning,” says Posy. “Only there wasn’t one today. So I came when I woke up.”', text: 'You tell her she can stop being brave for a minute. She does. Then she wipes her nose, starts again, and gives you the daisy. It opens in your hand.', help: 'posy' }, no: { say: '“I’m not alone,” says Posy. “*He’s* here.” She pats the statue’s toe.', text: 'You’ve been put in your place by a foot.' } },
    ] },
  stall: { who: 'kettle',
    text: (x) => [`KETTLE’S GENUINE RELICS. Forty-one of your finger bones, two shillings each. A bottle of your last breath. Another bottle of your last breath.${x.has('robbed') ? ' And in the middle, on a velvet cushion, your left boot. There’s a goblin under the table counting her money.' : ''}`, `At the bottom of the bargain bin, under JUNK, 2 COPPERS, is ${x.keep}. You’d know it anywhere. It’s the only thing on the stall that’s really yours.`], say: '“All of it’s real,” says Kettle, who has never been asked twice.',
    choices: [
      { id: 'count', name: 'Hold up your hands and count', icon: 'hand', skill: 'intimidation', target: 10, tags: ['honest', 'joke', 'proud'],
        yes: { text: (x) => `One. Two. Three. You do it slowly, out loud, all the way to ten. A crowd gathers. By seven, Kettle has gone the color of candle wax. “Take the junk,” says Kettle. “*Please* put those away.” ${x.has('robbed') ? 'You take your boot as well.' : ''}`, help: 'keep', flag: 'keep' }, no: { say: '“And how many did you START with?” says Kettle, and the crowd claps.', text: 'You have to admit it’s quick.' } },
      { id: 'pay', name: 'Offer to pay for it', icon: 'two-coins', skill: 'persuasion', target: 10, tags: ['pay', 'honest', 'kind'],
        yes: { text: (x) => `You haven’t got two coppers. You’ve been dead. You offer to wash the bottles instead, and you wash them. Kettle watches you do it, and goes a bit quiet, and then wraps ${x.keep} in brown paper as if it were worth something.`, help: 'keep', flag: 'keep' }, no: { say: '“With what?” says Kettle.', text: 'You turn out your pockets. There’s a hundred years of lint.' } },
      { id: 'sleeve', name: 'Slide it up your sleeve', icon: 'cloak-dagger', skill: 'stealth', target: 10, tags: ['bold'],
        yes: { text: 'You can’t steal a thing that’s yours. You feel quite strongly about it, and you’re around the corner before you finish feeling it.', help: 'keep', flag: 'keep' }, no: { say: '“Oi,” says Kettle.', text: 'Kettle has the other end of it. You both pull for a while. You both pretend it never happened.' } },
      { id: 'goblin', name: 'Ask the goblin if she’s hungry', icon: 'pie-slice', skill: 'persuasion', target: 10, tags: ['kind', 'spare'], if: (x) => x.has('robbed'),
        yes: { say: '“There’s eleven of us at home,” she says, after the second pie. “It’s DARK. Nobody would *sell* us candles.”', text: 'Her name is Pockets. She gives you your boot back. She gives you somebody else’s boot as well.', help: 'pockets', join: 'pockets' }, no: { say: '“It’s a TRAP,” says the goblin, and is gone, with both pies.', text: 'You didn’t have two pies a moment ago, either.' } },
    ] },
  bram: { who: 'bram',
    text: ['A very large man is up a very small ladder, trying to light a lamp with a hand that won’t keep still.', '“It’s only dark, Bram,” he’s telling it. “It’s the same as light. There’s just less in it.” Then he sees you looking.'], say: '“I’m the lamplighter,” he says. “I’m *allowed* not to like it.”',
    choices: [
      { id: 'hold', name: 'Hold the ladder', icon: 'ladder', skill: 'athletics', target: 10, tags: ['kind'],
        yes: { text: 'It stops shaking. After a bit, so does he. The lamp catches.', say: '“Nobody ever holds the ladder,” says Bram.', help: 'bram', relight: true }, no: { text: 'You hold the ladder. You hold it so firmly that it comes apart. He’s very nice about it.' } },
      { id: 'near', name: 'Stand where he can see your light', icon: 'candle-light', skill: 'insight', target: 10, tags: ['kind', 'patient'],
        yes: { text: 'You don’t say anything. You just go and be there. The match stops jumping about, and the lamp catches.', say: '“You’re warm,” says Bram, surprised. “It’s like standing by an oven.”', help: 'bram', relight: true }, no: { text: 'He leans over to see what’s glowing. He leans over quite a long way.', say: '“I’m all right,” says Bram, from the ground.' } },
      { id: 'dull', name: 'Tell him what the dark’s like', icon: 'shouting', skill: 'persuasion', target: 10, tags: ['honest', 'joke'],
        yes: { say: '“I’ve been in it a hundred years,” you tell him. “It’s quiet. Bit dull. You’d be fine.”', text: 'He laughs so hard he has to hold on to the lamp. It’s lit before he remembers to be afraid.', help: 'bram', relight: true }, no: { say: '“A *hundred years?*” says Bram, and drops the matches.', text: 'In hindsight, that wasn’t the way to put it.' } },
    ] },
  mayor: { who: 'mayor',
    text: ['The Mayor is on the steps in a great deal of velvet, telling the crowd that the sun is *on its way*. “It’s a slow start,” says Mayor Dray. “We’ve all had one.”', 'Then she sees you, and comes down the steps rather fast.'], say: '“I’ve two hundred beds let for the Hundredth Dawnday,” she says. “I’ve a commemorative *spoon*. If you’re not dead, what exactly have I been selling?”',
    choices: [
      { id: 'truth', name: 'Tell her who you are', icon: 'open-palm', skill: 'persuasion', target: 15, tags: ['honest', 'proud'],
        yes: { say: '“The first mayor’s book,” she says slowly, “says the tomb must be kept *locked*. It doesn’t say what for. I always thought it meant thieves.”', text: 'She looks at your light for some time. Then she takes off her chain and rolls up her sleeves.', help: 'mayor' }, no: { say: '“Of course you are, dear,” says the Mayor, and gives you a spoon.' , text: 'It has your face on it. It isn’t your face.' } },
      { id: 'spoons', name: 'Suggest a second spoon', icon: 'spoon', skill: 'deception', target: 10, tags: ['joke'],
        yes: { say: '“*Before* and *after*,” says the Mayor.', text: 'You can see her doing the sum. It’s a big sum, and it comes out well. She shakes your hand all the way up to the elbow.', help: 'mayor' }, no: { say: '“This is a solemn occasion,” says the Mayor, and moves the spoons away from you.' , text: 'All two hundred of them.' } },
      { id: 'indoors', name: 'Tell the crowd to get indoors', icon: 'shouting', skill: 'intimidation', target: 10, tags: ['bold', 'kind'],
        yes: { text: 'You only say it once. You’d forgotten you could do that. Half the square is home with the shutters closed before the Mayor has finished objecting.', say: '“Well,” she says, looking at the empty cobbles. “*Well*.”', help: 'mayor' }, no: { text: 'Everyone cheers. They think you’re the entertainment.', say: '“Two o’clock, after the brass band,” hisses the Mayor.' } },
    ] },
  stocks: { who: 'pockets',
    text: (x) => [`They’ve caught your goblin. She’s in the stocks with ${x.has('flat') ? 'a crease down the middle' : 'a bandage round her ears'}, and somebody has thrown a turnip. She’s eaten the turnip.`, 'The sign says CANDLE THIEF. Somebody has spelled it wrong, and somebody else has corrected it.'], say: '“Oh, it’s you,” she says. “I’m having a *really* bad day.”',
    choices: [
      { id: 'pin', name: 'Pull out the pin', icon: 'breaking-chain', skill: 'athletics', target: 10, tags: ['bold', 'spare'],
        yes: { text: 'It’s been in there since the last mayor. It comes out with a noise like a cow. Nobody looks round. Everybody’s watching the sky.', say: '“Pockets,” says the goblin, and shakes your hand, and gives you back two of your buttons.', help: 'pockets', join: 'pockets' }, no: { text: 'The pin snaps off short.', say: '“No, no,” says the goblin. “You’ve done *plenty*.”' } },
      { id: 'gave', name: 'Say you gave her the candles', icon: 'domino-mask', skill: 'deception', target: 10, tags: ['kind'],
        yes: { text: 'They were left for you, after all. If anyone can give them away, it’s you. The guard thinks about that for so long that you’ve both gone by the time he’s finished.', say: '“Pockets,” says the goblin. “That’s my name. Not where they are. They’re also in there.”', help: 'pockets', join: 'pockets' }, no: { say: '“Did you,” says the guard, and looks at the other half of the stocks.', text: 'It’s empty. You decide to be going.' } },
      { id: 'why', name: 'Ask what she needed them for', icon: 'conversation', skill: 'insight', target: 10, tags: ['kind', 'patient'],
        yes: { say: '“There’s eleven of us,” she says. “It’s DARK at home. Nobody would sell us any.”', text: 'The guard hears it too. He looks at his boots. Then he looks the other way, quite hard, while you undo the pin. Her name is Pockets.', help: 'pockets', join: 'pockets' }, no: { say: '“Oh, *now* you ask,” says the goblin.', text: 'It’s hard to argue with.' } },
    ] },
  inn: { who: 'marlo',
    text: ['You know this part. You were here at the beginning of the book. Old Marlo sings it wrong, and you put him right, one word at a time, and then the whole inn goes quiet.'], say: '“I’ve sung that song for thirty years,” says Old Marlo. “How would *you* know a thing like that?”',
    choices: [
      { id: 'there', name: '“Because I was there.”', icon: 'open-palm', skill: 'persuasion', target: 15, tags: ['honest', 'proud'],
        yes: { say: '“There’s a verse missing,” says Marlo, very quietly. “Near the end. We all just hum it. I thought somebody forgot.” He looks at you. “*Did* somebody forget?”', text: 'Nobody laughs. It’s the way you said it.', help: 'marlo' }, no: { text: 'Everyone laughs. It’s a friendly laugh. Somebody buys you half a brown.', say: 'Marlo doesn’t laugh. “There’s a verse missing, you know,” he says. “Near the end. We all just hum it.”' } },
      { id: 'hum', name: 'Hum the bit he always hums', icon: 'musical-notes', skill: 'lore', target: 10, tags: ['patient', 'finish'],
        yes: { text: 'There’s a verse missing, near the end. Every singer just hums it. You hum it too, only you go *up* where they all go down. Marlo’s fingers stop on the strings.', say: '“My teacher’s teacher did it that way,” he says. “Nobody alive does it that way.”', help: 'marlo' }, no: { text: 'There’s a verse missing, near the end. Every singer just hums it. You hum it too. You’re very flat.', say: '“Don’t give up the day job,” says Marlo kindly.' } },
      { id: 'read', name: '“I read it somewhere.”', icon: 'open-book', skill: 'deception', target: 10, tags: ['joke'],
        yes: { say: '“You didn’t, though,” says Marlo. “There’s a verse missing, near the end, that nobody’s ever written down. And your lips were moving.”', text: 'He leaves it there. But he moves over on the bench, and puts his hand on your shoulder.', help: 'marlo' }, no: { say: '“In a *book?*” says Marlo, deeply hurt.', text: 'He sings the next one at you. There’s a verse missing, near the end. He hums it very loudly.' } },
    ],
    after: { text: ['Then every candle in the inn leans over to one side, as if something had breathed in.', 'And they go out. All of them. In the whole black room there’s only you.'], say: 'Outside, somebody yells. It sounds like the lamplighter.', go: 'Run' } },

  // at the camp. Nothing here needs a roll.
  talkBram: { who: 'bram', text: ['Bram has the lamp in his lap, and both arms round it.'], say: '“My dad did the lamp at your tomb,” he says. “Fifty years. He used to dry his socks on the walls. He never could work out where the heat came from.” He looks at the fire. “Did it hurt? The real one?”',
    choices: [
      { id: 'yes', name: '“Yes.”', icon: 'open-palm', tags: ['honest'], yes: { text: 'He nods for a while.', say: (x) => `“But you’re going up there anyway,” he says. ${VOWED[x.h.vow]}` } },
      { id: 'joke', name: '“Only when I laughed.”', icon: 'sharp-smile', tags: ['joke'], yes: { text: 'It takes him a moment. Then the whole hollow shakes.', say: (x) => VOWED[x.h.vow] } },
      { id: 'dunno', name: '“I don’t remember. There’s a page gone.”', icon: 'open-book', tags: ['honest', 'patient'], yes: { say: '“Maybe it’s a kindness,” says Bram. “Somebody not wanting you to read it.”', text: (x) => `You hadn’t thought of that. You think about it now. ${VOWED[x.h.vow]}` } },
    ] },
  talkPockets: { who: 'pockets', text: ['Pockets is stirring the pot with somebody’s commemorative spoon.'], say: '“Funny place, your tomb,” she says. “There was *moss*. There was a little tree, coming up through the floor right by your head. In the pitch dark! Nothing grows in the dark.”',
    choices: [
      { id: 'home', name: 'Give her a light to take home', icon: 'candle-light', tags: ['kind', 'pay'], yes: { text: 'You hold a candle to your chest. It catches, which is a new one on both of you. She puts her hands round it.', say: '“I’ll pay you back,” says Pockets. Nobody has ever heard her say that before.' } },
      { id: 'pot', name: 'Ask what’s in the pot', icon: 'camp-cooking-pot', tags: ['joke', 'bold'], yes: { say: '“Turnip,” says Pockets. “And regrets.”', text: 'It’s the best thing you’ve eaten for a hundred years. It’s the only thing you’ve eaten for a hundred years.' } },
      { id: 'sorry', name: '“Sorry about this morning.”', icon: 'open-palm', tags: ['honest', 'spare'], yes: { say: '“S’all right,” says Pockets. “I *was* robbing you.”', text: 'She gives you the biggest turnip.' } },
    ] },
};
// Everyone and everything that can turn up for the Big Roll. Each adds a d4.
export const HELP = {
  posy: { name: 'Posy', icon: 'daisy', line: 'Posy holds up her daisy.' }, keep: { name: (x) => x.keep.replace(/^(an?|the|somebody else’s) /, 'Your '), icon: 'price-tag', line: (x) => `You’ve got ${x.keep} in your pocket.` }, bram: { name: 'Bram', icon: 'ladder', line: 'Bram holds the ladder.' }, mayor: { name: 'The Mayor', icon: 'crown', line: 'The Mayor tells everybody to hush.' },
  pockets: { name: 'Pockets', icon: 'swap-bag', line: 'Pockets has brought all eleven of them.' }, marlo: { name: 'Old Marlo', icon: 'musical-notes', line: 'Old Marlo starts to hum.' }, town: { name: 'The people indoors', icon: 'three-friends', line: 'The people you counted in come out again.' }, hill: { name: 'The lights you freed', icon: 'candles', line: 'Hundreds of small lights come down off the hill.' }, vow: { name: 'Your vow', icon: 'round-star', line: 'You kept your word.' }, bell: { name: 'The bell', icon: 'ringing-bell', line: 'The bell’s still ringing.' },
};
// How the Big Roll comes out. from: the least it takes.
export const BIG = { name: 'Light the great lamp', intro: 'You put your hand on the lamp. And then, one at a time, other people put their hands on you.', alone: 'You put your hand on the lamp. It’s very quiet down there.', what: 'is a dawn', mid: 'is a lamp', low: 'Whatever you roll, something catches.', tiers: [
  { id: 'day', from: 30, name: 'Daybreak', text: ['It catches. It doesn’t catch like a lamp, it catches like a *morning*. The light goes down the streets, and round the corners, and in at the windows, and every cockerel in Restwell makes a complete fool of itself.', 'It isn’t the sun. But nobody there will ever quite be able to tell you the difference.'] },
  { id: 'lamp', from: 20, name: 'Lamplight', text: ['It catches. It isn’t the sun, and nobody’s fooled. But it’s a lamp and it’s *lit*, and the dark comes down to the edge of Restwell and stops there, like a dog that’s been told.', 'People let go of each other’s hands, a bit embarrassed. One or two of them don’t.'] },
  { id: 'candle', from: -99, name: 'One candle', text: ['It catches, just: one flame the size of your thumb, in a lamp the size of a cart. Nobody cheers.', 'Then a small girl holds up a candle, and says please. You light it. She turns round and lights the next one. It takes nearly an hour, and by the end of it there isn’t a dark face in the square.'] },
] };
export const HOOK = { title: 'Good news!', text: (x) => ['Somebody’s running up the south road, blowing a horn and shouting, and not taking turns. “Good news! Good news from Highmarch! He’s *back!* The Dawnbringer! Large as life, kissing babies! He’s opened a *hospital!*”', `The whole of Restwell turns round, very slowly, and looks at you.${x.friend('pockets') ? ' “Told you,” says Pockets. “Taller.”' : ''}`], go: 'See how they’ll sing it' };
// The song. In a verse: {name} the hero's first name, {They} {they} {them} {their} the right pronoun. Verses stay in the past tense so any pronoun fits.
// Every stanza is two halves, and in each stanza every half ends on the same sound, so any first half goes with any second.
export const VERSES = {
  mountain: ['The dark came up the mountainside', 'to put the morning out,', 'and {name} stood, and stood, and stood,', 'and turned the dark about.'],
  gap: ['(There’s a verse here nobody knows.', 'We always hum it.)'],
  opening: ['They shut {name} up in the stone', 'and said the tale was done.', 'A hundred years {they} lay alone', 'and kept a coal of sun.'],
  tomb: { sneak: ['{They} crept as soft as falling snow', 'where candles burned so bright;'], claim: ['“This tomb is mine,” said {name} then,', 'and stood up to full height;'], ask: ['“Are you all right?” asked {name} first,', 'for that was only right;'], ghost: ['{They} wailed as any ghost would wail', 'and gave the thief a fright;'],
    beat: ['the goblin swung, the goblin fell,', 'and so began the night.'], rose: ['{they} fell, and then got up again,', 'and so {they} won the fight.'], statue: ['{their} own stone self came tumbling down', 'and settled up the fight.'], mercy: ['{they} gave the little thief {their} hand', 'and shared with her the light.'], lost: ['the goblin took {their} candlesticks', 'and left {them} to the night.'] },
  town: { posy: ['A child had kept a daisy by', 'for when {they} came to town;'], keep: ['{They} found {their} one true treasure there,', 'marked junk, and quite knocked down;'], bram: ['{They} held the ladder, held the lamp,', 'and talked the shaking down;'], mayor: ['The Mayor looked, and looked again,', 'and smoothed her velvet gown;'], pockets: ['{They} took a goblin by the hand', 'and walked her through the town;'], none: ['Nobody knew {them}. No one would.', '{They} walked all through the town;'],
    marlo: ['and when {they} put the singer right', 'you’d hear a pin drop down.'], laughed: ['{they} told them, “That’s not how it went.”', 'They stood {them} half a brown.'] },
  lamps: { shine: ['{They} stood up in the pitch-black square', 'and called the moths by name;'], herd: ['{They} got the children through the doors', 'before the thick moths came;'], hush: ['{They} cupped {their} hands around {their} heart', 'and hid the little flame;'], ladder: ['Up Bram’s own ladder, hand on hand,', 'to where the great moths came;'],
    beat: ['and when the last had folded up', 'the town was not the same.'], lamp: ['{they} brought a burning lamp down too,', 'and that improved {their} aim.'], lost: ['they took the light from every lamp,', 'and {they} rose, all the same.'] },
  hill: { claim: ['“Those are not yours,” said {name} then,', 'beneath the beacon bell;'], ask: ['{They} asked it, gently, what it did.', 'It took some time to tell;'], rope: ['{They} crept between the leafless trees', 'and waited by the bell;'], joke: ['{They} asked it, “Do you do birthdays?”', 'It didn’t take it well;'],
    beat: ['it folded like an empty coat,', 'and out the small lights fell.'], mercy: ['it gave {them} every candle back,', 'and bowed, and wished {them} well.'], lost: ['it tucked {them} in, and shut the dark', 'above {them} like a shell.'] },
  big: { many: ['And half the town was at {their} back', 'to hold the dark away;'], some: ['And friends enough to fill a cart', 'stood by {them} all the way;'], few: ['And there was hardly anyone', 'to help {them} on {their} way;'],
    day: ['{they} lit the lamp. The roosters crowed', 'and told the town, “It’s day.”'], lamp: ['{they} lit the lamp, and at the wall', 'the dark was made to stay.'], candle: ['{they} lit one wick. They passed it round', 'till half the night was day.'] },
};
export const THANKS = { posy: 'Posy won’t forget that.', keep: 'It’s yours again.', bram: 'Bram won’t forget that.', mayor: 'The Mayor won’t forget that.', pockets: 'Pockets is with you now.', marlo: 'Old Marlo believes you.' };
export const GROW = 'There’s something else, too, right at the back of your mind. A door. Somebody singing on the other side of it.';
