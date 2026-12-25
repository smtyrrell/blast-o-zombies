// All the numbers and names. Change things here to change the game!

// ---- blasters: shots a second, damage a shot, and what makes each one special
export const BLASTERS = {
  zapper:  { name: 'Zapper',          about: 'Quick and trusty',                  rate: 3.2, dmg: 1.0,  price: 0,    color: '#7df3ff', speed: 36 },
  triple:  { name: 'Triple Popper',   about: 'Shoots three ways at once',         rate: 2.4, dmg: 0.62, price: 150,  color: '#ff7ab8', speed: 34, fan: 3 },
  freeze:  { name: 'Freeze Ray',      about: 'Slows zombies way down',            rate: 4.2, dmg: 0.85, price: 300,  color: '#c4f4ff', speed: 40, cold: 1.6 },
  goo:     { name: 'Goo Cannon',      about: 'Splats a whole bunch',              rate: 1.5, dmg: 2.1,  price: 500,  color: '#9dff3c', speed: 26, splash: 1.35 },
  spinner: { name: 'Turbo Spinner',   about: 'Shoots super duper fast',           rate: 9.5, dmg: 0.46, price: 800,  color: '#ffb02e', speed: 42 },
  rocket:  { name: 'Rocket Launcher', about: 'BOOM! The biggest blast of all',    rate: 1.0, dmg: 4.2,  price: 1200, color: '#ff5a3c', speed: 24, splash: 2.1 },
};
export const BLASTER_LEVELS = 5, blasterUp = (id, lvl) => Math.round((60 + BLASTERS[id].price * 0.35) * lvl / 10) * 10;
export const levelBoost = (lvl) => 1 + 0.2 * (lvl - 1);

// ---- gadgets: tap the button to use one, then wait for it to charge up again
export const GADGETS = {
  shield: { name: 'Shield Bubble', about: 'Nothing can touch you',              prices: [80, 200, 450],  time: [4, 5, 6.5],  wait: [28, 25, 21], color: '#7df3ff' },
  trap:   { name: 'Bouncy Trap',   about: 'Boing! Zombies fly into the sky',    prices: [120, 280, 550], time: [6, 8, 10],   wait: [24, 21, 18], color: '#ff7ab8' },
  robot:  { name: 'Robot Helper',  about: 'A flying robot blasts with you',     prices: [180, 380, 700], time: [9, 12, 16],  wait: [30, 27, 24], color: '#ffd23c' },
  jet:    { name: 'Jetpack',       about: 'Fly over everything and grab gates', prices: [260, 500, 900], time: [3, 3.8, 4.8], wait: [36, 32, 27], color: '#ff9d1f' },
};

// ---- making your hero stronger
export const POWERS = {
  hearts:  { name: 'More hearts',     about: 'Start with one more heart',    prices: [100, 250, 500],                 },
  power:   { name: 'Bigger blasts',   about: 'Every shot hits harder',       prices: [70, 140, 240, 380, 560, 800]    },
  buddies: { name: 'Bring buddies',   about: 'Start with 2 more in your squad', prices: [60, 130, 230, 360, 520]      },
  speed:   { name: 'Faster feet',     about: 'Zip from side to side',        prices: [50, 110, 200]                   },
};

// ---- your look. Price 0 is free from the start.
export const SKINS = ['#ffe0c4', '#f6c39a', '#dfa071', '#b97a4c', '#8a5633', '#5c3822', '#8fd3ff', '#b7a0ff'];
export const COLORS = ['#e8343f', '#ff8a1f', '#ffd23c', '#5fc73f', '#1f9e6a', '#2fc4e0', '#2673e8', '#6a4be0', '#a03fd1', '#ff5da2', '#8a5a3a', '#f4f7ff', '#8d9bb3', '#2a2440'];
export const HAIR_COLORS = ['#ff8a1f', '#ffd86b', '#7a3a1c', '#3a2218', '#1c1a26', '#c23b22', '#ff5da2', '#2fa8ff', '#5fc73f', '#a03fd1', '#e9ecf5'];
export const LOOKS = {
  hair: { spiky: ['Spiky', 0], short: ['Short', 0], curly: ['Curly', 0], long: ['Long', 0], pony: ['Ponytail', 0], buns: ['Buns', 0], mohawk: ['Mohawk', 0], bald: ['No hair', 0] },
  suit: { hero: ['Super suit', 0], hoodie: ['Hoodie', 0], ninja: ['Ninja', 120], armor: ['Armor', 220], dino: ['Dino suit', 300], astro: ['Space suit', 380] },
  hat: { none: ['No hat', 0], cap: ['Cap', 0], band: ['Headband', 0], beanie: ['Beanie', 40], phones: ['Headphones', 60], cat: ['Cat ears', 80], propeller: ['Propeller hat', 120], wizard: ['Wizard hat', 160], knight: ['Knight helmet', 200], astro: ['Space helmet', 260], crown: ['Gold crown', 500], halo: ['Halo', 350] },
  back: { none: ['Nothing', 0], cape: ['Cape', 0], pack: ['Backpack', 40], shell: ['Turtle shell', 140], wings: ['Wings', 240], rockets: ['Rockets', 320] },
};
export const FIRST_LOOK = { skin: '#f6c39a', hair: 'spiky', hairCol: '#ff8a1f', suit: 'hero', suitCol: '#2673e8', trimCol: '#ffd23c', hat: 'none', hatCol: '#e8343f', back: 'cape', backCol: '#e8343f', blaster: 'zapper', blasterCol: '#ff8a1f' };

// ---- the places. A boss waits at the end of each one.
export const PLACES = [
  { id: 'school',  name: 'School Street',  zombies: ['student', 'teacher'],  boss: 'principal', bossName: 'Principal Moan',      throws: 'pencil' },
  { id: 'park',    name: 'Groan Park',     zombies: ['clown', 'popcorn'],    boss: 'clown',     bossName: 'Giggles the Groaner', throws: 'pie' },
  { id: 'snow',    name: 'Shiver Mountain', zombies: ['skier', 'icy'],       boss: 'yeti',      bossName: 'Frostbite the Yeti',  throws: 'snowball' },
  { id: 'volcano', name: 'Lava Island',    zombies: ['caveman', 'dino'],     boss: 'trex',      bossName: 'T. Wrecks',           throws: 'lava' },
];
export const WAVES_A_PLACE = 5;
export const placeOf = (wave) => Math.floor((wave - 1) / WAVES_A_PLACE) % PLACES.length;
export const lapOf = (wave) => Math.floor((wave - 1) / (WAVES_A_PLACE * PLACES.length));   // 0 by day, 1 and up by night
export const isBossWave = (wave) => wave % WAVES_A_PLACE === 0;

// ---- how tough things are
export const TOUGH = {
  zombie: 3, crate: 40, block: 80, boss: 950,      // how much blasting each one takes on wave 1
  more: 0.6, faster: 1.095,                        // every wave adds `more`, then multiplies by `faster`
  maxSquad: 60, hearts: 3,
};
export const tough = (wave) => (1 + TOUGH.more * (wave - 1)) * TOUGH.faster ** (wave - 1);
