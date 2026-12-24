// A Thousand Steps, one of the four realms in Act II (see act2.js), apart from the fights, which are in steps-fights.js. It's written the same way as shore.js.
// x also has: went (have you been to this realm?), then3.wood (how it ended with the knights in Chapter Three), given (how many people on the stairs you gave some light to).
export const START = 'foot';
export const NAME = 'A Thousand Steps';
export const CARRY = ['jory', 'aldous'];          // who's still with you after this, wherever you go next
export const PAGES = {
  foot: { chapter: NAME, title: 'The Bottom Step', text: ['The road goes round a rock, and turns into stairs. There are a thousand of them, straight up the front of a mountain, with snow on. At the top there’s a cathedral. And on the front of the cathedral there’s a face.', 'It’s forty feet high. It’s got a noble brow, and a chin that you could keep a cow on. “Who’s *that?*” says Bram. Nobody says anything for a bit. “Oh,” says Bram.'], go: 'Join the queue',
    after: ['“I’ll come up with you,” says Jory. “I know where it’s *slippery*.” There’s one stall open, by the bottom step. GENUINE RELICS, it says. OWN A BIT OF THE DAWNBRINGER. “That’s the actual *elbow*,” says Mr. Marrow, holding it out to you.', 'You look at your own elbows. You’ve got both. “I’ve sold *forty* of those,” says Mr. Marrow. And behind him, on the shelves, something starts to rattle.'], on: 'Look behind him' },
  bones: { chapter: NAME, title: 'The Genuine Relics' },
  climb: { chapter: NAME, title: 'What They Came For', text: ['It’s steep, and it’s icy, and it’s crowded. They’ve come from all over, hundreds of them, to ask the saint for something. They’ve all got their heads back, looking up at the face. Nobody’s looking at *you*. Somebody asks you to stop shoving.', '“What do I *do?*” you say to Jory. “I think you just listen to them,” says Jory. “I mean. That’s what the stone one does.”'], go: 'Start climbing' },
  glass: { chapter: NAME, title: 'The Knight in the Window' },
  crypt: { chapter: NAME, title: 'A Place All Ready', text: ['There’s a small door behind the altar, and behind that there’s a stair. It’s just the one. It goes *down*. That makes a thousand, you think.', 'It’s a little round room, as clean as a spoon. There’s a box in it with a glass lid, and a cushion with a dent in the middle. And there’s a very old man up a ladder, with a feather duster. “*Don’t* touch the,” says Abbot Plinth, and turns round.'], go: 'Say hello' },
  face: { chapter: NAME, title: 'Sir Aldous' },
  vigil: { chapter: NAME, title: 'Four Hundred in the Dark', text: ['He’d brought all the snow down with him, off the roof, and it’s put out every lamp on the stairs. There are four hundred people out there. It’s as black as a boot, and it’s all ice, and nobody can see where to put their feet. You can hear them not moving.', 'And up on the front of the cathedral, where the face was, there’s a great big hole, with the wind going in and out.'], go: 'Look up at it' },
};

// ---------------------------------------------------------------- the climb: three landings with two people on each. You can stop for all of them. What you give away, you won't have at the top
export const LANDINGS = [
  { step: 212, ids: ['goose', 'knees'], text: 'Step two hundred and twelve. There’s a bench, and there’d be a view. On the bench there’s a man with a goose.', on: 'Keep climbing' },
  { step: 507, ids: ['twins', 'mason'], text: 'Step five hundred and seven. The bench here has got icicles on it. Somebody’s arguing, and somebody’s tapping.', on: 'Keep climbing' },
  { step: 803, ids: ['tally', 'down'], text: 'Step eight hundred and three. You can hear singing. You can see right up its nose.', on: 'Climb the last bit' },
];
export const SPOTS = {
  goose: { who: 'dunnock', name: 'The man with the goose', icon: 'goose' }, knees: { who: 'ambrose', name: 'The old lady on her knees', icon: 'kneeling' },
  twins: { who: 'twins', name: 'Two children, arguing', icon: 'conversation' }, mason: { who: 'mason', name: 'The woman with the chisel', icon: 'chisel' },
  tally: { who: 'tally', name: 'The man who’s counting', icon: 'abacus' }, down: { who: 'orrin', name: 'Somebody coming <i>down</i>', icon: 'footsteps' },
};
export const CLIMB = { hint: 'You can stop for everybody. But what you give away, you won’t have at the top.', been: 'You’ve seen them', enough: 3,
  top: ['And there’s the door. It’s as tall as a ship. You turn round, and look back down.'],
  lit: 'There’s a small gold light on the stairs in every place where you stopped. They go down and down. They look like the start of something.', dark: 'You can’t see anybody. You can only hear them, a long way down, shuffling their feet.', go: 'Go in' };

