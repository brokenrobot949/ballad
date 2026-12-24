// The Last Shore, one of the four realms in Act II (see act2.js), apart from the fights, which are in shore-fights.js. It's written the same way as the chapters.
// x also has: pal (the name you gave your friend), named, knows (somebody who's helped you in any chapter), then3 (how Chapter Three went: { tier, stand, window }), left (the realms you haven't been to).
export const START = 'quay';
export const NAME = 'The Last Shore';
export const CARRY = ['keeper', 'maud'];          // who's still with you after this, wherever you go next
export const PAGES = {
  quay: { chapter: NAME, title: 'The End of the Land', text: ['The road stops at a harbor. It’s a good one. It’s got a wall, and steps, and thirty iron rings, and a sign that says NO DIVING. It hasn’t got any sea.', 'It’s just *gone*. There’s mud, and then sand, and then dark, with boats lying about in it on their sides, like shoes in a hall. And a mile out, at the far end of all that nothing, there’s a light. *Long. Long. Short.*'], go: 'Find somebody to ask',
    after: ['Then you all see it. Out past the light there’s a line. It’s thin, and white, and it goes the whole way across. It wasn’t there a minute ago.', '“Ah,” says Mr. Oakum. “That’ll be her coming home. That’s six weeks of tide, that is, all at once.” He looks down at the sand, and at the light, a mile off. “I’d *step lively*,” he says.'], on: 'Step lively' },
  crab: { chapter: NAME, title: 'Mrs. Whelk’s House' },
  flats: { chapter: NAME, title: 'The Bottom of the Sea', text: (x) => [`It’s an odd sort of walk. Everything that anybody ever dropped over the side is down here. There are eleven anchors, and a piano, and a great many left boots.${x.friend('pockets') ? ' Pockets has to be carried past the piano.' : ''}`, 'The white line’s thicker now, and you can hear it. “There’s *people* out here,” says Bram. “In the boats. Look, there’s lamps.” There are. There are dozens. You can’t get to them all.'], go: 'Get to who you can' },
  knock: { chapter: NAME, title: 'The Lighthouse', text: ['It’s taller than it looked, and older, and somebody’s painted it every single year, by hand. The water’s round your ankles. There are eleven steps up to the door.', 'It hasn’t got a handle. It hasn’t got a keyhole. It’s got nine bolts, and they’re all on the *inside*. Up at the top the light goes round, and does it again.'], go: 'Knock' },
  keeper: { chapter: NAME, title: 'The Keeper' },
  hearth: { chapter: NAME, title: 'Two Chairs', text: ['It’s a round kitchen, so nothing fits. There’s a stove, and a hundred years of odd cups, and a window with the sea banging on it. There are two chairs. You can see from the floor that there have always been two.', '“That one’s yours,” says the Keeper. “I *dust* it.” They make tea. They put three sugars in yours without asking, and then they stand there and look at the spoon. It’s right. It’s exactly right.'], go: 'Sit down' },
  maud: { chapter: NAME, title: 'Maud' },
  lamp: { chapter: NAME, title: 'Everything That Floats', text: (x) => ['The sea’s back. It’s right up over the harbor wall. And every boat that was lying down out there has sat up, and lifted, and drifted off into the pitch dark, with everybody still in it. You can hear them calling.', `“They want something to steer by,” says ${x.pal}, “and she’s had my lamp half off its hinges.” They pull off the glove with their teeth. The burn goes right across their palm, and it’s *shining*. You can see all the bones. “It’ll have to be this,” they say.`], go: 'Take their hand' },
};

// ---------------------------------------------------------------- out on the sand: three places, two boats in each, and only time for one
export const FORKS = [
  { ids: ['margaret', 'nessa'], text: 'There’s a boat to the left of you with all its oars going. To the right, there’s a puddle, and it’s swearing.', wave: 'It’s a long way off still.', lost: { margaret: 'You look back. The boat that was rowing has gone. There’s only a hole, and it’s full of water.', nessa: 'You look back. You can’t see the puddle any more. It’s all puddle.' } },
  { ids: ['post', 'wrecker'], text: 'There’s a small cold light on the left, going up and down. There’s a small warm one on the right, going from side to side.', wave: 'You can see the foam on it now.', lost: { post: 'You look back, and the cold light’s been picked up, boat and all. It goes off into the dark, bobbing. A letter blows past.', wrecker: 'You look back. The water’s all round that rock, and the lantern’s gone very quiet.' } },
  { ids: ['whale', 'kettle4'], text: 'There’s a hill on the left, and it’s sighing. There’s a stall on the right, and it’s sinking.', wave: 'It’s nearly here. You’re going to have to run.', lost: { whale: 'You look back. The hill’s an island. As you watch, it puts up one small sad fountain.', kettle4: 'You look back. There’s a tablecloth floating out there, with nothing on it. BY APPOINTMENT, it says.' } },
];
export const SPOTS = {
  margaret: { who: 'skipper', name: 'The boat that’s rowing', icon: 'paddles' }, nessa: { who: 'nessa', name: 'The puddle', icon: 'mermaid' },
  post: { who: 'post', name: 'The cold light', icon: 'envelope' }, wrecker: { who: 'wrecker', name: 'The warm light', icon: 'old-lantern' },
  whale: { who: 'bram', name: 'The hill', icon: 'whale-tail' }, kettle4: { who: 'kettle', name: 'The stall', icon: 'price-tag' },
};

