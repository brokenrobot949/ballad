// The Dragon's Stair, one of the four realms in Act II (see act2.js), apart from the fights, which are in stair-fights.js. It's written the same way as steps.js.
// x also has: load (what you've got with you for the dragon, at most three of ITEMS).
export const START = 'notice';
export const NAME = 'The Dragon’s Stair';
export const CARRY = ['snib', 'harriet', 'ingle'];          // who's still with you after this, wherever you go next
export const PAGES = {
  notice: { chapter: NAME, title: 'Please Do Not Look', text: ['Every stair up this mountain’s as high as a house. Nobody *built* them. They’re worn down in the middle, as if something used to go up and down here before breakfast. There’s snow on all the other mountains. There isn’t any on this one. You can feel it through your boots. It’s *warm*.', 'There’s a gate, and a small person in a large hat, and a notice. THE DRAGON IS DEAD, says the notice. THERE IS NO NEED TO GO AND LOOK. “Well, that’s a relief,” says Bram.'], go: 'Read the small print',
    after: ['And then something behind the rocks goes *RAAAAAR*. A great green head comes up over the top, with smoke coming out of it. “Oh no,” says Uncle Cob, in a flat sort of voice. “It’s the dragon’s *ghost*. Everybody run away.”', 'It’s fifteen feet long. It’s got terrible teeth. It’s got six feet, and they’re all in different *shoes*.'], on: 'Don’t run away' },
  suit: { chapter: NAME, title: 'The Terrible Dragon' },
  town: { chapter: NAME, title: 'Underfoot', text: (x) => ['There’s a town under the third stair, all chimneys, with its windows wide open. It’s called Underfoot. The pavement’s so warm that there are cats all over it. And if you stand still, you can feel something go *by*, very slowly, a long way down. In. And out.', `“That’s *her*,” says Snib. “She’s not dead. She’s *up* there. You told everybody, ‘She won’t trouble you any more,’ and they all went *ooh*. So we’ve kept it up.” She twists her paws. “Only she can’t *sleep*, ${x.name}. She’s tried. She’s not slept for a hundred years. She’s not slept since *you*.”`], go: 'Not a wink?' },
  slayer: { chapter: NAME, title: 'Dame Harriet' },
  hoard: { chapter: NAME, title: 'Lost Property', text: ['Nine more stairs, and there’s a cave. It’s full of treasure, right up to the roof. There are swords, and shields, and a great many left boots. And every single thing’s got a label tied to it, in very large handwriting.', '*SWORD. MAN WITH BEARD. RAN OFF. WILL PROBABLY COME BACK.* *SANDWICHES (HAM). DID NOT COME BACK.* “It’s what people *dropped*,” says Snib, “when they saw her. She’s kept it all nice. In case they were wanting it.”'], go: 'Have a look round' },
  ingle: { chapter: NAME, title: 'Put Out That Light' },
  eye: { chapter: NAME, title: 'Supposed to Be Dead', text: (x) => ['“You’re supposed to be *dead*,” says Ingle. She’s whispering. It only takes off people’s hats. “So are *you*,” you say. There’s a silence. Then there’s a noise like a landslide in a barrel, and everybody gets hold of something. She’s *laughing*.', `“I did like that,” says Ingle. “‘She won’t trouble you any more.’ It wasn’t even a *lie*. Nobody’s ever done anything so kind for me. ${x.named ? x.pal : 'Your friend'} wrote it down, you know, on a bit of paper. ‘That’s *clever*,’ they said. ‘If you say that somebody’s dead, then nobody comes to look for them. I’ll *remember* that one.’”`], go: 'Oh' },
  bed: { chapter: NAME, title: 'Who’ll Sit Up?', text: ['“I don’t think it’s the light that keeps you up,” says Bram slowly. “I think you’re *listening* for it.” He knows about people who sit up. Ingle doesn’t say anything. She’s got her tail right round the egg. Her head goes down, and down, and then it jerks back up. “If I drop off,” she says, “it’ll get *cold*.”', 'There are lamps coming up the stairs. It’s most of Underfoot. They’ve all brought something to help, and they’ve all stopped at the top, and they’re all looking at the egg.'], go: 'Budge up' },
};

