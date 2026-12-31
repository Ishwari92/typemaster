/** More words with letters the main lists hardly use, for practicing those letters. */
const list = (words) => words.trim().split(/\s+/);

export const RARE = {
  en: list(`
    zero zone zoom zebra lazy crazy pizza prize puzzle dozen freeze blaze amaze citizen horizon magazine
    job joke joy judge juice junior jungle jacket object enjoy major project subject
    quiz queen quote quilt equal quiet squad square request liquid unique frequent
    box fix mix tax text exit extra exam relax index expert fox six next
  `),
  es: list(`
    kilo kiosco koala karate kayak web kiwi wifi examen éxito texto taxi exacto extra próximo yoga yogur playa
    zapato zona azul plaza queso quince parque feliz fácil familia español mañana niño año señor café también inglés
  `),
  fr: list(`
    kilo ski kayak koala kiwi wagon web week-end taxi exact examen deux yeux yoga style pays zéro zone douze quinze
    français garçon leçon façon voilà déjà forêt fenêtre fête tête même hôtel gâteau noël maïs où joie jeudi jouet
  `),
  de: list(`
    ja jung jeder jemand Jahr quer bequem überqueren Aquarium Frequenz Konsequenz Taxi Text extra Hexe Yoga Typ System Handy
    öffnen schön hören größe müde fünf über für süß groß weiß Straße später März
  `),
};