export const SCENES = {
  ferry: { who: 'ferry',
    text: ['There’s a man at the top of the harbor steps, and he’s wearing a boat. It’s got no bottom in it. It’s got a pair of braces that go over his shoulders, and he’s standing in the middle, with his boots sticking out underneath.'], say: '“Lighthouse?” says Mr. Oakum, the ferryman. “Hop in.”',
    choices: [
      { id: 'hop', name: 'Hop in', icon: 'boot-prints', skill: 'athletics', target: 10, tags: ['joke', 'kind'],
        yes: { text: 'You hop in. Everybody takes hold of a side, and you pick it up, and off you all go down the steps. There’s a knack to it. It’s mostly *left, right*.', say: '“Forty years I’ve done this crossing,” says Mr. Oakum. “It’s murder on the knees without the water. But I haven’t been *seasick* once.”', help: 'ferry' }, no: { text: 'You hop in. Bram hops in. There’s a noise like a very large biscuit.', say: '“I’ve got a *hammer*,” says Mr. Oakum, after a while. “It’s all right. You go on ahead.”' } },
      { id: 'where', name: 'Ask him where it went', icon: 'waves', skill: 'insight', target: 10, tags: ['patient', 'honest'],
        yes: { say: '“To *look* for it,” says Mr. Oakum. “That’s all a tide is. It goes out and has a look at the sun, and it comes in and tells us. Only there wasn’t one. So it kept going.”', text: 'He’s come down here every morning for six weeks, he says, and stood on the bottom step, so there’d be somebody to tell.', help: 'ferry' }, no: { say: '“Where did *what* go?” says Mr. Oakum.', text: 'He looks. You watch him notice.' } },
      { id: 'fare', name: 'Pay him what you owe', icon: 'two-coins', cost: 1, tags: ['pay', 'honest'],
        yes: { text: 'You do owe him. You’d forgotten. A hundred years ago you went across with somebody who said they’d got the money, and they hadn’t. You put a bit of light in his lantern.', say: '“That was my *great-granddad*,” says Mr. Oakum, looking at it. “He never stopped going on about it. ‘Two of ’em,’ he used to say. ‘*Laughing*.’”', help: 'ferry' } },
    ] },

  // ---- the first pair
  margaret: { who: 'skipper',
    text: ['She’s a fishing boat, the *Patient Margaret*, sitting bolt upright on the sand with six oars out. They’re all going. *Heave. Heave.* They’ve dug themselves quite a hole.'], say: '“Nearly *there!*” shouts the skipper. “Don’t you say a *word!* We’ve had six weeks of *nearly there!*”',
    choices: [
      { id: 'down', name: 'Ask them to look over the side', icon: 'magnifying-glass', skill: 'persuasion', target: 10, tags: ['honest'],
        yes: { text: 'Six people look over the side. There’s a very long silence. Then the smallest one starts to laugh, and it goes all down the boat, and they have to hold on to each other.', say: '“I *said* the fish were quiet,” says the skipper, wiping her eyes. You point at the white line. “Stay in,” you tell her. “It’s coming to *you*.”', help: 'margaret' }, no: { say: '“I can’t *hear* you!” shouts the skipper, with her fingers in her ears. “La la *la!*”', text: 'Nobody can row with their fingers in their ears. They go round and round.' } },
      { id: 'row', name: 'Get in, and take an oar', icon: 'paddles', skill: 'athletics', target: 10, tags: ['kind', 'patient'],
        yes: { text: 'There’s one spare. You sit down, and spit on your hands, and row. It’s a good boat. It’s good company. After a bit somebody says, quite quietly, that they think they might have known for a while.', say: '“We just didn’t like to *stop*,” says the skipper.', help: 'margaret' }, no: { text: 'You catch a crab. It’s an actual crab. It’s not pleased.', hurt: '1d6' } },
      { id: 'turn', name: 'Turn her round, to face the harbor', icon: 'push', skill: 'nimble', target: 10, tags: ['bold', 'finish'],
        yes: { text: 'You and Bram get your backs under her, and *heave*, and all six of them go on rowing the entire time. When the water gets here she’ll be pointing at home.', say: '“She’s *answering!*” shouts the skipper. “She’s coming *round!*” It seems a shame to tell her.', help: 'margaret' }, no: { text: 'You get her as far as sideways. Now they’re rowing at a rock.' } },
    ] },
  nessa: { who: 'nessa',
    text: ['It was a lagoon when she lay down in it. It’s about the size of a bath now, and there’s a mermaid folded up in it, with her chin on her tail. She’s sharing with a lobster. They aren’t speaking.'], say: '“If you’ve come to be *saved*,” says Nessa, “it’s my day off.”',
    choices: [
      { id: 'water', name: 'Fetch her some more water', icon: 'empty-wood-bucket', skill: 'athletics', target: 10, tags: ['kind', 'patient'],
        yes: { text: 'It takes eleven trips, with Dorrie’s helmet. By the end of it she’s got room to unfold, and she does, all nine feet of her, with a noise like somebody shaking out a wet rug.', say: '“*Ohhh*,” says Nessa, with her eyes shut. “I take back what I said. I was going to say it when you’d *gone*.”', help: 'nessa' }, no: { text: 'It’s a very old helmet. By the time you get there you’ve got a wet arm, and about a cupful. The lobster has it.' } },
      { id: 'sing', name: 'Ask her for a song', icon: 'sing', skill: 'deception', target: 10, tags: ['joke', 'spare'],
        yes: { text: 'She’s *terrible*. It’s like a gate. You keep your face perfectly straight for six verses, and at the end of it you ask if there are any more.', say: '“People generally *jump*,” says Nessa. She’s gone pink to the gills. “Into the sea. I thought that was because they *liked* it.”', help: 'nessa' }, no: { text: 'She’s terrible. It’s like a gate. You laughed. You didn’t mean to. The lobster laughed first.', say: '“*Well*,” says Nessa.' } },
      { id: 'warm', name: 'Warm it up for her', icon: 'candle-light', cost: 1, tags: ['pay', 'kind'],
        yes: { text: 'You put your hand in, up to the wrist, and let some go. The whole puddle lights up green, right down to the bottom, and begins to steam. The lobster gets out in a hurry.', say: '“I’ve not been *warm*,” says Nessa slowly, “since there was a *sun*.” She holds on to your hand for a bit longer than she needs to.', help: 'nessa' } },
    ] },
  // ---- the second
  post: { who: 'post',
    text: ['It’s a very small boat, with POST on the side of it, and there’s a ghost sitting in it, dripping. He’s got a sack between his knees. He’s laying out letters along the seat, and turning them over, and feeling the corners.'], say: '“They’re still *damp*,” he says. “Thirty years! I can’t go putting a *damp letter* through somebody’s door. There’s *rules*.”',
    choices: [
      { id: 'dry', name: 'Dry them for him', icon: 'small-fire', cost: 1, tags: ['pay', 'kind'],
        yes: { text: 'You open your coat. There’s a hiss, and a great cloud of steam, and then thirty years of letters go *crackle*, all together, like a fire catching. He picks one up. He holds it to his ear, and flicks it.', say: '“*Crisp*,” says the ghost. You’ve never seen anybody so happy. He gives you one, off the top. “This one’s on your way,” he says.', help: 'post', flag: 'letter' } },
      { id: 'sort', name: 'Help him sort them', icon: 'envelope', skill: 'search', target: 10, tags: ['patient', 'finish'],
        yes: { text: 'You do it by smell. That’s the farms, and that’s the fish end. There’s one that smells of mushrooms, in very round careful writing. *The Founder,* it says. *Wherever you have got to.*', say: '“Never could find *that* one,” says the ghost. “There’s no *street*.” You think you might know the street.', help: 'post', flag: 'letter' }, no: { text: 'You put the farms in with the fish end. He’s very nice about it. He starts again from the beginning.' } },
      { id: 'anyway', name: '“They won’t mind it damp.”', icon: 'open-palm', skill: 'persuasion', target: 10, tags: ['honest', 'spare'],
        yes: { text: 'They’ve been waiting for thirty years, you tell him. They’d take it *wet*. They’d take it in *bits*. He thinks about that. You can see the sand through him, and he’s shaking a little.', say: '“I thought I’d get in *trouble*,” says the ghost. Then he puts on his hat, and picks up his sack. He gives you one. “You’re going that way,” he says. “Would you?”', help: 'post', flag: 'letter' }, no: { say: '“That’s what they *all* say,” says the ghost. “And then they write to the *Postmaster*.”', text: 'He would have to deliver the letter, you point out. He puts his head in his hands. It goes right through.' } },
    ] },
  wrecker: { who: 'wrecker',
    text: ['There’s a man standing on a rock, swinging a lantern. He’s a wrecker. He shows a light where there shouldn’t be one, and ships come and run into it, and then he goes down with a sack.', 'He’s been at it for six weeks. He hasn’t had so much as a canoe.'], say: '“It isn’t the *money*,” says Jem Wrack bitterly. “It’s just not nice, being *ignored*.”',
    choices: [
      { id: 'there', name: 'Ask what happens if he stands over there', icon: 'compass', skill: 'insight', target: 10, tags: ['patient', 'spare', 'honest'],
        yes: { text: 'If he stands *here*, they hit the rocks. So if he stood over *there*. You wait. It takes some time. You can see it going in.', say: '“They *wouldn’t*,” says Jem Wrack. He looks at the lantern as if it’s just spoken. “They’d go *past*. They’d wave. Would they wave?” You think they’d wave.', help: 'wrecker' }, no: { say: '“If I stood over *there*,” says Jem Wrack, “I’d get my feet wet.”', text: 'You can’t fault it.' } },
      { id: 'who', name: 'Tell him who you are', icon: 'crown', skill: 'intimidation', target: 10, tags: ['proud', 'bold'],
        yes: { say: '“You’re *never*,” says Jem Wrack. He gets a mug out of his sack. It’s got you on it. It’s got the chin. He holds it up next to your face. “That’s off the *Happy Return*,” he says. “I’ve had my tea out of you for eleven years.”', text: 'He gives it a wipe. He wants to know what you’d do, if you had a lantern. So you tell him.', help: 'wrecker' }, no: { say: '“And I’m the Queen of the Herrings,” says Jem Wrack.' , text: 'He’s got the hat for it.' } },
      { id: 'shine', name: 'Show him what a light’s for', icon: 'candle-light', cost: 1, tags: ['pay', 'finish'],
        yes: { text: 'You take his lantern, and fill it up. It goes out over the sand for half a mile, and there are faces in it, in the portholes, all turned this way. They’re all *smiling*. Nobody’s ever smiled at it before.', say: '“Oh, no,” says Jem Wrack. “Oh, *blast*. I can’t *wreck* them now, can I? I’ve seen their *faces*.”', help: 'wrecker' } },
    ] },
  // ---- the third
  whale: { who: 'bram',
    text: ['You’d taken it for a hill, until it sighed. It’s a whale. It’s an old one, as big as a church, with barnacles all round its smile. It’s been lying here for six weeks, being polite about it.', 'One small eye goes round to look at you. It’s got a light in it. No. That’s you.'], say: '“We can’t *carry* it,” says Bram. He’s trying to. He’s got his arms round about a foot of it.',
    choices: [
      { id: 'dig', name: 'Dig it a way out', icon: 'spade', skill: 'athletics', target: 10, tags: ['finish', 'bold'],
        yes: { text: 'You dig with the saucepan lid. Bram digs with his hat. By the time the first cold water comes sliding up the ditch and gets in under its chin, it’s begun to shake all over. You think that it’s laughing.', say: '“She’s *ticklish!*” shouts Bram.', help: 'whale' }, no: { text: 'You dig, and the sand runs back in. The whale watches you do it. It’s like being watched by somebody’s grandmother.' } },
      { id: 'hum', name: 'Hum to it', icon: 'musical-notes', skill: 'lore', target: 10, tags: ['patient', 'kind'],
        yes: { text: 'It’s only that old tune. It’s the only one you ever seem to know. The whale hums it back, so low that your boots buzz. When you get to the gap, it stops when you do, and waits, for *exactly* the right time.', say: '“Even the *whales* know it,” says Bram, with his hat off.', help: 'whale' }, no: { text: 'It hums back. You can’t hear it. You can only tell because all your buttons have come off.' } },
      { id: 'hand', name: 'Put your hand on it', icon: 'glowing-hands', cost: 1, tags: ['pay', 'kind', 'spare'],
        yes: { text: 'You put your hand flat on that enormous cold side, and let some go. You can see it travel. It goes all the way along, rib by rib by rib, like somebody going through a big house and lighting the lamps.', say: '“There,” says Bram, very gently, patting the bit that he can reach. “There you are, old girl. *There* you are.”', help: 'whale' } },
    ] },
  kettle4: { who: 'kettle',
    text: (x) => [`SALVAGE, says the sign. There’s an entire sea bed down here with nobody in charge of it, and Kettle’s got most of it on one handcart. It’s up to its axles.${x.has('keep') ? '' : ` There, on the very top, is ${x.keep}.`}`], say: '“I’m not *sinking*,” says Kettle, who’s about a foot shorter than usual. “I’m having a *clearance*.”',
    choices: [
      { id: 'pull', name: 'Pull the cart out', icon: 'push', skill: 'athletics', target: 10, tags: ['kind', 'finish'],
        yes: { text: 'It comes out with a sort of *kiss*. There’s a figurehead on there, and nine anchors, and somebody’s bath. Kettle doesn’t say anything for a moment. It’s most unsettling.', say: '“I’d have thrown the *bath* off first,” says Kettle, “and me last.” Then, very fast: “That’s *thank you*. I’m not saying it twice.”', help: 'kettle' }, no: { text: 'You pull. One boot comes off. It’s the cart’s, somehow. It’s wearing boots.' } },
      { id: 'leave', name: 'Tell Kettle to leave it', icon: 'open-palm', skill: 'persuasion', target: 10, tags: ['honest', 'spare'],
        yes: { text: 'You don’t shout. You just say that there are a great many baths, and there’s only the one Kettle. Kettle opens and shuts a few times, like a purse.', say: '“That’s the *stupidest* piece of valuing I ever heard,” says Kettle, and lets go of the handles, and takes your arm.', help: 'kettle' }, no: { say: '“It’s *stock!*” howls Kettle, hugging an anchor.', text: 'An anchor really isn’t the thing to hug.' } },
      { id: 'mine', name: 'Hold out your hand. <i>Again</i>', icon: 'two-coins', skill: 'intimidation', target: 10, tags: ['proud', 'finish'], if: (x) => !x.has('keep'),
        yes: { text: (x) => `Up to the waist in wet sand, Kettle looks at the sea, and at you, and at ${x.keep}. “*Five* coppers,” says Kettle, but there’s no heart in it.`, say: '“Go on, then,” says Kettle. “I’ve carried it all round the country after you. It’d only get *wet*.”', help: 'keep', flag: 'keep' }, no: { say: '“It’s *six*, now,” says Kettle. “There’s a surcharge. For the *damp*.”', text: 'You have to admire it, really.' } },
    ] },

  // ---- by the stove
  why: { who: 'old',
    text: ['You drink your tea. Nobody says anything for a while. It’s not a bad sort of quiet. You’ve sat in it before.'], say: (x) => `“Go on, then,” says ${x.pal}, to the kettle. “Shout at me. I’ve had it coming for a hundred years.”`,
    choices: [
      { id: 'bolt', name: '“You bolted the <i>door</i>.”', icon: 'door-ring-handle', tags: ['honest', 'bold'],
        yes: { text: 'You hadn’t known that you were going to shout. All the cups ring.', say: '“I *did*,” they say. “I’d do it again. There’s eleven bolts on that door, and I cried on every one of them. Now drink that, it’s going cold.”' } },
      { id: 'old', name: '“You got <i>old</i>.”', icon: 'jester-hat', tags: ['joke'],
        yes: { say: '“I got old?” they say. “I got *old?* You want to try *digging up a harbor* at a hundred and nineteen!” They’re laughing. They’ve got hold of your sleeve. “You look exactly the same,” they say. “It’s *extremely* annoying.”', text: 'Then neither of you is laughing, but they don’t let go of the sleeve.' } },
      { id: 'pour', name: 'Pour them another cup', icon: 'teapot', tags: ['kind', 'patient', 'spare'],
        yes: { text: 'You find the milk without looking for it. It’s where you’d have put it. You turn the cup round, so that the handle’s on their good side.', say: '“Don’t be *nice* to me,” they say, in a very small voice. “I’d got it all worked out for if you *shouted*.”' } },
    ] },
  talkPal: { who: 'old',
    text: (x) => ['They’re sorting out their oilskins by the door. They aren’t looking at you.', x.has('letter') ? 'The letter’s in their top pocket. A corner of it’s sticking out, and every so often they pat it.' : 'There’s a row of pebbles along the window. You count them. There are eleven, and then there’s one a good deal bigger, by itself.'], say: '“How is she?” they say. “Little Gloam. She used to do her sums on my *walls*.”',
    choices: [
      { id: 'chair', name: '“She kept your chair.”', icon: 'three-friends', tags: ['honest', 'kind'],
        yes: { text: 'She won’t sit in it, you tell them, and she won’t let anybody else. She has a stool. They get something in their eye. It’s the salt.', say: '“I left her a *note*,” they say. “I always leave a note. I’m a dreadful coward. I went because I wasn’t getting any *older*, and she was starting to count.”' } },
      { id: 'wrote', name: '“You ought to write to her.”', icon: 'quill', tags: ['bold', 'finish'],
        yes: { say: '“I *did*,” they say. “Every week, for thirty years. I’ve got them all. They’re in the bread bin.”', text: 'You look at them. You go on looking. “I didn’t *send* them,” they say. “Nobody in this kitchen’s got a leg to stand on about *letters*,” you tell them, and put the bread bin by the door, where somebody might take it to the post.' } },
      { id: 'well', name: '“Good at sums.”', icon: 'pencil', tags: ['joke', 'patient'],
        yes: { say: '“*That’ll* be the soup,” they say, enormously proud. Then they think about it. “How *many* sums?”', text: 'You tell them about the notebook. It’s got nine thousand people in it. They sit down on the coal scuttle, and don’t say anything for quite some time.' } },
    ] },
  talkDorrie4: { who: 'dorrie',
    text: ['Dorrie’s sitting very straight on an upturned bucket. She hasn’t taken her eyes off the Keeper since she came in. It’s how other people look at a cathedral.'], say: (x) => `“${x.pal} *wrote* it,” whispers Dorrie. “The ballad. The whole *thing*. I’ve been saying that person’s words for nineteen years. What if I’ve been saying them *wrong?*”`,
    choices: [
      { id: 'ask', name: 'Make her go and ask', icon: 'push', tags: ['bold', 'finish'],
        yes: { text: 'You push her off the bucket. There’s some whispering. Then there’s a shriek, and Dorrie comes back with both hands over her mouth.', say: '“The *chin*,” she says. “The chin was a *joke!* They put it in for a joke, and nobody ever *laughed!*”' } },
      { id: 'do', name: '“Do it for them. Do the speech.”', icon: 'theater-curtains', tags: ['proud', 'kind'],
        yes: { text: 'So she does. She stands on the hearthrug and does the whole of it, chin and all, with a saucepan. The Keeper laughs until they have to be thumped. At the end, though, they get up, and bow. It’s quite a low bow.', say: '“That’s *him*,” they tell her. “That’s him to the *life*. I never met him.”' } },
      { id: 'wrong', name: '“It was <i>all</i> wrong. On purpose.”', icon: 'sharp-smile', tags: ['honest', 'joke'],
        yes: { say: '“Oh,” says Dorrie. She thinks it over. She sits up even straighter. “Then I’ve got it *absolutely right*,” she says.', text: 'You suppose that she has.' } },
    ] },
  talkBram4: { who: 'bram',
    text: ['You find Bram halfway up the stairs, with his sleeve pulled down over his hand, polishing. It’s the biggest lamp in the world, and he’s been let *touch* it. He’s been round the brass twice.'], say: '“It’s got a hundred and forty-four *bits*,” says Bram. “They wash them in vinegar.” He goes a bit pink. “I could stop here,” he says. “If I was the sort that stopped.”',
    choices: [
      { id: 'stay', name: '“You could, you know.”', icon: 'lighthouse', tags: ['spare', 'kind', 'honest'],
        yes: { text: 'You mean it, and he can tell. He looks at the lamp for a good long while. Then he folds up his cloth, and gives it back.', say: '“There’s somebody *here*, though,” says Bram. “It’s got a lamplighter. It’s the ones that *haven’t* that want seeing to.”' } },
      { id: 'need', name: '“I’d be lost without you.”', icon: 'old-lantern', tags: ['honest', 'kind'],
        yes: { say: '“You’d be lost *with* me,” says Bram. “I had the map upside down as far as the hills.”', text: 'He’s smiling, though, all the way down the stairs.' } },
      { id: 'polish', name: 'Get another cloth', icon: 'sparkles', tags: ['patient', 'finish'],
        yes: { text: 'You do the other side. You don’t say much. You can see each other through it, upside down, a hundred and forty-four times.', say: '“When it’s all done,” says Bram, “the sun, and that. I’d like a lamp by some water.” You tell him that you’ll see to it.' } },
    ] },
  talkPockets4: { who: 'pockets',
    text: ['Pockets is sitting in the middle of the floor. She’s got everything out in front of her, in rows. There’s a spoon, and a cup without a handle, and a button. She looks *terribly* upset.'], say: '“They *gave* them to me,” says Pockets. “I had my hand in the drawer, and they said, ‘That one’s nicer.’”',
    choices: [
      { id: 'home', name: '“That’s what it’s like at home.”', icon: 'house', tags: ['kind', 'honest'],
        yes: { say: '“Is it?” says Pockets. She puts the spoon back in the drawer. She takes it out again. She looks round, and puts it back in. “How do you know when you’ve *finished?*”', text: 'You don’t, you tell her. That’s the good thing about it.' } },
      { id: 'steal', name: 'Shut your eyes, and count to ten', icon: 'swap-bag', tags: ['joke', 'kind'],
        yes: { text: 'You count out loud, so she’ll know. There’s a rattle, and a scuffle, and a very small giggle. When you look, the drawer’s empty, and she’s got her hat on, and she’s gone completely round.', say: '“That’s *better*,” says Pockets. *Clank.*' } },
      { id: 'give', name: '“You could give them something.”', icon: 'three-friends', tags: ['spare', 'pay'],
        yes: { text: 'She thinks about that for so long that you wonder if she’s heard. Then she goes through her hat, right down to the bottom, and gets out her second-best candle end, and puts it in the drawer where the spoon was.', say: '“Now we’re *even*,” says Pockets. She doesn’t sound sure that she likes it.' } },
    ] },
};