export const SCENES = {
  cob: { who: 'cob',
    text: ['He’s a kobold. He’s about three feet high, and his hat says OFFICIAL on it. He’s standing with both his arms out, so that you can’t see round him. You can see over him quite easily.'], say: '“Dead,” says Uncle Cob. “*Stone* dead. A hundred years, come the spring. The Dawnbringer did it. There was a fight, and everything. Ooh, it was *horrible*.” He’s reading it off his hand.',
    choices: [
      { id: 'me', name: '“But <i>I’m</i> the Dawnbringer.”', icon: 'sunrise', skill: 'persuasion', target: 10, tags: ['honest', 'proud'],
        yes: { text: 'You undo your top button. It lights up his whole hat. He looks at you, and he looks at his hand, and he looks at you again. It doesn’t say anything about this on his hand.', say: '“We *told* them,” whispers Uncle Cob. “Like you said. We’ve told *everybody*.”', help: 'cob' }, no: { say: '“That’s what the last one said,” says Uncle Cob. “And *he* had a chin.”' } },
      { id: 'sorry', name: '“I’m so sorry. Was it quick?”', icon: 'daisy', skill: 'deception', target: 10, tags: ['joke', 'kind'],
        yes: { text: 'You take your hat off. You ask him if there’ll be flowers. He wasn’t ready for flowers. His lip’s begun to go.', say: '“She was a *lovely* dragon,” says Uncle Cob. “She still *is*. *Was!* Oh, *bother*.”', help: 'cob' }, no: { say: '“Very,” says Uncle Cob. “Mind the gate on your way out.”' } },
      { id: 'print', name: 'Read the <i>very</i> small print', icon: 'magnifying-glass', skill: 'search', target: 10, tags: ['patient', 'finish'],
        yes: { text: 'It’s right at the bottom. You have to lie down. *PS. SHE ISN’T REALLY,* it says. *BUT PLEASE DON’T TELL ANYBODY. IT’S A SECRET. YOURS FAITHFULLY, EVERYBODY.*', say: '“That bit’s not *for* you!” says Uncle Cob. “That bit’s for *us!*”', help: 'cob' }, no: { text: 'It’s right at the bottom. You have to lie down. *IF YOU CAN READ THIS,* it says, *YOU ARE LYING DOWN.*' } },
    ] },

  // ---- the town: six people, and every one of them knows how to get somebody off to sleep
  churn: { who: 'nan',
    text: ['Nan Tully keeps a yak. It’s as big as a shed, and its name’s Geoffrey, and it’s a girl. They’ve both got the same hair.'], say: '“Warm milk,” says Nan Tully. “My mother swore by it. My mother swore by most things. You’ll want a whole *churn*, for one that size. And you’ll have to get it out of Geoffrey.”',
    choices: [
      { id: 'milk', name: 'Milk the yak', icon: 'hand', skill: 'survival', target: 10, tags: ['patient', 'finish'],
        yes: { text: 'You warm your hands up first. You’ve got just the hands for it. Geoffrey looks round, very surprised, and then she shuts her eyes.', say: '“She’s never done *that* for me,” says Nan Tully.', help: 'nan' }, no: { text: 'You warm your hands up first. You overdo it. Geoffrey goes twice round the town, and you go with her.', hurt: '1d6' } },
      { id: 'please', name: 'Say please to Geoffrey', icon: 'conversation', skill: 'persuasion', target: 10, tags: ['kind', 'joke'],
        yes: { text: 'You take off your hat, and ask her, right in the ear. You tell her who it’s for. She gives you a long look through all that hair. Then she walks over to the churn by herself, and *stands* there.', say: '“Well, I’ll be blowed,” says Nan Tully. “I’ve been doing it all *wrong*.”', help: 'nan' }, no: { text: 'You ask her, right in the ear. She eats your collar.' } },
      { id: 'light', name: 'Keep it hot, all the way up', icon: 'candle-light', cost: 1, tags: ['pay', 'honest'],
        yes: { say: '“I’ve got a churn all ready,” says Nan Tully. “But it’ll be stone cold by the ninth stair.”', text: 'So you put a bit of light in the bottom of it. After a minute it starts to steam. Geoffrey comes and stands with her nose in the steam, and you have to push her off.', help: 'nan' } },
    ] },
  quilt: { who: 'purl',
    text: ['Miss Purl’s knitting. She’s been at it since she was nineteen, and it’s all the one blanket. It goes out of the door, and down the lane, and twice round the pump, and back in through the window.'], say: '“I never knew who it was *for*,” says Miss Purl. “I only knew that it had to be *big*. But you can’t have it, dear. It isn’t finished.” She isn’t looking at you. “I don’t know what I’d *do*, you see. If it was finished.”',
    choices: [
      { id: 'two', name: '“She’s going to need two.”', icon: 'conversation', skill: 'insight', target: 10, tags: ['kind', 'patient'],
        yes: { text: 'It’ll have to be washed, you tell her. It’ll have to be *dried*. What’s the poor thing meant to have on while it’s on the line?', say: 'The needles stop. “*Two*,” says Miss Purl. She’s gone quite pink. “I’ll need a great deal more *green*.”', help: 'purl' }, no: { say: '“It’s not *done*,” says Miss Purl, and she moves her chair, so that it’s standing on the end.' } },
      { id: 'row', name: 'Do the last row yourself', icon: 'wool', skill: 'nimble', target: 10, tags: ['finish', 'bold'],
        yes: { text: 'She lets you have the needles. You do the whole row, with your tongue out, and you drop a stitch, right in the middle. She looks at that hole for a long time.', say: '“Leave it,” says Miss Purl. “That’s how she’ll know that it was *people*.”', help: 'purl' }, no: { text: 'You do the whole row, with your tongue out. You’ve knitted your own sleeve to it.' } },
      { id: 'light', name: 'Knit some light into it', icon: 'candle-light', cost: 1, tags: ['pay', 'spare'],
        yes: { text: 'You wind it in with the wool, gold in with the green, just for the last bit. It runs back along the rows. It goes out of the door, and down the lane, and round the pump. She’s never seen it all at *once*.', say: '“Oh,” says Miss Purl. “It *is* done. Look. I think it’s been done for *years*.”', help: 'purl' } },
    ] },
  gravel: { who: 'mould',
    text: ['There’s a professor standing on a box, reading out loud. There are nine chairs in front of him. There’s somebody asleep in every one.'], say: '“*A Complete History of Gravel*,” says Professor Mould. “In nine volumes. I give a reading every evening. Nobody’s ever stayed awake to hear how it *ends*.” He looks at them all, over his glasses. “I expect that they work very hard.”',
    choices: [
      { id: 'pebbles', name: '“And what about <i>pebbles?</i>”', icon: 'stone-pile', skill: 'lore', target: 10, tags: ['joke', 'patient'],
        yes: { say: '“*Pebbles!*” cries Professor Mould. He has to get down off his box. Nobody’s ever asked him a question before. “I’ve a great deal to say about *pebbles*.”', text: 'He says it. It takes until teatime. Then he gives you Volume Three, with all the best parts marked.', help: 'mould' }, no: { say: '“We don’t discuss *pebbles*,” says Professor Mould coldly.' } },
      { id: 'truth', name: '“They’re not tired. It’s the <i>book</i>.”', icon: 'open-palm', skill: 'persuasion', target: 10, tags: ['honest', 'bold'],
        yes: { text: 'You tell him as kindly as you can. He looks along all nine chairs. And there’s somebody up there, you say, who hasn’t slept for a hundred years, and nobody in the world’s been able to help her. You think that *he* might.', say: '“*Useful*,” says Professor Mould. He says it again, to see how it feels. “Do you know, nobody’s ever *said*.”', help: 'mould' }, no: { say: '“Everyone’s a critic,” says Professor Mould. He starts Volume One again, *louder*.' } },
      { id: 'light', name: 'Hold the light till he’s finished', icon: 'candle-light', cost: 1, tags: ['pay', 'finish', 'kind'],
        yes: { text: 'His candle’s nearly out, so you stand behind his shoulder, and he reads by you. You get all the way to the last page of Volume Nine. It’s about a small white stone that he picked up once, on a beach, with somebody. You can’t see properly. It’s the *draft*.', say: '“That’s how it ends,” says Professor Mould. He gives you Volume Three. He keeps the stone.', help: 'mould' } },
    ] },
  lullaby: { who: 'tumble',
    text: ['Mr. Tumble’s walking up and down with a baby on his shoulder. He’s got a coat on over his nightshirt, and one shoe. The baby’s wide awake. She looks *delighted*.'], say: '“I know every lullaby there is,” says Mr. Tumble. “I’ve made up nine more. They all *work*.” He walks into the pump, and says sorry to it. “They work on *me*.”',
    choices: [
      { id: 'hold', name: 'Hold the baby', icon: 'baby-face', skill: 'insight', target: 10, tags: ['kind', 'patient'],
        yes: { text: 'She looks at your chin. She looks at the light coming out of your collar, and she gets hold of some of it. And then her eyes go, first the one, and then the other.', say: '“How did you *do* that?” whispers Mr. Tumble. He’s asleep before you can tell him. He’s still humming, though. You write it down.', help: 'tumble' }, no: { text: 'She looks at you for a very long time. Then she’s sick in your hood.' } },
      { id: 'laps', name: 'Do some laps of the pump', icon: 'walking-boot', skill: 'athletics', target: 10, tags: ['finish', 'joke'],
        yes: { text: 'You do forty. By then the baby’s had enough, and so has the pump. Mr. Tumble’s sitting on the step, just for a second, and he sings you Number Nine with his eyes shut, right to the end.', say: '“So *that’s* how it finishes,” says Mr. Tumble. “I’ve never been awake for it.”', help: 'tumble' }, no: { text: 'You do forty. She thinks it’s *wonderful*. She’d like to go faster.' } },
      { id: 'light', name: 'Give her a night-light', icon: 'candle-light', cost: 1, tags: ['pay', 'honest'],
        yes: { text: 'It’s only a crumb of it, in an eggcup. You put it on the windowsill. The baby looks at that, and she stops looking at everything else.', say: '“It was the *dark*,” says Mr. Tumble slowly. “She doesn’t like the *dark*. And every night I’ve been blowing the candle *out*.”', help: 'tumble' } },
    ] },
  flock: { who: 'wat',
    text: ['Wat’s got some sheep. They’re standing along the wall in a very tidy row, and they all look extremely well rested. Wat doesn’t.'], say: '“They’re *counting* sheep,” says Wat. “Professionals. There’s meant to be eleven. Only, I’ve never got past *six*.” He rubs his eyes. “I lie there and I think, what if there’s one *missing?*”',
    choices: [
      { id: 'count', name: 'Count them for him', icon: 'abacus', skill: 'insight', target: 10, tags: ['patient', 'finish', 'kind'],
        yes: { text: 'One. Two. You look at your boots, for three and four. You think about cold soup. Seven… *eight*… You hold on to the wall. Nine. Ten.', say: '“*Eleven*,” you say. Wat’s eyes have filled right up. “They’re all *there*, then,” says Wat. “They’ve been there all the *time*.”', help: 'wat' }, no: { text: 'One. Two. Three. Four. Fi' } },
      { id: 'walk', name: 'See if they’ll follow you', icon: 'footsteps', skill: 'survival', target: 10, tags: ['bold', 'joke'],
        yes: { text: 'You set off, and you don’t look round. That’s the trick of it. *Pat, pat, pat,* go a great many small feet, just behind you.', say: '“They’ve never done that for *me*,” says Wat. “I always *look*.”', help: 'wat' }, no: { text: 'You set off, and you don’t look round. You get quite a long way.' } },
      { id: 'light', name: 'Put a light on the last one', icon: 'candle-light', cost: 1, tags: ['pay', 'spare'],
        yes: { text: 'She’s small, and she’s always at the back. You hang a bit of light round her neck. Now he’s only got to look for that. If *she’s* there, then they all are.', say: '“I’m going to call her *Eleven*,” says Wat.', help: 'wat' } },
    ] },
  flat: { who: 'dot',
    text: ['Dot’s five. She’s sitting on her front step, and there’s something under her arm. It was a rabbit, once. It’s been slept on so much that you could put it through a letterbox.'], say: '“This is Mister Flat,” says Dot. “He’s *very* good at it. I can’t do it without him.” She looks up the mountain. She thinks. “Hasn’t she got *anybody?*”',
    choices: [
      { id: 'lend', name: '“Just till the morning. I promise.”', icon: 'heart-plus', skill: 'persuasion', target: 10, tags: ['honest', 'kind'],
        yes: { text: 'She looks at you very hard, to see if you’re the sort. Then she explains it all to Mister Flat, in what’s left of his ear, and she puts him in your hands.', say: '“He goes on the *left*,” says Dot.', help: 'dot' }, no: { say: '“When’s *morning?*” says Dot.', text: 'You open your mouth. There’s only a gray bit, these days, round about lunchtime. She puts him back under her arm.' } },
      { id: 'swap', name: 'Turn out your pockets', icon: 'swap-bag', skill: 'deception', target: 10, tags: ['spare', 'joke'],
        yes: { text: 'You’ve got some string, and a button, and half a mushroom sandwich. She goes through it all, very seriously. She doesn’t want any of it.', say: '“You can’t *have* him,” says Dot. “But you can be in *charge* of him.”', help: 'dot' }, no: { text: 'You’ve got some string, and a button, and half a mushroom sandwich. She has the sandwich. She keeps the rabbit.' } },
      { id: 'light', name: 'Leave her a light instead', icon: 'candle-light', cost: 1, tags: ['pay', 'bold'],
        yes: { text: 'It’s in a jam jar. She looks at it for a bit. Then she puts it under her arm, on the left, to see if it fits.', say: '“It’s *warm*,” says Dot. “All right. But he’s got to come *back*.”', help: 'dot' } },
    ] },

  // ---- the lost property
  talkSnib: { who: 'snib',
    text: ['Snib’s still got the front of the Terrible Dragon on. She’s sitting inside it, with the jaw propped up on a helmet, so that she can see out.'], say: '“My gran was the front end,” says Snib. “And *her* gran. If people *knew* about her, and they didn’t mind, then we wouldn’t have to.” She pulls at a tooth. It’s a clothes peg. “I don’t know what I’d *be*.”',
    choices: [
      { id: 'tall', name: '“What would you <i>like</i> to be?”', icon: 'conversation', tags: ['kind', 'patient'],
        yes: { say: '“*Tall*,” says Snib, straightaway. Then she thinks about it. “I’d like to go somewhere, and have somebody say, ‘Who’s that?’ And it’d be me.”', text: '“Who’s that?” says Dorrie, from right across the cave. She doesn’t even look up from her sewing. “It’s *me!*” says Snib.' } },
      { id: 'scared', name: '“You scared <i>me</i>.”', icon: 'ghost', tags: ['spare', 'joke'],
        yes: { say: '“Did I *really?*” says Snib. “Which bit?”', text: 'The teeth, you say. The teeth, and the smoke, and the way that it sort of *looked* at you. She has you say it twice more. By the end you nearly believe it.' } },
      { id: 'dead', name: '“I was made up, too.”', icon: 'stone-bust', tags: ['honest', 'finish'],
        yes: { text: 'There was somebody going round being you for a hundred years, you tell her, and all that time you were in a box. And one day you got up. It’s a bit *cold*, at first. It’s all right, though. You can do your own voice.', say: '“What’s my own voice?” says Snib. And you both listen. It’s that one.' } },
    ] },
  talkHarriet: { who: 'harriet',
    text: ['Dame Harriet’s stopped in front of a helmet. It’s got the same crest on it as hers. She’s holding the label a long way off, because she hasn’t got her glasses.'], say: '“*LADY GRICE. SHOUTED. SAT DOWN. CRIED. GAVE HER SOUP*,” reads Dame Harriet. “That’s my *grandmother*. She told us that it got away.”',
    choices: [
      { id: 'soup', name: '“It must have been good soup.”', icon: 'camp-cooking-pot', tags: ['joke', 'kind'],
        yes: { say: '“She never would eat anybody else’s,” says Dame Harriet. “She’d always say, ‘I’ve *had* better.’” She gives a sort of cough. “I thought that she was being *rude*.”', text: 'She puts the helmet on. It fits.' } },
      { id: 'why', name: '“Why didn’t she tell you?”', icon: 'open-palm', tags: ['honest', 'patient'],
        yes: { text: 'She’s quiet for so long that you think she hasn’t heard. Then she takes a pencil out of her armor, and writes something on the back of the label. *COLLECTED,* it says. *WITH THANKS.*', say: '“I expect that she was waiting for one of us to *ask*,” says Dame Harriet.' } },
      { id: 'letter', name: 'Ask her about that letter', icon: 'envelope', tags: ['bold', 'finish'],
        yes: { say: '“It came from Aldermark,” says Dame Harriet. “No name on it. Very good *paper*.” She frowns. “It didn’t want the dragon *dead*, now that I come to think. It only wanted to know what the dragon had *seen*.”', text: 'You both look at that for a while. Neither of you likes it.' } },
    ] },
  talkDorrie6: { who: 'dorrie',
    text: ['Dorrie’s got the back half of the Terrible Dragon across her knees, and a needle in her mouth. She’s letting out the seams.'], say: '“Twice a day, they’ve done this,” says Dorrie. “For a hundred *years*, love. And the whole *point* of it is that everybody runs away before the end.”',
    choices: [
      { id: 'clap', name: 'Give them the end', icon: 'theater-curtains', tags: ['kind', 'finish'],
        yes: { text: 'So they do it, right there, in between the helmets, with you and Dorrie sitting on a shield. It turns out there’s a *song*. There’s a bit where it lays an egg. Nobody runs away.', say: '“*BRAVO!*” roars Dorrie. The back legs burst into tears.' } },
      { id: 'notes', name: '“Have you got any notes?”', icon: 'quill-ink', tags: ['honest', 'joke'],
        yes: { say: '“*Eleven*,” says Dorrie. “And I’m not giving them one of them.” She bites off the thread. “When you’ve been that brave for that long, you don’t want *notes*. You want new *elastic*.”', text: 'She’s already done it. It’s double-stitched.' } },
      { id: 'us', name: '“Remind you of anyone?”', icon: 'mirror-mirror', tags: ['patient', 'spare'],
        yes: { text: 'She doesn’t answer for a bit. She’s sewing on an ear.', say: '“I used to think that I was *pretending*,” says Dorrie. “But it’s only pretending if nobody’s *safer* after.” She holds it up. It looks extremely fierce. “There, now.”' } },
    ] },
  talkBram6: { who: 'bram',
    text: ['Bram’s reading the labels. He started at the door, two hours ago. He’s got as far as the boots.'], say: '“They’re all *left* ones,” says Bram. “She’s written it down, look. ‘*HOPPED*.’ ‘*HOPPED*.’ ‘*HOPPED, IN THE SNOW*.’” He’s got one in each hand. “They’ll have had cold *feet*, all those people.”',
    choices: [
      { id: 'round', name: '“We could take them back.”', icon: 'swap-bag', tags: ['bold', 'finish'],
        yes: { say: '“Could we?” says Bram. “After, I mean. When it’s all done. I could get a *cart*.” You’ve never seen him look so happy.', text: 'He starts putting them in order of villages.' } },
      { id: 'dragon', name: '“Poor old dragon.”', icon: 'dragon-head', tags: ['kind', 'patient'],
        yes: { say: '“That’s what *I* thought,” says Bram. “Every time there’s somebody at the door, she thinks, ‘Ooh, *company*.’ And then there’s only a *boot*.”', text: 'He gives it a wipe with his sleeve, and he puts it back very straight.' } },
      { id: 'yours', name: 'Look at Bram’s feet', icon: 'barefoot', tags: ['joke', 'honest'],
        yes: { text: 'He’s got odd ones on. He’s always had odd ones on. You’ve never liked to ask.', say: '“My grandad had it off a man who’d been up a *mountain*,” says Bram. And then he stops, and looks down, and goes very red. “*Oh*,” says Bram.' } },
    ] },
  talkPockets6: { who: 'pockets',
    text: ['Pockets is in the middle of the biggest heap of treasure in the world, with both hands behind her back. She’s gone a very odd color.'], say: '“They’ve all got *names* on,” says Pockets. “You can’t take it if it’s got a *name* on. It *looks* at you.”',
    choices: [
      { id: 'label', name: 'Write her a label', icon: 'price-tag', tags: ['kind', 'pay'],
        yes: { text: '*POCKETS,* you put. *GOBLIN. DID NOT RUN OFF.* She has you read it to her four times. Then she ties it on to her own ear.', say: '“So if I get *lost*,” says Pockets, “somebody’ll *keep* me.”' } },
      { id: 'desk', name: '“They could use someone on the desk.”', icon: 'ringing-bell', tags: ['bold', 'spare'],
        yes: { say: '“*Me?*” says Pockets. “Giving things *back?*” She tries it. She picks up a spoon, and holds it out, and shuts her eyes. You take it. “*Ow*,” says Pockets. “Do another one.”', text: 'She’s done nine by bedtime. She says it’s like having a tooth out, only *nice*.' } },
      { id: 'turn', name: 'Turn one of the labels over', icon: 'magnifying-glass', tags: ['joke', 'finish'],
        yes: { text: 'It’s on a very small gold cup. *ONE CUP,* it says on the front. And on the back: *IF NOBODY WANTS IT, IT’S FOR WHOEVER ASKS.* You show it to her. She goes and finds Snib, and she stands on one leg, and she *asks*.', say: '“She said *yes!*” yells Pockets, from the other end of the cave. “I only had to *SAY!*”' } },
    ] },
};