export const SCENES = {
  jory: { who: 'jory',
    text: ['There’s a gate at the bottom step, and a hut, and a knight in the hut selling tickets. He’s all in gold. He’s about sixteen. He’s taken off his helmet, and you know those ears. They were in the Long Wood.'], say: (x) => ({ mercy: '“It’s *you*,” whispers Jory. “I told them that you’d said no thank you. They’ve put me on *tickets*.”', lost: '“It’s *you*,” whispers Jory. “I *said* you’d got out. I said, saints don’t *kick*. They’ve put me on *tickets*.”' }[x.then3.wood] || '“It’s *you*,” whispers Jory. “I’ve still got the *dent*.” He shows you. He’s had it polished.'),
    choices: [
      { id: 'in', name: '“I’d like to come in, please.”', icon: 'ticket', skill: 'persuasion', target: 10, tags: ['honest', 'kind'],
        yes: { text: 'He looks up at the face, and he looks at you. He does that several times. Then he tears off a ticket, and writes something on it, and comes out of the hut to open the gate himself.', say: '“I’ve put *Friend of the Saint*,” says Jory. “I didn’t know what else to put.”', help: 'jory' }, no: { say: '“It’s two coppers,” says Jory miserably. “For *everybody*. I did ask.”', text: 'You pay two coppers to go and look at yourself. He gives you a badge. It’s got a chin on it.' } },
      { id: 'pilgrim', name: '“One pilgrim, please.”', icon: 'hood', skill: 'deception', target: 10, tags: ['joke', 'patient'],
        yes: { text: 'You pull your collar up, and buy a ticket, and a badge, and a small candle. “COME FAR?” says Jory, extremely loudly. He’s winking with both eyes. He can’t do just the one.', say: '“I won’t tell a *soul*,” he whispers.', help: 'jory' }, no: { text: 'You pull your collar up. Your face goes on shining out of the top of it, like a lamp in a bucket.', say: '“There’s a person here *on fire!*” shouts somebody helpful.' } },
      { id: 'hands', name: 'Warm his hands up', icon: 'candle-light', cost: 1, tags: ['pay', 'kind'],
        yes: { text: 'They’re blue. He’s been in that hut for six weeks. You hold on to them until they’ve gone pink, and he doesn’t breathe the entire time.', say: '“They say that you’re made of *marble*,” says Jory, looking at his fingers. “I *knew* you weren’t.”', help: 'jory' } },
    ] },

  // ---- the first landing
  goose: { who: 'dunnock',
    text: ['He’s a big man in a small hat. The goose is wearing a scarf. It’s looking at you the way that geese do.'], say: '“I *promised*,” says Mr. Dunnock. “Our Elsie was poorly. I said, make her better, and you can have the goose. And she got better.” He holds it a bit tighter. “Only I hadn’t given it a *name*, then.”',
    choices: [
      { id: 'off', name: '“I’ll let you off.”', icon: 'open-palm', skill: 'persuasion', target: 10, tags: ['honest', 'spare'],
        yes: { text: 'You just say it. He looks at you for a long time, and mostly at your eyes, which are lit up. You see him decide not to ask.', say: '“Right,” says Mr. Dunnock, rather hoarsely. “Right. *Well*. Hear that, Duchess? You’re let *off*.” The goose bites you. It’s a thank-you bite, he says.', help: 'goose' }, no: { say: '“It’s not up to *you*, though, is it?” says Mr. Dunnock, quite kindly, and looks up at the face.' } },
      { id: 'ask', name: 'Ask the goose', icon: 'goose', skill: 'survival', target: 10, tags: ['joke', 'patient'],
        yes: { text: 'You get down, and look her in the eye. It isn’t a nice eye. You tell her that there’s a cathedral up there, all stone, with no pond. She thinks it over. Then she puts her head inside his coat, and *leaves* it there.', say: '“She doesn’t want to *go*,” says Mr. Dunnock. He’s got something in his own eye. It’s this wind.', help: 'goose' }, no: { text: 'You get down, and look her in the eye. That’s not a thing that you do to a goose.', hurt: '1d6' } },
      { id: 'light', name: 'Put a light in her bell', icon: 'candle-light', cost: 1, tags: ['pay', 'kind'],
        yes: { text: 'She’s got a little brass bell round her neck. You put some light in it, and it goes on shining. “There,” you say. “That’s the saint’s goose now. Somebody’s got to look after it. It’d better be *you*.”', say: '“For *ever?*” says Mr. Dunnock. You think for ever, yes.', help: 'goose' } },
    ] },
  knees: { who: 'ambrose',
    text: ['She’s about ninety, and she’s going up on her knees. She’s got a cushion tied to each of them. She does one step, and has a mint, and does another.'], say: '“I said I’d do it on my *knees*,” says Mrs. Ambrose, “if he came home. Well, he came home. That was sixty years ago. I’ve been *meaning* to get round to it.” She looks up. “Is it much further?”',
    choices: [
      { id: 'stand', name: '“The saint says you can stand up.”', icon: 'shouting', skill: 'intimidation', target: 10, tags: ['proud', 'honest'],
        yes: { text: 'You use the big voice. You don’t use it often. It goes right up the stairs, and some snow falls off.', say: '“*Does* he?” says Mrs. Ambrose. “He might have said so on *Tuesday*.” You and Bram get her up, one on each side, and both her knees go off like walnuts.', help: 'ambrose' }, no: { say: '“I’ll thank you not to *interfere*,” says Mrs. Ambrose, and does another one.' } },
      { id: 'carry', name: 'Carry her', icon: 'push', skill: 'athletics', target: 10, tags: ['kind', 'finish'],
        yes: { text: 'She won’t get up. She’s very firm about it. So you and Bram find a plank, and she kneels on the plank, and you carry the plank.', say: '“It still *counts*,” says Mrs. Ambrose, going past a bishop.', help: 'ambrose' }, no: { text: 'You get her up one step. She’s a good deal heavier than she looks. It turns out to be mostly sandwiches.' } },
      { id: 'light', name: 'Do something about her knees', icon: 'candle-light', cost: 1, tags: ['pay', 'spare'],
        yes: { text: 'You put a hand on each of them, and let a bit go. She says a word that you don’t expect from somebody in that bonnet. Then she gets up, all by herself, and does a small dance.', say: '“Sixty *years!*” she shouts, up at the face. “And in the end it was somebody off the *stairs!*”', help: 'ambrose' } },
    ] },
  // ---- the second
  twins: { who: 'twins',
    text: ['They’re seven, and they’re twins, and they’ve got one wish between them. They’ve been here since yesterday. They’ve drawn a line down the middle of the step.'], say: '“It’s got to be the *dog!*” says one. “It’s got to be the *sun!*” says the other. “If there isn’t a *sun*, how’s anybody going to *find* the dog?”',
    choices: [
      { id: 'whistle', name: 'Whistle for the dog', icon: 'sniffing-dog', skill: 'survival', target: 10, tags: ['kind', 'finish'],
        yes: { text: 'You do it the way you used to, with two fingers. It goes all the way down. Nothing happens. And then there’s something coming *up*, a long way off, very fast, with a very large bone in its mouth. You think that you’ve met.', say: '“*BISCUIT!*” yell the twins. So that’s the dog done. They can have the sun.', help: 'twins' }, no: { text: 'You do it with two fingers. What comes is the goose.' } },
      { id: 'half', name: '“You can have half a wish each.”', icon: 'cake-slice', skill: 'insight', target: 10, tags: ['joke', 'patient'],
        yes: { text: 'Half a dog would be the *front* half, you tell them. That’s the half that comes when it’s called. And half a sun would do for now. They go into a corner to talk it over. You hear the word *fair* a good many times.', say: '“We’re doing half a sun,” they say, “and then the dog can find *us*.” They’re sitting on the same side of the line.', help: 'twins' }, no: { say: '“Which half’s got the *tail?*” they say, both together.', text: 'They’re still at it when you go.' } },
      { id: 'light', name: 'Be the sun, for a minute', icon: 'candle-light', cost: 1, tags: ['pay', 'bold'],
        yes: { text: 'You tell them to shut their eyes. Then you open your coat as wide as it’ll go. They both turn pink, and stop talking. One of them’s taken a mitten off, to feel it.', say: '“It’s the same as I *remembered*,” says the smaller one, with her eyes shut. “I thought that I’d made it bigger.”', help: 'twins' } },
    ] },
  mason: { who: 'mason',
    text: ['She’s sitting on the wall with a mallet in her lap, and stone dust in her eyebrows. She’s looking up at the face with one eye shut, and she doesn’t *like* it.'], say: '“It’s the frost,” says Hettie, the mason. “It has a bit off the chin every winter. So every spring, I put a bit on. So did my mother.” She sighs. “You never like to make it *smaller*.”',
    choices: [
      { id: 'side', name: 'Turn your head, and let her look', icon: 'eye-target', skill: 'persuasion', target: 10, tags: ['honest', 'bold'],
        yes: { text: 'She looks at you. She gets down off the wall. She comes right up close, and walks all the way round you with her thumb held out, breathing through her nose.', say: '“It’s *wrong*,” says Hettie. “It’s *all* wrong! You’ve got a *face!*” She’s feeling in her apron for some chalk. “Hold *still*,” she says.', help: 'mason' }, no: { say: '“You’d want more *chin*,” says Hettie, and goes back to looking.' } },
      { id: 'chin', name: '“Is anybody living under that?”', icon: 'nest-birds', skill: 'search', target: 10, tags: ['joke', 'patient'],
        yes: { text: 'It’s only that it’d keep the rain off, you say. You could get a whole family under there. She looks up at it. Her shoulders start to go.', say: '“There *is* one,” says Hettie, when she can talk. “There’s *jackdaws*. They’ve been there since my gran.”', help: 'mason' }, no: { say: '“That’s the finest chin in the *country*,” says Hettie, and takes a firmer hold of the mallet.' } },
      { id: 'light', name: 'Thaw out her fingers', icon: 'candle-light', cost: 1, tags: ['pay', 'kind'],
        yes: { text: 'You have to do them one at a time, and she tells you about each of them. That’s the one she hit in the year of the big snow. That’s the one that does noses.', say: '“I could do an *eyelash* with that,” says Hettie, wriggling it. Then she looks at you for longer than people do. “Have we *met?*” she says.', help: 'mason' } },
    ] },
  // ---- the third
  tally: { who: 'tally',
    text: ['He’s got a lamp, and a notebook, and chalk on his nose. He’s putting a small white cross on every stair.'], say: '“Nine hundred and *ninety-nine*,” says Mr. Tally. His voice cracks. “I’ve done it forty times. It’s called A *Thousand* Steps. It’s on the *tea towels*.”',
    choices: [
      { id: 'count', name: 'Count them with him', icon: 'abacus', skill: 'search', target: 10, tags: ['patient', 'kind'],
        yes: { text: 'You go right back down to the bottom, and you all do it together, out loud. Bram does the crosses. It’s nine hundred and ninety-nine.', say: '“Then it isn’t *me*,” says Mr. Tally. He sits down. He looks ten years younger. “There’s one *missing*. Oh, thank goodness. I thought that I’d gone *funny*.”', help: 'tally' }, no: { text: 'You count them with him. You get a thousand and four.', say: '“*Don’t* help,” says Mr. Tally.' } },
      { id: 'who', name: '“Perhaps somebody took one.”', icon: 'magnifying-glass', skill: 'lore', target: 10, tags: ['bold', 'joke'],
        yes: { text: 'Stairs don’t just get *lost*, you tell him. Somebody’ll have it somewhere. He stares at you. Then he turns to a clean page, and writes down WHO WOULD WANT A STAIR, and underlines it.', say: '“I’d never thought of it as a *crime*,” says Mr. Tally. His eyes are shining.', help: 'tally' }, no: { say: '“Stairs don’t *go* anywhere,” says Mr. Tally. “That’s the whole *point* of them.”' } },
      { id: 'light', name: 'Light up all the crosses', icon: 'candle-light', cost: 1, tags: ['pay', 'finish'],
        yes: { text: 'You put your hand on the nearest one, and let some go. It jumps to the next, and the next, and all the way down. There are nine hundred and ninety-nine small gold crosses, and you can see every one.', say: '“So the gap’s at the *top*,” whispers Mr. Tally. “It goes nine hundred and ninety-nine, and then there’s a *door*.”', help: 'tally' } },
    ] },
  down: { who: 'orrin',
    text: ['She’s the only one going the other way. She’s a knight of the Order, and she’s about seventy. She’s got her helmet under her arm, like a loaf. She isn’t crying. She’s just *finished*.'], say: '“Fifty years,” says Dame Orrin. “Every single morning. I only ever asked it for one thing.” You ask her what it was. “I asked if I was doing all right,” she says. “It never so much as *blinked*.”',
    choices: [
      { id: 'right', name: '“You’re doing all right.”', icon: 'conversation', skill: 'persuasion', target: 10, tags: ['kind', 'honest'],
        yes: { text: 'You say it as if you’d know. You suppose that you *would* know. There isn’t anybody else who would. Dame Orrin puts her helmet on, very quickly, so that nobody can see.', say: 'It drips. “Which way’s *up?*” says the helmet, after a while.', help: 'orrin' }, no: { say: '“That’s nice of you, dear,” says Dame Orrin, and she pats your arm. “But it wasn’t *you* that I was asking.”' } },
      { id: 'swept', name: '“Who sweeps the stairs?”', icon: 'broom', skill: 'insight', target: 10, tags: ['patient', 'finish'],
        yes: { text: 'She does. She does all of them, before breakfast, so nobody’ll slip. And has anybody slipped? She thinks about it. In fifty years, she says slowly, not *one*.', say: '“I suppose that’s a sort of an *answer*,” says Dame Orrin. She’s turned round. She’s looking at all those people going up.', help: 'orrin' }, no: { say: '“*I* do,” says Dame Orrin. “And I dust the nose. It’s a very big *nose*.”' } },
      { id: 'light', name: 'Give her something to hold', icon: 'candle-light', cost: 1, tags: ['pay', 'spare'],
        yes: { text: 'You put it in her hand, and shut her fingers over it. It’s about as big as a pea. She looks at it through the gap. It doesn’t *do* anything. It’s only warm.', say: '“Oh,” says Dame Orrin, after a very long time. “It was never the one on the *front*, was it?”', help: 'orrin' } },
    ] },

  // ---- one stair down
  plinth: { who: 'plinth',
    text: ['It takes him a while to get down the ladder. He comes up to about your elbow. He’s dusted this room every morning for sixty-one years, and there’s never once been anybody *in* it.'], say: '“You’re *shorter*,” says Abbot Plinth. His lip’s wobbling. “It said seven *foot*. I’ve got the cushion all *wrong*.”',
    choices: [
      { id: 'try', name: 'Lie down on it, to see', icon: 'bed', tags: ['kind', 'patient'],
        yes: { text: 'You get in. You put your head where the dent is. It’s much too big, and it’s extremely comfortable. He stands there with the duster in both hands, and looks, and looks.', say: '“Thank you,” whispers Abbot Plinth. “You can get *out* now. I only wanted to see if it’d *do*.”', help: 'plinth' } },
      { id: 'sorry', name: '“I’m sorry I’m not him.”', icon: 'open-palm', tags: ['honest', 'spare'],
        yes: { say: '“Oh, my dear,” says Abbot Plinth. “*He’s* not him. I’ve dusted that chin for sixty-one years. There’s nobody *home*.” He gets out a big handkerchief, and gives it to you. Then he takes it back, and uses it.', text: 'You both sit down on the edge of the box for a bit.', help: 'plinth' } },
      { id: 'missed', name: '“You’ve missed a bit.”', icon: 'magnifying-glass', tags: ['joke', 'bold'],
        yes: { text: 'There’s a terrible silence. Then he looks. He goes over that whole box with his nose. He comes up holding a crumb.', say: '“That’s *mine*,” says Abbot Plinth, very quietly. “I had my lunch in here, once. In the spring. I’ve never told *anybody*.”', help: 'plinth' } },
    ] },
  talkJory: { who: 'jory',
    text: ['Jory’s taken off all his armor. It’s in a heap. He’s sitting next to it in his vest, polishing one boot, over and over.'], say: '“I’ve got to *tell* them,” says Jory. “That it isn’t him. That it never was. They’ve been getting up at *five*.”',
    choices: [
      { id: 'with', name: '“I’ll stand next to you.”', icon: 'three-friends', tags: ['bold', 'honest'],
        yes: { say: '“*Would* you?” says Jory. His ears have gone red. He thinks about it. “Only, you might have to stand on a *box*.”', text: 'There’s one right here, you tell him. It’s got a cushion.' } },
      { id: 'five', name: '“They did get up, though.”', icon: 'broom', tags: ['kind', 'patient'],
        yes: { text: 'There were people on those stairs every morning, you say, and there was somebody to open the door. There was soup. That wasn’t *him*. That was them.', say: '“So it’s not *wasted*,” says Jory. He looks at the boot. You can see his whole face in it.' } },
      { id: 'why', name: '“Why did you join?”', icon: 'conversation', tags: ['joke', 'spare'],
        yes: { say: '“They had *soup*,” says Jory. “I was six.” He rubs at the boot for a bit. “And I liked the part in the song where you go back for the cat.”', text: 'You *did* go back for the cat.' } },
    ] },
  talkMarlo5: { who: 'marlo',
    text: ['There’s somebody sitting on the one stair with his shoes off. It’s Old Marlo. He heard that there might be a verse here, so he walked. He’s got the four strips laid out along his knee, and he isn’t touching them.'], say: '“I’ve hummed that bit nine *thousand* times,” says Marlo. “I used to think, if I could only *know*. Before I’m done.”',
    choices: [
      { id: 'sing', name: '“Well, go on, then.”', icon: 'banjo', tags: ['bold', 'finish'],
        yes: { text: 'He tunes up. He sings right up to the edge of the gap, the way he always has. And you see him not stop. He goes straight out *over* it, like somebody walking on water.', say: '“It goes *up!*” says Marlo. It’s all running into his beard. “All this *time!* It goes *up* there!”', help: 'marlo' } },
      { id: 'hat', name: '“Teach it to everybody.”', icon: 'musical-notes', tags: ['spare', 'honest'],
        yes: { say: '“Somebody took a great deal of trouble so that I *wouldn’t*,” says Marlo.', text: 'That was when you were asleep, you tell him. You’re up now. They can come and look for you if they like. He copies it out four times, and puts one in each shoe, and one in his hat, and one in yours.', help: 'marlo' } },
      { id: 'sit', name: 'Sit down next to him', icon: 'bed', tags: ['kind', 'patient'],
        yes: { text: 'There’s just about room for two. He’s as cold as a spoon. You lean on each other, and you both look at it.', say: '“It’s got *you* in it,” says Marlo, after a while. “That’s what it is. All those windows, and this is the only bit that’s got *you* in it.”', help: 'marlo' } },
    ] },
  talkDorrie5: { who: 'dorrie',
    text: ['Dorrie’s found the way up to the back of the face. It’s hollow. There’s a ladder in it, and a bucket, and somebody’s old sandwich.'], say: '“Nineteen years I’ve been doing him,” says Dorrie. “I thought that I’d feel *small*. He’s just *scenery*, love.”',
    choices: [
      { id: 'better', name: '“You did him better.”', icon: 'theater-curtains', tags: ['kind', 'honest'],
        yes: { say: '“I did, didn’t I?” says Dorrie. She thinks about it. “I had *legs*.”', text: 'She gives him a pat, all the same, somewhere behind the ear. It’s one professional to another.' } },
      { id: 'afraid', name: '“Were you ever scared of him?”', icon: 'ghost', tags: ['patient', 'spare'],
        yes: { say: '“Every night,” says Dorrie. “I used to say sorry to him, in the wings, before I went on. For not being *it*.” She looks at you. “I was saying it to the wrong person, wasn’t I?”', text: 'You’d both have been very bad at it, you tell her. Neither of you has got the chin.' } },
      { id: 'boo', name: 'Shout into the back of it', icon: 'shouting', tags: ['joke', 'bold'],
        yes: { text: 'You both put your heads in, and say BOO. It comes out at the front, forty times as big. There’s a crash, a long way down, and somebody starts praying very fast.', say: '“We *shouldn’t* have,” says Dorrie, holding on to the ladder. “Oh, love. We *shouldn’t*. Do it *again*.”' } },
    ] },
  talkBram5: { who: 'bram',
    text: ['There are ninety lamps on the roof of the cathedral, and every one of them’s pointing at the face. Bram’s got a spanner. He’s turning them round.'], say: '“They’d got them all on *him*,” says Bram. “There’s people on those stairs in the *dark*.”',
    choices: [
      { id: 'other', name: 'Start at the other end', icon: 'old-lantern', tags: ['patient', 'finish'],
        yes: { text: 'You do forty-five each, and you meet in the middle. It’s stopped snowing. You can see the tops of a great many hats.', say: '“You don’t light a lamp so’s folk can look at the *lamp*,” says Bram. It’s about the crossest that you’ve ever heard him.' } },
      { id: 'mind', name: '“Won’t they mind?”', icon: 'prayer', tags: ['honest', 'kind'],
        yes: { say: '“I expect so,” says Bram, and turns another one. *Squeak.* “I’ll say sorry after.”', text: 'He gets a bit of oil out of his pocket, and does the hinge, since he’s there.' } },
      { id: 'saint', name: '“You’d make a good saint.”', icon: 'round-star', tags: ['joke', 'proud'],
        yes: { text: 'He goes the color of a brick. He drops the spanner. It goes down for a long time, and you both listen to it.', say: '“I’ve not got the *chin*,” says Bram.' } },
    ] },
  talkPockets5: { who: 'pockets',
    text: ['Pockets is in front of the collection plate. She’s sitting on both her hands. There’s a whole *heap* of it, all shiny, and there isn’t anybody watching.'], say: '“It’s just *there*,” says Pockets, out of the side of her mouth. “In a *dish*. It’s *horrible*.”',
    choices: [
      { id: 'roof', name: 'Tell her what it’s for', icon: 'house', tags: ['honest', 'kind'],
        yes: { say: '“For the *roof?*” says Pockets. She looks up. Some snow lands on her nose. She thinks for a very long time.', text: 'Then she goes through her hat. *Clink,* goes the plate. It’s a button, but it’s a *good* one.' } },
      { id: 'sit', name: 'Sit on your hands as well', icon: 'three-friends', tags: ['patient', 'joke'],
        yes: { text: 'You sit there side by side, not touching anything, for quite a long time. It gets easier. A monk goes by, and sits down too. He says he’s been wanting to for *years*.', say: '“Is it always like this?” says Pockets. “Being *good?*” It’s mostly this, you tell her.' } },
      { id: 'badge', name: 'Give her your badge', icon: 'medal', tags: ['spare', 'pay'],
        yes: { text: 'It’s the one with the chin on. She holds it in both hands. She breathes on it, and gives it a rub.', say: '“It’s *mine?*” says Pockets. “I didn’t even *take* it.” She puts it on. She’s got her chin stuck out all evening, to match.' } },
    ] },
};