// ---------------------------------------------------------------- two long, one short
export const KNOCK = { right: 'lls', ask: 'How does it go?', hint: 'Three knocks. The light keeps telling you.',
  no: ['', 'Nothing. Then something heavy gets dragged across the floor, on the other side, and leaned against the door.', '“We’re *shut!*” shouts a voice, a long way up. “Go *round!*” You look. There isn’t a round.'],
  open: ['It goes dead quiet in there. Then something breaks. It sounds like a cup.', 'And then the bolts go back, very slowly, one after another after another. There’s only ever been one person who knocked like that, and only one who used to shout at them for it. You’re just the other way about.'],
  late: ['The water’s up to your knees. “Oh, for *pity’s* sake,” says the voice, a good deal nearer. *Clack,* goes a bolt. *Clack, clack, clack.*', '“If you’re going to *drown*,” it says, “you can do it on the mat.”'] };

// ---------------------------------------------------------------- a name, and the truth, or a quarter of it
export const NAMING = { title: 'What did you call them?', text: ['“It’s gone,” says the Keeper. They’ve got their back to you. “My name. It burned off everything I’d ever written it on, the day I shut your door. And then it went out of my *head*. I’ve been the Keeper for thirty years, and I was the Founder for a bit, and before that it was mostly *oi*.”', 'They turn round. “You’d know, though,” they say. “You used to shout it up the *stairs*.” And there it is, right on the end of your tongue, where it’s been for a hundred years.'], ask: 'Turn round', hint: 'Your friend’s name',
  names: ['Tansy', 'Wick', 'Merrily', 'Bertram', 'Oddo', 'Fern', 'Hobb', 'Pip', 'Juniper', 'Nell', 'Corwin', 'Marigold', 'Ansel', 'Tuck', 'Isolde', 'Barnaby'], go: 'That’s it',
  after: (x) => [`“${x.pal},” says the Keeper. They try it again, more slowly, as if it might have gone off. “*${x.pal}*. Oh, that’s *awful*. No wonder I burned it.” And they laugh, and then they have to hold on to the stove.`, 'All round the kitchen, on the jars, and the towels, and the inside of the door, the scorch marks are filling themselves in. It’s the same word every time.'], on: 'Drink your tea' };