// ---------------------------------------------------------------- what do you take to a dragon who can't sleep? You can ask everybody, but you can only carry three
export const SPOTS = {
  churn: { who: 'nan', name: 'The lady with the yak', icon: 'cow' }, quilt: { who: 'purl', name: 'Somebody knitting', icon: 'wool' },
  gravel: { who: 'mould', name: 'A man on a box, reading', icon: 'open-book' }, lullaby: { who: 'tumble', name: 'A very tired father', icon: 'baby-face' },
  flock: { who: 'wat', name: 'A shepherd, yawning', icon: 'sheep' }, flat: { who: 'dot', name: 'A small girl on a step', icon: 'rabbit' },
};
export const ITEMS = {          // what each of them does is in moves.js, under the same name
  churn: { name: 'A churn of hot milk', icon: 'milk-carton', does: 'Pull the tab, and she stops for a drink. She loses a turn.' },
  quilt: { name: 'The whole blanket', icon: 'wool', does: 'Over her head. Three turns of being tangled up in it.' },
  gravel: { name: 'Volume Three', icon: 'open-book', does: 'Read to her. She’s nodding for three turns, and she mostly misses.' },
  lullaby: { name: 'Number Nine', icon: 'musical-notes', does: 'Sing it. She’s nodding for two turns, and it does you good as well.' },
  flock: { name: 'Eleven sheep', icon: 'sheep', does: 'Let them go. She’d sooner fall over than tread on one.' },
  flat: { name: 'Mister Flat', icon: 'rabbit', does: 'Show him to her. She’s more careful, and she’s easier to talk to.' },
  pillow: { name: 'Snib’s own pillow', icon: 'feather', does: 'Throw it. It’s better than nothing.' },
};
export const TOWN = { hint: 'Everybody’s got something that they swear by. You can ask them all, but you can only carry <i>three</i>.', been: 'You’ve been', most: 3, go: 'Start climbing', swap: 'Change what you’re carrying', title: 'You’ve only got two arms', ask: ['And a back. Three things, then. Which are you taking?'], done: 'That’ll do',
  got: (x) => (x.load.length ? ['“Is it *heavy?*” says Snib. It’s eighteen stairs, and every one of them’s as high as a house. “I’ll carry the *front*,” says Snib.'] : ['“You can’t go up with *nothing*,” says Snib. She goes in, and comes back out. She’s got a pillow. It’s her own. “It’s a bit *dribbly*,” she says.']) };

