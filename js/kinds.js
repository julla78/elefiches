// Éléfiches — catégories des fiches : classes de mots et types d'unités de plusieurs mots.
// Aucune dépendance : ce module est testé seul dans tests/engine.test.mjs.
//
// La catégorie d'une fiche est celle que le paquet ou l'enseignant a donnée, et rien d'autre : l'application ne devine
// jamais. Elle sert d'abord la règle des questions à choix (deux mots ne sont proposés ensemble que s'ils ont la même
// catégorie), puis ce que « écrire de tête » demande pour chaque type (le complément d'un verbe n'est jamais exigé).
//
// Les clés sont en français, quelle que soit la langue du paquet ; chaque clé se reconnaît sous ses écritures
// courantes dans les trois langues. L'ordre compte : une écriture précise (« verbe pronominal », « nom + préposition »,
// « nombre ») passe avant l'écriture générale qui la contient (« verbe », « nom », « pron… »).
const POS = [
  ['verbe à particule', /^(?:phrasal|verb[eo]?\s+(?:à|a|con|with)\s+part[ií]c|v\.?\s*part)/i],
  ['verbe à préposition', /^(?:prepositional|verb[eo]?\s*(?:\+|à|a|con|with|et|y|and)\s*pr[ée]p|verb[eo]?\s+pr[ée]pos|verb[eo]?\s+transiti[fv]o?\s+indirect|v\.?\s*tr\.?\s*ind)/i],
  ['verbe pronominal', /^(?:verb[eo]?\s+pron|v\.?\s*pron\.?$|pronominal|prnl)/i],
  ['modal', /^(?:modal|(?:verb[eo]?\s+)?aux\w*\.?\s+modal|verb[eo]?\s+modal)/i],
  ['auxiliaire', /^(?:aux|verb[eo]?\s+aux)/i],
  ['mot + préposition', /^(?:adj\w*|noms?|nouns?|sust\w*|subst\w*|mots?|words?|palabras?)\.?(?:\s+(?:ou|or|o|\/)\s+[\p{L}.]+)?\s*(?:\+|et\b|and\b|y\b|à\b|with\b|con\b)\s*pr[ée]p/iu],
  ['collocation', /^col+ocaci?[oó]n/i],
  ['expression idiomatique', /^(?:expr\w*\.?\s+idiom|idiom|expresi[oó]n\s+idiom|locu[ct]i[oó]n\s+idiom)/i],
  ['proverbe', /^(?:proverb|dicton|refr[aá]n|saying|dicho\b|adage)/i],
  ['formule', /^(?:formul|f[oó]rmul|phrase\s+(?:for|de)\s+(?:an?\s+)?situa|routine|rutina)/i],
  ['nombre', /^(?:num|nombre|chiffre|number)/i],
  ['nom', /^(?:n\b|nom|noun|sust|subst)/i], ['verbe', /^(?:v\b|verb)/i], ['adjectif', /^adj/i], ['adverbe', /^adv/i],
  ['expression', /^(?:expr|locu[ct]i[oó]n|phrase|frase)/i],
  ['préposition', /^pr[ée]p/i], ['conjonction', /^conj/i], ['pronom', /^pron/i], ['déterminant', /^(?:d[ée]t|art[ií]c)/i], ['interjection', /^interj/i],
];
const posOf = c => { const pos = typeof c?.pos === 'string' ? c.pos.trim() : ''; return pos ? (POS.find(([, re]) => re.test(pos)) || [pos.toLowerCase()])[0] : ''; };
// Une fiche sans catégorie reste « autre » : elle n'a aucune question à choix, et l'enseignant est invité à la classer.
export const kindOf = c => posOf(c) || 'autre';

// Les catégories proposées à l'enseignant, en trois blocs : un mot, un verbe à part, plusieurs mots.
export const KIND_GROUPS = [
  ['word', ['nom', 'verbe', 'adjectif', 'adverbe', 'préposition', 'déterminant', 'pronom', 'conjonction', 'nombre', 'interjection']],
  ['verb', ['auxiliaire', 'modal', 'verbe à particule', 'verbe à préposition', 'verbe pronominal']],
  ['multi', ['mot + préposition', 'collocation', 'expression idiomatique', 'proverbe', 'formule', 'expression']],
];
export const KINDS = KIND_GROUPS.flatMap(([, ks]) => ks);
// Catégories propres à une langue. « Verbe à particule » et « modal » ne valent que pour l'anglais : les modaux anglais
// se distinguent de « pouvoir », « devoir », « vouloir », « falloir » en français (Larreya et Rivière, Grammaire
// explicative de l'anglais, section 7.5) ; par prudence, l'étiquette n'est pas non plus proposée pour l'espagnol.
// Le verbe pronominal n'existe pas en anglais.
const ONLY = { 'verbe à particule': ['en'], modal: ['en'], 'verbe pronominal': ['fr', 'es'] };
const two = lang => String(lang || '').slice(0, 2).toLowerCase();
export const kindAllowed = (kind, lang) => !Object.hasOwn(ONLY, kind) || ONLY[kind].includes(two(lang));
export const kindsFor = lang => KIND_GROUPS.map(([g, ks]) => [g, ks.filter(k => kindAllowed(k, lang))]);

