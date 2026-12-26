'use strict';
/* Bibliothèque d'exercices étendue et classement par pathologie.
 * Champs : r = région, n = nom, c = consigne (pour le patient), d = dosage, f = fréquence,
 *          evo = évolution / progression proposée, prec = précaution (pour le kiné).
 */

EXERCISES.push(
  /* ---------- Genou ---------- */
  { id: 'mob-rotule', r: 'genou', n: 'Mobiliser la rotule', c: 'Assis, jambe tendue et bien relâchée. Avec les doigts, déplacez doucement la rotule vers le haut, le bas, l’intérieur et l’extérieur.', d: '2 min', f: '2 à 3 fois par jour' },
  { id: 'flex-assis', r: 'genou', n: 'Plier le genou assis (pied glissé sous la chaise)', c: 'Assis sur une chaise, faites glisser le pied sous la chaise pour plier le genou. Aidez-vous de l’autre jambe posée devant la cheville, tenez 10 s.', d: '10 × 10 s', f: '3 fois par jour', evo: 'Avancer les fesses sur la chaise pour gagner en flexion.' },
  { id: 'ischio-iso', r: 'genou', n: 'Contraction de l’arrière de la cuisse', c: 'Assis ou allongé, genou légèrement plié. Enfoncez le talon dans le sol (ou le lit) sans bouger, tenez puis relâchez.', d: '10 × 5 s', f: '2 fois par jour', prec: 'Après greffe aux ischio-jambiers (DIDT), respecter le délai du protocole avant de résister.' },
  { id: 'mini-squat', r: 'genou', n: 'Mini-squat', c: 'Debout, mains posées sur une table. Pliez légèrement les genoux (pas plus d’un quart de squat), genoux dans l’axe des pieds, puis remontez.', d: '3 × 15', f: '1 fois par jour', evo: 'Descendre plus bas, puis lâcher la table, puis squat complet.' },
  { id: 'fente-arriere', r: 'genou', n: 'Fente arrière', c: 'Debout, reculez une jambe et descendez le genou arrière vers le sol, le genou avant reste au-dessus de la cheville. Revenez en poussant sur la jambe avant.', d: '3 × 10 par jambe', f: '1 jour sur 2', evo: 'Ajouter des haltères ou un sac lesté.' },
  { id: 'step-down', r: 'genou', n: 'Descente de marche contrôlée', c: 'Debout sur une marche sur la jambe à travailler. Descendez lentement le talon de l’autre jambe vers le sol, en gardant le genou bien dans l’axe du pied, puis remontez.', d: '3 × 10', f: '1 jour sur 2', evo: 'Marche plus haute, descente plus lente (3 s).' },
  { id: 'squat-unipodal', r: 'genou', n: 'Squat sur une jambe vers une chaise', c: 'Debout devant une chaise, sur une jambe. Asseyez-vous lentement en contrôlant le genou (dans l’axe du pied), puis relevez-vous sur la même jambe.', d: '3 × 8 par jambe', f: '1 jour sur 2', evo: 'Chaise plus basse, puis sans toucher la chaise.' },
  { id: 'presse-elastique', r: 'genou', n: 'Presse avec élastique (couché)', c: 'Allongé sur le dos, élastique sous le pied, genou plié vers la poitrine. Poussez la jambe jusqu’à tendre le genou, revenez lentement.', d: '3 × 15', f: '1 jour sur 2' },
  { id: 'nordic', r: 'genou', n: 'Nordic (ischio-jambiers)', c: 'À genoux sur un coussin, chevilles bloquées (sous un meuble ou tenues par quelqu’un). Corps droit des genoux aux épaules, penchez-vous lentement vers l’avant le plus loin possible, puis rattrapez-vous avec les mains.', d: '3 × 5', f: '2 fois par semaine', evo: 'Descendre plus loin et plus lentement.', prec: 'Phase avancée seulement (lésion des ischio-jambiers, LCA) ; courbatures importantes au début.' },
  { id: 'pont-ischio', r: 'genou', n: 'Pont sur les talons', c: 'Allongé sur le dos, talons posés loin des fesses (ou sur une chaise). Soulevez le bassin en appuyant sur les talons, redescendez lentement.', d: '3 × 10', f: '1 jour sur 2', evo: 'Une seule jambe.' },
  { id: 'sauts-bipodaux', r: 'genou', n: 'Petits sauts sur place', c: 'Sautez sur place pieds joints, en vous réceptionnant en douceur sur l’avant des pieds, genoux légèrement pliés et dans l’axe.', d: '3 × 20', f: '2 à 3 fois par semaine', evo: 'Sauts plus hauts, en avant, latéraux, puis sur une jambe.', prec: 'Phase de retour au sport : genou sec, sans douleur, bon contrôle au squat unipodal.' },
  { id: 'saut-unipodal', r: 'genou', n: 'Sauts et réceptions sur une jambe', c: 'Sautez vers l’avant sur une jambe et stabilisez la réception 2 s, genou dans l’axe, sans que le genou parte vers l’intérieur.', d: '3 × 8 par jambe', f: '2 fois par semaine', evo: 'Sauts plus longs, latéraux, enchaînés.', prec: 'Phase finale de rééducation.' },
  { id: 'course-reprise', r: 'genou', n: 'Reprise de la course', c: 'Alternez 1 min de course lente et 1 min de marche, 10 fois. Si tout va bien le lendemain (ni douleur ni gonflement), augmentez progressivement la durée de course.', d: '20 min', f: '2 à 3 fois par semaine', evo: 'Course continue, puis vitesse, puis changements de direction.' },
  { id: 'spanish-squat', r: 'genou', n: 'Squat espagnol (statique)', c: 'Élastique solide fixé à un poteau et passé derrière les genoux. Reculez pour le tendre, puis descendez en squat, tibias verticaux, et tenez la position.', d: '5 × 45 s', f: '1 à 2 fois par jour', prec: 'Utile en phase douloureuse de tendinopathie rotulienne (effet antalgique de l’isométrique).' },
  { id: 'decline-squat', r: 'genou', n: 'Squat sur plan incliné', c: 'Debout sur une planche inclinée (talons plus hauts que les orteils). Descendez lentement sur la jambe atteinte (3 s), remontez avec les deux jambes.', d: '3 × 15', f: '1 fois par jour', prec: 'Tendinopathie rotulienne : douleur ≤ 3–4/10 pendant l’exercice.' },
  { id: 'escaliers', r: 'genou', n: 'Escaliers en alterné', c: 'Montez et descendez un escalier en posant un pied par marche, en vous tenant à la rampe si besoin.', d: '3 étages', f: '1 fois par jour' },

  /* ---------- Hanche ---------- */
  { id: 'pont-unipodal', r: 'hanche', n: 'Pont sur une jambe', c: 'Allongé sur le dos, un genou plié pied à plat, l’autre jambe tendue en l’air. Soulevez le bassin en gardant le bassin horizontal, redescendez lentement.', d: '3 × 10 par jambe', f: '1 jour sur 2' },
  { id: 'abd-debout', r: 'hanche', n: 'Écarter la jambe debout avec élastique', c: 'Debout, une main sur un appui, élastique autour des chevilles. Écartez la jambe sur le côté sans pencher le tronc, revenez lentement.', d: '3 × 12 par jambe', f: '1 jour sur 2' },
  { id: 'ext-hanche-debout', r: 'hanche', n: 'Tendre la jambe en arrière debout', c: 'Debout, mains sur un appui. Emmenez la jambe tendue vers l’arrière en serrant la fesse, sans creuser le dos.', d: '3 × 12 par jambe', f: '1 jour sur 2', evo: 'Avec élastique ou lest à la cheville.' },
  { id: 'genoux-hauts', r: 'hanche', n: 'Lever les genoux (marche sur place)', c: 'Debout, en vous tenant si besoin, montez les genoux alternativement comme pour marcher sur place.', d: '3 × 20', f: '1 fois par jour' },
  { id: 'iso-abd-hanche', r: 'hanche', n: 'Écartement statique des genoux couché', c: 'Allongé sur le dos, genoux pliés, sangle ou élastique serré autour des genoux. Poussez les genoux vers l’extérieur contre la sangle, sans bouger, intensité modérée.', d: '5 × 45 s', f: '1 à 2 fois par jour', prec: 'Tendinopathie glutéale : phase douloureuse.' },
  { id: 'adducteurs-iso', r: 'hanche', n: 'Serrer un ballon entre les genoux', c: 'Allongé sur le dos, genoux pliés, un ballon ou un coussin entre les genoux. Serrez, tenez, relâchez.', d: '5 × 30 s', f: '1 à 2 fois par jour' },
  { id: 'copenhagen', r: 'hanche', n: 'Gainage latéral des adducteurs (Copenhague)', c: 'Allongé sur le côté, genou du dessus posé sur une chaise ou un banc. Soulevez le bassin en appui sur l’avant-bras et ce genou, la jambe du dessous suit, tenez.', d: '3 × 15 s par côté', f: '2 à 3 fois par semaine', evo: 'Appui avec la cheville au lieu du genou, puis mouvements de montée-descente.' },
  { id: 'etir-fessier', r: 'hanche', n: 'Étirement du fessier', c: 'Allongé sur le dos, posez la cheville sur le genou opposé (en « 4 »). Attrapez la cuisse de la jambe d’appui et ramenez-la vers la poitrine jusqu’à sentir l’étirement dans la fesse.', d: '3 × 30 s', f: '1 à 2 fois par jour' },
  { id: 'etir-adducteurs', r: 'hanche', n: 'Étirement de l’intérieur des cuisses', c: 'Assis, plantes des pieds l’une contre l’autre, genoux écartés. Appuyez doucement les coudes sur l’intérieur des genoux, dos droit.', d: '3 × 30 s', f: '1 fois par jour' },
  { id: 'rock-back', r: 'hanche', n: 'Bascule en arrière à quatre pattes', c: 'À quatre pattes, dos plat. Reculez les fesses vers les talons aussi loin que possible sans arrondir le dos, puis revenez.', d: '2 × 10', f: '1 à 2 fois par jour' },
  { id: 'stepup-lat', r: 'hanche', n: 'Montée latérale sur une marche', c: 'De profil à côté d’une marche, montez dessus par le côté avec la jambe la plus proche, en gardant le bassin horizontal. Redescendez lentement.', d: '3 × 10 par jambe', f: '1 jour sur 2' },
  { id: 'fente-laterale', r: 'hanche', n: 'Fente latérale', c: 'Pieds largement écartés, fléchissez un genou en poussant les fesses en arrière, l’autre jambe reste tendue. Revenez au centre, alternez.', d: '3 × 10 par côté', f: '1 jour sur 2' },

  /* ---------- Cheville / pied ---------- */
  { id: 'serviette', r: 'cheville', n: 'Ramasser une serviette avec les orteils', c: 'Assis, pied posé sur une serviette au sol. Ramenez la serviette vers vous en pliant les orteils.', d: '3 × 1 min', f: '1 fois par jour' },
  { id: 'pied-court', r: 'cheville', n: 'Pied court (creuser la voûte)', c: 'Assis puis debout, pied à plat. Rapprochez la base du gros orteil du talon en creusant la voûte, sans plier les orteils. Tenez 5 s.', d: '3 × 10', f: '1 à 2 fois par jour', evo: 'Debout sur une jambe.' },
  { id: 'balle-pied', r: 'cheville', n: 'Rouler une balle sous le pied', c: 'Assis, faites rouler une balle (ou une bouteille d’eau froide) sous la plante du pied, d’avant en arrière.', d: '2 min', f: '2 fois par jour, surtout le matin' },
  { id: 'etir-fascia', r: 'cheville', n: 'Étirement de la plante du pied', c: 'Assis, jambe croisée sur l’autre genou. Tirez les orteils vers vous avec la main jusqu’à sentir l’étirement sous le pied.', d: '3 × 30 s', f: '3 fois par jour, dont avant le premier pas du matin' },
  { id: 'rathleff', r: 'cheville', n: 'Montée sur pointe avec serviette sous les orteils', c: 'Debout sur une jambe, serviette roulée sous les orteils (orteils relevés). Montez sur la pointe en 3 s, tenez 2 s, redescendez en 3 s.', d: '3 séries de 12 (charge lourde)', f: '1 jour sur 2', evo: 'Ajouter un sac à dos chargé quand 12 répétitions deviennent faciles.' },
  { id: 'inversion-elast', r: 'cheville', n: 'Tourner le pied vers l’intérieur avec élastique', c: 'Assis, élastique autour de l’avant du pied. Tournez le pied vers l’intérieur contre l’élastique, revenez lentement.', d: '3 × 15', f: '1 fois par jour' },
  { id: 'fd-elastique', r: 'cheville', n: 'Relever le pied avec élastique', c: 'Assis, élastique fixé devant vous autour du dessus du pied. Remontez la pointe du pied vers vous, revenez lentement.', d: '3 × 15', f: '1 fois par jour' },
  { id: 'proprio-coussin', r: 'cheville', n: 'Équilibre sur un coussin', c: 'Debout sur une jambe sur un coussin (ou plusieurs serviettes pliées), près d’un appui. Gardez l’équilibre.', d: '3 × 30 s', f: '1 fois par jour', evo: 'Yeux fermés, lancer une balle, tourner la tête.' },
  { id: 'etoile', r: 'cheville', n: 'Atteinte en étoile', c: 'Debout sur une jambe, genou légèrement plié. Allez toucher le sol le plus loin possible avec l’autre pied, devant, sur le côté, puis derrière, sans poser le poids dessus.', d: '3 tours', f: '1 fois par jour' },
  { id: 'sauts-lateraux', r: 'cheville', n: 'Sauts latéraux', c: 'Sautez d’un côté à l’autre d’une ligne, d’abord sur deux pieds, puis sur un seul, en stabilisant chaque réception.', d: '3 × 20', f: '2 à 3 fois par semaine', prec: 'Phase de retour au sport.' },
  { id: 'iso-mollet', r: 'cheville', n: 'Tenir sur la pointe des pieds', c: 'Debout près d’un appui, montez à mi-hauteur sur la pointe des pieds et tenez la position.', d: '5 × 45 s', f: '1 à 2 fois par jour', evo: 'Sur une jambe, puis avec un sac à dos chargé.' },
  { id: 'corde', r: 'cheville', n: 'Sautillements / corde à sauter', c: 'Petits sautillements souples sur l’avant des pieds, avec ou sans corde.', d: '5 × 30 s', f: '2 à 3 fois par semaine', prec: 'Tendinopathie d’Achille : seulement quand 25 montées sur pointes unipodales sont indolores.' },

  /* ---------- Rachis lombaire ---------- */
  { id: 'bascule-bassin', r: 'lombaire', n: 'Bascule du bassin couché', c: 'Allongé sur le dos, genoux pliés. Plaquez doucement le bas du dos au sol en rentrant le ventre, puis relâchez en creusant légèrement.', d: '15 fois', f: '2 fois par jour' },
  { id: 'curl-up', r: 'lombaire', n: 'Redressement partiel (curl-up)', c: 'Allongé, une jambe pliée, mains sous le bas du dos. Décollez à peine la tête et les épaules en gardant le cou aligné, tenez 8 s.', d: '3 × 6', f: '1 jour sur 2' },
  { id: 'dead-bug', r: 'lombaire', n: 'Dead bug', c: 'Allongé sur le dos, bras tendus vers le plafond, hanches et genoux à 90°. Allongez lentement un bras et la jambe opposée sans décoller le bas du dos, puis alternez.', d: '3 × 10', f: '1 jour sur 2' },
  { id: 'glissement-sciatique', r: 'lombaire', n: 'Glissement du nerf sciatique', c: 'Assis au bord d’une chaise. Tendez le genou en relevant la tête, puis pliez le genou en baissant la tête. Mouvement doux et fluide, sans étirer fort.', d: '2 × 10', f: '2 fois par jour', prec: 'Ne doit pas augmenter durablement la douleur de jambe.' },
  { id: 'extension-debout', r: 'lombaire', n: 'Extension debout', c: 'Debout, pieds écartés, mains sur le bas du dos. Penchez-vous doucement en arrière puis revenez.', d: '10 fois', f: 'plusieurs fois par jour (après la position assise)' },
  { id: 'glissement-lateral', r: 'lombaire', n: 'Correction du décalage latéral contre un mur', c: 'De profil à un mur, coude plié contre le mur. Poussez doucement le bassin vers le mur avec l’autre main, tenez quelques secondes.', d: '10 fois', f: 'toutes les 2 à 3 h', prec: 'Si attitude antalgique avec décalage du tronc et centralisation des symptômes.' },
  { id: 'posture-enfant', r: 'lombaire', n: 'Posture de l’enfant', c: 'À genoux, fesses sur les talons, penchez-vous en avant, bras allongés devant vous, et relâchez le dos.', d: '3 × 30 s', f: '1 à 2 fois par jour' },
  { id: 'soulever-charge', r: 'lombaire', n: 'Soulever un objet du sol', c: 'Pieds de part et d’autre de l’objet, pliez hanches et genoux, dos droit, objet près du corps. Relevez-vous en poussant sur les jambes. Augmentez le poids progressivement.', d: '3 × 8', f: '2 à 3 fois par semaine' },
  { id: 'superman', r: 'lombaire', n: 'Extension à plat ventre', c: 'Allongé sur le ventre, front sur une serviette. Décollez légèrement un bras et la jambe opposée, tenez 3 s, alternez.', d: '3 × 10', f: '1 jour sur 2' },
  { id: 'farmer', r: 'lombaire', n: 'Marche avec charges', c: 'Marchez en portant un sac (ou un bidon) dans chaque main, bras le long du corps, tronc droit et gainé.', d: '4 × 30 m', f: '2 fois par semaine' },
  { id: 'etir-ischio-sangle', r: 'lombaire', n: 'Étirement de l’arrière de la cuisse couché', c: 'Allongé sur le dos, sangle sous le pied. Montez la jambe tendue jusqu’à sentir l’étirement derrière la cuisse.', d: '3 × 30 s', f: '1 fois par jour' },

  /* ---------- Cervical / dorsal ---------- */
  { id: 'iso-cerv', r: 'cervical', n: 'Contractions statiques du cou', c: 'Assis, main sur le front : poussez la tête contre la main sans bouger, tenez 5 s. Recommencez main à l’arrière de la tête puis sur chaque tempe.', d: '5 × 5 s dans chaque direction', f: '1 à 2 fois par jour' },
  { id: 'incl-cerv', r: 'cervical', n: 'Inclinaisons du cou', c: 'Assis, penchez doucement l’oreille vers l’épaule, revenez, puis de l’autre côté.', d: '10 de chaque côté', f: 'plusieurs fois par jour' },
  { id: 'ext-thoracique', r: 'cervical', n: 'Extension du haut du dos sur la chaise', c: 'Assis, mains derrière la nuque, haut du dos contre le dossier. Penchez-vous en arrière au-dessus du dossier, revenez.', d: '10 fois', f: '2 à 3 fois par jour' },
  { id: 'livre', r: 'cervical', n: 'Ouverture du livre', c: 'Allongé sur le côté, genoux pliés, bras tendus devant. Ouvrez le bras du dessus vers l’arrière en suivant la main du regard, revenez.', d: '10 par côté', f: '1 fois par jour' },
  { id: 'etir-pectoral', r: 'cervical', n: 'Étirement des pectoraux', c: 'Dans un encadrement de porte, avant-bras posés sur les montants, coudes à hauteur d’épaule. Avancez doucement le buste.', d: '3 × 30 s', f: '1 à 2 fois par jour' },
  { id: 'ouverture-elastique', r: 'cervical', n: 'Ouverture des bras avec élastique', c: 'Debout, coudes au corps pliés à 90°, élastique tenu entre les mains. Écartez les avant-bras vers l’extérieur en serrant les omoplates.', d: '3 × 15', f: '1 jour sur 2' },
  { id: 'neuro-median', r: 'cervical', n: 'Glissement du nerf du bras', c: 'Debout, bras écarté sur le côté, coude plié, paume vers le plafond. Tendez le coude en penchant la tête du même côté, puis pliez le coude en penchant la tête de l’autre côté. Mouvement doux.', d: '2 × 10', f: '2 fois par jour', prec: 'Ne doit pas augmenter durablement les symptômes du bras.' },
  { id: 'tete-levee', r: 'cervical', n: 'Tenir la tête décollée (endurance)', c: 'Allongé sur le dos, rentrez le menton puis décollez la tête de 2 cm et tenez sans que le menton avance.', d: '5 × 10 s', f: '1 fois par jour', evo: 'Augmenter le temps de maintien.' },

  /* ---------- Épaule ---------- */
  { id: 'table-glisse', r: 'epaule', n: 'Glisser la main sur une table', c: 'Assis de côté à une table, main posée sur un chiffon. Faites glisser la main vers l’avant en penchant le buste, revenez.', d: '2 × 10', f: '3 fois par jour' },
  { id: 'ri-serviette', r: 'epaule', n: 'Remonter la main dans le dos avec une serviette', c: 'Tenez une serviette derrière le dos, une main en haut au-dessus de l’épaule, l’autre en bas. Tirez doucement avec la main du haut pour remonter la main du bas.', d: '2 × 10', f: '2 fois par jour' },
  { id: 're-baton', r: 'epaule', n: 'Rotation externe aidée avec un bâton', c: 'Allongé sur le dos, coude au corps plié à 90°, bâton dans les deux mains. Poussez avec le bras sain pour tourner l’avant-bras atteint vers l’extérieur.', d: '2 × 10', f: '2 fois par jour' },
  { id: 'iso-abd', r: 'epaule', n: 'Poussée statique sur le côté contre un mur', c: 'Debout de profil contre un mur, coude plié contre le corps. Poussez le coude contre le mur sans bouger, intensité modérée et sans douleur.', d: '5 × 45 s', f: '2 fois par jour' },
  { id: 're-couche', r: 'epaule', n: 'Rotation externe couché sur le côté', c: 'Couché sur le côté sain, coude plié à 90° posé sur une serviette roulée contre le flanc, petit haltère en main. Tournez l’avant-bras vers le plafond, redescendez lentement.', d: '3 × 12', f: '1 jour sur 2' },
  { id: 'y-t', r: 'epaule', n: 'Bras en Y et en T à plat ventre', c: 'Allongé sur le ventre (ou penché en avant), pouces vers le haut. Levez les bras en Y au-dessus de la tête, puis en T sur les côtés, en serrant les omoplates.', d: '2 × 10 de chaque', f: '1 jour sur 2' },
  { id: 'serratus-punch', r: 'epaule', n: 'Poussée vers le plafond couché', c: 'Allongé sur le dos, bras tendu vers le plafond avec un petit poids. Poussez la main encore plus haut en décollant l’omoplate, sans plier le coude, redescendez.', d: '3 × 15', f: '1 jour sur 2' },
  { id: 'pompe', r: 'epaule', n: 'Pompes sur les genoux', c: 'En appui sur les mains et les genoux, corps aligné. Descendez la poitrine vers le sol en gardant les coudes près du corps, remontez.', d: '3 × 10', f: '2 fois par semaine', evo: 'Pompes complètes.' },
  { id: 'lancers', r: 'epaule', n: 'Lancers de ballon contre un mur', c: 'Face à un mur, lancez et rattrapez un ballon à deux mains, puis à une main, de plus en plus haut.', d: '3 × 20', f: '2 fois par semaine', prec: 'Phase de retour aux activités au-dessus de la tête.' },
  { id: 'sleeper', r: 'epaule', n: 'Étirement en rotation interne couché', c: 'Couché sur le côté atteint, bras devant vous à hauteur d’épaule, coude plié à 90°. Avec l’autre main, poussez doucement l’avant-bras vers le lit.', d: '3 × 30 s', f: '1 fois par jour', prec: 'Étirement doux, sans douleur vive.' },
  { id: 'ballon-mur', r: 'epaule', n: 'Stabilisation main sur un ballon contre le mur', c: 'Bras tendu, main sur un ballon contre le mur à hauteur d’épaule. Faites de petits cercles avec le ballon sans le laisser tomber.', d: '3 × 30 s', f: '1 fois par jour', evo: 'Bras plus haut, cercles plus grands.' },

  /* ---------- Coude / poignet / main ---------- */
  { id: 'tyler', r: 'coude', n: 'Torsion d’une serviette', c: 'Tenez une serviette roulée (ou une barre souple) à deux mains devant vous. Tordez-la avec le poignet atteint vers le bas, puis laissez-la se dérouler lentement.', d: '3 × 15', f: '1 fois par jour' },
  { id: 'iso-flex-poignet', r: 'coude', n: 'Poussée statique de la paume', c: 'Avant-bras posé sur une table, paume vers le haut. Poussez la paume vers le haut contre l’autre main, sans bouger.', d: '5 × 45 s', f: '1 à 2 fois par jour' },
  { id: 'etir-flechisseurs', r: 'coude', n: 'Étirement de l’avant-bras (dessous)', c: 'Bras tendu devant, paume vers le haut. Tirez doucement les doigts vers le bas avec l’autre main.', d: '3 × 30 s', f: '2 fois par jour' },
  { id: 'flex-coude', r: 'coude', n: 'Plier et tendre le coude', c: 'Assis, bras le long du corps. Pliez puis tendez le coude au maximum, paume vers le haut puis vers le bas.', d: '2 × 15', f: '3 fois par jour' },
  { id: 'incl-poignet', r: 'poignet', n: 'Bascule du poignet avec un marteau', c: 'Avant-bras posé sur une table, pouce vers le haut, marteau tenu par le manche. Levez et abaissez la tête du marteau en bougeant seulement le poignet.', d: '3 × 15', f: '1 fois par jour' },
  { id: 'poignet-actif', r: 'poignet', n: 'Plier et relever le poignet', c: 'Avant-bras posé sur une table, main dans le vide. Pliez et relevez le poignet au maximum, doigts relâchés.', d: '2 × 15', f: '3 fois par jour' },
  { id: 'prono-sup', r: 'poignet', n: 'Tourner la paume vers le haut et vers le bas', c: 'Coude au corps plié à 90°. Tournez la paume vers le plafond puis vers le sol, sans bouger le coude.', d: '2 × 15', f: '3 fois par jour' },
  { id: 'pince', r: 'poignet', n: 'Pinces avec de la pâte ou des pinces à linge', c: 'Pincez de la pâte entre le pouce et chaque doigt, ou ouvrez des pinces à linge.', d: '3 × 10', f: '1 fois par jour' },
  { id: 'opposition', r: 'poignet', n: 'Toucher chaque doigt avec le pouce', c: 'Touchez avec le bout du pouce le bout de chaque doigt, en faisant un « O » bien rond.', d: '10 fois', f: '3 fois par jour' },
  { id: 'glissement-median', r: 'poignet', n: 'Glissement du nerf médian', c: 'Enchaînez lentement : poing fermé poignet droit, doigts tendus, poignet relevé, pouce écarté, paume tournée vers vous, puis tirez doucement le pouce.', d: '5 fois', f: '3 fois par jour', prec: 'Sans provoquer de fourmillements durables.' },
  { id: 'pouce-ecarte', r: 'poignet', n: 'Écarter le pouce contre un élastique', c: 'Élastique autour du pouce et de l’index. Écartez le pouce en gardant sa base stable, revenez lentement.', d: '3 × 15', f: '1 fois par jour', prec: 'Rhizarthrose : éviter les pinces fortes en clé pendant les poussées douloureuses.' },
  { id: 'appui-mains', r: 'poignet', n: 'Appui progressif sur les mains', c: 'Debout face à une table, posez les paumes à plat et transférez progressivement le poids du corps sur les mains.', d: '5 × 20 s', f: '2 fois par jour', evo: 'Appui à quatre pattes, puis pompes contre le mur.' },

  /* ---------- Équilibre / général ---------- */
  { id: 'marche-arriere', r: 'general', n: 'Marche en arrière', c: 'Près d’un appui (le long d’un plan de travail), marchez à reculons en regardant devant vous.', d: '3 × 10 pas', f: '1 fois par jour' },
  { id: 'double-tache', r: 'general', n: 'Marcher en faisant autre chose', c: 'Marchez en comptant à rebours de 3 en 3, en citant des prénoms ou en portant un plateau.', d: '3 × 1 min', f: '1 fois par jour' },
  { id: 'step', r: 'general', n: 'Montées de marche répétées', c: 'Montez et descendez une marche en alternant la jambe de départ, en vous tenant si besoin.', d: '3 × 1 min', f: '1 fois par jour' },
  { id: 'velo-cardio', r: 'general', n: 'Vélo ou marche rapide', c: 'Activité d’endurance à une intensité où vous pouvez parler mais pas chanter.', d: '20 à 30 min', f: '3 à 5 fois par semaine' },
  { id: 'pas-lateraux', r: 'general', n: 'Pas chassés le long d’un plan de travail', c: 'Face au plan de travail, faites des pas de côté dans un sens puis dans l’autre.', d: '3 × 10 pas', f: '1 fois par jour' },
);