export const TREASURE = {
  tooth: { name: 'Her first tooth', icon: 'fangs', does: 'A natural 19 hits as hard as a 20, from now on.', text: '*TOOTH. MINE. CAME OUT IN AN APPLE.* It’s as long as your hand. It must have been some *apple*.' },
  scale: { name: 'A scale off her nose', icon: 'scale-mail', does: 'You have 1 more Armor, from now on.', text: '*SCALE. CAME OFF IN THE BATH.* It’s the size of a dinner plate, and it’s as warm as one. It goes just inside your shirt.' },
  jar: { name: 'A jar of her breath', icon: 'mason-jar', does: 'Once in every fight, open the lid: 3d6 fire damage, and it burns.', text: '*DO NOT OPEN,* says the label. *NO, REALLY.* There’s something in there going round and round, and humming.' },
};
export const GIFT = { title: 'One mitten', go: 'Look along the shelf', ask: 'Anything you like, it said. Which do you want?', text: ['There’s a shelf at the back, all by itself, and somebody’s *dusted* it. There’s a mitten on it. It’s only the one. You’ve seen it before. You used to have two.', '*MITTEN,* says the label. *THE KIND ONE. IF THEY EVER COME BACK, THEY CAN HAVE ANYTHING THEY LIKE.*'], again: 'You put it away safe. You leave the mitten where it is. It looks as if it’s settled.' };
export const REST = { hint: 'You slept on somebody’s second-best cloak, under a great many helmets. Everything’s come back.', go: 'Go and see who’s up', rattle: ['Then all the helmets start to rattle. The roof goes up about a foot. It stays there, and it comes down again. You’d thought that it was a *roof*.', '“*WILL SOMEBODY*,” says the mountain, very slowly, from all round you, “*PLEASE. PUT OUT. THAT LIGHT.*” And everybody in the cave turns round, and looks at you.'] };

