// Pachynapse — catégories des fiches : classes de mots et types d'unités de plusieurs mots.
// Aucune dépendance : ce module est testé seul dans tests/engine.test.mjs.
//
// La catégorie d'une fiche est celle que le paquet ou l'enseignant a donnée, et rien d'autre : l'application ne devine
// jamais. Elle sert d'abord la règle des questions à choix (deux mots ne sont proposés ensemble que s'ils ont la même
// catégorie), puis ce que « écrire de tête » demande pour chaque type (le complément d'un verbe n'est jamais exigé).
//
// Les clés sont en français, quelle que soit la langue du paquet ; chaque clé se reconnaît sous ses écritures
// courantes dans les trois langues. L'ordre compte : une écriture précise (« verbe pronominal », « nom + préposition »,
// « nombre », « phrase toute faite ») passe avant l'écriture générale qui la contient (« verbe », « nom », « phrase »).
//
// Reclassement du 29 novembre 2026 : moins de choix pour l'enseignant. Les anciennes catégories restent LUES et sont
// reclassées sans rien perdre : « verbe à particule » et « verbe à préposition » deviennent « verbe prépositionnel »
// (en anglais, la catégorie s'affiche « prepositional & phrasal verbs ») ; « collocation », « expression idiomatique »
// et « expression » deviennent « expression » (affichée « collocations / idioms / expressions »).
const POS = [
  ['verbe prépositionnel', /^(?:phrasal|prepositional|verb[eo]?s?\s+(?:à|a|con|with)\s+part[ií]c|v\.?\s*part|verb[eo]?s?\s*(?:\+|à|a|con|with|et|y|and)\s*pr[ée]p|verb[eo]?s?\s+pr[ée]pos|verb[eo]?s?\s+compos|verb[eo]?\s+transiti[fv]o?\s+indirect|v\.?\s*tr\.?\s*ind)/i],
  ['verbe pronominal', /^(?:verb[eo]?\s+pron|v\.?\s*pron\.?$|pronominal|prnl)/i],
  ['modal', /^(?:modal|(?:verb[eo]?\s+)?aux\w*\.?\s+modal|verb[eo]?\s+modal)/i],
  ['auxiliaire', /^(?:aux|verb[eo]?\s+aux)/i],
  ['mot + préposition', /^(?:adj\w*|noms?|nouns?|sust\w*|subst\w*|mots?|words?|palabras?)\.?(?:\s+(?:ou|or|o|\/)\s+[\p{L}.]+)?\s*(?:\+|et\b|and\b|y\b|à\b|with\b|con\b)\s*pr[ée]p/iu],
  ['proverbe', /^(?:proverb|dicton|refr[aá]n|saying|dicho\b|adage)/i],
  ['formule', /^(?:formul|f[oó]rmul|phrase\s+toute\s+faite|ready[-\s]?made|phrase\s+(?:for|de)\s+(?:an?\s+)?situa|routine|rutina)/i],
  ['nombre', /^(?:num|nombre|chiffre|number)/i],
  ['nom', /^(?:n\b|nom|noun|sust|subst)/i], ['verbe', /^(?:v\b|verb)/i], ['adjectif', /^adj/i], ['adverbe', /^adv/i],
  ['expression', /^(?:col+ocaci?[oó]n|col+ocation|expr|idiom|modismo|locu[ct]i[oó]n|phrase|frase)/i],
  ['préposition', /^pr[ée]p/i], ['conjonction', /^conj/i], ['pronom', /^pron/i], ['déterminant', /^(?:d[ée]t|art[ií]c)/i], ['interjection', /^interj/i],
];
const posOf = c => { const pos = typeof c?.pos === 'string' ? c.pos.trim() : ''; return pos ? (POS.find(([, re]) => re.test(pos)) || [pos.toLowerCase()])[0] : ''; };
// Une fiche sans catégorie reste « autre » : elle n'a aucune question à choix, et l'enseignant est invité à la classer.
export const kindOf = c => posOf(c) || 'autre';

