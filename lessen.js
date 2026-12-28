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