// Catégories qui se comportent comme un verbe (forme de base, terminaisons des mots pièges).
const VERBS = new Set(['verbe', 'verbe à particule', 'verbe à préposition', 'verbe pronominal']);
export const isVerb = kind => VERBS.has(kind);

// Fiches où un mot d'attente tient la place du complément (« to put up with someone », « penser à quelqu'un »,
// « soñar con algo », « fier de quelque chose ») : il est montré sur la fiche et n'est jamais exigé dans la réponse.
// Hors de ces catégories, ces mots sont des mots comme les autres : dans une expression, « quelque chose » fait souvent
// partie de ce qu'il faut retenir (« ça me dit quelque chose », « por algo será », « something else »). Là, seul un mot
// d'attente mis entre parenthèses est facultatif (« to give (someone) a hand »), comme toute glose entre parenthèses.
const HOLDERS = new Set([...VERBS, 'mot + préposition']);
export const takesHolder = kind => HOLDERS.has(kind);

// Une fiche « aussi auxiliaire » (BE, HAVE, DO ; être, avoir ; haber) ou « aussi verbe » (NEED, DARE) : l'autre nature
// du mot, confirmée par l'enseignant et montrée à l'étudiant sur la fiche de découverte. Elle ne change aucune question.
// Elle s'écrit dans la catégorie elle-même, entre parenthèses : « verbe (aussi auxiliaire) », « modal (aussi verbe) ».
export const dualOf = kind => (kind === 'verbe' ? 'auxiliaire' : kind === 'auxiliaire' || kind === 'modal' ? 'verbe' : '');
export const withAlso = (kind, on) => (on && dualOf(kind) ? `${kind} (aussi ${dualOf(kind)})` : kind);
export function alsoOf(c) {
  const m = /\((?:aussi|also|tambi[eé]n)\s+(aux|v)/i.exec(typeof c?.pos === 'string' ? c.pos : ''), dual = dualOf(kindOf(c));
  return m && dual && dual[0] === m[1][0].toLowerCase() ? dual : '';
}

// Un exemple par catégorie, dans la langue du paquet : montré à l'enseignant dans « Classer les mots ».
export const KIND_EXAMPLES = {
  fr: { nom: 'un loyer', verbe: 'déménager', adjectif: 'cher / chère', adverbe: 'souvent', 'préposition': 'chez', 'déterminant': 'chaque', pronom: 'personne', conjonction: 'parce que', nombre: 'quinze', interjection: 'aïe !',
    auxiliaire: 'avoir (j’ai mangé)', 'verbe à préposition': 'penser à quelqu’un', 'verbe pronominal': 'se souvenir de quelque chose',
    'mot + préposition': 'fier de quelque chose', collocation: 'poser une question', 'expression idiomatique': 'tomber dans les pommes', proverbe: 'Mieux vaut tard que jamais.', formule: 'À tes souhaits !', expression: 'tout à coup' },
  en: { nom: 'a deadline', verbe: 'to move', adjectif: 'cheap', adverbe: 'often', 'préposition': 'during', 'déterminant': 'every', pronom: 'nobody', conjonction: 'because', nombre: 'fifteen', interjection: 'ouch!',
    auxiliaire: 'have (I have eaten)', modal: 'can (I can swim)', 'verbe à particule': 'to turn something on', 'verbe à préposition': 'to look after someone',
    'mot + préposition': 'afraid of something', collocation: 'heavy rain', 'expression idiomatique': 'a piece of cake', proverbe: 'Better late than never.', formule: 'Nice to meet you.', expression: 'as well as' },
  es: { nom: 'una cita', verbe: 'madrugar', adjectif: 'caro / cara', adverbe: 'siempre', 'préposition': 'desde', 'déterminant': 'cada', pronom: 'nadie', conjonction: 'porque', nombre: 'quince', interjection: '¡ay!',
    auxiliaire: 'haber (he comido)', 'verbe à préposition': 'soñar con algo', 'verbe pronominal': 'arrepentirse de algo',
    'mot + préposition': 'apto para algo', collocation: 'cometer un error', 'expression idiomatique': 'estar en las nubes', proverbe: 'A quien madruga, Dios le ayuda.', formule: '¡Que aproveche!', expression: 'a menudo' },
};
export const kindExample = (kind, lang) => (KIND_EXAMPLES[two(lang)] || {})[kind] || '';