// ---------------------------------------------------------------- the verse that nobody sings. Somebody cut it out, and then they cut it up
export const STRIPS = { title: 'The Four Holy Mysteries', text: (x) => ['He unlocks a cupboard, and there’s a smaller cupboard in it. There are four little gold boxes, and in each box there’s a strip of old paper. PLEASE DO NOT READ, it says on the lids. “So we never *have*,” says Abbot Plinth. “We take them round the garden on your birthday.”', x.named ? `They’ve been cut out of something, with scissors. You know that writing. It’s ${x.pal}’s.` : 'They’ve been cut out of something, with scissors. You know that writing. It’s the same as the letters. It’s your friend’s.'], go: 'Lay them out',
  ask: 'It’s four lines of a song. What order do they go in?', hint: 'Tap them, first to last. It rhymes, like all the rest.', again: 'Start again', put: 'Read it out',
  lines: ['And {name} caught the thing that fell', 'before it touched the snow,', 'and closed two hands around it tight,', 'and never let it go.'], mixed: [2, 0, 3, 1],          // what it says, and how they're lying when you find them
  no: ['', 'You read it out. “That’s not a *verse*,” says Dorrie. “That’s an accident.”', 'You read it out. Abbot Plinth has his eyes shut, very tight. “It’s a bit *modern*,” he says.'],
  open: ['You read it out. And nobody says anything at all.', 'It fits. It goes straight into the gap in the middle of the song, as if it had never been anywhere else.'],
  late: ['“Oh, give it *here*,” says Dorrie. She moves two of them, with one finger. Then she reads it, and she takes her hand away.', 'It fits. It goes straight into the gap in the middle of the song, as if it had never been anywhere else.'], on: 'Read it again' };