// ---------------------------------------------------------------- what she saw. There's a wheel in her eye, and it goes all the way back
export const YEARS = { title: 'In her eye', ask: ['“You know when you’ve looked at the *sun*,” says Ingle, “and then you shut your eyes, and it’s still *there?*” She puts her head right down in the snow. “It’s been a hundred years, and it’s still there. Go on. Have a *look*.” And she holds the lid up for you, with one claw.'], go: 'Look in', hint: 'It’s only her, remembering. Turn it, and see how far back it goes.', back: 'Further back', on: 'This way', look: 'Look closer',
  list: (x) => [
    { when: 'Just now', text: 'It’s you, looking in. You’re upside down. You could do with a night’s sleep yourself.' },
    { when: 'Last winter', text: 'There’s a small kobold with a broom, sweeping the snow off the end of her nose. “Night night, Herself,” says Snib. She says it *every* night. She’s never missed one.' },
    { when: 'Sixty years ago', text: 'There’s a lady in armor, sitting on a rock. She’s got a bowl of soup, and she’s crying into it, and laughing. “That’s *Granny*,” says Dame Harriet, over your shoulder. Then she has to go and look at the view.' },
    { when: 'Ninety-nine years ago', text: `${x.named ? `It’s ${x.pal}, sitting` : 'There’s somebody sitting'} in the snow, leaning on her paw, with a flask.${x.named ? '' : ' There’s a burn where their face ought to be. You’d know those *shoulders*, though.'} “I offered to tell them what it was,” says Ingle. “They thought about it for two whole days. ‘Better *not*,’ they said. ‘I’d only go and tell somebody.’”` },
    { when: 'A hundred years ago', text: 'It’s snowing up, instead of down. The dark’s halfway up the mountain. There are two people, ever so small. One of them’s got their face in the snow. And the other one’s looking straight up, with their hands out. That one’s *you*.' },
  ] };