// Les catégories proposées à l'enseignant, en trois blocs : un mot, les verbes et auxiliaires, plusieurs mots.
// Un nom en plusieurs mots (« une salle de bains », « a shout-out ») reste un nom ; un mot grammatical en plusieurs
// mots (« a lot of », « in spite of ») se range d'après sa nature. Le troisième bloc ne sert que si rien d'autre ne convient.
export const KIND_GROUPS = [
  ['word', ['nom', 'adjectif', 'adverbe', 'préposition', 'déterminant', 'pronom', 'conjonction', 'nombre', 'interjection']],
  ['verb', ['verbe', 'verbe pronominal', 'auxiliaire', 'modal']],
  ['multi', ['verbe prépositionnel', 'mot + préposition', 'expression', 'formule', 'proverbe']],
];
export const KINDS = KIND_GROUPS.flatMap(([, ks]) => ks);
// Catégories propres à une langue. « Modal » ne vaut que pour l'anglais : les modaux anglais se distinguent de
// « pouvoir », « devoir », « vouloir », « falloir » en français (Larreya et Rivière, Grammaire explicative de
// l'anglais, section 7.5) ; par prudence, l'étiquette n'est pas non plus proposée pour l'espagnol.
// Le verbe pronominal n'existe pas en anglais.
const ONLY = { modal: ['en'], 'verbe pronominal': ['fr', 'es'] };
const two = lang => String(lang || '').slice(0, 2).toLowerCase();
export const kindAllowed = (kind, lang) => !Object.hasOwn(ONLY, kind) || ONLY[kind].includes(two(lang));
export const kindsFor = lang => KIND_GROUPS.map(([g, ks]) => [g, ks.filter(k => kindAllowed(k, lang))]);
// Catégories dont le nom affiché dépend de la langue du PAQUET, et non de celle de l'interface : en anglais, le verbe
// prépositionnel réunit les « prepositional verbs » et les « phrasal verbs », que les dictionnaires d'apprenants
// étiquettent ensemble (« look after » est un « phrasal verb » dans l'Oxford Advanced Learner's Dictionary).
const NAMED_BY_PACK = { 'verbe prépositionnel': ['en'] };
export const kindVariant = (kind, lang) => (Object.hasOwn(NAMED_BY_PACK, kind) && NAMED_BY_PACK[kind].includes(two(lang)) ? `${kind}_${two(lang)}` : kind);

// Catégories qui se comportent comme un verbe (forme de base, terminaisons des mots pièges).
const VERBS = new Set(['verbe', 'verbe prépositionnel', 'verbe pronominal']);
export const isVerb = kind => VERBS.has(kind);

// Fiches où un mot d'attente tient la place du complément (« to put up with someone », « penser à quelqu'un »,
// « soñar con algo », « fier de quelque chose ») : il est montré sur la fiche et n'est jamais exigé dans la réponse.
// Hors de ces catégories, ces mots sont des mots comme les autres : dans une expression, « quelque chose » fait souvent
// partie de ce qu'il faut retenir (« ça me dit quelque chose », « por algo será », « something else »). Là, seul un mot
// d'attente mis entre parenthèses est facultatif (« to give (someone) a hand »), comme toute glose entre parenthèses.
const HOLDERS = new Set([...VERBS, 'mot + préposition']);
export const takesHolder = kind => HOLDERS.has(kind);

// Catégories sans question à choix : l'étudiant écrit toujours.
// - « Adjectif ou nom + préposition » réunit deux natures : proposer ensemble « afraid of » et « a reason for » laisserait
//   la grammaire de la phrase donner la réponse.
// - « Collocations / idioms / expressions » réunit des groupes verbaux (« to make a mistake »), nominaux (« a piece of
//   cake ») et d'autres (« once in a blue moon », « du coup ») : la forme du groupe, ou celle de sa définition, désignerait
//   la réponse, et rien de ce qui est écrit sur la fiche ne permet de lire cette forme sans se tromper (« to some extent »
//   n'est pas un verbe, « the other day » n'est pas un nom). Décision du 29 novembre 2026, après essais : elles s'écrivent.
// - Un proverbe ou un dicton s'écrit en entier (décision du 28 novembre 2026) : parmi d'autres réponses, il se reconnaîtrait
//   à sa longueur et à sa forme de phrase, et le choisir ne prépare pas à l'écrire.
// - Une fiche sans catégorie (« autre ») n'a pas non plus de question à choix.
const WRITTEN_ONLY = new Set(['autre', 'mot + préposition', 'expression', 'proverbe']);
export const choosable = kind => !WRITTEN_ONLY.has(kind);