export const TRUTH = { title: 'What it says', list: (x) => [
  ['“But that isn’t how it *goes*,” says Jory. “You put the sun *back*. Everybody knows that. You threw it up in the air, and it *stuck*.” He does the throw. It’s in all the windows.', 'You look at the last strip of paper. *And never let it go.* “I don’t think I did,” you say.'],
  ['“You caught it,” says Dorrie slowly, “and you shut your hands. And what did you do with it *then?*” Everybody looks at your coat. It’s shining out through the buttonholes. It always does. You’d stopped noticing.', '“I never put it back at all,” you say. “I’ve still *got* it.”'],
  ['“Then what’s been coming up every *morning?*” says Jory. “For a hundred *years?*” Nobody knows. In the end it’s Bram who says something. He knows about lamps. “Whatever was left,” he says. “You can go a long time on what’s left. It gets a bit yellow.”', x.named ? `So that’s what ${x.pal} couldn’t leave in the song. They wrote it down, and then they got the scissors. You fold up the paper, and put it inside your coat, where it’s warm.` : 'Somebody knew. Somebody wrote it down, and then they couldn’t bear it, and got the scissors. You fold up the paper, and put it inside your coat, where it’s warm.'],
], go: ['Go on', 'And then?', 'Put it away'] };
// What a hundred years of asking comes to. One of them goes with you.
export const PRAYERS = {
  strong: { name: '“Make them strong.”', icon: 'biceps', does: 'You have 1 more Hit Point for every level, from now on.', text: 'It’s only a stub, in half an eggshell. The label’s all in capitals, and one of the letters is backward. It must have been somebody’s first.' },
  brave: { name: '“Don’t let them be scared.”', icon: 'candle-flame', does: 'Your first attack in every fight has advantage, and does 1d8 more damage.', text: 'It’s burned right down on one side. Somebody sat up with this one all night, with their back to a draft.' },
  safe: { name: '“Keep them safe.”', icon: 'angel-wings', does: 'The first hit you take in every fight does half damage.', text: 'There’s no name on it. There’s just a thumbprint in the wax. It’s a very old thumb.' },
};
export const GIFT = { title: 'Somebody asked for you', go: 'Look at them', ask: 'They’re only little ones. Which do you want?', text: ['There are candles all along the wall, hundreds and hundreds of them, burned down to nothing. There’s one for every time that somebody came in here to ask for something. “They weren’t all for *themselves*, you know,” says Abbot Plinth. “A good many were for you. ‘Wherever they’ve got to,’ people say. ‘*Look after them*.’”', 'There are three still lit. He holds out the tray. “You might as well *have* one,” he says.'], again: 'You put it inside your coat, with the other light. It doesn’t go out.' };
export const REST = { hint: 'You slept in the box, in the end, with the lid <i>off</i>. Everything’s come back.', go: 'Go and see who’s up', rattle: ['A bit of snow comes down through the ceiling. Then a bit of ceiling does.', 'Then, a long way up, something goes *crrrack*. It’s the noise that a very big thing makes when it’s been keeping still for a hundred years, and it stops. “That’s the *front*,” says Abbot Plinth.'] };

