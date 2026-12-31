// Lessen: pak alle sterren. Eigen kleine zetgenerator, want er staan geen koningen op het bord.
const D={r:[[1,0],[-1,0],[0,1],[0,-1]],b:[[1,1],[1,-1],[-1,1],[-1,-1]],n:[[1,2],[2,1],[-1,2],[-2,1],[1,-2],[2,-1],[-1,-2],[-2,-1]]};D.q=D.k=[...D.r,...D.b];
export function loop(p,s,ster,muur=[]){const x=s.charCodeAt(0)-97,y=+s[1],o=[],n=(a,b)=>a<0||a>7||b<1||b>8?'':'abcdefgh'[a]+b;
 if(p==='p'){const a=n(x,y+1);if(a&&!muur.includes(a)&&!ster.includes(a)){o.push(a);const b=n(x,y+2);if(y===2&&!muur.includes(b)&&!ster.includes(b))o.push(b)}for(const d of[-1,1]){const b=n(x+d,y+1);if(b&&ster.includes(b))o.push(b)}return o}
 for(const[a,b]of D[p])for(let i=1;i<8;i++){const t=n(x+a*i,y+b*i);if(!t||muur.includes(t))break;o.push(t);if(ster.includes(t)||p==='n'||p==='k')break}return o}
export const LES=[
['r','De toren','Gaat recht vooruit, achteruit en opzij, zo ver als hij wil.',[['a1',['a7','g7']],['d4',['d8','h8','h2']],['a1',['e1','e6','b6','b3'],['c3']]]],
['b','De loper','Gaat schuin en blijft altijd op dezelfde kleur.',[['c1',['g5','d8']],['f1',['b5','e8','h5']],['a1',['c3','e1','h4','f6'],['d4']]]],
['q','De dame','Het sterkste stuk: gaat recht en schuin.',[['d1',['d7','g4']],['a1',['h8','h3','c3']],['d4',['a7','f7','f2','b2'],['d6','e3']]]],
['k','De koning','Gaat één vak in elke richting. Hem mag je nooit verliezen.',[['e1',['e3','f4']],['d4',['c5','c7','d6']],['g1',['f2','e4','c3'],['e3','d3']]]],
['n','Het paard','Gaat in een L: twee vakken recht en één opzij. Springt over stukken heen.',[['b1',['c3','d5']],['g1',['f3','g5','e6']],['d4',['e6','g7','h5','f4'],['d5','e5','e4']]]],
['p','De pion','Gaat één vak vooruit, vanaf zijn beginplek mag het er twee zijn. Slaat schuin.',[['e2',['d5','e6']],['b2',['c3','d4','c5']],['g2',['f5','e6','f7']]]]];
export const THEMA=[
['mateIn1','Mat in 1','Zoek elk schaak. Kan de koning weg, kan er iets tussen, kan het stuk geslagen worden? Drie keer nee is mat.'],
['mateIn2','Mat in 2','Begin met de zet die de ander het minste keus geeft, meestal een schaak.'],
['mateIn3','Mat in 3','Reken alleen gedwongen zetten: schaak, slaan of een dreiging van mat.'],
['fork','Vork','Eén stuk valt twee dingen tegelijk aan. Paarden en pionnen doen dat het gemeenst.'],
['pin','Penning','Een stuk kan niet weg, omdat er iets duurders achter staat.'],
['skewer','Spies','Het dure stuk staat voorop en moet weg. Dan pak je wat erachter staat.'],
['discoveredAttack','Aftrekaanval','Je haalt een stuk weg, en het stuk daarachter valt ineens aan.'],
['doubleCheck','Dubbelschaak','Twee stukken geven tegelijk schaak. Dan moet de koning altijd zelf lopen.'],
['hangingPiece','Los stuk','Kijk welke stukken van de ander niet verdedigd worden.'],
['trappedPiece','Gevangen stuk','Een stuk zonder veilige vakken hoef je alleen nog aan te vallen.'],
['deflection','Weglokken','Dwing de verdediger om zijn taak op te geven.'],
['attraction','Aanlokken','Trek een stuk, vaak de koning, naar een slecht vak.'],
['capturingDefender','Verdediger slaan','Sla eerst het stuk dat alles bij elkaar houdt.'],
['sacrifice','Offer','Geef iets weg om meer terug te krijgen.'],
['backRankMate','Mat achter de pionnen','De koning zit klem achter zijn eigen pionnen. Een toren of dame op de laatste rij is genoeg.'],
['smotheredMate','Stikmat','Een paard geeft mat aan een koning die door eigen stukken is ingesloten.'],
['intermezzo','Tussenzet','Sla niet meteen terug, maar doe eerst iets dat dringender is.'],
['quietMove','Stille zet','Geen schaak en niets geslagen, maar wel een dreiging die niet te stoppen is.'],
['defensiveMove','Verdedigen','Vind de enige zet die je stelling redt.'],
['promotion','Promotie','Breng een pion naar de overkant.'],
['zugzwang','Zetdwang','Elke zet van de ander maakt zijn stelling slechter.'],
['endgame','Eindspel','Weinig stukken: gebruik je koning en je vrije pionnen.'],
['opening','Opening','Straf fouten in de eerste zetten af.']];
export const EIND=[
['Mat met dame','Duw de koning naar de rand en breng je eigen koning erbij. Pas op voor pat.','8/8/8/3k4/8/8/8/3QK3 w - - 0 1','w',1],
['Mat met toren','Maak het vak van de koning kleiner en gebruik je eigen koning als muur.','8/8/8/3k4/8/8/8/R3K3 w - - 0 1','w',1],
['Mat met twee torens','Laat de torens om de beurt een rij afsluiten.','8/8/8/3k4/8/8/8/R3K2R w - - 0 1','w',1],
['Mat met twee lopers','Drijf de koning naar een hoek met twee diagonalen naast elkaar.','8/8/8/3k4/8/8/8/2B1KB2 w - - 0 1','w',1],
['Pion met koning','Loop met je koning voor de pion uit.','4k3/8/8/4K3/4P3/8/8/8 w - - 0 1','w',1],
['Pion tegenhouden','Houd met je koning gelijkspel vast. Blijf recht voor de pion.','4k3/8/4K3/4P3/8/8/8/8 b - - 0 1','b',0],
['Bruggetje bouwen','Toreneindspel. Bescherm je koning met de toren op de vierde rij.','1K1k4/1P6/8/8/8/8/r7/2R5 w - - 0 1','w',1],
['Toreneindspel redden','Houd gelijkspel vast: laat je toren op de zesde rij tot de pion daar komt.','4k3/R7/7r/3KP3/8/8/8/8 b - - 0 1','b',0]];
// Gambieten: naam, uitleg, kleur, [jouw zet, antwoord, uitleg], slot. Zwart begint na 1.e4.
export const GAM=[
["Matzjuh Gambiet","Offer met wit je b-pion op b4 en val f7 aan.","w",[["e2e4","e7e5","Dit gambiet heeft MS zelf bedacht. Begin met je pion naar e4."],["g1f3","b8c6","Zet je paard naar f3. Het valt de pion op e5 aan."],["f1c4","h7h6","Zet je loper naar c4, gericht op f7."],["b2b4","f8b4","Zwart speelde een langzame zet: h6. Nu komt het gambiet! Bied je pion aan: zet hem van b2 naar b4."],["c2c3","b4a5","De loper pakte je pion. Jaag hem weg met je pion van c2 naar c3."],["d2d4","e5d4","Pak nu het midden: zet je pion van d2 naar d4."],["d1b3","g8f6","Zet je dame naar b3. Je dame en je loper kijken nu allebei naar f7."],["c4f7","","Zwart lette niet op! Sla met je loper op f7. Het is schaak, en je dame beschermt hem."]],"Dit is het Matzjuh Gambiet. De zwarte koning kan niet meer rokeren en jij staat beter. Zwart kon f7 beschermen met zijn dame naar e7 of f6. Dan is het ongeveer gelijk."],
["Matzjuh Tegengambiet","Offer met zwart je pion op e5 en val de witte koning aan.","b",[["e7e5","g1f3","Dit gambiet van MS speel je met zwart. Wit speelde e4. Zet je pion van e7 naar e5."],["b8c6","f1c4","Bescherm je pion met je paard van b8 naar c6."],["g8f6","e1g1","Zet je andere paard van g8 naar f6. Het valt e4 aan."],["d7d5","e4d5","Wit rokeerde. Nu komt het gambiet! Zet je pion van d7 naar d5."],["f6d5","f3e5","Sla terug op d5 met je paard. Je geeft je pion op e5 weg."],["c6e5","f1e1","Wit pakte de pion. Sla het paard op e5 met jouw paard."],["c8e6","e1e5","Je paard op e5 staat vast en wit krijgt het terug. Zet je loper naar e6. Hij beschermt je paard op d5."],["c7c6","d2d3","Bescherm je paard op d5 nog een keer: zet je pion van c7 naar c6."],["f8d6","e5e1","Val de toren aan met je loper van f8 naar d6. Je loper kijkt straks ook naar h2."],["d8h4","d1e2","De toren ging terug. Zet je dame naar h4. Je dame en je loper kijken allebei naar h2."],["h4h2","g1f1","Wit zag het niet! Sla met je dame op h2. Je loper beschermt haar."],["h2h1","","De koning kan nergens meer heen. Geef mat met je dame op h1."]],"Mat! Dit is het Matzjuh Tegengambiet. Pas op: speelt wit zijn pion naar g3 of h3, dan is er geen mat en sta je een pion achter. Het is dus een riskant gambiet."]];