export const TRUTH = { title: 'What you caught', list: (x) => [
  ['There’s something falling. It isn’t as big as a house. It isn’t even a *ball* of fire. It’s about as big as an apple, and it’s gold, and it’s coming down quite slowly, turning over and over. And it’s *beating*.', '“I’d looked at the sun all my life,” says Ingle. “I’d only ever seen the *outside*.”'],
  ['“It’s the bit in the *middle*,” she says. “It’s what makes it go.” You’ve put your hand flat on your chest. You don’t remember doing it. *Thump,* goes your heart. And then, just after, there’s the other one. It’s always been there. You thought that everybody had two.', x.went('steps') ? '*And never let it go,* you think. “I’ve got the sun’s *heart*,” you say. It’s a silly thing to hear yourself say. Nobody laughs.' : '“And what did I *do* with it?” you say. “I couldn’t see, after that,” says Ingle. “You put it back. It’s in the *song*.” She turns her head, and listens to you, very carefully, with one ear. “Isn’t it?” says Ingle.'],
  ['*Tok.* It’s a very small noise. Ingle’s head goes round so fast that two kobolds fall off. She lifts up a wing. There’s an egg under there, as big as a cow, tucked in with a scarf. “It’s never done *that*,” she whispers.', '“A hundred and four years, I’ve kept that warm,” says Ingle. “They come out on a nice *morning*. You can’t trick them. I’ve tried it with a lamp.” You take a step nearer. *Tok. Tok.* It’s on the side where *you* are.'],
  ['“But it comes up every *day*,” says Bram. “The sun does.” Ingle looks at him very kindly. “That’s not the sun, my dear,” she says. “That’s only its *coat*.”', '“Could it go *back?*” you ask her. Ingle thinks about it for a long time. You can hear all the snow melting. “I’ve only ever seen one come *down*,” she says. “But I’d try it from somewhere *high*.”'],
], go: ['What is it?', 'What was that noise?', 'Step back again', 'Do your coat up'] };