// Everyone and everything that can turn up for the Big Roll.
export const HELP = {
  jory: { name: 'Jory', icon: 'ticket', line: 'Jory’s got your other hand. He knows where it’s slippery.' }, marrow: { name: 'Mr. Marrow', icon: 'price-tag', line: 'Mr. Marrow’s opened up the stall. It’s candles tonight, and they’re *free*. You can see that it hurts.' }, bones: { name: 'Eleven pilgrims', icon: 'crossed-bones', line: 'There’s a wheelbarrow at the top of the stairs, with a blanket in it. Something in it’s holding up a light.' },
  goose: { name: 'Duchess', icon: 'goose', line: 'The goose goes first, down the middle, with her neck out. Nobody’s going to slip in front of *her*.' }, ambrose: { name: 'Mrs. Ambrose', icon: 'kneeling', line: 'Mrs. Ambrose is standing up. She’s got a candle in each hand, and a mint.' }, twins: { name: 'The twins', icon: 'conversation', line: 'The twins are doing one half each. They’re *racing*.' },
  mason: { name: 'Hettie', icon: 'chisel', line: 'Hettie’s got the big torch down off the scaffold. It takes both arms.' }, tally: { name: 'Mr. Tally', icon: 'abacus', line: '“*One*,” says Mr. Tally, somewhere in the dark. “*Two*.”' }, orrin: { name: 'Dame Orrin', icon: 'broom', line: 'Dame Orrin’s gone on ahead, with a broom.' },
  glass: { name: 'The knight in the window', icon: 'window', line: 'The window’s lit up from the inside. It’s red, and blue, and gold, right down the first flight of stairs.' }, plinth: { name: 'Abbot Plinth', icon: 'feather', line: 'Abbot Plinth has never been out of the front door in his life. He takes hold of your sleeve.' }, marlo: { name: 'Old Marlo', icon: 'musical-notes', line: 'Old Marlo starts to sing. He sings *all* of it.' },
  ada: { name: 'Ada Wick', icon: 'old-lantern', line: 'Ada’s going up the stairs with her pole. She gives every candle a tap, and this time they’re *lit*.' }, arm: { name: 'The Long Arm of the Law', icon: 'mailed-fist', line: 'The Long Arm of the Law does the high-up ones, that nobody else can get to. It’s got a taper between its finger and its thumb.' }, tib: { name: 'The Queen', icon: 'plastic-duck', line: 'The Queen’s got her long glass on you, from three days off. She’s sent a note. *You’ve missed one,* it says. *On the left.*' },
  snib: { name: 'Snib', icon: 'broom', line: 'Snib’s sweeping the snow off, one stair at a time. She’s done it before, on somebody’s *nose*.' }, harriet: { name: 'Dame Harriet', icon: 'visored-helm', line: 'Dame Harriet’s hung a lamp on the end of her lance. She’s holding it up like a lamppost.' }, ingle: { name: 'Ingle', icon: 'dragon-head', line: 'There’s a snore, three mountains off. It’s a *warm* one. All the ice comes off the steps at once.' },
  aldous: { name: 'Sir Aldous', icon: 'stone-bust', line: 'Sir Aldous puts out a hand as big as a barn, and holds it round you all, to keep off the wind.' },
  keeper: { name: (x) => x.pal, icon: 'glowing-hands', line: 'A long way off, a light comes round, and stops, and stays on you. *Long. Long. Short.*' }, maud: { name: 'Maud', icon: 'kraken-tentacle', line: 'There’s a noise from the far edge of everything, like a very big door. It’s Maud. She’s *cheering*.' },
  keep: { name: (x) => x.keep.replace(/^(an?|the|somebody else’s) /, 'Your '), icon: 'price-tag', line: (x) => `You turn ${x.keep} over in your pocket, for luck.` }, pockets: { name: 'Pockets', icon: 'swap-bag', line: 'Pockets has brought eleven candle ends. She knows *exactly* where she got them.' }, dorrie: { name: 'Dorrie Pell', icon: 'theater-curtains', line: '“MIND THE *STEP*, DARLINGS!” shouts Dorrie. You could hear it in Highmarch.' },
  restwell: { name: 'Restwell', icon: 'old-lantern', line: 'There are some people in the queue from Restwell. They’ve brought the *pole*.' }, highmarch: { name: 'Highmarch', icon: 'candles', line: 'A cart’s come up from Highmarch, with nothing in it but candles.' }, court: { name: 'The Evening Court', icon: 'moon', line: 'Down at the bottom somebody says, “There are three stairs, and then a loose one.” The Evening Court doesn’t *need* a light. They’re showing people where to stand.' }, vow: { name: 'Your vow', icon: 'round-star', line: 'You kept your word.' },
};
// What goes up on the front of the cathedral, where the face was.
export const STANDS = {
  who: 'jory', text: ['“There’s always been a *face* on it,” says Abbot Plinth. “People like to have something to look at, when they’re going up.” They’ve all turned round. There are the monks, and the mason, and a great many hats. They aren’t looking at the hole. They’re looking at you.', '“What should we *put?*” says Jory.'],
  choices: [
    { id: 'his', name: '“Put him back. He’s earned it.”', icon: 'stone-bust', tags: ['kind', 'patient', 'spare'], small: 'He listened to everybody for a hundred years. He ought to get the view.' },
    { id: 'mine', name: '“Put me up. The <i>right</i> nose, this time.”', icon: 'chisel', tags: ['honest', 'proud', 'finish'], small: 'They’d know you when they saw you. So would everybody else.' },
    { id: 'open', name: '“Leave it open. Hang a lamp in it.”', icon: 'old-lantern', tags: ['bold', 'joke', 'pay'], small: 'There’d be nobody to look at. There’d only be something to see by.' },
  ],
};
export const BIG = { name: 'Light the stairs', rise: 3, intro: 'You light one candle, and you hold it out. Somebody lights theirs from it. And then they turn round, and hold theirs out to the next one down.', alone: 'You light one candle, and you hold it out.', what: 'is all thousand of them', mid: 'is half of the way down', low: 'Whatever you roll, somebody gets a light.', tiers: [
  { id: 'thousand', from: 54, name: 'All thousand', text: ['It goes down the stairs like something being unrolled. It’s hand to hand to hand, and nobody lets go until the next one’s got it. You can hear it, too. It’s a sort of a *hush*, going away from you.', 'It gets to the bottom. The whole mountain’s got a stripe of gold down it. “Nine hundred and ninety-*nine*,” says somebody. And then, from a small door behind you, where there’s one stair that goes down: “One *thousand*.”'] },
  { id: 'half', from: 42, name: 'Half of the way down', text: ['It goes well. Then the wind gets up, and you lose a few. People put their hands round what’s left, and shuffle together, and share.', 'It gets as far as the bench. After that it’s dark. So the ones at the bottom come *up* to it, on their hands and knees, toward the light, and everybody budges along.'] },
  { id: 'few', from: -99, name: 'Eleven stairs', text: ['It goes out. You light it again. It goes out. You get eleven stairs lit, with your coat held round them, and you can’t get one more.', 'Then somebody sits down on the twelfth, just at the edge, and holds up their hands to it. “This’ll do,” they say. And somebody sits down behind them. You can hear it being passed back, all the way to the bottom, in the dark. *There’s a light. There’s a light. Budge up.*'] },
] };
export const TOLD = {
  his: { thousand: 'It takes forty people, and every rope in the bell tower. They put him up with his eyes *open*, this time. He looks down at all those lights, and at all those faces looking back, and you’d swear that the chin comes up a bit.', half: 'They’ll put him up in the morning. For tonight he’s sitting against the wall with a blanket round him, and people keep stopping to say thank you. He’s got a great deal of practice at being thanked. This time he seems to be *listening*.', few: 'Nobody can lift him in this wind. So he stays at the top of the stairs, with his back to it, and eleven people get down out of the draft behind his ear.' },
  mine: { thousand: 'The mason’s up there already, on a rope, singing. She’s started with the nose, and it’s *your* nose. “Oh,” says somebody on the stairs. They look up, and they look at you, and they look up again. It goes all the way down, behind the lights. *Oh. Oh. Oh.*', half: 'She’s only done one eyebrow by the time she stops for soup. It’s a very *good* eyebrow. People stand in front of it, with their heads on one side. Then they come and have a look at you.', few: '“I can’t do it in the *dark*,” says the mason. So she draws it on the door, in chalk. It’s only about a foot high. It’s got your ears. You go and stand in front of it for a while. Nobody’s ever got them right before.' },
  open: { thousand: 'Bram hangs up the biggest lamp in the place, and there’s nothing up there to look *at*. So people look at the stairs, and the snow, and each other. “It’s a bit of a *draft*,” says Abbot Plinth. He’s got tears all down his face. “I’ve never seen who *comes*.”', half: 'It’s only a hole with a lamp in it. But you can see it from the bottom, and it swings a bit when the wind blows, as if there’s somebody *in*.', few: 'The lamp blows out four times. Every time, somebody climbs up there and lights it again. It’s never the same person. Nobody’s *told* them to.' },
};
const FAR = { shore: 'Right out at the edge, where the land stops, there’s a small light. *Long. Long. Short.* It’s been doing that all night.', stair: 'There’s a mountain that’s higher than this one, with something lying along the top of it. It isn’t snow. It’s *breathing*.', crown: 'There’s a city with no lamps lit at all. You look at it, and somewhere in it a curtain moves.' };
export const HOOK = { title: 'The view from the top', text: (x) => ['You sit down on the top step, all in a row, with your feet on the next one. You can see a very long way from up here.', ...x.left.filter((id) => FAR[id]).map((id) => FAR[id]), '“Right,” says Bram, and gets up. Both his knees go off like walnuts.'], go: 'Get out the map' };
export const GROW = 'You’ve remembered something else, as well. You’re kneeling in the snow with both your hands shut tight. Somebody’s shouting at you. They’re shouting, “Let <i>go!</i>”';

