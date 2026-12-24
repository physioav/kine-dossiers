'use strict';
/* Données : bibliothèque d'exercices, phrases rapides, questionnaires. */

/* =====================================================================
   Bibliothèque d'exercices (r = région, n = nom, c = consigne, d = dosage, f = fréquence)
   ===================================================================== */
const EXERCISES = [
  // Genou
  { id: 'quad-iso', r: 'genou', n: 'Contraction du quadriceps', c: 'Assis ou allongé, jambe tendue. Écrasez l’arrière du genou vers le sol (ou une serviette roulée) en serrant la cuisse et en tirant la pointe du pied vers vous. Tenez, puis relâchez.', d: '10 × 10 s', f: '3 fois par jour' },
  { id: 'slr', r: 'genou', n: 'Élévation jambe tendue', c: 'Allongé sur le dos, l’autre genou plié. Serrez la cuisse, genou bien tendu, et soulevez la jambe jusqu’à la hauteur de l’autre genou. Redescendez lentement.', d: '3 × 10', f: '1 à 2 fois par jour' },
  { id: 'talon-glisse', r: 'genou', n: 'Glissement du talon (plier le genou)', c: 'Allongé ou assis, faites glisser le talon vers les fesses pour plier le genou le plus possible sans forcer, tenez 5 s, puis revenez.', d: '2 × 15', f: '2 à 3 fois par jour' },
  { id: 'ext-posture', r: 'genou', n: 'Posture en extension', c: 'Assis, talon posé sur une chaise, rien sous le genou. Laissez le genou se tendre en relâchant la cuisse.', d: '10 min', f: '3 fois par jour' },
  { id: 'squat', r: 'genou', n: 'Squat', c: 'Pieds écartés de la largeur des hanches. Descendez comme pour vous asseoir sur une chaise, fesses en arrière, genoux dans l’axe des pieds, dos droit. Remontez en poussant dans les talons.', d: '3 × 12', f: '1 jour sur 2' },
  { id: 'chaise', r: 'genou', n: 'Chaise contre le mur', c: 'Dos contre un mur, descendez jusqu’à plier les genoux à 60–90° (sans douleur forte) et tenez la position.', d: '5 × 30 s', f: '1 fois par jour' },
  { id: 'step-up', r: 'genou', n: 'Montée sur une marche', c: 'Montez sur une marche avec la jambe à travailler en poussant sur le talon, genou aligné avec le pied. Redescendez lentement.', d: '3 × 10 par jambe', f: '1 jour sur 2' },
  { id: 'fente', r: 'genou', n: 'Fente avant', c: 'Faites un grand pas en avant et descendez le genou arrière vers le sol, le genou avant reste au-dessus de la cheville. Remontez.', d: '3 × 10 par jambe', f: '1 jour sur 2' },
  { id: 'leg-ext', r: 'genou', n: 'Extension du genou assis', c: 'Assis sur une chaise, tendez complètement le genou (avec un poids à la cheville si indiqué), tenez 2 s, redescendez lentement.', d: '3 × 12', f: '1 jour sur 2' },
  { id: 'velo', r: 'genou', n: 'Vélo d’appartement', c: 'Selle réglée assez haute, sans résistance au début. Augmentez la résistance progressivement.', d: '15 à 20 min', f: '1 fois par jour' },
  { id: 'etir-ischio', r: 'genou', n: 'Étirement des ischio-jambiers', c: 'Assis au bord d’une chaise, jambe tendue devant, talon au sol. Penchez-vous en avant, dos droit, jusqu’à sentir l’étirement derrière la cuisse.', d: '3 × 30 s', f: '1 à 2 fois par jour' },
  { id: 'etir-quad', r: 'genou', n: 'Étirement du quadriceps', c: 'Debout, une main sur un mur. Attrapez la cheville et ramenez le talon vers la fesse, genoux côte à côte, bassin légèrement en avant.', d: '3 × 30 s', f: '1 à 2 fois par jour' },
  // Hanche
  { id: 'pont', r: 'hanche', n: 'Pont fessier', c: 'Allongé sur le dos, genoux pliés, pieds à plat. Serrez les fesses et soulevez le bassin pour aligner épaules, hanches et genoux. Redescendez lentement.', d: '3 × 12', f: '1 jour sur 2' },
  { id: 'abd-cote', r: 'hanche', n: 'Écarter la jambe couché sur le côté', c: 'Allongé sur le côté, jambe du dessous pliée. Levez la jambe du dessus tendue, légèrement en arrière, pointe du pied vers l’avant, sans faire rouler le bassin.', d: '3 × 12', f: '1 jour sur 2' },
  { id: 'clam', r: 'hanche', n: 'Coquillage', c: 'Couché sur le côté, hanches et genoux pliés, pieds joints. Ouvrez le genou du dessus sans bouger le bassin. Pour progresser : élastique au-dessus des genoux.', d: '3 × 15', f: '1 jour sur 2' },
  { id: 'sit-stand', r: 'hanche', n: 'Assis-debout', c: 'Assis au bord d’une chaise, pieds légèrement en arrière. Levez-vous sans les mains, puis rasseyez-vous lentement.', d: '3 × 10', f: '1 fois par jour' },
  { id: 'etir-psoas', r: 'hanche', n: 'Étirement de l’avant de la hanche', c: 'Un genou au sol, l’autre pied devant. Rentrez le ventre, serrez la fesse du côté du genou au sol et avancez le bassin jusqu’à sentir l’étirement à l’avant de la hanche.', d: '3 × 30 s', f: '1 à 2 fois par jour' },
  { id: 'marche-lat', r: 'hanche', n: 'Pas chassés avec élastique', c: 'Élastique autour des genoux ou des chevilles, genoux légèrement pliés. Faites des pas de côté sans que les pieds se touchent.', d: '3 × 10 pas de chaque côté', f: '1 jour sur 2' },
  // Cheville / pied
  { id: 'pompage', r: 'cheville', n: 'Pompage de cheville', c: 'Allongé, jambe surélevée : pliez et tendez la cheville alternativement.', d: '20 mouvements', f: 'toutes les heures' },
  { id: 'alphabet', r: 'cheville', n: 'Alphabet avec le pied', c: 'Assis, dessinez les lettres de l’alphabet avec le gros orteil en bougeant seulement la cheville.', d: '1 alphabet', f: '2 fois par jour' },
  { id: 'pointes', r: 'cheville', n: 'Montées sur pointes', c: 'Debout en vous tenant légèrement, montez sur la pointe des pieds, puis redescendez lentement. Progressez vers une seule jambe.', d: '3 × 15', f: '1 fois par jour' },
  { id: 'pointes-flechi', r: 'cheville', n: 'Montées sur pointes genoux pliés', c: 'Même exercice, genoux légèrement pliés pendant toute la montée et la descente.', d: '3 × 15', f: '1 fois par jour' },
  { id: 'eversion', r: 'cheville', n: 'Tourner le pied vers l’extérieur avec élastique', c: 'Assis, élastique autour de l’avant du pied. Tournez le pied vers l’extérieur contre l’élastique, puis revenez lentement.', d: '3 × 15', f: '1 fois par jour' },
  { id: 'unipodal', r: 'cheville', n: 'Équilibre sur une jambe', c: 'Debout sur une jambe près d’un appui, tenez sans vous accrocher. Progression : yeux fermés, puis sur un coussin.', d: '3 × 30 s par jambe', f: '1 à 2 fois par jour' },
  { id: 'fente-fd', r: 'cheville', n: 'Genou vers le mur', c: 'Face au mur, pied à travailler devant. Poussez le genou vers le mur en gardant le talon au sol.', d: '3 × 15', f: '1 à 2 fois par jour' },
  { id: 'etir-mollet', r: 'cheville', n: 'Étirement du mollet', c: 'Face au mur, jambe à étirer en arrière, genou tendu, talon au sol. Avancez le bassin jusqu’à sentir l’étirement dans le mollet.', d: '3 × 30 s', f: '1 à 2 fois par jour' },
  { id: 'alfredson', r: 'cheville', n: 'Descente lente sur une marche (tendon d’Achille)', c: 'Sur le bord d’une marche, montez sur la pointe avec les deux pieds, puis descendez lentement sur la jambe atteinte seule, talon sous le niveau de la marche. Une légère douleur est acceptée.', d: '3 × 15 genou tendu + 3 × 15 genou plié', f: '1 fois par jour' },
  // Rachis lombaire
  { id: 'genoux-poitrine', r: 'lombaire', n: 'Genoux à la poitrine', c: 'Allongé sur le dos, ramenez un genou puis les deux vers la poitrine, tenez quelques secondes.', d: '10 fois', f: '2 fois par jour' },
  { id: 'extension-ventre', r: 'lombaire', n: 'Redressement sur les bras (à plat ventre)', c: 'Allongé sur le ventre, mains sous les épaules. Poussez sur les bras pour redresser le haut du corps, le bassin reste au sol et le dos relâché.', d: '10 fois', f: 'toutes les 2 à 3 h si cela soulage' },
  { id: 'chat', r: 'lombaire', n: 'Dos rond / dos creux', c: 'À quatre pattes, arrondissez le dos en rentrant la tête, puis creusez doucement en regardant devant vous.', d: '10 fois', f: '1 à 2 fois par jour' },
  { id: 'bird-dog', r: 'lombaire', n: 'Bras et jambe opposés à quatre pattes', c: 'À quatre pattes, dos plat. Tendez le bras droit et la jambe gauche à l’horizontale sans bouger le bassin, tenez 5 s, puis alternez.', d: '3 × 10', f: '1 jour sur 2' },
  { id: 'planche', r: 'lombaire', n: 'Gainage sur les avant-bras', c: 'Appui sur les avant-bras et les genoux (ou les pointes de pieds), corps aligné, ventre serré, sans creuser le dos.', d: '3 × 20 à 30 s', f: '1 jour sur 2' },
  { id: 'planche-lat', r: 'lombaire', n: 'Gainage sur le côté', c: 'Sur le côté, appui sur l’avant-bras et les genoux (ou les pieds). Soulevez le bassin pour aligner le corps.', d: '3 × 20 s de chaque côté', f: '1 jour sur 2' },
  { id: 'rotations', r: 'lombaire', n: 'Rotations couché', c: 'Sur le dos, genoux pliés et serrés. Laissez tomber les genoux d’un côté puis de l’autre, épaules au sol.', d: '10 de chaque côté', f: '1 à 2 fois par jour' },
  { id: 'charniere', r: 'lombaire', n: 'Se pencher en avant dos droit (charnière de hanche)', c: 'Pieds écartés de la largeur des hanches, genoux légèrement pliés. Penchez le buste en poussant les fesses en arrière, dos droit, puis remontez en serrant les fesses. Ajoutez une charge progressivement.', d: '3 × 10', f: '1 jour sur 2' },
  { id: 'marche', r: 'lombaire', n: 'Marche', c: 'Marche à allure confortable, en augmentant la durée progressivement.', d: '20 à 30 min', f: 'tous les jours' },
  // Rachis cervical
  { id: 'menton', r: 'cervical', n: 'Petit « oui » couché (rentrer le menton)', c: 'Allongé sur le dos, tête sur un coussin fin. Faites un petit « oui » en rentrant le menton, sans soulever la tête. Tenez.', d: '10 × 10 s', f: '2 fois par jour' },
  { id: 'double-menton', r: 'cervical', n: 'Double menton assis', c: 'Assis bien droit, reculez la tête en rentrant le menton, sans pencher la tête en avant ni en arrière.', d: '10 fois', f: 'plusieurs fois par jour' },
  { id: 'rot-cou', r: 'cervical', n: 'Rotations du cou', c: 'Assis, tournez doucement la tête à droite puis à gauche, sans forcer la douleur.', d: '10 de chaque côté', f: 'plusieurs fois par jour' },
  { id: 'etir-trapeze', r: 'cervical', n: 'Étirement du haut de l’épaule', c: 'Assis, main sous la fesse du côté à étirer. Penchez l’oreille opposée vers l’épaule, aidez-vous doucement avec l’autre main.', d: '3 × 30 s', f: '1 à 2 fois par jour' },
  { id: 'omoplates', r: 'cervical', n: 'Serrer les omoplates', c: 'Assis ou debout, épaules basses. Serrez les omoplates l’une vers l’autre, tenez 5 s.', d: '2 × 10', f: 'plusieurs fois par jour' },
  // Épaule
  { id: 'pendulaire', r: 'epaule', n: 'Pendulaire', c: 'Penché en avant, appuyé sur une table avec le bras sain. Laissez pendre le bras atteint et faites de petits cercles grâce au balancement du corps.', d: '1 à 2 min', f: '3 fois par jour' },
  { id: 'baton', r: 'epaule', n: 'Élévation aidée avec un bâton', c: 'Allongé sur le dos, tenez un bâton à deux mains et montez les bras au-dessus de la tête en aidant avec le bras sain.', d: '2 × 10', f: '2 fois par jour' },
  { id: 'glisse-mur', r: 'epaule', n: 'Glissement des mains sur le mur', c: 'Face au mur, avant-bras posés. Faites glisser les mains vers le haut le plus loin possible sans douleur forte, puis redescendez.', d: '2 × 10', f: '2 fois par jour' },
  { id: 'iso-re', r: 'epaule', n: 'Poussée statique vers l’extérieur contre un mur', c: 'Debout de profil contre un mur, coude plié à 90° contre le corps. Poussez le dos de la main contre le mur sans bouger, à intensité modérée et sans douleur.', d: '5 × 45 s', f: '2 fois par jour' },
  { id: 're-elastique', r: 'epaule', n: 'Rotation vers l’extérieur avec élastique', c: 'Coude au corps plié à 90° (serviette roulée sous le bras). Tournez l’avant-bras vers l’extérieur contre l’élastique, revenez lentement.', d: '3 × 15', f: '1 jour sur 2' },
  { id: 'ri-elastique', r: 'epaule', n: 'Rotation vers l’intérieur avec élastique', c: 'Même position. Tournez l’avant-bras vers le ventre contre l’élastique, revenez lentement.', d: '3 × 15', f: '1 jour sur 2' },
  { id: 'rowing', r: 'epaule', n: 'Tirage avec élastique', c: 'Élastique fixé devant vous. Tirez les coudes vers l’arrière en serrant les omoplates, épaules basses.', d: '3 × 12', f: '1 jour sur 2' },
  { id: 'scaption', r: 'epaule', n: 'Élévation des bras légèrement en avant', c: 'Debout, bras légèrement en avant (30°), pouces vers le haut. Montez les bras jusqu’à hauteur des épaules avec une petite charge.', d: '3 × 10', f: '1 jour sur 2' },
  { id: 'pompe-mur', r: 'epaule', n: 'Pompe contre le mur « plus »', c: 'Pompe contre le mur ; en fin de poussée, écartez les omoplates en poussant encore un peu plus loin.', d: '3 × 10', f: '1 jour sur 2' },
  { id: 'cross-body', r: 'epaule', n: 'Étirement de l’arrière de l’épaule', c: 'Ramenez le bras tendu devant la poitrine vers l’épaule opposée avec l’autre main.', d: '3 × 30 s', f: '1 à 2 fois par jour' },
  // Coude / poignet / main
  { id: 'iso-ext-poignet', r: 'coude', n: 'Poussée statique du dos de la main', c: 'Avant-bras posé sur une table, paume vers le bas. Poussez le dos de la main vers le haut contre l’autre main, sans bouger.', d: '5 × 45 s', f: '1 à 2 fois par jour' },
  { id: 'ext-poignet', r: 'coude', n: 'Relever le poignet avec un poids', c: 'Avant-bras sur une table, poignet dans le vide, paume vers le bas. Relevez le poignet (aidez-vous de l’autre main si besoin) et redescendez lentement en 3 à 4 s.', d: '3 × 15', f: '1 fois par jour' },
  { id: 'flex-poignet', r: 'coude', n: 'Plier le poignet avec un poids (paume vers le haut)', c: 'Avant-bras sur une table, paume vers le haut. Pliez le poignet vers vous, redescendez lentement.', d: '3 × 15', f: '1 fois par jour' },
  { id: 'marteau', r: 'coude', n: 'Tourner l’avant-bras avec un marteau', c: 'Coude au corps, tenez un marteau par le manche et tournez lentement la paume vers le haut puis vers le bas.', d: '3 × 15', f: '1 fois par jour' },
  { id: 'balle', r: 'poignet', n: 'Serrer une balle', c: 'Serrez une balle souple ou de la pâte, tenez 3 à 5 s, puis relâchez.', d: '3 × 15', f: '1 à 2 fois par jour' },
  { id: 'glissements', r: 'poignet', n: 'Glissements des tendons des doigts', c: 'Enchaînez lentement : main ouverte, poing en crochet, poing fermé, poing à plat (doigts droits pliés à la base), doigts tendus.', d: '10 fois', f: '3 fois par jour' },
  { id: 'etir-epicondyle', r: 'coude', n: 'Étirement de l’avant-bras (dessus)', c: 'Bras tendu devant vous, paume vers le bas. Pliez le poignet vers le bas avec l’autre main.', d: '3 × 30 s', f: '2 fois par jour' },
  // Équilibre / général
  { id: 'tandem', r: 'general', n: 'Marche talon-pointe', c: 'Près d’un appui, marchez en posant un pied juste devant l’autre (talon contre orteils).', d: '3 × 10 pas', f: '1 fois par jour' },
  { id: 'talons-pointes', r: 'general', n: 'Marche sur les talons puis sur les pointes', c: 'Près d’un appui, marchez 10 pas sur les talons puis 10 pas sur les pointes.', d: '2 × 10 pas', f: '1 fois par jour' },
  { id: 'releve-sol', r: 'general', n: 'Se relever du sol', c: 'Tournez-vous sur le côté, mettez-vous à quatre pattes, approchez-vous d’une chaise, posez un pied au sol puis relevez-vous en vous aidant de la chaise.', d: '2 fois', f: '2 fois par semaine' },
  { id: 'respiration', r: 'general', n: 'Respiration abdominale', c: 'Allongé ou assis, une main sur le ventre. Inspirez par le nez en gonflant le ventre, expirez lentement par la bouche.', d: '5 min', f: '1 à 2 fois par jour' },
];
const EX_REGIONS = [['genou', 'Genou'], ['hanche', 'Hanche'], ['cheville', 'Cheville / pied'], ['lombaire', 'Lombaire'], ['cervical', 'Cervical'], ['epaule', 'Épaule'], ['coude', 'Coude'], ['poignet', 'Poignet / main'], ['general', 'Équilibre / général']];
const EX_DEFAULT_NOTE = 'Faites les exercices dans une douleur acceptable (pas plus de 3 à 4 sur 10 pendant l’exercice). La douleur doit être revenue à son niveau habituel le lendemain matin ; sinon, diminuez et parlez-m’en à la prochaine séance.';

