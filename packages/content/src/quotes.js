/*
 * Every quote is from a work in the public domain (author died before 1940).
 * Dashes and typographic marks are simplified to keys found on keyboards.
 */
export const QUOTES = [
  { id: 'en-wilde-truth', language: 'en', author: 'Oscar Wilde', work: 'The Importance of Being Earnest', text: 'The truth is rarely pure and never simple.' },
  { id: 'en-shelley-fearless', language: 'en', author: 'Mary Shelley', work: 'Frankenstein', text: 'Beware; for I am fearless, and therefore powerful.' },
  { id: 'en-shakespeare-cowards', language: 'en', author: 'William Shakespeare', work: 'Julius Caesar', text: 'Cowards die many times before their deaths; the valiant never taste of death but once.' },
  { id: 'en-shakespeare-dreams', language: 'en', author: 'William Shakespeare', work: 'The Tempest', text: 'We are such stuff as dreams are made on, and our little life is rounded with a sleep.' },
  { id: 'en-carroll-begin', language: 'en', author: 'Lewis Carroll', work: "Alice's Adventures in Wonderland", text: '"Begin at the beginning," the King said, very gravely, "and go on till you come to the end: then stop."' },
  { id: 'en-austen-truth', language: 'en', author: 'Jane Austen', work: 'Pride and Prejudice', text: 'It is a truth universally acknowledged, that a single man in possession of a good fortune, must be in want of a wife.' },
  { id: 'en-emerson-consistency', language: 'en', author: 'Ralph Waldo Emerson', work: 'Self-Reliance', text: 'A foolish consistency is the hobgoblin of little minds, adored by little statesmen and philosophers and divines.' },
  { id: 'en-shakespeare-true', language: 'en', author: 'William Shakespeare', work: 'Hamlet', text: 'This above all: to thine own self be true, and it must follow, as the night the day, thou canst not then be false to any man.' },
  { id: 'en-lincoln-gettysburg', language: 'en', author: 'Abraham Lincoln', work: 'Gettysburg Address', text: 'Four score and seven years ago our fathers brought forth on this continent, a new nation, conceived in Liberty, and dedicated to the proposition that all men are created equal.' },
  { id: 'en-shakespeare-be', language: 'en', author: 'William Shakespeare', work: 'Hamlet', text: "To be, or not to be, that is the question: Whether 'tis nobler in the mind to suffer the slings and arrows of outrageous fortune, or to take arms against a sea of troubles and by opposing end them." },
  { id: 'en-thoreau-woods', language: 'en', author: 'Henry David Thoreau', work: 'Walden', text: 'I went to the woods because I wished to live deliberately, to front only the essential facts of life, and see if I could not learn what it had to teach, and not, when I came to die, discover that I had not lived.' },
  { id: 'en-melville-ishmael', language: 'en', author: 'Herman Melville', work: 'Moby-Dick', text: 'Call me Ishmael. Some years ago - never mind how long precisely - having little or no money in my purse, and nothing particular to interest me on shore, I thought I would sail about a little and see the watery part of the world.' },
  { id: 'en-dickens-times', language: 'en', author: 'Charles Dickens', work: 'A Tale of Two Cities', text: 'It was the best of times, it was the worst of times, it was the age of wisdom, it was the age of foolishness, it was the epoch of belief, it was the epoch of incredulity, it was the season of Light, it was the season of Darkness, it was the spring of hope, it was the winter of despair.' },

  { id: 'es-machado-camino', language: 'es', author: 'Antonio Machado', work: 'Proverbios y cantares', text: 'Caminante, no hay camino, se hace camino al andar.' },
  { id: 'es-manrique-rios', language: 'es', author: 'Jorge Manrique', work: 'Coplas por la muerte de su padre', text: 'Nuestras vidas son los ríos que van a dar en la mar, que es el morir.' },
  { id: 'es-cervantes-libertad', language: 'es', author: 'Miguel de Cervantes', work: 'Don Quijote de la Mancha', text: 'La libertad, Sancho, es uno de los más preciosos dones que a los hombres dieron los cielos.' },
  { id: 'es-becquer-poesia', language: 'es', author: 'Gustavo Adolfo Bécquer', work: 'Rimas', text: '¿Qué es poesía?, dices mientras clavas en mi pupila tu pupila azul. ¿Qué es poesía? ¿Y tú me lo preguntas? Poesía... eres tú.' },
  { id: 'es-calderon-vida', language: 'es', author: 'Pedro Calderón de la Barca', work: 'La vida es sueño', text: '¿Qué es la vida? Un frenesí. ¿Qué es la vida? Una ilusión, una sombra, una ficción, y el mayor bien es pequeño; que toda la vida es sueño, y los sueños, sueños son.' },
  { id: 'es-cervantes-mancha', language: 'es', author: 'Miguel de Cervantes', work: 'Don Quijote de la Mancha', text: 'En un lugar de la Mancha, de cuyo nombre no quiero acordarme, no ha mucho tiempo que vivía un hidalgo de los de lanza en astillero, adarga antigua, rocín flaco y galgo corredor.' },

  { id: 'fr-proust-longtemps', language: 'fr', author: 'Marcel Proust', work: 'Du côté de chez Swann', text: 'Longtemps, je me suis couché de bonne heure.' },
  { id: 'fr-lafontaine-courir', language: 'fr', author: 'Jean de La Fontaine', work: 'Le Lièvre et la Tortue', text: 'Rien ne sert de courir; il faut partir à point.' },
  { id: 'fr-rousseau-libre', language: 'fr', author: 'Jean-Jacques Rousseau', work: 'Du contrat social', text: "L'homme est né libre, et partout il est dans les fers." },
  { id: 'fr-voltaire-jardin', language: 'fr', author: 'Voltaire', work: 'Candide', text: 'Cela est bien dit, répondit Candide, mais il faut cultiver notre jardin.' },
  { id: 'fr-pascal-roseau', language: 'fr', author: 'Blaise Pascal', work: 'Pensées', text: "L'homme n'est qu'un roseau, le plus faible de la nature; mais c'est un roseau pensant." },
  { id: 'fr-hugo-demain', language: 'fr', author: 'Victor Hugo', work: 'Les Contemplations', text: "Demain, dès l'aube, à l'heure où blanchit la campagne, je partirai. Vois-tu, je sais que tu m'attends. J'irai par la forêt, j'irai par la montagne. Je ne puis demeurer loin de toi plus longtemps." },
  { id: 'fr-descartes-bonsens', language: 'fr', author: 'René Descartes', work: 'Discours de la méthode', text: "Le bon sens est la chose du monde la mieux partagée: car chacun pense en être si bien pourvu, que ceux même qui sont les plus difficiles à contenter en toute autre chose, n'ont point coutume d'en désirer plus qu'ils en ont." },

  { id: 'de-goethe-irrt', language: 'de', author: 'Johann Wolfgang von Goethe', work: 'Faust', text: 'Es irrt der Mensch, solang er strebt.' },
  { id: 'de-nietzsche-musik', language: 'de', author: 'Friedrich Nietzsche', work: 'Götzen-Dämmerung', text: 'Ohne Musik wäre das Leben ein Irrtum.' },
  { id: 'de-kant-aufklaerung', language: 'de', author: 'Immanuel Kant', work: 'Was ist Aufklärung?', text: 'Aufklärung ist der Ausgang des Menschen aus seiner selbstverschuldeten Unmündigkeit.' },
  { id: 'de-schiller-freude', language: 'de', author: 'Friedrich Schiller', work: 'An die Freude', text: 'Freude, schöner Götterfunken, Tochter aus Elysium, wir betreten feuertrunken, Himmlische, dein Heiligtum!' },
  { id: 'de-heine-loreley', language: 'de', author: 'Heinrich Heine', work: 'Die Lore-Ley', text: 'Ich weiß nicht, was soll es bedeuten, dass ich so traurig bin; ein Märchen aus alten Zeiten, das kommt mir nicht aus dem Sinn.' },
  { id: 'de-kafka-samsa', language: 'de', author: 'Franz Kafka', work: 'Die Verwandlung', text: 'Als Gregor Samsa eines Morgens aus unruhigen Träumen erwachte, fand er sich in seinem Bett zu einem ungeheueren Ungeziefer verwandelt.' },
  { id: 'de-goethe-faust', language: 'de', author: 'Johann Wolfgang von Goethe', work: 'Faust', text: 'Habe nun, ach! Philosophie, Juristerei und Medizin, und leider auch Theologie durchaus studiert, mit heißem Bemühn. Da steh ich nun, ich armer Tor! Und bin so klug als wie zuvor.' },
];
