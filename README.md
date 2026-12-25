# Blast-O-Zombies

**[Play it now](https://smtyrrell.github.io/blast-o-zombies/)** on a phone, tablet or computer.

Build your hero, run down the road and blast endless waves of goofy zombies. Go through the blue gates to grow your squad, break open boxes for bigger blasters, and beat the boss to reach the next place.

![The title screen, a zombie wave, a boss fight and the hero builder](docs/screens.webp)

## How to play

- **Drag** left and right (or use the arrow keys). Your squad blasts all by itself.
- **Blue gates** add buddies and **red gates** take them away. Blast a red gate enough and it turns blue.
- **Boxes** hold a better blaster. The number is how much blasting it takes to open one.
- **Bosses** come every 5 waves. Move out of the red circles!
- Run out of hearts and you go back to wave 1, but you keep all your coins and everything you bought.

| Place | Zombies | Boss |
| --- | --- | --- |
| School Street | students and teachers | Principal Moan |
| Groan Park | clowns and popcorn | Giggles the Groaner |
| Shiver Mountain | skiers and icy ones | Frostbite the Yeti |
| Lava Island | cavemen and dinos | T. Wrecks |

After Lava Island it all starts over at night, and it keeps getting harder.

Coins buy 6 blasters, 4 gadgets (shield bubble, bouncy trap, robot helper, jetpack), a stronger hero, and lots of hats, outfits, capes and wings.

## Run it on a computer

```
npm start        # then open http://localhost:8080
npm test         # the rules, every outfit, whole games, and the offline file list
npm run bot      # pretend players show how far people get
```

It is a plain web page: no build step, no accounts, no ads. The first visit saves the whole game, so it works offline after that. Coins and outfits are saved on the device.

To put it online with GitHub Pages: **Settings > Pages > Deploy from a branch**, pick `main` and `/ (root)`.

## Changing things

| What | Where |
| --- | --- |
| Prices, blasters, gadgets, places, how hard it is | `js/data.js` |
| What is in each wave, and what the bosses do | `js/sim.js` |
| How heroes, zombies and bosses are built | `js/models.js` |
| How the places look | `js/places.js` |
| What the game says | `js/main.js` and `index.html` |
| Sounds and music (all made in code) | `js/audio.js` |
| Files saved for offline play | `FILES` in `sw.js` (`npm test` fails if one is missing) |

## Thanks

3D drawing by [three.js](https://threejs.org) (MIT). Fonts: Titan One and Fredoka (SIL Open Font License). Their licenses are next to the files.
