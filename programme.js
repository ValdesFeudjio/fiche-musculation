const RL='2 à 3 min',RM='60 à 90 s';
// dessin, nom, séries, répétitions, charge, repos, durée minuteur
const P=[['lundi','Haut du corps','Lourd','red',[
['bench','Développé couché',4,'6-8','35 à 42,5 kg',RL,150],['row','Rowing barre',4,'6-8','35 à 42,5 kg',RL,150],['ohp','Développé militaire haltères',3,'8-10','2 x 10 à 14 kg',RL,120],['pull','Tirage vertical',3,'8-10','35 à 45 kg',RL,120],['lat','Élévations latérales',3,'12-15','2 x 4 à 6 kg',RM,75]]],
['mardi','Bas du corps','Lourd','blue',[
['squat','Squat',4,'6-8','45 à 57,5 kg',RL,180],['rdl','Soulevé de terre roumain',3,'8-10','40 à 55 kg',RL,150],['press','Presse à cuisses',3,'10-12','80 à 110 kg',RL,120],['curlL','Leg curl allongé',3,'10-12','20 à 30 kg',RM,90],['calf','Mollets debout',4,'10-15','30 à 50 kg',RM,60]]],
['jeudi','Haut du corps','Volume','yel',[
['incl','Développé incliné haltères',4,'8-12','2 x 12 à 16 kg',RL,120],['crow','Tirage horizontal',4,'8-12','35 à 45 kg',RL,120],['dips','Dips',3,'10-12','Poids du corps',RM,90],['lat','Élévations latérales',4,'12-15','2 x 4 à 6 kg',RM,60],['curl','Curl biceps haltères',3,'10-12','2 x 7 à 10 kg',RM,75],['push','Extension triceps poulie',3,'10-12','12 à 20 kg',RM,75]]],
['vendredi','Bas du corps','Volume','grn',[
['press','Presse ou hack squat',4,'8-12','80 à 110 kg (presse)',RL,150],['hip','Hip thrust',3,'8-12','50 à 70 kg',RL,120],['lunge','Fentes haltères',3,'10 / jambe','2 x 8 à 12 kg',RM,90],['curlL','Leg curl allongé',3,'12','20 à 27,5 kg',RM,75],['abs','Crunch',3,'10-15','0 à 5 kg',RM,60]]],
['samedi','Épaules et bras','Séance courte','wht',[
['ohp','Développé militaire haltères',3,'12','2 x 8 à 12 kg',RM,90],['face','Face pull',3,'12','12 à 20 kg',RM,75],['shrug','Shrugs haltères',3,'12','2 x 16 à 22 kg',RM,75],['curlM','Curl marteau',3,'12','2 x 7 à 10 kg',RM,60],['push','Extension triceps poulie',3,'12','12 à 18 kg',RM,60]]],
['fullA','Corps entier','Séance A','red',[
['squat','Squat',3,'6-8','45 à 57,5 kg',RL,180],['bench','Développé couché',3,'6-8','35 à 42,5 kg',RL,150],['crow','Tirage horizontal',3,'8-12','35 à 45 kg',RL,120],['lat','Élévations latérales',3,'12-15','2 x 4 à 6 kg',RM,60],['abs','Crunch',3,'10-15','0 à 5 kg',RM,60]]],
['fullB','Corps entier','Séance B','blue',[
['rdl','Soulevé de terre roumain',3,'8-10','40 à 55 kg',RL,150],['incl','Développé incliné haltères',3,'8-12','2 x 12 à 16 kg',RL,120],['pull','Tirage vertical',3,'8-10','35 à 45 kg',RL,120],['curl','Curl biceps haltères',3,'10-12','2 x 7 à 10 kg',RM,75],['push','Extension triceps poulie',3,'10-12','12 à 20 kg',RM,75]]],
['fullC','Corps entier','Séance C','yel',[
['press','Presse à cuisses',3,'10-12','80 à 110 kg',RL,120],['ohp','Développé militaire haltères',3,'8-10','2 x 10 à 14 kg',RL,120],['row','Rowing barre',3,'6-8','35 à 42,5 kg',RL,150],['hip','Hip thrust',3,'8-12','50 à 70 kg',RL,120],['calf','Mollets debout',3,'10-15','30 à 50 kg',RM,60]]]];
// séances enchaînées selon le nombre visé par semaine
const PLANS={2:['fullA','fullB'],3:['fullA','fullB','fullC'],4:['lundi','mardi','jeudi','vendredi'],5:['lundi','mardi','jeudi','vendredi','samedi']};