/* =====================================================================
   Phrases rapides par défaut (champ de séance → phrases)
   ===================================================================== */
const DEFAULT_PHRASES = {
  ressenti: ['Amélioration depuis la dernière séance', 'Pas de changement', 'Douleur augmentée après la dernière séance', 'Douleurs nocturnes', 'Exercices faits régulièrement', 'Exercices peu ou pas faits', 'Reprise du travail', 'Reprise du sport'],
  soins: ['Massage', 'Mobilisations passives', 'Mobilisations actives aidées', 'Thérapie manuelle', 'Renforcement musculaire', 'Travail proprioceptif', 'Étirements', 'Drainage', 'Cryothérapie', 'Électrostimulation', 'Rééducation à la marche', 'Éducation thérapeutique', 'Révision du programme d’exercices'],
  reaction: ['Bonne tolérance', 'Douleur diminuée en fin de séance', 'Douleur stable', 'Douleur augmentée en fin de séance', 'Gain d’amplitude', 'Fatigue', 'Bonne compréhension des exercices'],
  consignes: ['Poursuivre le programme d’exercices', 'Programme d’exercices remis', 'Glaçage 15 min si douleur', 'Rester actif, marcher tous les jours', 'Éviter temporairement le port de charges lourdes'],
  prochaine: ['Progression des charges', 'Réévaluer les amplitudes', 'Bilan intermédiaire', 'Vérifier les exercices à domicile', 'Travail proprioceptif dynamique', 'Renouvellement d’ordonnance à prévoir'],
};
const PHRASE_FIELDS = [['ressenti', 'Ressenti'], ['soins', 'Soins réalisés'], ['reaction', 'Réaction / constat'], ['consignes', 'Consignes'], ['prochaine', 'À prévoir']];

