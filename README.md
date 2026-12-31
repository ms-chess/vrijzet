# Vrijzet

Een Nederlandse schaaksite zonder reclame: spelen tegen de computer, puzzels, lessen, analyse, openingen en studies.

Vrijzet is een eigen site en hoort niet bij Lichess.

## Bronnen
- Schaakcomputer: [Stockfish](https://github.com/niklasf/stockfish.js) 10 (GPL-3), in `stockfish.js` en `stockfish.wasm`
- Schaakregels: [chess.js](https://github.com/jhlywa/chess.js) (BSD-2), in `chess.js`
- Ondertekenen bij het inloggen: [noble-secp256k1](https://github.com/paulmillr/noble-secp256k1) (MIT), in `nostr.js`
- Puzzels: [Lichess-puzzeldatabase](https://database.lichess.org/#puzzles) (CC0), in `puzzels.csv`
- Zijn de puzzels op je niveau bijna op, dan maakt `maker.js` nieuwe met Stockfish, op je eigen toestel
- Openingsnamen: [chess-openings](https://github.com/lichess-org/chess-openings) (CC0), in `openingen.csv`

## Edits bij goede zetten
Echte phonks spelen via de officiële YouTube-speler (`yt.js`). Er staat geen muziek van anderen in deze repository.

`edit.js` toont bij mat en briljante zetten een 3D-film. `cinema.js` is gemaakt uit `film.src.js` met esbuild en bevat three.js (MIT, © three.js authors). De beats in `muziek.js` worden in de browser zelf gemaakt.

## Competitie
`competitie.js` regelt een competitie waarin iedereen één keer tegen iedereen speelt. Lege plekken worden bots. Berichten gaan versleuteld via openbare berichtenservers (`bus.js`). Spelers zien alleen een speelnaam uit een vaste lijst en er is geen chat.

In Leren maakt `oneindig.js` steeds nieuwe oefeningen en eindspelstanden, die eerst worden doorgerekend.

De code valt onder de GPL-3, zie `LICENSE`.

## Inloggen
Er is geen eigen server. Je naam en wachtwoord worden op je toestel omgerekend tot een sleutel (PBKDF2, 800.000 rondes). Je voortgang wordt daarmee versleuteld (AES-GCM) en op openbare Nostr-servers bewaard. Je wachtwoord wordt nooit verstuurd of opgeslagen.