// Everyone and everything that can turn up for the Big Roll.
export const HELP = {
  snib: { name: 'Snib', icon: 'broom', line: '“Night night, Herself,” says Snib. She’s been practicing.' }, cob: { name: 'Uncle Cob', icon: 'top-hat', line: 'Uncle Cob’s put up a new notice. SHH, it says. He’s standing next to it, pointing.' }, suit: { name: 'The Terrible Dragon', icon: 'theater-curtains', line: 'The Terrible Dragon’s lying down, all three bits of it, to show her how it’s *done*.' },
  nan: { name: 'Nan Tully', icon: 'cow', line: 'Nan Tully’s come up with another churn. Geoffrey’s come up with Nan Tully.' }, purl: { name: 'Miss Purl', icon: 'wool', line: 'Miss Purl tucks the edges in. It takes her twenty minutes to get all the way round.' }, mould: { name: 'Professor Mould', icon: 'open-book', line: '“*Chapter One*,” says Professor Mould. “*What Do We Mean by Gravel?*” Somebody’s gone already.' },
  tumble: { name: 'Mr. Tumble', icon: 'baby-face', line: 'Mr. Tumble hums Number Nine. The baby does the low bits.' }, wat: { name: 'Wat', icon: 'sheep', line: '*Pat, pat, pat,* go the sheep, over her tail, one after another. “*Four*,” says Ingle thickly. “*Fi*…”' }, dot: { name: 'Dot', icon: 'rabbit', line: 'Dot’s come all the way up in her nightie. She puts Mister Flat under a claw as big as a door. “On the *left*,” says Dot.' },
  harriet: { name: 'Dame Harriet', icon: 'visored-helm', line: 'Dame Harriet’s read that they like to have their ears rubbed. She’s using a rake.' }, gerald: { name: 'Gerald', icon: 'crossbow', line: 'They’ve wound Gerald right down, and hung a lamp on him, and he’s rocking. *Creak. Creak.* It’s very restful.' }, ingle: { name: 'Ingle', icon: 'dragon-head', line: '“I’ll *try*,” says Ingle. “If you’re all being so *nice* about it.”' },
  keeper: { name: (x) => x.pal, icon: 'glowing-hands', line: 'A long way off, a light goes round. It goes slower. It goes slower *still*. Somebody’s turned it right down low.' }, maud: { name: 'Maud', icon: 'kraken-tentacle', line: 'Out past the edge of everything, there’s a big soft *hush*, and another one. It’s Maud. She’s rocking the sea.' },
  ada: { name: 'Ada Wick', icon: 'old-lantern', line: 'Ada reaches up with her pole, and puts the stars out for her, one at a time. She taps them. “Good *night*,” says Ada.' }, arm: { name: 'The Long Arm of the Law', icon: 'mailed-fist', line: 'The Long Arm of the Law comes all the way up the mountain, and pats her on the back. *Clank. Clank. Clank.* It’s got a lovely slow *beat*.' }, tib: { name: 'The Queen', icon: 'plastic-duck', line: 'The Queen’s sent her night-light. It’s a *lend*, says the label. It’s got a duck on it.' },
  jory: { name: 'Jory', icon: 'ticket', line: 'Jory’s run all the way here with a hot-water bottle. He’s filled it with *soup*.' }, aldous: { name: 'Sir Aldous', icon: 'stone-bust', line: '“*NOW I LAY ME DOWN TO SLEEP*,” says somebody, three mountains off. He’s heard that one a great many times.' },
  keep: { name: (x) => x.keep.replace(/^(an?|the|somebody else’s) /, 'Your '), icon: 'price-tag', line: (x) => `You turn ${x.keep} over in your pocket, for luck.` }, pockets: { name: 'Pockets', icon: 'swap-bag', line: 'Pockets is going round picking up everything that might go *clink*. She’s holding it all very tight.' }, dorrie: { name: 'Dorrie Pell', icon: 'theater-curtains', line: '“*Hush* now, darling,” says Dorrie. It’s a voice that you’ve never heard before. It’s about as big as a thimble.' },
  restwell: { name: 'Restwell', icon: 'old-lantern', line: 'Some people have walked here from Restwell. They’ve got a word with *rest* in it, they say, and they’re not afraid to use it.' }, highmarch: { name: 'Highmarch', icon: 'candles', line: 'A cart’s come up from Highmarch, with forty feather beds on it. It’s nearly enough for one ear.' }, court: { name: 'The Evening Court', icon: 'moon', line: 'The Evening Court’s here, with the good curtains. Nobody knows more about the dark. They’re drawing it *round* her.' }, vow: { name: 'Your vow', icon: 'round-star', line: 'You kept your word.' },
};
// Who's going to keep the egg warm while its mother has a sleep?
export const STANDS = {
  who: 'ingle', text: ['“It only wants somebody to sit with it,” says Snib. “Tonight. And then the *next* night. And then, you know. Till it’s *morning*.” Nobody says how long that might be.', 'They’ve all stopped looking at the egg. They’re looking at you.'],
  choices: [
    { id: 'mine', name: '“I will. I’ll leave my light on.”', icon: 'candle-light', tags: ['honest', 'pay', 'proud'], small: 'You’d leave a piece of it in the nest. You’d feel it, wherever you went.' },
    { id: 'slayer', name: '“You want a <i>dragonslayer</i>.”', icon: 'visored-helm', tags: ['joke', 'spare', 'bold'], small: 'She’s read all the books. She’s brought her own chair.' },
    { id: 'turns', name: '“We’ll take it in turns.”', icon: 'three-friends', tags: ['patient', 'kind', 'finish'], small: 'It’d want a list, and a pencil. And it’d want <i>everybody</i>.' },
  ],
};
export const BIG = { name: 'Get her off to sleep', rise: 3, intro: 'Everybody’s got something that they swear by. They all do it at once, as quietly as they can.', alone: 'You sit down next to her ear, and you do it as quietly as you can.', what: 'is sound asleep', mid: 'is forty winks', low: 'Whatever you roll, she shuts an eye.', tiers: [
  { id: 'sound', from: 52, name: 'Sound asleep', text: ['Her eyes go. It’s first the one, and then the other, like somebody going round a big old house at night, turning down the lamps. And nobody moves. Nobody even *swallows*.', 'And then she snores. It takes the snow off the next three mountains. It’s the loudest noise that anybody’s made for a hundred years, and all of Underfoot stand there in the dark, holding on to each other, with tears running down their faces. “She’s *off*,” whispers Snib.'] },
  { id: 'winks', from: 41, name: 'Forty winks', text: ['“I’m not *asleep*,” says Ingle. “I’m only resting my”', 'You count them. Somebody’s got to. And at *forty* her eyes come open, and she looks all round, extremely surprised. “It wasn’t *there!*” says Ingle. “I shut my eyes, and it was only *dark!* It was *lovely!*” And she puts her head straight back down, to do it again.'] },
  { id: 'oneeye', from: -99, name: 'One eye at a time', text: ['The left one shuts. The right one doesn’t. You try it all again from the beginning. The sheep go round *twice*.', '“It’s all right,” says Ingle, out of one side of her mouth. “That half of me’s *gone*. Ooh. It’s having a dream about a cow.” She leans that side on the egg, very gently. She sounds as if she might cry. “We’ll swap *over*,” she says, “at midnight.”'] },
] };
export const TOLD = {
  mine: { sound: 'You get hold of a corner of your light, and you pull, and a bit of it comes away. It’s about as big as a plum. You put it down in the nest, and the egg *leans* on it. You can feel the place where it came from. It doesn’t hurt. It’s like when you’ve lost a tooth, and you can’t leave it alone.', winks: 'You put a bit of your light down in the nest, and tuck the scarf round it. Every time that Ingle wakes up, she looks for it. It’s there. So she goes off again.', oneeye: 'You put a bit of your light down in the nest. The one open eye goes to it, and stays there. After a while it isn’t looking *out* for anything. It’s only looking.' },
  slayer: { sound: 'Dame Harriet’s unfolded both her chairs, one for herself and one for her feet. She’s got a flask, and a blanket, and her lance across her knees. “*Let* them try,” says Dame Harriet. She doesn’t say who. She’s the last of the dragonslayers, and she’s got her back against a dragon, and you’ve never seen anybody look so *pleased*.', winks: '“Lie *down*,” says Dame Harriet, every time that the big head comes up. “I’ve *got* it.” She has, too. She’s got both her arms round it. “They like you to *hum*,” she says. She’s bright red. “It’s in the *book*.”', oneeye: 'Dame Harriet sits down by the open eye, so that it’s got somebody to talk to. They’ve got a good deal to catch up on. “And what was she *like?*” you hear her say. “My grandmother. When she was laughing?”' },
  turns: { sound: 'Snib’s made a list. It goes down most of the first stair. Nan Tully’s got Mondays. There’s everybody on it, and some of the *sheep*. And you notice something, when they change over. Nobody puts one light down, and picks another one up. They only pass it *across*. And it’s been round nine people, and it isn’t any smaller.', winks: 'Snib’s made a list. Nobody’s sticking to it. They’ve all stayed, all night, the whole town, in a heap, with their backs against the egg. “It’s not my *turn*,” says somebody, half asleep. “Budge up,” says somebody else.', oneeye: 'Snib’s made a list. *LEFT EYE,* it says at the top. *RIGHT EYE. NAN TULLY. WAT.* It goes all the way down to the kobold with the very small broom. She’s put her own name first.' },
};
const FAR = { shore: 'There’s a small light, right out where the land stops. *Long. Long. Short.* You can see it from up here as plain as a button.', steps: 'There’s a cathedral with somebody’s face on the front, a good way down. It looks *ever* so serious. Somebody ought to tell it a joke.', crown: '“That’s Aldermark,” says Dame Harriet, and points. There’s a whole city there, and it hasn’t got one lamp lit. “They’re the ones who *wrote* to me.” And something flashes, just once, on the highest roof. It’s a very long glass. It’s pointing straight at you.' };
export const HOOK = { title: 'The top stair', text: (x) => ['You sit down with your back against a dragon. She goes up, and she goes down. You can see just about everything from here.', ...x.left.filter((id) => FAR[id]).map((id) => FAR[id]), '“You ought to have a *sleep*,” says Bram. “You first,” you say. You’re both a bit surprised by how nice that would be. *Tok,* goes the egg.'], go: 'Get out the map' };
export const GROW = 'You’ve remembered something else, as well. You’re looking up, and it’s snowing, and you’ve got your hands out. You aren’t frightened at all. You’re thinking, <i>Oh. It’s only little.</i>';