// Catégories dont l'image peut montrer le sens littéral (« tomber dans les pommes » dessiné comme une chute dans des
// pommes, un proverbe pris au pied de la lettre). La case « Cette image montre les mots de l'expression » n'est proposée que
// pour elles : une case de moins à lire sur toutes les autres fiches.
const FIGURATIVE = new Set(['expression', 'proverbe']);
export const canBeLiteral = kind => FIGURATIVE.has(kind);
// Unités longues (expressions, proverbes) : écrites en entier, avec une aide graduée après un échec (voir session.js).
export const longUnit = kind => FIGURATIVE.has(kind);

// Une fiche « aussi auxiliaire » (BE, HAVE, DO ; être, avoir ; haber) ou « aussi verbe » (NEED, DARE) : l'autre nature
// du mot, confirmée par l'enseignant et montrée à l'étudiant sur la fiche de découverte. Elle ne change aucune question.
// Elle s'écrit dans la catégorie elle-même, entre parenthèses : « verbe (aussi auxiliaire) », « modal (aussi verbe) ».
export const dualOf = kind => (kind === 'verbe' ? 'auxiliaire' : kind === 'auxiliaire' || kind === 'modal' ? 'verbe' : '');
export const withAlso = (kind, on) => (on && dualOf(kind) ? `${kind} (aussi ${dualOf(kind)})` : kind);
export function alsoOf(c) {
  const m = /\((?:aussi|also|tambi[eé]n)\s+(aux|v)/i.exec(typeof c?.pos === 'string' ? c.pos : ''), dual = dualOf(kindOf(c));
  return m && dual && dual[0] === m[1][0].toLowerCase() ? dual : '';
}

// Un exemple par catégorie, dans la langue du paquet : montré à l'enseignant entre parenthèses dans la liste des
// catégories, sur une ligne sous le champ pour la catégorie choisie, et dans « Classer les mots ». Le nom a trois
// exemples, du plus simple au nom en plusieurs mots (« a boat, a deadline, left luggage » : exemples donnés le 29 novembre 2026
// pour l'anglais ; le français et l'espagnol suivent le même patron).
export const KIND_EXAMPLES = {
  fr: { nom: 'un bateau, un loyer, une salle de bains', verbe: 'déménager', adjectif: 'cher / chère', adverbe: 'souvent', 'préposition': 'chez', 'déterminant': 'chaque', pronom: 'personne', conjonction: 'parce que', nombre: 'quinze', interjection: 'aïe !',
    auxiliaire: 'avoir : j’ai mangé', 'verbe pronominal': 'se souvenir de quelque chose', 'verbe prépositionnel': 'penser à quelqu’un',
    'mot + préposition': 'fier de quelque chose', expression: 'poser une question, tomber dans les pommes', formule: 'À tes souhaits !', proverbe: 'Mieux vaut tard que jamais.' },
  en: { nom: 'a boat, a deadline, left luggage', verbe: 'to move', adjectif: 'cheap', adverbe: 'often', 'préposition': 'during', 'déterminant': 'every', pronom: 'nobody', conjonction: 'because', nombre: 'fifteen', interjection: 'ouch!',
    auxiliaire: 'have: I have eaten', modal: 'can: I can swim', 'verbe prépositionnel': 'to look after someone, to turn something on',
    'mot + préposition': 'afraid of something', expression: 'heavy rain, a piece of cake', formule: 'Nice to meet you.', proverbe: 'Better late than never.' },
  es: { nom: 'un barco, una cita, un cuarto de baño', verbe: 'madrugar', adjectif: 'caro / cara', adverbe: 'siempre', 'préposition': 'desde', 'déterminant': 'cada', pronom: 'nadie', conjonction: 'porque', nombre: 'quince', interjection: '¡ay!',
    auxiliaire: 'haber: he comido', 'verbe pronominal': 'arrepentirse de algo', 'verbe prépositionnel': 'soñar con algo',
    'mot + préposition': 'apto para algo', expression: 'cometer un error, estar en las nubes', formule: '¡Que aproveche!', proverbe: 'A quien madruga, Dios le ayuda.' },
};
// La catégorie peut venir d'un paquet (« constructor », « __proto__ ») : seules les clés propres de la table sont lues.
export const kindExample = (kind, lang) => { const ex = Object.hasOwn(KIND_EXAMPLES, two(lang)) ? KIND_EXAMPLES[two(lang)] : null; return ex && typeof kind === 'string' && Object.hasOwn(ex, kind) ? ex[kind] : ''; };