export const VERSES = {
  found: ['And {name} caught the thing that fell', 'before it touched the snow,', 'and closed two hands around it tight,', 'and never let it go.'],          // this goes in the gap, back in Chapter One, once you've found it
  stairs: ['A thousand steps go up the hill', 'to where a stone face stands,', 'and {name} came up behind them all', 'with one light in {their} hands.'],
  bones: { count: ['{They} counted every toe it had', 'and pointed at each bone;'], kind: ['“I think there’s been a mix-up here,”', 'said {name}. “I’ve got my own;”'], mine: ['“That’s *my* left elbow!” {name} cried,', 'in such a dreadful tone;'], pose: ['{They} sat among the relics there', 'as still as any stone;'],
    beat: ['it fell in bits, and up the stairs', '{they} carried every bone.'], mercy: ['{they} asked them each what they’d been called', 'before they were a bone.'], lost: ['it put {them} on a shelf, and wrote', 'a label of its own.'] },
  climb: { goose: ['{They} let a farmer keep his goose,', 'and only just in time;'], knees: ['{They} got a lady off her knees', 'and helped her with the climb;'], twins: ['{They} got two children half a wish', 'in hardly any time;'], mason: ['{They} showed a mason what was wrong', 'beneath the frost and rime;'], tally: ['{They} told a man who’d lost a stair', 'it might have been a crime;'], down: ['{They} met a knight who’d given up', 'and turned her round in time;'],
    none: ['{They} couldn’t help them, one or all,', 'and that’s a weary climb;'], end: ['and all the candles on the stairs', 'stood like a line of rhyme.'] },
  strips: ['Four bits of paper in a box', 'that no one was to know,', 'and {name} laid them end to end:', '“*and never let it go*.”'],
  glass: { hymn: ['{They} sang along, a little flat,', 'and filled up half the hall;'], shine: ['{They} held {their} light up from behind', 'and colors crossed the wall;'], horse: ['“I’ve never had a horse,” said {name},', 'and scandalized them all;'], pews: ['{They} went on elbows through the pews', 'and kept {their} shadow small;'],
    beat: ['and down it came in red and blue,', 'and light came through it all.'], mercy: ['it climbed back up, and left a space', 'beside it on the wall.'], lost: ['it leaded {them} into a pane,', 'where {they} looked rather small.'] },
  face: { eyes: ['{They} climbed, and brushed the snow away', 'so it could see {them} clear;'], who: ['“It’s me you’re meant to be,” said {name},', 'as loud as it could hear;'], ask: ['{They} knelt, and said a prayer to it', 'to sit down over here;'], gutter: ['{They} crept behind the gargoyles, on', 'a ledge beside its ear;'],
    beat: ['it sat down slowly in the snow', 'and shed a great stone tear.'], mercy: ['“You’ve heard enough,” {they} told it. “Rest.', 'I’ll listen now. I’m here.”'], lost: ['it set {them} up there on the front', 'for everyone to cheer.'] },
  lights: { his: ['They put the old face back again', 'to mind the stairs and town;'], mine: ['They carved it new, with {name}’s own nose', 'and {name}’s own worried frown;'], open: ['They left it open to the wind', 'and hung a lantern down;'],
    thousand: ['and hand to hand, a thousand lights', 'went all the long way down.'], half: ['and hand to hand, the little lights', 'went half of the way down.'], few: ['and there were just eleven lights,', 'and people settled down.'] },
};
export const THANKS = { jory: 'Jory won’t forget that.', goose: 'Mr. Dunnock won’t forget that. Nor will the goose.', ambrose: 'Mrs. Ambrose won’t forget that.', twins: 'They won’t forget that. Either of them.', mason: 'Hettie won’t forget that. She never forgets a nose.', tally: 'Mr. Tally’s made a note of it.', orrin: 'Dame Orrin won’t forget that.', plinth: 'He won’t forget that.', marlo: 'Old Marlo won’t forget that.' };