export const VERSES = {
  dragon: ['They said the dragon had been slain,', 'and put up signs to say;', 'but {name} had laid {their} weapon down', 'and never told which way.'],
  suit: { clap: ['{They} gave the beast a hearty clap', 'and wished {they} had a seat;'], shoes: ['“I like your boots,” said {name}. A voice', 'said, “Thank you. They’re a treat;”'], roar: ['{They} roared at it, and three brave hearts', 'each missed a little beat;'], tail: ['{They} tied its tail up to the gate', 'and made the knot off neat;'],
    beat: ['it came apart, and underneath', 'were three small pairs of feet.'], mercy: ['{they} lifted up its chin, and found', 'three smaller folk to greet.'], lost: ['it saw {them} off, and had its tea,', 'and put up all six feet.'] },
  pack: { churn: ['{They} took a churn of yak’s milk up,', 'still steaming in the air;'], quilt: ['{They} took a blanket long enough', 'for anything to wear;'], gravel: ['{They} took a book on gravel, which', 'was more than most could bear;'], lullaby: ['{They} took a tune to stop a yawn', 'half open, anywhere;'], flock: ['{They} took eleven sheep to count,', 'and none of them to spare;'], flat: ['{They} took a rabbit, very flat,', 'and carried him with care;'], pillow: ['{They} took a pillow under one arm', 'and nothing else to spare;'],
    end: ['for somebody who hadn’t slept', 'in all her years up there.'] },
  slayer: { chair: ['{They} asked her for the second chair', 'and sat down in the snow;'], front: ['{They} walked right up to Gerald’s nose', 'before he could let go;'], never: ['“I never *said* that she was dead,”', 'said {name}. “I’d have you know;”'], pin: ['{They} crept behind, and pulled a pin', 'that no one was to know;'],
    beat: ['and Gerald shot the evening star,', 'or so the stories go.'], mercy: ['“I’ve never seen one,” said the knight,', 'and let the bowstring go.'], lost: ['she wrapped {them} neatly in a net', 'and tied it with a bow.'] },
  eye: ['{They} looked into the dragon’s eye', 'as down a well, and found', 'the small gold heart of all the days', 'come turning toward the ground.'],
  top: { me: ['“It’s only me,” said {name}, and held', 'both hands up to the night;'], buttons: ['{They} did up every button, so', 'that nothing showed of light;'], nose: ['{They} stood between the dragon’s eyes', 'till neither one saw right;'], late: ['“It’s *very* late, young lady!” called', 'out {name}, at full height;'],
    beat: ['she put her chin down in the snow,', 'and knew {them} then, by sight.'], mercy: ['{they} laid {their} weapon in the snow,', 'the same as that first night.'], lost: ['she blew {them} out, and felt so bad', 'she did {their} collar tight.'] },
  bed: { mine: ['A little piece of {name}’s own light', 'was left for her to keep;'], slayer: ['The last of all the slayers had', 'one egg to mind and keep;'], turns: ['They made a list, and all took turns,', 'the kobolds and the sheep;'],
    sound: ['and nobody had ever heard', 'a dragon so asleep.'], winks: ['and forty winks is not so long,', 'but oh, but it was deep.'], oneeye: ['and one half of her stayed awake', 'to hear the other sleep.'] },
};
export const THANKS = { cob: 'Uncle Cob won’t forget that. He’s written it on his hand.', nan: 'Nan Tully won’t forget that. Nor will Geoffrey.', purl: 'Miss Purl won’t forget that.', mould: 'Professor Mould won’t forget that. It’s going in Volume Ten.', tumble: 'Mr. Tumble won’t forget that, once he’s woken up.', wat: 'Wat won’t forget that.', dot: 'Dot won’t forget that.' };