export const TRUTH = { title: 'What they know', list: (x) => [
  [`“You were on *fire*,” says ${x.pal}. “Not so anybody’d notice. *Inside*. Whatever it was you’d caught up there, it was burning you down like a candle, an inch a day. You’d have been gone by the *spring*.”`, '“It only went slow when you were asleep. So I sang you to sleep. It took me four *days*. You never could settle. And we built a box to keep it in, and I shut the lid.” They hold up the hand with the glove. “I was a second too slow. A crumb of it got me. That’s why I’m a hundred and thirty-one.”'],
  ['“I bolted it on the outside, because you’d have got *up*. You always got up. You’d have got up for a *cat*. And I said that you’d died, so nobody’d go and wake you. And I made the song all wrong, so they wouldn’t know who to look for.”', `“That’s all,” says ${x.pal}. “It isn’t a very *good* reason. You were my friend, and I wanted there to *be* a you.”`],
  ['“What *was* it?” you ask. “What did I catch?”', `“I don’t *know*,” says ${x.pal}. “I had my face in the snow. ‘Mind out,’ you said, and I ducked. I *always* ducked. By the time I’d looked up, it was in you. There was a dragon there. It was looking straight at you. ${x.went('steps') ? '' : 'The Order’s got hold of the verse I cut out. '}And I’ve always wondered who it was in Aldermark that *paid* for that trip.”`, ...(x.went('steps') ? [`You get the paper out of your coat, all four bits of it. ${x.pal} looks at it as if it might bite. “I never meant for you to *find* that,” they say. “I couldn’t leave it in. And I couldn’t put it in the *stove*.”`] : []), 'Neither of you says the next bit. Then you do. “I’m up now, though,” you say. “I’m not asleep any more.” They look into their cup. “No,” they say. “You’re not. So I’d get a *move* on, if I were you.”'],
], go: ['Go on', 'And that’s all?', 'Finish your tea'] };
// From Lady Gloam, when she was nine.
export const LETTER = { label: 'The Founder, wherever you have got to', text: ['*You have been gone for eleven days. I have counted. I found the note. I think it is a bad note.*', '*I can do long division now. I have done all of us and all the soup, and if you came back there would still be enough. I checked it twice.*', '*I am keeping your chair. Nobody is allowed. Yours faithfully, G.*'], after: (x) => [`${x.pal} reads it standing up. Then they read it again. They fold it into a very small square.`, '“She *checked* it,” they say. “She checked it *twice*.” Then they go and look out of the window for a while. There’s nothing out there to see.'], go: 'Give it to them', on: 'Leave them be' };
// What they saved for you. Each is worn, and does something.
export const KEPT = {
  flask: { name: 'Your old flask', icon: 'water-flask', wear: ['own/flask'], does: 'You have one more Ember, from now on.', text: 'It’s got a dent in it, where it stopped an arrow. It’s still *warm*. It’s been warm all this time.' },
  gloves: { name: 'Your good gloves', icon: 'winter-gloves', wear: ['gloves/glove_red'], does: 'Every attack that costs you nothing does 2 more damage, from now on.', text: 'The left one’s been darned. You didn’t do that. The fingers remember what to do, and so do yours.' },
  scarf: { name: 'The scarf', icon: 'windsock', wear: ['own/scarf'], does: 'Once in each fight, when you’d fall, you stay up with 1 Hit Point.', text: 'They were halfway through knitting it. They didn’t know when to stop, after that, so they didn’t. It goes round you four times.' },
};
export const BOX = { title: 'They’d kept your things', text: (x) => [`There’s a box under the bed. ${x.pal} has to lie on the floor to get at it. It’s got a label. *HANDS OFF,* it says. *THIS MEANS ME.*`, '“You can’t carry it *all*,” they say. “You’d only lose it. Pick one, and I’ll look after the rest.”'], again: 'It suits you.' };
export const REST = { hint: 'You’ve slept. You slept like a stone, with your boots on. Everything’s come back.', go: 'Go up and see', rattle: ['All the cups start to rattle.', 'Then they stop. Then, a long way over your heads, something goes *creeeak*, like a very big door, or a very small hill. Everybody looks at the ceiling.'] };

