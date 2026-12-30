# Brúmon: the Artificer's setting

The Artificer takes place in the world of the owner's board game **Brúmon** (owner, 2026-12-29). The owner decided on 2026-12-30:

1. **The Artificer is set inside Brúmon.** Greywind Reach lies in its northern mountains.
2. **Where the two disagree, Brúmon's lore wins.** That holds for the realm of Brúmon and its neighbours. `WORLD.md` still holds for the rest of Mistheim.
3. **The road's villages become beastkin**, and the city at the road's end gets a new name.

## Where Brúmon's lore lives

The master is the board game's own repo, which is private. **This repo is public**, so write here only what Brúmon's public rules and cards pages show, or what the owner has cleared. Never copy from its private notes into this repo, its issues or its PRs. If a task needs more than is below, ask the owner.

## What it settles

| Subject | In Brúmon | What it replaces here, for the Artificer |
| --- | --- | --- |
| Mistheim | The whole world. Brúmon is one realm in it | "Mistheim" as the city at the end of the road |
| Who lives there | Beastkin, in clans | The Markfolk, Viddfolk, Goblins and others as ordinary villagers |
| The ten clans | Ukami, Tobra, Bjuma, Refune, Tangrim, Dreyu, Kravn, Skelumi, Rakoi, Galtsu | The Wildkin's four Great Clans |
| The north | Cold mountains where the dead walk down some nights, and now and then a dwarf with a heavy pack. The Ukami and the Tobra live below the peaks | — |
| The other sides | The desert Thursuna in the west, the forest Vidmori and the swamp Fenuma in the south, the ocean in the east | The Wildkin kingdom's map: mountains in the west, sea in the south, humans just across the eastern river |
| Orcs | Bands in the desert Thursuna | The Markfolk as orc farmers of a river delta |
| Humans | Their lands lie on the far side of the desert | The Riksfolk as next-door neighbours, and Maren of Hollowford as one of them |
| Mana | Rising, while the walls between the worlds grow thin | The Myst thinning around the Reach (the Dry) |
| Rule | A Tenking, and the title of High Hersir, which the clans compete for | The Highfang and the council |

## The caravan road

Built behind the `brumon-road` rule switch (#2066, #2067), on for new games; a game saved before it keeps the old people and city. The owner approved the cast on 2026-12-30, clan customs included.

| Where | Who |
| --- | --- |
| Hollowford | Maren (Ukami, wolf), Tobin (Tangrim, raccoon dog), Isa (Refune, fox), Orrin (Galtsu, boar) |
| Saltmere | Hedda (Skelumi, tortoise), Yrsa (Ukami), Gunnar (Rakoi, carp), Liv (Bjuma, bear), and Anselm, a Pandor and a guest from far away |
| Kestrel Gate | Veit (Tobra, tiger), Sabine (Galtsu), Arvid (Tangrim), and Runa, the one dwarf on the road |
| The caravan | Bodil (Bjuma), Pim (Tangrim), Ottilia (Skelumi), Runa (Kravn, crow) |
| The end of the road | Hallmachi, the town by the Imperial Court |

The Court Heralds take the place of the Vidde Accords, and Eldyama that of the Dyprike. The Compact stays, as the Tangrim's own network.

How it works: only words and who people are change, never ids or numbers (`src/artificer/brumon-words.ts`).

- `content/brumon-road.json` has each old line and its new one. To change a line someone says, change `now` there, and its Swedish in `i18n/sv/brumon.ts`.
- `content/brumon-clans.json` has what a clan's members say of their own ways. Entries marked `invented` were written to fit and wait for the owner's review.
- A new line for the road needs both tellings while the switch exists. Never write the old names (Mistheim as a city, goblins, Vidde…) into a line for a new game: `brumon-road.test.ts` fails on them.

## What isn't settled

- Whether [Classes] and levels exist in Brúmon. Don't add new ones to the Artificer's road until the owner says.