/* =====================================================================
   Pathologies : exercices proposés par phase
   ===================================================================== */
const PATHOS = [
  // Genou
  { id: 'lca', r: 'genou', l: 'Ligamentoplastie du LCA', note: 'Délais à adapter au protocole du chirurgien et au type de greffe.', phases: [
    ['Post-opératoire précoce (J0 – S3)', ['quad-iso', 'slr', 'talon-glisse', 'ext-posture', 'mob-rotule', 'pompage']],
    ['Renforcement (S3 – M3)', ['presse-elastique', 'mini-squat', 'squat', 'step-up', 'step-down', 'pont', 'chaise', 'velo', 'unipodal', 'proprio-coussin']],
    ['Retour au sport (M3 et +)', ['squat-unipodal', 'fente', 'nordic', 'sauts-bipodaux', 'saut-unipodal', 'sauts-lateraux', 'etoile', 'course-reprise']]] },
  { id: 'ptg', r: 'genou', l: 'Prothèse totale de genou', phases: [
    ['Post-opératoire précoce', ['quad-iso', 'slr', 'talon-glisse', 'flex-assis', 'ext-posture', 'mob-rotule', 'pompage']],
    ['Renforcement', ['sit-stand', 'presse-elastique', 'mini-squat', 'step-up', 'leg-ext', 'velo', 'unipodal', 'escaliers']],
    ['Autonomie', ['tandem', 'step-down', 'marche', 'velo-cardio']]] },
  { id: 'gonarthrose', r: 'genou', l: 'Gonarthrose', note: 'L’exercice est le traitement de première intention. Une douleur modérée pendant l’exercice est acceptable si elle revient à son niveau habituel le lendemain.', phases: [
    ['Mobilité', ['talon-glisse', 'flex-assis', 'velo', 'etir-ischio']],
    ['Renforcement', ['quad-iso', 'leg-ext', 'sit-stand', 'mini-squat', 'step-up', 'pont', 'abd-cote']],
    ['Fonction et endurance', ['escaliers', 'unipodal', 'marche', 'velo-cardio']]] },
  { id: 'sfp', r: 'genou', l: 'Syndrome fémoro-patellaire', phases: [
    ['Phase douloureuse', ['quad-iso', 'chaise', 'clam', 'abd-cote', 'pont']],
    ['Renforcement', ['abd-debout', 'marche-lat', 'mini-squat', 'step-up', 'step-down', 'squat', 'etir-quad']],
    ['Retour aux activités', ['squat-unipodal', 'sauts-bipodaux', 'course-reprise']]] },
  { id: 'tendino-rot', r: 'genou', l: 'Tendinopathie rotulienne', note: 'Gérer la charge : douleur ≤ 3–4/10 pendant l’exercice, revenue à la normale le lendemain.', phases: [
    ['Isométrique (antalgique)', ['spanish-squat', 'chaise']],
    ['Renforcement lourd et lent', ['leg-ext', 'squat', 'decline-squat', 'fente-arriere', 'squat-unipodal']],
    ['Pliométrie et retour au sport', ['sauts-bipodaux', 'saut-unipodal', 'course-reprise']]] },
  { id: 'menisque', r: 'genou', l: 'Lésion méniscale / méniscectomie', phases: [
    ['Mobilité et contrôle', ['talon-glisse', 'quad-iso', 'slr', 'velo']],
    ['Renforcement', ['mini-squat', 'step-up', 'pont', 'unipodal', 'leg-ext']],
    ['Reprise', ['squat', 'fente', 'etoile', 'course-reprise']]] },
  { id: 'lcm', r: 'genou', l: 'Entorse du ligament collatéral médial', phases: [
    ['Précoce', ['quad-iso', 'slr', 'talon-glisse', 'velo']],
    ['Renforcement', ['mini-squat', 'step-up', 'marche-lat', 'unipodal', 'proprio-coussin']],
    ['Retour au sport', ['fente', 'sauts-bipodaux', 'sauts-lateraux', 'course-reprise']]] },
  { id: 'ischio', r: 'genou', l: 'Lésion des ischio-jambiers', note: 'Progression guidée par la douleur ; pas d’étirement intense en phase précoce.', phases: [
    ['Précoce', ['ischio-iso', 'pont', 'marche']],
    ['Renforcement', ['pont-ischio', 'pont-unipodal', 'charniere', 'etir-ischio-sangle']],
    ['Retour au sport', ['nordic', 'course-reprise', 'saut-unipodal']]] },
  // Hanche
  { id: 'pth', r: 'hanche', l: 'Prothèse totale de hanche', note: 'Respecter les précautions liées à la voie d’abord (voie postérieure : éviter flexion > 90° associée à l’adduction et à la rotation interne).', phases: [
    ['Post-opératoire précoce', ['pompage', 'quad-iso', 'pont', 'sit-stand', 'genoux-hauts']],
    ['Renforcement', ['abd-debout', 'ext-hanche-debout', 'stepup-lat', 'marche-lat', 'unipodal', 'velo']],
    ['Autonomie', ['tandem', 'releve-sol', 'marche', 'velo-cardio']]] },
  { id: 'coxarthrose', r: 'hanche', l: 'Coxarthrose', phases: [
    ['Mobilité', ['rock-back', 'etir-psoas', 'etir-fessier', 'velo']],
    ['Renforcement', ['pont', 'abd-cote', 'clam', 'sit-stand', 'stepup-lat', 'ext-hanche-debout']],
    ['Fonction et endurance', ['marche', 'unipodal', 'velo-cardio']]] },
  { id: 'glutea', r: 'hanche', l: 'Tendinopathie glutéale (douleur du grand trochanter)', note: 'Conseils : éviter de croiser les jambes, de se tenir sur une hanche et les étirements en adduction ; dormir avec un coussin entre les genoux.', phases: [
    ['Phase douloureuse', ['iso-abd-hanche', 'pont']],
    ['Renforcement', ['pont-unipodal', 'abd-debout', 'stepup-lat', 'marche-lat', 'sit-stand']],
    ['Fonction', ['squat', 'unipodal', 'marche']]] },
  { id: 'pubalgie', r: 'hanche', l: 'Pubalgie / douleur des adducteurs', phases: [
    ['Phase douloureuse', ['adducteurs-iso', 'pont', 'planche']],
    ['Renforcement', ['copenhagen', 'fente-laterale', 'marche-lat', 'squat', 'planche-lat', 'etir-adducteurs']],
    ['Retour au sport', ['course-reprise', 'sauts-lateraux']]] },
  // Cheville / pied
  { id: 'entorse-cheville', r: 'cheville', l: 'Entorse latérale de cheville', phases: [
    ['Précoce', ['pompage', 'alphabet', 'fd-elastique']],
    ['Renforcement et proprioception', ['eversion', 'pointes', 'unipodal', 'proprio-coussin', 'fente-fd']],
    ['Retour au sport', ['etoile', 'sauts-bipodaux', 'sauts-lateraux', 'saut-unipodal', 'course-reprise']]] },
  { id: 'achille', r: 'cheville', l: 'Tendinopathie d’Achille', note: 'Douleur ≤ 3–4/10 pendant l’exercice, revenue à la normale le lendemain matin.', phases: [
    ['Isométrique', ['iso-mollet']],
    ['Renforcement lourd', ['pointes', 'pointes-flechi', 'alfredson']],
    ['Pliométrie et course', ['corde', 'sauts-bipodaux', 'course-reprise']]] },
  { id: 'fasciopathie', r: 'cheville', l: 'Fasciopathie plantaire', phases: [
    ['Soulagement', ['balle-pied', 'etir-fascia', 'etir-mollet']],
    ['Renforcement', ['rathleff', 'pied-court', 'serviette', 'pointes']],
    ['Reprise', ['marche', 'course-reprise']]] },
  { id: 'fracture-cheville', r: 'cheville', l: 'Fracture de cheville (après immobilisation)', note: 'Mise en charge selon l’avis du chirurgien.', phases: [
    ['Mobilité', ['alphabet', 'pompage', 'fente-fd', 'etir-mollet']],
    ['Renforcement', ['pointes', 'eversion', 'inversion-elast', 'fd-elastique', 'unipodal']],
    ['Proprioception et reprise', ['proprio-coussin', 'etoile', 'marche', 'course-reprise']]] },
  // Rachis
  { id: 'lombalgie-aigue', r: 'lombaire', l: 'Lombalgie aiguë', note: 'Rassurer, rester actif. Privilégier les mouvements qui soulagent (préférence directionnelle).', phases: [
    ['Soulagement et mobilité', ['extension-ventre', 'genoux-poitrine', 'bascule-bassin', 'rotations', 'chat', 'marche']],
    ['Renforcement', ['bird-dog', 'pont', 'curl-up', 'planche', 'dead-bug']],
    ['Retour aux activités', ['charniere', 'soulever-charge', 'farmer']]] },
  { id: 'lombalgie-chronique', r: 'lombaire', l: 'Lombalgie chronique', note: 'Exposition progressive aux mouvements redoutés ; l’éducation à la douleur fait partie du traitement.', phases: [
    ['Mobilité', ['chat', 'posture-enfant', 'rotations', 'etir-ischio-sangle']],
    ['Renforcement', ['bird-dog', 'dead-bug', 'planche', 'planche-lat', 'pont', 'superman']],
    ['Fonction et endurance', ['charniere', 'soulever-charge', 'farmer', 'marche', 'velo-cardio']]] },
  { id: 'sciatique', r: 'lombaire', l: 'Lombo-radiculalgie (sciatique)', note: 'Choisir les exercices qui centralisent la douleur. Avis médical si déficit moteur, troubles sphinctériens ou anesthésie en selle.', phases: [
    ['Soulagement', ['extension-ventre', 'extension-debout', 'glissement-lateral', 'glissement-sciatique', 'marche']],
    ['Renforcement', ['bird-dog', 'pont', 'curl-up', 'dead-bug']],
    ['Reprise', ['charniere', 'soulever-charge', 'velo-cardio']]] },
  { id: 'cervicalgie', r: 'cervical', l: 'Cervicalgie', phases: [
    ['Mobilité', ['menton', 'double-menton', 'rot-cou', 'incl-cerv', 'etir-trapeze']],
    ['Renforcement', ['iso-cerv', 'tete-levee', 'omoplates', 'ouverture-elastique', 'rowing']],
    ['Haut du dos et posture', ['ext-thoracique', 'livre', 'etir-pectoral', 'y-t']]] },
  { id: 'ncb', r: 'cervical', l: 'Névralgie cervico-brachiale', note: 'Rester dans des amplitudes qui n’augmentent pas la douleur du bras.', phases: [
    ['Soulagement', ['double-menton', 'rot-cou', 'neuro-median', 'omoplates']],
    ['Renforcement', ['menton', 'iso-cerv', 'rowing', 'ouverture-elastique']]] },
  { id: 'dorsalgie', r: 'cervical', l: 'Dorsalgie / posture', phases: [
    ['Mobilité', ['ext-thoracique', 'livre', 'chat', 'etir-pectoral']],
    ['Renforcement', ['omoplates', 'rowing', 'y-t', 'ouverture-elastique']]] },
  // Épaule
  { id: 'coiffe', r: 'epaule', l: 'Tendinopathie de la coiffe des rotateurs', note: 'Règle de la douleur : ≤ 3–4/10 pendant l’exercice, revenue à la normale le lendemain.', phases: [
    ['Phase douloureuse', ['iso-re', 'iso-abd', 'pendulaire', 'glisse-mur']],
    ['Renforcement', ['re-elastique', 'ri-elastique', 're-couche', 'scaption', 'rowing', 'serratus-punch']],
    ['Fonctionnel', ['y-t', 'pompe-mur', 'pompe', 'lancers']]] },
  { id: 'capsulite', r: 'epaule', l: 'Capsulite rétractile', note: 'Phase douloureuse : ne pas forcer. Phase enraidissement : étirements progressifs.', phases: [
    ['Phase douloureuse', ['pendulaire', 'table-glisse', 'baton', 're-baton']],
    ['Phase d’enraidissement', ['glisse-mur', 'ri-serviette', 'cross-body', 'sleeper']],
    ['Récupération', ['re-elastique', 'rowing', 'scaption']]] },
  { id: 'instabilite', r: 'epaule', l: 'Instabilité d’épaule', note: 'Éviter au début la position du bras levé en rotation externe (position d’armé).', phases: [
    ['Contrôle', ['iso-re', 'iso-abd', 'ballon-mur']],
    ['Renforcement', ['re-elastique', 'ri-elastique', 'rowing', 'serratus-punch', 'pompe-mur']],
    ['Retour au sport', ['pompe', 'lancers', 'y-t']]] },
  // Coude / main
  { id: 'epicondyle', r: 'coude', l: 'Épicondylalgie latérale', phases: [
    ['Phase douloureuse', ['iso-ext-poignet']],
    ['Renforcement', ['ext-poignet', 'tyler', 'marteau', 'balle']],
    ['Complément', ['etir-epicondyle', 'rowing']]] },
  { id: 'epitrochlee', r: 'coude', l: 'Épicondylalgie médiale', phases: [
    ['Phase douloureuse', ['iso-flex-poignet']],
    ['Renforcement', ['flex-poignet', 'marteau', 'balle']],
    ['Complément', ['etir-flechisseurs']]] },
  { id: 'canal-carpien', r: 'poignet', l: 'Canal carpien (dont post-opératoire)', phases: [
    ['Mobilité', ['glissement-median', 'glissements', 'opposition']],
    ['Renforcement', ['balle', 'pince']]] },
  { id: 'fracture-poignet', r: 'poignet', l: 'Fracture du poignet (après immobilisation)', phases: [
    ['Mobilité', ['poignet-actif', 'prono-sup', 'glissements', 'opposition', 'flex-coude']],
    ['Renforcement', ['ext-poignet', 'flex-poignet', 'marteau', 'incl-poignet', 'balle']],
    ['Fonction', ['appui-mains', 'pince']]] },
  { id: 'dequervain', r: 'poignet', l: 'Ténosynovite de De Quervain', note: 'Repos relatif (orthèse si besoin) puis reprise progressive.', phases: [
    ['Mobilité douce', ['opposition', 'poignet-actif']],
    ['Renforcement', ['pouce-ecarte', 'incl-poignet', 'balle']]] },
  { id: 'rhizarthrose', r: 'poignet', l: 'Rhizarthrose', phases: [
    ['Mobilité', ['opposition']],
    ['Renforcement', ['pouce-ecarte', 'pince', 'balle']]] },
  // Général
  { id: 'chutes', r: 'general', l: 'Prévention des chutes / équilibre', phases: [
    ['Force', ['sit-stand', 'pointes', 'step']],
    ['Équilibre', ['unipodal', 'tandem', 'talons-pointes', 'marche-arriere', 'pas-lateraux', 'double-tache']],
    ['Sécurité', ['releve-sol', 'marche']]] },
  { id: 'deconditionnement', r: 'general', l: 'Déconditionnement / reprise d’activité', phases: [
    ['Endurance', ['marche', 'velo-cardio', 'step']],
    ['Renforcement global', ['sit-stand', 'squat', 'pont', 'planche', 'rowing']]] },
];
const PATHO = (id) => PATHOS.find((x) => x.id === id);
const EXO = (id) => EXERCISES.find((x) => x.id === id);
const pathosOf = (exId) => PATHOS.filter((p) => p.phases.some(([, ids]) => ids.includes(exId)));