// Everyone and everything that can turn up for the Big Roll.
export const HELP = {
  ferry: { name: 'Mr. Oakum', icon: 'paddles', line: 'Mr. Oakum’s nailed the bottom back in. He’s *rowing*.' }, whelk: { name: 'Mrs. Whelk', icon: 'house', line: 'There’s a lamp in Mrs. Whelk’s upstairs window. The house is floating. She’s *steering* it.' }, crab: { name: 'The crab', icon: 'crab', line: 'The crab’s going along the rocks in its new boat, and snapping at anybody who comes too close.' },
  margaret: { name: 'The Patient Margaret', icon: 'fishing-boat', line: 'The *Patient Margaret* is out there already, with all six oars, going the right way.' }, nessa: { name: 'Nessa', icon: 'mermaid', line: 'Nessa’s got somebody’s rope in her teeth. “It’s shtill my day *off!*” she shouts.' },
  post: { name: 'The postman', icon: 'envelope', line: 'There’s a small cold light going from boat to boat. He’s *delivering*.' }, wrecker: { name: 'Jem Wrack', icon: 'old-lantern', line: 'Jem Wrack’s swinging his lantern. He’s standing over *there*.' },
  whale: { name: 'The whale', icon: 'whale-tail', line: 'Something very large comes up underneath the slowest boat, and gives it a lift.' }, kettle: { name: 'Kettle', icon: 'price-tag', line: 'Kettle’s bailing, with a bath. “*Genuine sea!*” shouts Kettle. “Free to a good *home!*”' },
  snib: { name: 'Snib', icon: 'broom', line: 'Snib’s come, with the front half of the Terrible Dragon on. It turns out that it *floats*.' }, harriet: { name: 'Dame Harriet', icon: 'visored-helm', line: 'Dame Harriet’s firing Gerald. There’s a rope on the end of it. “*Catch!*” she shouts.' }, ingle: { name: 'Ingle', icon: 'dragon-head', line: 'There’s a snore, a long way inland. The wind goes round, and all the boats come in a bit *nearer*.' },
  maud: { name: 'Maud', icon: 'kraken-tentacle', line: 'Eight long arms come up out of the dark. There’s a boat in every one of them, held *very* carefully.' }, keeper: { name: (x) => x.pal, icon: 'glowing-hands', line: (x) => `${x.pal} takes hold of your other hand. “*Left* a bit,” they say.` },
  jory: { name: 'Jory', icon: 'ticket', line: 'Jory’s run all the way from the mountain, with a brass bell, and he’s ringing it. He’s going to be sick in a minute.' }, aldous: { name: 'Sir Aldous', icon: 'stone-bust', line: 'Something enormous comes wading out past the harbor, up to its *chin*. It’s got a boat under each arm.' },
  keep: { name: (x) => x.keep.replace(/^(an?|the|somebody else’s) /, 'Your '), icon: 'price-tag', line: (x) => `You turn ${x.keep} over in your pocket, for luck.` }, pockets: { name: 'Pockets', icon: 'swap-bag', line: 'Pockets has got hold of your coat, so you won’t fall in. She’s got her feet against the wall.' }, dorrie: { name: 'Dorrie Pell', icon: 'theater-curtains', line: '“THIS WAY, DARLINGS!” shouts Dorrie. It’s her very biggest voice. You could steer by it.' },
  restwell: { name: 'Restwell', icon: 'old-lantern', line: 'Somebody’s come up the coast road, with a lamp on a pole. There’s a whole town behind them.' }, highmarch: { name: 'Highmarch', icon: 'candles', line: 'And there’s a barge from Highmarch, all over candles, blowing its horn.' }, court: { name: 'The Evening Court', icon: 'moon', line: 'All along the cliff there’s a row of people in dark spectacles, holding up one lamp each. They *walked*.' }, vow: { name: 'Your vow', icon: 'round-star', line: 'You kept your word.' },
};
// What becomes of the crumb of light that your friend's been carrying.
export const STANDS = {
  who: 'old', text: (x) => [`You’ve got hold of ${x.pal}’s hand. The light goes up your arm, and stops at the elbow, as if it’s knocking. It knows you. It’s *yours*.`, `“I can’t put it down,” says ${x.pal}. “I’ve tried. I’m not *complaining*. It’s just been quite a long *day*.” They look at you sideways. “Well? You’re the one with all the *ideas*.”`],
  choices: [
    { id: 'home', name: '“Give it here. You can stop now.”', icon: 'bed', tags: ['kind', 'finish', 'proud'], small: 'They’d only be old, then, like anybody. They could go to bed.' },
    { id: 'keep', name: '“It’s yours. Somebody’s got to mind the light.”', icon: 'lighthouse', tags: ['patient', 'honest'], small: 'They’d go on for as long as it did.' },
    { id: 'share', name: '“Hold it out. Everybody take a bit.”', icon: 'glowing-hands', tags: ['spare', 'bold', 'pay', 'joke'], small: 'Nobody’s ever tried that. It might not even work.' },
  ],
};
export const BIG = { name: 'Bring the boats home', rise: 3, intro: 'You hold it up, as high as you can reach. And one after another, all along the shore, other people hold up theirs.', alone: 'You hold it up, as high as you can reach. It’s very windy up here.', what: 'is every last boat', mid: 'is most of them', low: 'Whatever you roll, somebody gets home.', tiers: [
  { id: 'all', from: 46, name: 'Every last boat', text: ['It goes out over the water like a road. It’s so bright that the fish come up to look. You can see all of them, dozens and dozens, with their little sails up, and every single one of them turns its nose to you, like a dog that’s heard a tin.', 'And they come in. They come in past the rocks, and over the harbor wall, and up the High Street, and tie up at people’s *bedroom windows*. Somebody’s counting. “That’s all,” they keep saying. “That’s *all* of them. That’s all of them!”'] },
  { id: 'most', from: 35, name: 'Most of them', text: ['It wobbles, and it steadies. It’s not a road. It’s more of a path. But one lamp finds it, out there, and then another, and they get in behind each other in a long line, the way that ducks do.', 'You stand there with your arms up until you can’t feel them. When it gets to where there aren’t any more coming, you go on standing there. “They’ll have run down the coast,” says Bram. “There’s beaches, down the coast.” There are. You did look.'] },
  { id: 'one', from: -99, name: 'One small boat', text: ['It sputters, and it’s about as bright as a birthday. The dark comes up all round it, and leans in. You hold it as high as you can. You can’t see one thing out there.', 'And then there’s a bump at the bottom of the steps, and somebody says a word. It’s one small boat, with one small lamp on it. “We just went toward the *nice* one,” says somebody. And they pick up their lamp, and they climb the steps, and stand next to you, and hold it up. And after a bit there’s another bump.'] },
] };
export const TOLD = {
  home: { all: (x) => `You’ve got both halves of it now. You feel about ten feet tall. ${x.pal} is asleep on the stairs with their mouth open, and it’s the first time in a hundred years. Dorrie’s put the scarf round them. Nobody will let anybody *cheer*.`, most: (x) => `${x.pal} looks at their hand. It’s just a hand. It’s got flour on it. “Would you look at *that*,” they say, and yawn so hard that their ears move.`, one: (x) => `“I could sleep for a *week*,” says ${x.pal}, and looks quite startled. “I *could*, you know. I actually could.”` },
  keep: { all: (x) => `“I’m not tired,” says ${x.pal}, watching them come in. They’ve got their chin on the rail. “Isn’t that funny? I was only tired of there being nobody to do it *for*.”`, most: (x) => `${x.pal} puts the glove back on, and buttons it. “I’ll do the coast,” they say. “First light. Well. You know what I mean.”`, one: (x) => `“Well, *somebody’s* got to stop up,” says ${x.pal}, and puts the kettle on.` },
  share: { all: (x) => `It *did* work. It went from hand to hand, all down the stairs, and out of the door, and along the wall, and nobody’s got any less of it. ${x.pal} looks at you very hard. “It’s not *supposed* to do that,” they say slowly.`, most: (x) => `Everybody’s got a bit. They keep opening their hands to look. ${x.pal} has gone quiet. “It never got any *smaller*,” they say. “Did you see that? When you gave it away?”`, one: (x) => `It nearly works. Everybody gets a spark about as big as a crumb of toast. They hold them up all the same. “*Hm*,” says ${x.pal}. It’s the sort of *hm* that somebody writes down.` },
};
const FAR = { steps: 'It touches a great many stairs, and a stone face forty feet high, with snow in its eyes. It looks as if it’s crying.', stair: 'It touches something long, lying along the top of a mountain. The third time, it lifts its head.', crown: 'It touches a city with no lamps lit at all. Every time, somebody there gets up, and shuts a window.' };
export const HOOK = { title: 'And round it goes', text: (x) => ['Bram gets the big lamp back on its hinges. Then he gives it a push, and round it goes, out over the water, and the land, and all that dark.', ...x.left.filter((id) => FAR[id]).map((id) => FAR[id]), `“They’ll have seen that,” says ${x.pal}. “Whoever’s still up.”`], go: 'Get out the map' };
export const GROW = 'You’ve remembered something else, as well. It’s snow, and somebody’s boots, and something very small and very hot, landing in your hands.';

