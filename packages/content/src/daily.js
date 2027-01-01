import { weekdayOf } from '@typemaster/engine';
import { QUOTES } from './quotes.js';

/*
 * Texts of the daily challenge. Every weekday has its own theme and goes through
 * its list week by week. Except for the quotes, they were written for TypeMaster.
 * Add new texts at the end of a list, and not on the day itself: changing a list
 * can change which text is today's.
 */
const SHORT_QUOTE = { min: 80, max: 180 };

const THEMES = [
  {
    name: 'Story Sunday',
    texts: [
      'The lighthouse keeper had not seen a ship in nine years. On the tenth, one stopped, and its captain asked if he had any spare bulbs.',
      'Every morning the baker left one warm roll on the wall. Nobody knew who took it until the winter the old fox stopped coming.',
      'She found the map inside a library book, folded very small. It led back to the library, to a shelf that was not there yesterday.',
      'The last train of the night had only two passengers. One was asleep, and the other had been riding it since the line was built.',
      'He repaired clocks for a living but was always late. When he retired, every clock in town stopped for a minute to let him catch up.',
      'The robot watered the garden for a hundred years after everyone left. When they came back, it asked them to wipe their feet.',
      'Grandmother said the river could keep a secret. I told it mine, and the next spring all the boats had my name painted on them.',
      'The astronaut dropped her pencil and watched it float away. Three weeks later it knocked politely on the window from outside.',
    ],
  },
  {
    name: 'Warm-up Monday',
    texts: [
      'a good start is half the work so sit up straight relax your hands and let the first words come slowly and the rest will follow',
      'the kettle is on the window is open and the whole week is still ahead of us so there is no need to hurry just yet',
      'keep your eyes on the line and not on your hands because the keys have not moved since the last time you were here',
      'small steps every day will take you further than one long run that you never feel like doing again the next morning',
      'some people type loud and some people type fast but the best ones are quiet steady and hardly ever have to go back',
      'the cat walked over the keyboard sent three messages to my boss and then went to sleep on the only warm part of the desk',
      'find a rhythm that you could keep up all day and stay with it even when the next word looks easy enough to rush',
      'we planned to leave at noon but the rain had other ideas so we stayed in made soup and played cards until it was dark',
    ],
  },
  {
    name: 'Tongue-Twister Tuesday',
    texts: [
      'Six slick snails slid slowly past sixty thick thistle sticks, and the sixth slick snail slipped.',
      'Three free throws threw the third thriller through to Thursday, though the three throwers thought it through thoroughly.',
      'Brisk brave brigadiers brought bright broad blades, but broke both big blue buckets by breakfast.',
      'Which witch wished which watch was Swiss? The Swiss witch wished the wristwatch was which.',
      'Fred fed Ted fresh fried fish, so Ted fed Fred fresh flat bread, and Fred fled from the bread.',
      'Greek grapes grow great in green glass greenhouses, but great green gooseberries grow greater.',
      'Lesser leather never weathered wetter weather better, whether the weather was wet or whether it was not.',
      'Seven selfish shellfish shared six silver seashells, so the seventh selfish shellfish should sulk.',
    ],
  },
  {
    name: 'Wild Wednesday',
    texts: [
      'Jazz quartets vexed the lazy zookeeper, who quickly fixed five broken xylophones with wax and a zipper.',
      'A quick pixie juggled frozen quiz boxes while twelve dizzy foxes examined the vivid jigsaw puzzle.',
      'The quirky wizard squeezed six exotic juices into a jug, froze them, and sold the mix as equinox fizz.',
      'Extra dozy oxen grazed quietly by the quartz quarry, puzzled by a jackdaw with a very waxy beak.',
      'Max and Zoe unboxed a bizarre jukebox that played only waltzes, jingles, and one excited squawk.',
      'Five jovial acrobats quizzed the sphinx, but a hazy paradox kept them waiting for the next answer.',
      'Zesty quince jam oozed over the waffle box, vexing a picky queen who just requested plain oxtail.',
      'The quaint village of Jinx Buzzard exports zinc, quilts, and exactly two kinds of fuzzy wax objects.',
    ],
  },
  { name: 'Throwback Thursday', quotes: true },
  {
    name: 'Figures Friday',
    texts: [
      'Platform 9 was closed, so 247 people ran to platform 16, where the 8:05 train had left at 8:04.',
      'The recipe needs 350 g of flour, 2 eggs, 125 ml of milk and 40 minutes at 180 degrees. I had 1 egg and 20 minutes.',
      'In 1,000 days you can learn 3 songs, read 52 books, walk 4,600 km, or reach level 7 of 980 in a mobile game.',
      'Flat 31 is on floor 6, the code is 4082, and the lift holds 8 people or 1 sofa, but never both at once.',
      'She scored 97 points in round 1, 86 in round 2 and only 3 in round 4. Nobody talks about what happened in round 3.',
      'Bus 205 comes every 15 minutes, bus 38 every 20, and on rainy days all 7 of them arrive together at 17:49.',
      'My first computer had 64 KB of memory. My fridge now has 65,536 times as much, and it still forgets the milk.',
      'Of the 500 chairs, 419 were taken, 80 were wet, and the last 1 had a goose on it. I stood for 2 hours and 36 minutes.',
    ],
  },
  {
    name: 'Symbol Saturday',
    texts: [
      '"Wait - is that my sandwich?" he asked. It was; or rather, it had been. (The dog said nothing.)',
      "Today's plan: wake up early; run; eat well; don't panic! What really happened? I woke up (late), and I panicked.",
      'To: everyone@home; Subject: the biscuits. Who ate them?! There were twelve (12) - now there is a note: "Sorry!"',
      `"It's simple," she said: "push the red button, not the blue one." Pause. "Why is it blinking? Which one did you push?!"`,
      "Mix & match: tea/coffee, toast/eggs, now/later. (Don't ask for all six; the chef's in a mood - a big one!)",
      `Rule #1: don't touch the cake. Rule #2: see rule #1. Rule #3: fine, one slice - but it's "small", isn't it?`,
      "Sale! 50% off socks; 30% off hats; 100% off our patience. (No refunds, no returns, no: we can't gift-wrap a kayak.)",
      `He typed: "password = ???" and waited. Nothing! He tried "please"; still nothing. The cat's name? Of course: it's always the cat's name.`,
    ],
  },
];

const inRange = ({ text }) => text.length >= SHORT_QUOTE.min && text.length <= SHORT_QUOTE.max;
const quotes = QUOTES.filter((quote) => quote.language === 'en' && inRange(quote));

/** The challenge of a day, from its number: { day, theme, text }, with the author and work of a quote. */
export function dailyChallenge(day) {
  const theme = THEMES[weekdayOf(day)];
  const list = theme.quotes ? quotes : theme.texts.map((text) => ({ text }));
  const { text, author, work } = list[Math.floor((day - 1) / 7) % list.length];
  return { day, theme: theme.name, text, author, work };
}