/* =====================================================================
   Questionnaires et calcul des scores
   La plupart sont des calculateurs : le patient remplit la version officielle
   française, le kiné reporte les réponses ici. Le PSFS se remplit directement.
   ===================================================================== */
const qNum = (a) => a.filter((x) => x !== '' && x != null).map(Number);
const qSum = (a) => a.reduce((s, x) => s + x, 0);
const qR0 = (x) => Math.round(x);
const qR1 = (x) => Math.round(x * 10) / 10;
const qSeq = (pfx, n) => Array.from({ length: n }, (_, i) => `${pfx}${i + 1}`);

const QUESTIONNAIRES = [
  { id: 'odi', nom: 'Oswestry (ODI)', region: 'lombaire', range: [0, 5],
    aide: 'Pour chaque section, reportez le numéro de la phrase cochée par le patient (0 = première phrase, aucune gêne ; 5 = dernière phrase, gêne maximale).',
    items: ['Intensité de la douleur', 'Soins personnels', 'Soulever des charges', 'Marche', 'Position assise', 'Position debout', 'Sommeil', 'Vie sexuelle', 'Vie sociale', 'Déplacements'],
    calc(a) { const v = qNum(a); if (v.length < 8) return null; const s = qR0((qSum(v) / (5 * v.length)) * 100);
      return { val: `${s} %`, rq: s <= 20 ? 'Incapacité minime' : s <= 40 ? 'Incapacité modérée' : s <= 60 ? 'Incapacité sévère' : s <= 80 ? 'Incapacité très sévère' : 'Incapacité extrême' }; } },
  { id: 'ndi', nom: 'NDI (Neck Disability Index)', region: 'cervical', range: [0, 5],
    aide: 'Pour chaque section, reportez le numéro de la phrase cochée (0 = aucune gêne ; 5 = gêne maximale).',
    items: ['Intensité de la douleur', 'Soins personnels', 'Soulever des charges', 'Lecture', 'Maux de tête', 'Concentration', 'Travail', 'Conduite', 'Sommeil', 'Loisirs'],
    calc(a) { const v = qNum(a); if (v.length < 8) return null; const pts = qR1((qSum(v) / v.length) * 10); const pct = qR0(pts * 2);
      return { val: `${pts} / 50 (${pct} %)`, rq: pts <= 4 ? 'Pas d’incapacité' : pts <= 14 ? 'Incapacité légère' : pts <= 24 ? 'Incapacité modérée' : pts <= 34 ? 'Incapacité sévère' : 'Incapacité complète' }; } },
  { id: 'quickdash', nom: 'QuickDASH', region: 'epaule', range: [1, 5],
    aide: 'Reportez la réponse de chaque question (1 = aucune difficulté / pas du tout ; 5 = impossible / extrême). Au moins 10 réponses sur 11.',
    items: ['Ouvrir un bocal neuf', 'Gros travaux ménagers', 'Porter un sac de courses', 'Se laver le dos', 'Couper la nourriture avec un couteau', 'Loisirs sollicitant le bras', 'Gêne dans la vie sociale', 'Limitation au travail / quotidien', 'Douleur du bras, de l’épaule ou de la main', 'Fourmillements', 'Sommeil perturbé'],
    calc(a) { const v = qNum(a); if (v.length < 10) return null; const s = qR1(((qSum(v) / v.length) - 1) * 25);
      return { val: `${s} / 100`, rq: 'Plus le score est élevé, plus l’incapacité est importante (changement cliniquement important ≈ 15 points)' }; } },
  { id: 'rmdq', nom: 'Roland-Morris', region: 'lombaire', type: 'yesno',
    aide: 'Cochez les numéros des phrases que le patient a cochées sur le questionnaire officiel (24 phrases).',
    items: qSeq('Phrase ', 24),
    calc(a) { const s = a.filter((x) => x === 1).length; return { val: `${s} / 24`, rq: 'Plus le score est élevé, plus l’incapacité est importante (changement important ≈ 3 à 5 points)' }; } },
  { id: 'startback', nom: 'Start Back', region: 'lombaire',
    aide: 'Reportez les réponses (« d’accord » / « pas d’accord ») et la gêne globale.',
    items: ['Douleur irradiant dans la jambe (2 dernières semaines)', 'Douleur à l’épaule ou au cou', 'Ne marche que sur de courtes distances à cause du dos', 'S’habille plus lentement que d’habitude', 'Pas prudent de faire une activité physique', 'Pensées inquiètes très présentes', 'Pense que son dos est terrible et n’ira jamais mieux', 'N’a pas apprécié les choses comme d’habitude', 'Gêne globale du mal de dos'],
    opts: (i) => i < 8 ? [['Pas d’accord', 0], ['D’accord', 1]] : [['Pas du tout', 0], ['Légèrement', 0], ['Modérément', 0], ['Très', 1], ['Extrêmement', 1]],
    calc(a) { if (a.slice(0, 9).some((x) => x === '' || x == null)) return null; const v = a.map(Number); const tot = qSum(v.slice(0, 9)); const psy = qSum(v.slice(4, 9));
      return { val: `${tot} / 9 (psychosocial ${psy} / 5)`, rq: tot <= 3 ? 'Risque faible' : psy <= 3 ? 'Risque moyen' : 'Risque élevé' }; } },
  { id: 'tampa', nom: 'Tampa (TSK-17)', region: '', range: [1, 4],
    aide: 'Reportez les réponses (1 = pas du tout d’accord ; 4 = tout à fait d’accord). Les questions 4, 8, 12 et 16 sont inversées automatiquement.',
    items: qSeq('Question ', 17),
    calc(a) { if (a.slice(0, 17).some((x) => x === '' || x == null)) return null; const s = qSum(a.map((x, i) => [3, 7, 11, 15].includes(i) ? 5 - x : +x));
      return { val: `${s} / 68`, rq: s > 37 ? 'Kinésiophobie élevée (> 37)' : 'Kinésiophobie faible (≤ 37)' }; } },
  { id: 'lysholm', nom: 'Lysholm', region: 'genou',
    aide: 'Cochez la réponse du patient pour chaque rubrique.',
    items: ['Boiterie', 'Aide à la marche', 'Blocage', 'Instabilité', 'Douleur', 'Gonflement', 'Escaliers', 'Accroupissement'],
    opts: (i) => [
      [['Aucune', 5], ['Légère ou intermittente', 3], ['Sévère et constante', 0]],
      [['Aucune', 5], ['Canne ou béquille', 2], ['Appui impossible', 0]],
      [['Ni blocage ni accrochage', 15], ['Accrochage sans blocage', 10], ['Blocage occasionnel', 6], ['Blocage fréquent', 2], ['Genou bloqué à l’examen', 0]],
      [['Jamais', 25], ['Rarement, au sport ou à l’effort intense', 20], ['Souvent, au sport ou à l’effort intense', 15], ['Parfois dans la vie quotidienne', 10], ['Souvent dans la vie quotidienne', 5], ['À chaque pas', 0]],
      [['Aucune', 25], ['Légère et inconstante à l’effort intense', 20], ['Marquée à l’effort intense', 15], ['Marquée pendant ou après une marche de plus de 2 km', 10], ['Marquée pendant ou après une marche de moins de 2 km', 5], ['Constante', 0]],
      [['Aucun', 10], ['À l’effort intense', 6], ['À l’effort ordinaire', 2], ['Constant', 0]],
      [['Aucun problème', 10], ['Légère gêne', 6], ['Une marche à la fois', 2], ['Impossible', 0]],
      [['Aucun problème', 5], ['Légère gêne', 4], ['Pas au-delà de 90°', 2], ['Impossible', 0]],
    ][i],
    calc(a) { if (a.slice(0, 8).some((x) => x === '' || x == null)) return null; const s = qSum(a.map(Number));
      return { val: `${s} / 100`, rq: s >= 95 ? 'Excellent' : s >= 84 ? 'Bon' : s >= 65 ? 'Moyen' : 'Mauvais' }; } },
  { id: 'koos', nom: 'KOOS', region: 'genou', range: [0, 4], groups: [['Symptômes', 7, 'S'], ['Douleur', 9, 'P'], ['Vie quotidienne', 17, 'A'], ['Sport et loisirs', 5, 'SP'], ['Qualité de vie', 4, 'Q']],
    aide: 'Reportez chaque réponse de 0 (aucun problème) à 4 (problème extrême), dans l’ordre du questionnaire officiel.',
    calc(a, q) { return koosLike(a, q); } },
  { id: 'hoos', nom: 'HOOS', region: 'hanche', range: [0, 4], groups: [['Symptômes', 5, 'S'], ['Douleur', 10, 'P'], ['Vie quotidienne', 17, 'A'], ['Sport et loisirs', 4, 'SP'], ['Qualité de vie', 4, 'Q']],
    aide: 'Reportez chaque réponse de 0 (aucun problème) à 4 (problème extrême), dans l’ordre du questionnaire officiel.',
    calc(a, q) { return koosLike(a, q); } },
  { id: 'psfs', nom: 'PSFS (échelle fonctionnelle spécifique au patient)', region: '', type: 'psfs', patient: true,
    aide: 'À remplir avec le patient : il cite jusqu’à 5 activités importantes pour lui qu’il a du mal à faire, et note chacune de 0 (impossible) à 10 (comme avant le problème).',
    calc(a) { const v = a.filter((x) => x && x.act && x.note !== '' && x.note != null); if (!v.length) return null; const m = qR1(qSum(v.map((x) => +x.note)) / v.length);
      return { val: `${m} / 10`, rq: v.map((x) => `${x.act} : ${x.note}`).join(' ; ') }; } },
];
function koosLike(a, q) {
  let i = 0; const parts = [];
  for (const [l, n] of q.groups) {
    const v = qNum(a.slice(i, i + n)); i += n;
    if (v.length >= Math.ceil(n / 2)) parts.push(`${l} ${qR0(100 - (qSum(v) / v.length) * 25)}`);
  }
  return parts.length ? { val: parts.join(' · '), rq: '0 = problèmes extrêmes, 100 = aucun problème' } : null;
}
const QUEST = (id) => QUESTIONNAIRES.find((q) => q.id === id);