export const VERSES = {
  tide: ['The sea had gone to find the sun', 'and left its floor behind,', 'and {name} went walking down to see', 'whoever {they} could find.'],
  crab: { knock: ['{They} knocked, since it’s polite to knock,', 'upon the crab’s front door;'], rock: ['{They} sat as still as any stone', 'upon the ocean floor;'], side: ['{They} asked it for a dance, and went', 'sideways across the floor;'], hold: ['“Hold on up there!” cried {name}. “Hold on!”', 'above the creature’s roar;'],
    beat: ['it put the house down on the sand', 'and wasn’t seen no more.'], mercy: ['it moved into a better boat', 'and never asked for more.'], lost: ['they gave {them} tea, and set {them} down', 'a half a mile offshore.'] },
  flats: { margaret: ['{They} told a crew to rest their oars', 'for they were rowing sand;'], nessa: ['{They} heard a mermaid sing, and sat,', 'and held her by the hand;'], post: ['{They} took a drowned man’s letters out', 'and put them in his hand;'], wrecker: ['{They} showed a wrecker with a lamp', 'a better place to stand;'], whale: ['{They} sat beside a stranded whale', 'and helped it off the sand;'], kettle4: ['{They} pulled a peddler and a cart', 'by one arm from the sand;'],
    none: ['{They} couldn’t save them, one or all,', 'the way that {they} had planned;'], end: ['and all {they} had to leave behind', 'went drifting from the land.'] },
  knock: { open: ['Two long, one short, upon the door,', 'the way that’s known to one,', 'and someone dropped a cup in there,', 'and nine great bolts were undone.'], late: ['{They} knocked upon the lighthouse door', 'in every way but one,', 'till someone cross came down the stairs', 'and had the bolts undone.'] },
  keeper: { wipe: ['{They} wiped {their} feet upon the mat', 'as heroes seldom do;'], boot: ['{They} told a tale about a boot', 'that two had found in stew;'], step: ['{They} trod upon the keeper’s mop', 'and wouldn’t let it through;'], grin: ['{They} grinned, and someone on the stairs', 'went white, and then went blue;'],
    beat: ['{they} put a hand out, and a hand', 'reached back, and held on, too.'], mercy: ['“Mind out!” {they} cried. The keeper ducked,', 'and stood, and said, “It’s you.”'], lost: ['{they} woke to someone mopping {them}', 'who stopped, and looked, and knew.'] },
  name: ['A hundred years without a name', 'is such a weary while,', 'so {name} leaned in and gave it back,', 'and {pal} began to smile.'],
  maud: { shush: ['{They} sang a lullaby to Maud,', 'who couldn’t sleep at night;'], left: ['Shoulder to shoulder, as of old,', 'they went to left, then right;'], stand: ['{They} stood before the lamp, and said,', '“Now, Maud, that’s not polite;”'], horn: ['{They} blew the foghorn long and loud', 'and gave the gulls a fright;'],
    beat: ['and eight great arms let go the tower', 'and slid down out of sight.'], mercy: ['{they} gave her, in an old jam jar,', 'a little bit of light.'], lost: ['she took the lamp to bed with her', 'and held it very tight.'] },
  boats: { home: ['“Now put it down,” said {name}, “and rest.', 'I’ll carry it today;”'], keep: ['“You keep it lit,” said {name}. “There’s some', 'must go, and some must stay;”'], share: ['{They} broke the light like bread, and passed', 'it round, and gave away;'],
    all: ['and every boat that went to sea', 'came safely up the bay.'], most: ['and most of those that went to sea', 'came safely up the bay.'], one: ['and one small boat with one small lamp', 'came slowly up the bay.'] },
};
export const THANKS = { ferry: 'Mr. Oakum won’t forget that.', margaret: 'Nobody on that boat will forget that.', nessa: 'Nessa won’t forget that. She’ll sing about it.', post: 'He won’t forget that. He’ll put it in writing.', wrecker: 'Jem Wrack won’t forget that.', whale: 'Whales never forget. Or that’s elephants.', kettle: 'Kettle won’t forget that.', keep: 'It’s yours again.' };
