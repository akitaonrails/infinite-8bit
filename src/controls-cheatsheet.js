// Concise, scannable keyboard & gamepad controls cheatsheets for every Infinite 8-Bit title.
// Automatically shown on game load (with "Don't auto-show" toggle) and reopenable anytime
// from the monitor bezel icon or CRT menu.

const AUTOSHOW_KEY = 'infinite-8bit-controls-autoshow-v1';

export function shouldAutoShowControls() {
    try {
        return localStorage.getItem(AUTOSHOW_KEY) !== 'off';
    } catch {
        return true;
    }
}

export function setAutoShowControls(enabled) {
    try {
        if (enabled) localStorage.removeItem(AUTOSHOW_KEY);
        else localStorage.setItem(AUTOSHOW_KEY, 'off');
    } catch { /* ignore */ }
}

// Each entry: { rows: [[keys[], action], ...], tip?: string, gamepadNote?: string }
const TITLE_CONTROLS = {
    // --- Apple IIe ---
    'a2-prince-of-persia': {
        rows: [
            [['Ctrl', '+', 'K'], 'Switch to Keyboard mode (recommended)'],
            [['J', 'L'], 'Run Left / Right'],
            [['I', 'K'], 'Jump / Climb Up · Crouch / Climb Down'],
            [['U', 'O'], 'Jump Up-Left / Up-Right'],
            [['Alt'], 'Careful step · Grab ledge · Sword strike'],
            [['Space', 'Esc'], 'Show time remaining · Pause'],
        ],
        tip: 'Starts in Joystick mode (Ctrl+J) where arrow keys work as an analog stick; press Ctrl+K for crisp digital keyboard controls.',
    },
    'a2-karateka': {
        rows: [
            [['Ctrl', '+', 'K'], 'Keyboard mode (or Arrows as Joystick)'],
            [['←', '→'], 'Step / Run Left or Right'],
            [['Q', 'A', 'Z'], 'High / Mid / Low Punch'],
            [['W', 'S', 'X'], 'High / Mid / Low Kick'],
            [['Space'], 'Switch Fighting Stance / Running Stance'],
        ],
        tip: 'Switch to fighting stance (Space) before engaging guards — running into an enemy is an instant knockout!',
    },
    'a2-lode-runner': {
        rows: [
            [['I', 'J', 'K', 'L'], 'Climb Up / Move Left / Down / Right'],
            [['U', 'O'], 'Dig hole Left / Right'],
            [['Ctrl', '+', 'K'], 'Enable Keyboard (Ctrl+J for Joystick)'],
            [['Esc'], 'Pause game'],
        ],
        tip: 'Press Ctrl+K at the title screen if you prefer keyboard over joystick/arrows.',
    },
    'a2-ultima4': {
        rows: [
            [[';', '/', '.', "'"], 'Move North / South / East / West (or Arrows)'],
            [['T', 'E', 'S'], 'Talk · Enter town/dungeon · Search'],
            [['A', 'C', 'M'], 'Attack · Cast spell · Mix reagents'],
            [['Z', 'I', 'Q'], 'Party Stats · Ignite torch · Quit & Save'],
        ],
        tip: 'Answer the Gypsy’s moral dilemmas at the start to choose your character class.',
    },
    'a2-zork1': {
        rows: [
            [['N', 'S', 'E', 'W'], 'Move compass directions (also U / D)'],
            [['LOOK', 'INV'], 'Describe room · Check inventory'],
            [['TAKE', 'OPEN'], 'Interact (e.g. OPEN MAILBOX, READ LEAFLET)'],
        ],
        tip: 'Pure text adventure — type short English verb-noun commands and press Enter.',
        gamepadNote: 'Text adventure (keyboard-only).',
    },
    'a2-oregon-trail': {
        rows: [
            [['1', '–', '9'], 'Pick menu options & supply amounts'],
            [['Space'], 'Fire rifle while hunting / Continue'],
            [['Enter'], 'Confirm selection or advance trail'],
        ],
        tip: 'Stock extra oxen, food, and spare wagon axles before leaving Independence!',
    },
    'apple2-choplifter': {
        rows: [
            [['←', '→', '↑', '↓'], 'Fly Left / Right / Up / Down'],
            [['Alt'], 'Fire cannon (Button 0)'],
            [['Ctrl'], 'Turn helicopter around (Button 1)'],
        ],
        tip: 'Land gently beside hostages so they can board, then ferry them back to base.',
    },
    'apple2-castle-wolfenstein': {
        rows: [
            [['Q', 'W', 'E', 'A', 'D', 'Z', 'X', 'C'], 'Move in 8 directions (S = Stop)'],
            [['Space'], 'Fire pistol in aimed direction'],
            [['I', 'J', 'K', 'M'], 'Aim weapon (U / O / N / , for diagonals)'],
            [['U', 'T'], 'Search guard/chest · Throw grenade'],
        ],
        tip: 'Press Space to check status; hold still (S) while aiming carefully at guards.',
    },
    'apple2-boulder-dash': {
        rows: [
            [['←', '→', '↑', '↓'], 'Move Rockford & dig dirt'],
            [['Alt', '+', 'Arrows'], 'Snap adjacent diamond/dirt without moving'],
            [['Esc'], 'Restart cave if trapped'],
        ],
    },
    'apple2-montezuma': {
        rows: [
            [['←', '→', '↑', '↓'], 'Run Left / Right · Climb Ladders'],
            [['Alt', 'Space'], 'Jump (press direction + Jump to leap)'],
        ],
    },
    'apple2-drol': {
        rows: [
            [['←', '→', '↑', '↓'], 'Move & hover between corridors'],
            [['Alt', 'Space'], 'Fire laser'],
        ],
    },
    'apple2-dig-dug': {
        rows: [
            [['←', '→', '↑', '↓'], 'Dig tunnels & move'],
            [['Alt', 'Space'], 'Pump enemies until they pop'],
        ],
    },
    'apple2-moon-patrol': {
        rows: [
            [['←', '→'], 'Slow down / Accelerate buggy'],
            [['↑', 'Alt'], 'Jump craters & rocks'],
            [['Space'], 'Fire forward & upward cannons'],
        ],
    },
    'apple2-defender': {
        rows: [
            [['↑', '↓'], 'Move ship Up / Down'],
            [['←', '→'], 'Thrust & reverse direction'],
            [['Space', 'Alt'], 'Fire laser · Smart bomb / Hyperspace'],
        ],
    },
    'apple2-hard-hat-mack': {
        rows: [
            [['←', '→', '↑', '↓'], 'Run & climb scaffolding'],
            [['Alt', 'Space'], 'Jump over OSHA & vandals'],
        ],
    },

    // --- BBC Micro Model B & Master 128 ---
    'bbc-elite': {
        rows: [
            [['S', 'X'], 'Pitch Dive / Climb'],
            [[',', '.'], 'Roll Left / Right'],
            [['Space', 'W'], 'Accelerate / Decelerate'],
            [['A', 'M', 'T'], 'Fire Laser · Launch Missile · Target Missile'],
            [['H', 'J', 'F1'], 'Hyperspace · In-system Jump · Launch / Views'],
            [['F5', 'F6', 'F7'], 'Galactic Chart · Short Range · Market Prices'],
        ],
        tip: 'Press Shift+Break (or Quick Commands → Shift+Break) if a disk doesn’t auto-boot.',
    },
    'bbc-chuckie-egg': {
        rows: [
            [['Z', 'X'], 'Run Left / Right'],
            [[':', '/'], 'Climb Up / Down ladders'],
            [['Enter', 'Space'], 'Jump (press S at title to start)'],
        ],
        tip: 'Press K on the title screen to redefine keys if desired.',
    },
    'bbc-repton': {
        rows: [
            [['Z', 'X'], 'Move Left / Right'],
            [[':', '/'], 'Move Up / Down'],
            [['Enter', 'M'], 'Start game · View Map'],
            [['Esc'], 'Restart level if boulders trap you'],
        ],
    },
    'bbc-repton-2': {
        rows: [
            [['Z', 'X'], 'Move Left / Right'],
            [[':', '/'], 'Move Up / Down'],
            [['M', 'Space'], 'View Map · Start'],
        ],
    },
    'bbc-repton-3': {
        rows: [
            [['Z', 'X'], 'Move Left / Right'],
            [[':', '/'], 'Move Up / Down'],
            [['M', 'Esc'], 'View Map · Restart life'],
        ],
    },
    'bbc-exile': {
        rows: [
            [['Z', 'X'], 'Fly Left / Right'],
            [['Enter', 'Shift'], 'Thrust Up / Down'],
            [['Space', 'P'], 'Fire / Use item · Pick up / Drop object'],
        ],
        tip: 'True Newtonian physics — feather thrust gently when carrying heavy objects!',
    },
    'bbc-revs': {
        rows: [
            [['Z', 'X'], 'Steer Left / Right'],
            [[':', '/'], 'Accelerate / Brake'],
            [['A', 'Z'], 'Shift Gears Up / Down (or Space)'],
        ],
        tip: 'Geoff Crammond’s realistic Formula 3 sim — brake early before corners!',
    },
    'bbc-thrust': {
        rows: [
            [['Z', 'X'], 'Rotate ship Left / Right'],
            [['Shift'], 'Main Thruster'],
            [['Enter'], 'Fire Cannon'],
            [['Space'], 'Shield & Tractor Beam (grab fuel/pod)'],
        ],
        tip: 'Hold Space over the reactor pod to attach the tow cable, then carefully lift it to orbit!',
    },
    'bbc-citadel': {
        rows: [
            [['Z', 'X'], 'Move Left / Right'],
            [[':', '/'], 'Jump / Climb · Crouch / Drop'],
            [['Enter', 'Space'], 'Fire · Pick up / Use Crystal'],
        ],
    },
    'bbc-frak': {
        rows: [
            [['Z', 'X'], 'Walk Left / Right'],
            [[':', '/'], 'Jump · Duck'],
            [['Space'], 'Throw Yo-Yo'],
        ],
    },
    'bbc-arcadians': {
        rows: [
            [['Z', 'X'], 'Move ship Left / Right'],
            [['Enter', 'Space'], 'Fire Laser'],
        ],
    },
    'bbc-snapper': {
        rows: [
            [['Z', 'X'], 'Turn Left / Right'],
            [[':', '/'], 'Turn Up / Down'],
        ],
    },
    'bbc-imogen': {
        rows: [
            [['Z', 'X'], 'Walk Left / Right'],
            [[':', '/'], 'Jump / Climb'],
            [['1', '2', '3'], 'Transform: Wizard / Cat / Monkey'],
            [['Space'], 'Pick up / Drop / Use item'],
        ],
    },
    'bbc-castle-quest': {
        rows: [
            [['Z', 'X'], 'Move Left / Right'],
            [[':', '/'], 'Climb / Jump'],
            [['Enter', 'Space'], 'Attack / Pick up / Drop item'],
        ],
    },

    // --- Commodore 64 & 128 ---
    'c64-last-ninja': {
        rows: [
            [['↑', '↓', '←', '→'], 'Walk along isometric paths (Port 2)'],
            [['Space', '+', 'Dir'], 'Attack / Somersault Jump'],
            [['W', 'I'], 'Cycle Weapons / Cycle Inventory items'],
            [['Enter'], 'Use / Pick up item · Pause (Run/Stop)'],
        ],
        tip: 'Pick up shuriken, nunchaku, and keys by crouching next to glowing items.',
    },
    'c64-impossible-mission': {
        rows: [
            [['←', '→'], 'Run Left / Right (Port 2)'],
            [['↑', '↓'], 'Search furniture · Ride elevator Up / Down'],
            [['Space'], 'Somersault Jump (hold direction + Fire)'],
            [['F1', 'F3'], 'Open Pocket Computer (puzzle solver)'],
        ],
        tip: '“Another visitor. Stay a while… stay FOREVER!” Hold Up at desks/bookcases to search for puzzle pieces.',
    },
    'c64-turrican2': {
        rows: [
            [['←', '→', '↓'], 'Run Left / Right · Crouch (Port 2)'],
            [['↑'], 'Jump'],
            [['Space'], 'Fire (hold for Surround Laser Beam!)'],
            [['↓', '+', 'Space'], 'Transform into Gyroscope Wheel (invincible!)'],
            [['B', 'Enter'], 'Smart Bomb / Pause'],
        ],
    },
    'c64-maniac-mansion': {
        rows: [
            [['↑', '↓', '←', '→'], 'Move SCUMM cursor (Port 2)'],
            [['Space'], 'Click verb / object / walk destination'],
            [['F1', 'F2', 'F3'], 'Switch between your 3 playable kids'],
            [['F5', 'Space'], 'Save/Load menu · Skip cutscene'],
        ],
        tip: 'Pick a verb at the bottom (Open, Use, Push, Pick Up), then click an object in the room.',
    },
    'c64-boulder-dash': {
        rows: [
            [['↑', '↓', '←', '→'], 'Move Rockford & dig tunnels (Port 2)'],
            [['Space', '+', 'Dir'], 'Grab adjacent diamond without stepping'],
            [['Space'], 'Start game from title'],
        ],
    },
    'c64-bruce-lee': {
        rows: [
            [['←', '→', '↑', '↓'], 'Run · Jump · Climb · Duck (Port 2)'],
            [['Space'], 'Punch / Flying Kick (while jumping)'],
        ],
    },
    'c64-ik-plus': {
        rows: [
            [['←', '→', '↑', '↓'], 'Move · Jump · Duck (Port 2)'],
            [['Space', '+', 'Dir'], '16 martial-arts moves (High/Low Kick, Backflip, Sweep)'],
        ],
        tip: 'Try holding Fire + any of the 8 directions for flying kicks, headbutts, and somersaults!',
    },
    'c64-wizball': {
        rows: [
            [['←', '→'], 'Bounce Wizball Left / Right (Port 2)'],
            [['Space'], 'Fire · Hold Fire + Left/Right to steer Catellite'],
            [['↑'], 'Collect & activate highlighted power-up'],
        ],
        tip: 'Shoot green pearls first to buy Antigrav & Thrust so Wizball stops bouncing wildly!',
    },
    'c64-paradroid': {
        rows: [
            [['↑', '↓', '←', '→'], 'Move 001 Influence Device (Port 2)'],
            [['Space'], 'Tap to Fire · Hold Fire to enter Transfer Mode'],
            [['Space', '+', 'Dir'], 'Bump enemy droid in Transfer Mode to hack it!'],
        ],
        tip: 'Win the 10-second circuit minigame in Transfer Mode to take over stronger droids.',
    },
    'c64-mule': {
        rows: [
            [['↑', '↓', '←', '→'], 'Move character / Raise or Lower auction bid (Port 1)'],
            [['Space'], 'Select plot · Buy/Outfit M.U.L.E. · End turn'],
        ],
        tip: 'M.U.L.E. uses Joystick Port 1 (auto-selected for you!).',
    },
    'c64-elite': {
        rows: [
            [['↑', '↓', '←', '→'], 'Pitch & Roll Cobra Mk III (Port 2)'],
            [['Space', 'A'], 'Fire Laser'],
            [['+', '-'], 'Accelerate / Decelerate'],
            [['F1', 'F3', 'F5', 'F7'], 'Launch/Front · Market · Galactic Chart · Planet Info'],
            [['H', 'T', 'M'], 'Hyperspace · Target Missile · Fire Missile'],
        ],
    },
    'c128-ultima5': {
        rows: [
            [['↑', '↓', '←', '→'], 'Move Avatar across Britannia'],
            [['T', 'E', 'L', 'G'], 'Talk · Enter · Look · Get'],
            [['A', 'C', 'M', 'Z'], 'Attack · Cast · Mix · Party Stats'],
            [['Q', 'K'], 'Quit & Save · Klimb'],
        ],
    },
    'c128-beyond-zork': {
        rows: [
            [['N', 'S', 'E', 'W'], 'Move compass directions (type + Enter)'],
            [['LOOK', 'INV', 'EX'], 'Inspect room · Inventory · Examine'],
        ],
        tip: 'Infocom 80-column interactive fiction with live automap — type short commands.',
        gamepadNote: 'Text adventure (keyboard-only).',
    },
    'c128-bureaucracy': {
        rows: [
            [['N', 'S', 'E', 'W'], 'Navigate Douglas Adams’s satirical adventure'],
            [['LOOK', 'INV'], 'Look around · Check inventory'],
        ],
        gamepadNote: 'Text adventure (keyboard-only).',
    },
    'c128-amfv': {
        rows: [
            [['N', 'S', 'E', 'W'], 'Explore Rockvil in Simulation Mode'],
            [['LOOK', 'RECORD'], 'Inspect surroundings · Record observations'],
        ],
        gamepadNote: 'Text adventure (keyboard-only).',
    },
    'c128-trinity': {
        rows: [
            [['N', 'S', 'E', 'W'], 'Explore Kensington Gardens & portals'],
            [['LOOK', 'INV'], 'Describe room · Inventory'],
        ],
        gamepadNote: 'Text adventure (keyboard-only).',
    },

    // --- ZX Spectrum 48K & 128K / +3 ---
    'zx-manic-miner': {
        rows: [
            [['Q', 'E', 'T', 'U', 'O'], 'Walk Left (any top-row odd key)'],
            [['W', 'R', 'Y', 'I', 'P'], 'Walk Right (any top-row even key)'],
            [['Space', 'Z', '–', 'M'], 'Jump (bottom row or Space)'],
            [['Enter'], 'Start game from title'],
        ],
        tip: 'Also supports Kempston joystick (USB/Bluetooth gamepad mapped automatically!).',
    },
    'zx-jet-set-willy': {
        rows: [
            [['Q', 'E', 'T', 'U', 'O'], 'Walk Left'],
            [['W', 'R', 'Y', 'I', 'P'], 'Walk Right'],
            [['Space', 'Z', '–', 'M'], 'Jump'],
            [['Enter'], 'Start game · Pause (A–G)'],
        ],
    },
    'zx-knight-lore': {
        rows: [
            [['Q', 'W'], 'Rotate Sabreman Left / Right'],
            [['E', 'R'], 'Walk Forward / Jump'],
            [['T'], 'Pick up / Drop object'],
            [['1', '2', '3', '4'], 'Select Keyboard / Kempston / Cursor / Interface II'],
        ],
        tip: 'Press 2 at the menu for Kempston Gamepad, or 1 for Keyboard!',
    },
    'zx-head-over-heels': {
        rows: [
            [['Z', 'X'], 'Rotate Left / Right (or redefine in menu)'],
            [['Space', 'M'], 'Jump · Pick up / Drop'],
            [['S', 'C'], 'Swap between Head & Heels · Join / Split'],
        ],
        tip: 'Select Kempston in the control menu to play with a USB/Bluetooth gamepad.',
    },
    'zx-skool-daze': {
        rows: [
            [['Q', 'A', 'O', 'P'], 'Move Up / Down / Left / Right'],
            [['F', 'H', 'J'], 'Fire catapult · Hit · Jump'],
            [['S', 'W'], 'Sit on floor / Write on blackboard'],
        ],
    },
    'zx-lords-of-midnight': {
        rows: [
            [['1', '–', '8'], 'Look compass directions (N, NE, E, SE, S, SW, W, NW)'],
            [['Q'], 'Move forward in facing direction'],
            [['C', 'N', 'A'], 'Choose Lord · Night (end turn) · Recruit Army'],
        ],
        tip: 'Epic strategy RPG — press Q to march, C to switch heroes, and N when all heroes finish moving.',
    },
    'zx-chaos': {
        rows: [
            [['Q', 'W', 'E', 'A', 'D', 'Z', 'X', 'C'], 'Move cursor in 8 directions'],
            [['S', '0'], 'Select wizard / Cast spell / Confirm'],
            [['I', 'K'], 'Inspect creature stats · Cancel'],
        ],
    },
    'zx-r-type': {
        rows: [
            [['Q', 'A', 'O', 'P'], 'Fly Up / Down / Left / Right'],
            [['Space'], 'Fire (hold for Wave Cannon Beam!)'],
            [['M'], 'Launch / Recall Force Pod'],
        ],
        tip: 'Choose Kempston at the start screen to play smoothly with a gamepad.',
    },
    'zx-sabre-wulf': {
        rows: [
            [['Q', 'W', 'E', 'R'], 'Move Left / Right / Down / Up'],
            [['T'], 'Slash Sword'],
            [['1', '2'], '1 = Keyboard · 2 = Kempston Joystick'],
        ],
    },
    'zx-jetpac': {
        rows: [
            [['Q', 'W', 'E', 'R'], 'Left / Right / Down / Jetpack Thrust'],
            [['T'], 'Fire Laser'],
            [['1', '2', '3'], 'Select Keyboard / Kempston / Cursor'],
        ],
    },
    'zx-atic-atac': {
        rows: [
            [['Q', 'W', 'E', 'R'], 'Left / Right / Down / Up'],
            [['T', 'Y'], 'Fire Weapon · Pick up / Drop item'],
            [['1', '2'], '1 = Keyboard · 2 = Kempston'],
        ],
    },
    'zx-chuckie-egg': {
        rows: [
            [['Q', 'A', 'O', 'P'], 'Climb Up / Down · Run Left / Right (or redefine)'],
            [['Space'], 'Jump · Start (S)'],
        ],
    },
    'zx-chase-hq': {
        rows: [
            [['O', 'P'], 'Steer Left / Right'],
            [['Q', 'A'], 'Accelerate / Brake'],
            [['Space', 'Enter'], 'Turbo Boost · High / Low Gear'],
        ],
    },
    'zx-target-renegade': {
        rows: [
            [['Q', 'A', 'O', 'P'], 'Move Up / Down / Left / Right'],
            [['Space'], 'Punch / Kick / Pick up weapon'],
        ],
        tip: 'Select Kempston in the menu for gamepad play.',
    },

    // --- MSX1 & MSX2 ---
    'msx2-metal-gear': {
        rows: [
            [['↑', '↓', '←', '→'], 'Move Solid Snake'],
            [['Space'], 'Punch / Fire equipped weapon'],
            [['M', 'N'], 'Use equipped item (Rations, Keycard, Cigarettes)'],
            [['F1', 'F2', 'F3', 'F4'], 'Pause · Weapons · Equipment · Transceiver Radio'],
        ],
        tip: 'Press F4 to answer Big Boss on the radio, and F2/F3 to equip weapons & keycards!',
    },
    'msx2-metal-gear-2': {
        rows: [
            [['↑', '↓', '←', '→'], 'Move Snake (press N / Crawl to sneak under ducts)'],
            [['Space'], 'Punch / Fire weapon'],
            [['M', 'N'], 'Crawl / Use item'],
            [['F1', 'F2', 'F3', 'F4'], 'Pause · Weapons · Items · Codec Radio'],
        ],
    },
    'msx2-vampire-killer': {
        rows: [
            [['←', '→', '↑', '↓'], 'Walk · Climb stairs · Duck'],
            [['↑', 'Space'], 'Jump (Up) · Whip / Use sub-weapon (Space)'],
            [['F1'], 'Pause game'],
        ],
        tip: 'Find the White Skeleton Key on each stage to unlock the exit door!',
    },
    'msx-knightmare': {
        rows: [
            [['↑', '↓', '←', '→'], 'Move Popolon in 8 directions'],
            [['Space'], 'Fire arrows (hold for rapid shot)'],
            [['F1'], 'Pause'],
        ],
        tip: 'Shoot question-mark blocks to reveal shields, speedups, and triple-shot powerups!',
    },
    'msx-nemesis': {
        rows: [
            [['↑', '↓', '←', '→'], 'Fly Vic Viper'],
            [['Space'], 'Fire laser & missiles'],
            [['M', 'N', 'Graph'], 'Activate highlighted Power-Up bar'],
            [['F1'], 'Pause'],
        ],
    },
    'msx-antarctic': {
        rows: [
            [['←', '→'], 'Steer Penta the Penguin Left / Right'],
            [['↑', '↓'], 'Accelerate / Brake'],
            [['Space'], 'Jump over ice holes & seals'],
        ],
    },
    'msx-penguin-adventure': {
        rows: [
            [['←', '→', '↑', '↓'], 'Steer · Speed Up / Slow Down'],
            [['Space'], 'Jump (press again with Fish weapon to shoot!)'],
            [['F1'], 'Pause / Item Shop'],
        ],
    },
    'msx-kings-valley': {
        rows: [
            [['←', '→', '↑', '↓'], 'Run & climb stairs'],
            [['Space'], 'Jump · Swing pickaxe / Throw dagger'],
        ],
    },
    'msx-kings-valley-2': {
        rows: [
            [['←', '→', '↑', '↓'], 'Run & climb stairs'],
            [['Space'], 'Jump · Use equipped tool (Pickaxe, Drill, Boomerang)'],
        ],
    },
    'msx-goonies': {
        rows: [
            [['←', '→', '↑', '↓'], 'Move Sloth · Climb ladders · Enter doors'],
            [['Space'], 'Jump / Kick enemies'],
        ],
    },
    'msx-road-fighter': {
        rows: [
            [['←', '→'], 'Steer car Left / Right'],
            [['Space', '↑'], 'High Gear / Low Gear (tap Space to shift up!)'],
        ],
        tip: 'Ram into multi-colored fuel cars to refill fuel; steer into a skid to recover!',
    },
    'msx-hyper-olympic': {
        rows: [
            [['←', '→'], 'Alternate rapidly to build running speed'],
            [['Space'], 'Jump / Throw / Set angle'],
        ],
    },
    'msx2-space-manbow': {
        rows: [
            [['↑', '↓', '←', '→'], 'Fly Manbow-J'],
            [['Space'], 'Fire weapon'],
            [['F1'], 'Pause'],
        ],
    },
    'msx2-aleste': {
        rows: [
            [['↑', '↓', '←', '→'], 'Fly fighter'],
            [['Space'], 'Primary & Special Weapon fire'],
            [['F1'], 'Pause'],
        ],
    },
    'msx-treasure-of-usas': {
        rows: [
            [['←', '→', '↑', '↓'], 'Move Wit/Cles · Climb · Enter ruins'],
            [['Space', 'M'], 'Jump · Attack · Change Emotion/Character (F2)'],
        ],
    },

    // --- Atari 800XL ---
    'a8-star-raiders': {
        rows: [
            [['F', 'A', 'G', 'L'], 'Fore View · Aft View · Galactic Chart · Long-Range Scan'],
            [['0', '–', '9'], 'Impulse Engine Speed (0 = Stop, 9 = Max)'],
            [['H', 'S', 'C'], 'Hyperspace Jump · Shields On/Off · Attack Computer'],
            [['↑', '↓', '←', '→', 'Space'], 'Steer crosshair & Fire Photon Torpedoes'],
        ],
        tip: 'Press G for Galactic Chart, move cursor onto a Zylon sector with joystick/arrows, then press H to Hyperspace!',
    },
    'a8-rescue-fractalus': {
        rows: [
            [['↑', '↓', '←', '→', 'Space'], 'Fly Valkyrie Fighter & Fire Laser'],
            [['S', 'L', 'A'], 'Systems On/Off · Land (when flat) · Airlock Open'],
            [['1', '–', '9'], 'Throttle speed · Press F4 (Start) to begin'],
        ],
        tip: 'Watch out when opening the Airlock (A) — some stranded pilots are Jaggi aliens in disguise!',
    },
    'a8-ballblazer': {
        rows: [
            [['↑', '↓', '←', '→'], 'Drive Rotofoil across the checkered grid'],
            [['Space'], 'Shoot Plasmorb toward opponent’s goalposts'],
            [['F4'], 'Start match (Atari START key)'],
        ],
    },
    'a8-alley-cat': {
        rows: [
            [['←', '→', '↑', '↓'], 'Run along fence & jump onto trash cans'],
            [['↑', 'Space'], 'Jump into open windows for bonus rooms'],
            [['F4'], 'Start game (Atari START key)'],
        ],
    },
    'a8-dropzone': {
        rows: [
            [['↑', '↓', '←', '→'], 'Fly jetpack across Io surface'],
            [['Space'], 'Fire Laser · Press B / M for Strato-Bomb & Cloak'],
            [['F4'], 'Start game'],
        ],
    },
    'atari800-pole-position': {
        rows: [
            [['←', '→'], 'Steer F1 car Left / Right'],
            [['↑', '↓'], 'Shift High / Low Gear'],
            [['Space'], 'Accelerate (release to coast/brake)'],
            [['F4'], 'Start qualifying lap'],
        ],
    },
    'atari800-mule': {
        rows: [
            [['↑', '↓', '←', '→'], 'Move / Bid in auctions (Port 1)'],
            [['Space', 'F4'], 'Action / Start game'],
        ],
    },

    // --- Amstrad CPC 464 & 6128 ---
    'cpc-abadia': {
        rows: [
            [['↑', '↓', '←', '→'], 'Move William of Baskerville (step/turn)'],
            [['Space', 'Enter'], 'Drop object · Answer Yes/No (S / N)'],
            [['Q'], 'Follow Abbot / Show map clues'],
        ],
        tip: 'Follow the Abbot to your cell on Day 1 and never miss chapel prayers or meals!',
    },
    'cpc-bomb-jack': {
        rows: [
            [['←', '→'], 'Move Jack Left / Right'],
            [['↑', 'Space'], 'Jump (tap Space repeatedly in mid-air to float!)'],
            [['1', '2'], '1 = Keyboard · 2 = Joystick'],
        ],
        tip: 'Collect lit/flashing bombs in sequence for huge score multipliers!',
    },
    'cpc-oh-mummy': {
        rows: [
            [['↑', '↓', '←', '→'], 'Walk around sarcophagi to reveal treasure'],
            [['Space', 'Enter'], 'Start game'],
        ],
        tip: 'Surround each tomb completely to uncover the Scroll, Key, and Pharaoh’s Sarcophagus.',
    },
    'cpc-sorcery': {
        rows: [
            [['↑', '↓', '←', '→'], 'Fly wizard through chambers'],
            [['Space'], 'Pick up / Drop / Use magical item'],
        ],
    },
    'cpc-fruity-frank': {
        rows: [
            [['↑', '↓', '←', '→'], 'Dig paths & collect fruit'],
            [['Space'], 'Throw bouncing ball at monsters'],
        ],
    },
    'cpc-barbarian': {
        rows: [
            [['←', '→', '↑', '↓'], 'Advance / Retreat / Jump / Roll'],
            [['Space', '+', 'Dir'], 'Sword chops, web-of-death spin & decapitation!'],
        ],
    },
    'cpc-gryzor': {
        rows: [
            [['←', '→', '↑', '↓'], 'Run · Aim · Crouch'],
            [['Space'], 'Fire weapon · Jump (Up)'],
        ],
    },
    'cpc-roland-ropes': {
        rows: [
            [['←', '→', '↑', '↓'], 'Run & climb ropes'],
            [['Space'], 'Jump over rolling barrels & hazards'],
        ],
    },
    'cpc-harrier-attack': {
        rows: [
            [['↑', '↓', '←', '→'], 'Climb / Dive / Speed up / Slow down'],
            [['Space', 'Enter'], 'Fire rockets / Drop bombs'],
        ],
    },

    // --- Sinclair ZX81 ---
    'zx81-3d-monster-maze': {
        rows: [
            [['5', '8'], 'Turn Left / Turn Right'],
            [['7'], 'Step Forward through the 3D maze'],
            [['Space', 'Enter'], 'Continue / Start'],
        ],
        tip: 'Watch the status line — when it says “HE IS BEHIND YOU”, sprint forward (7) toward the Exit!',
    },
    'zx81-mazogs': {
        rows: [
            [['Q', 'A', 'O', 'P'], 'Move Up / Down / Left / Right (or 5/6/7/8)'],
            [['Enter'], 'Pick difficulty (1–3) to start'],
        ],
        tip: 'Find a sword before fighting Mazogs, then grab the treasure and escape!',
    },
    'zx81-flight-sim': {
        rows: [
            [['5', '8'], 'Bank Left / Right'],
            [['6', '7'], 'Pitch Nose Up / Down'],
            [['Q', 'A'], 'Throttle Up / Down'],
        ],
    },
    'zx81-1k-chess': {
        rows: [
            [['A1', '–', 'H8'], 'Type From-square and To-square (e.g. E2E4 + Enter)'],
        ],
        tip: 'David Horne’s famous 1 KB chess engine — enter algebraic moves like E2E4.',
        gamepadNote: 'Board game (keyboard-only).',
    },

    // --- Commodore VIC-20 ---
    'vic20-gridrunner': {
        rows: [
            [['↑', '↓', '←', '→'], 'Move laser pod across the grid (Port 1)'],
            [['Space'], 'Fire plasma bolts (auto-fire supported!)'],
            [['F1'], 'Start game'],
        ],
    },
    'vic20-omega-race': {
        rows: [
            [['←', '→'], 'Rotate ship Left / Right (Port 1)'],
            [['↑'], 'Thrust forward'],
            [['Space'], 'Fire Laser · Press F1 to start'],
        ],
    },
    'vic20-radar-rat-race': {
        rows: [
            [['↑', '↓', '←', '→'], 'Steer mouse through maze for cheese (Port 1)'],
            [['Space'], 'Release stardust cloud to stun chasing rats'],
            [['F1'], 'Start game'],
        ],
    },
    'vic20-avenger': {
        rows: [
            [['←', '→'], 'Move laser cannon Left / Right (Port 1)'],
            [['Space'], 'Fire at alien invaders'],
            [['F1', 'F3'], 'Start 1-Player / Select difficulty'],
        ],
    },
    'vic20-choplifter': {
        rows: [
            [['↑', '↓', '←', '→'], 'Fly helicopter (Port 1)'],
            [['Space'], 'Fire (tap quickly to flip facing direction)'],
        ],
    },

    // --- Commodore PET 4032 ---
    'pet-space-invaders': {
        rows: [
            [['4', '6'], 'Move cannon Left / Right (or ← / →)'],
            [['Space', '5'], 'Fire laser'],
        ],
    },
    'pet-microchess': {
        rows: [
            [['00', '–', '77'], 'Enter numeric coordinates From-To (e.g. 64-44 + Enter)'],
            [['C', 'P'], 'Clear board / Tell PET to Play move'],
        ],
        gamepadNote: 'Board game (keyboard-only).',
    },
    'pet-microchess-2': {
        rows: [
            [['00', '–', '77'], 'Enter numeric coordinates From-To + Enter'],
            [['C', 'P'], 'Clear / Computer Play'],
        ],
        gamepadNote: 'Board game (keyboard-only).',
    },
    'pet-lunar-lander': {
        rows: [
            [['0', '–', '9'], 'Enter fuel burn rate each turn + Enter'],
        ],
        tip: 'Keep vertical speed under 5 m/s at touchdown for a safe landing.',
        gamepadNote: 'Turn-based simulation (keyboard-only).',
    },

    // --- Tandy TRS-80 Model III ---
    'trs80-pyramid-2000': {
        rows: [
            [['N', 'S', 'E', 'W'], 'Explore the Great Pyramid (type + Enter)'],
            [['GET', 'DROP', 'LOOK'], 'Interact with treasures & lamp'],
        ],
        gamepadNote: 'Text adventure (keyboard-only).',
    },
    'trs80-time-bandit': {
        rows: [
            [['↑', '↓', '←', '→'], 'Move through 16 time-gate labyrinths'],
            [['Space'], 'Fire blaster'],
        ],
    },
    'trs80-galaxy-invasion': {
        rows: [
            [['←', '→'], 'Move starfighter Left / Right'],
            [['Space'], 'Fire missiles'],
        ],
    },
    'trs80-scarfman': {
        rows: [
            [['↑', '↓', '←', '→'], 'Steer Scarfman through the maze'],
            [['Space', 'Enter'], 'Start game'],
        ],
    },

    // --- Dragon 32 / 64 ---
    'dragon-cuthbert': {
        rows: [
            [['←', '→', '↑', '↓'], 'Walk & climb around platform grids'],
            [['Space'], 'Jump over patrolling enemies'],
        ],
    },
    'dragon-chuckie-egg': {
        rows: [
            [['Z', 'X'], 'Run Left / Right (or Arrows)'],
            [['↑', '↓'], 'Climb Up / Down ladders'],
            [['Space'], 'Jump'],
        ],
    },
    'dragon-downland': {
        rows: [
            [['←', '→', '↑', '↓'], 'Run & climb ropes inside the caverns'],
            [['Space'], 'Jump (press direction + Space to leap across gaps)'],
        ],
    },

    // --- Oric Atmos ---
    'oric-defence-force': {
        rows: [
            [['A', 'Z'], 'Fly Up / Down'],
            [['Space', 'Enter'], 'Fire Laser · Reverse / Thrust (← / →)'],
        ],
    },
    'oric-xenon1': {
        rows: [
            [['←', '→', '↑', '↓'], 'Move starfighter'],
            [['Space'], 'Fire weapon'],
        ],
    },
    'oric-zorgons-revenge': {
        rows: [
            [['←', '→', '↑', '↓'], 'Fly Left / Right / Up / Down'],
            [['Space'], 'Fire laser'],
        ],
    },
    'oric-aigle-dor': {
        rows: [
            [['←', '→', '↑', '↓'], 'Walk through the castle rooms'],
            [['Space', 'Enter'], 'Search / Take / Open doors'],
        ],
    },
    'oric-the-hobbit': {
        rows: [
            [['N', 'S', 'E', 'W'], 'Move Middle-earth locations (type + Enter)'],
            [['LOOK', 'INV', 'SAY'], 'Inspect · Inventory · Talk to Gandalf/Thorin'],
        ],
        gamepadNote: 'Text adventure (keyboard-only).',
    },

    // --- Commodore Plus/4 ---
    'plus4-mercenary': {
        rows: [
            [['←', '→', '↑', '↓'], 'Steer & accelerate craft across 3D Targ'],
            [['Space', '1', '–', '9'], 'Fire · Set thrust speed · Board ship (B)'],
        ],
    },
    'plus4-saboteur': {
        rows: [
            [['←', '→', '↑', '↓'], 'Run · Climb · Crouch (Joystick)'],
            [['Space'], 'Kick / Throw Shuriken / Pick up disk'],
        ],
    },

    // --- Iconic Productivity / Creativity / OS Shortcuts ---
    'c64-geos': {
        rows: [
            [['↑', '↓', '←', '→'], 'Move GEOS desktop pointer (Port 1 / Joystick)'],
            [['Space'], 'Click / Double-click icons & menus'],
        ],
        tip: 'Switch Joystick to Port 1 on the monitor bezel if the pointer doesn’t move.',
    },
    'c64-koalapainter': {
        rows: [
            [['↑', '↓', '←', '→'], 'Move drawing crosshair (Port 2)'],
            [['Space'], 'Draw pixel · Hold to open Tool/Color Menu'],
        ],
    },
    'c64-sid-wizard': {
        rows: [
            [['Z', '–', 'M', 'Q', '–', 'P'], '2-octave piano keyboard (note entry)'],
            [['F1', 'F3', 'F5', 'F7'], 'Play song · Stop · Pattern/Orderlist · Instruments'],
            [['Space'], 'Toggle Edit Mode'],
        ],
    },
    'a2-visicalc': {
        rows: [
            [['←', '→', 'Space'], 'Move cursor · Space switches Horizontal/Vertical'],
            [['/'], 'Open Command Menu (/S Storage, /F Format, /C Clear)'],
            [['Enter'], 'Enter value or formula (e.g. @SUM(A1...A5))'],
        ],
    },
    'a2-appleworks': {
        rows: [
            [['↑', '↓', 'Enter'], 'Navigate menu cards & select files'],
            [['Alt', '+', 'Key'], 'Open-Apple commands (Alt+S Save, Alt+P Print, Alt+Q Switch)'],
            [['Esc'], 'Return to previous menu'],
        ],
    },
    'c128-cpm3': {
        rows: [
            [['DIR'], 'List CP/M files on Drive A:'],
            [['HELP', 'STAT'], 'View built-in CP/M 3.0 Help & Disk stats'],
            [['TYPE'], 'Display text file (e.g. TYPE README.TXT)'],
        ],
    },
    'msx-dos': {
        rows: [
            [['DIR'], 'List disk files'],
            [['BASIC'], 'Exit MSX-DOS back to MSX-BASIC'],
        ],
    },
    'dragon-os9': {
        rows: [
            [['BOOT'], 'Type BOOT at DragonDOS OK prompt to boot NitrOS-9'],
            [['dir', 'procs'], 'List files / Show multitasking 6809 processes'],
        ],
    },

    // --- Non-Cartridge Floppy & Cassette Classics ---
    'vic20-jetpac': {
        rows: [
            [['↑', '↓', '←', '→'], 'Fly & Steer Jetpack (Port 1) · or Z / X / Q / A'],
            [['Space'], 'Fire Laser'],
            [['1', '2'], '1-Player / 2-Player start'],
        ],
        tip: 'Assemble the three rocket stages first, then drop pink fuel pods onto the ship to blast off!',
    },
    'vic20-blitz': {
        rows: [
            [['Space'], 'Drop Bomb'],
            [['Enter'], 'Start / Play Again'],
        ],
        tip: 'Flatten every skyscraper before your plane descends to street level — one-button arcade perfection!',
    },
    'vic20-arcadia': {
        rows: [
            [['←', '→'], 'Move Starfighter Left / Right (Joystick Port 1)'],
            [['Space'], 'Fire Laser'],
            [['F1'], 'Start Game'],
        ],
    },
    'vic20-metagalactic-llamas': {
        rows: [
            [['←', '→'], 'Slide Battle Llama Left / Right (Joystick Port 1)'],
            [['Space'], 'Fire Spit-Laser upward'],
            [['F1'], 'Start Game'],
        ],
        tip: 'Shoot the descending spiders before they spin webs down to the floor — classic Jeff Minter chaos!',
    },
    'msx-zork1': {
        rows: [
            [['N', 'S', 'E', 'W'], 'Move North / South / East / West (type & press Enter)'],
            [['LOOK', 'INV'], 'Inspect room · Check inventory'],
            [['GET', 'OPEN', 'LIGHT'], 'Interact with objects (e.g. OPEN MAILBOX, LIGHT LAMP)'],
        ],
        tip: 'Always keep your brass lantern lit underground — it is pitch black and you are likely to be eaten by a grue!',
    },
    'msx-hobbit': {
        rows: [
            [['N', 'S', 'E', 'W'], 'Travel Middle-earth (type commands + Enter)'],
            [['SAY', 'THORIN', '"..."'], 'Give orders to Thorin, Gandalf & other autonomous NPCs'],
            [['LOOK', 'WAIT', 'GET'], 'Inspect scenes, pass time, and collect items'],
        ],
        tip: 'The Hobbit runs in real time — NPCs like Gandalf and Elrond act on their own if you pause too long!',
    },
    'msx-head-over-heels': {
        rows: [
            [['↑', '↓', '←', '→'], 'Move Head or Heels (isometric diagonals)'],
            [['Space'], 'Jump (Head jumps higher & steers mid-air)'],
            [['M', 'N'], 'Pick up / Carry (Heels) · Fire Doughnuts (Head)'],
            [['F1', 'Swap'], 'Switch between Head, Heels, or carry Head atop Heels'],
        ],
        tip: 'Reunite Head and Heels — together you combine Head’s high jump with Heels’ speed and carrying ability!',
    },
    'msx-knight-lore': {
        rows: [
            [['←', '→'], 'Rotate Sabreman Left / Right'],
            [['↑'], 'Walk Forward'],
            [['Space'], 'Jump · Pick up / Drop objects (M / Shift)'],
        ],
        tip: 'Find the cauldron ingredients before 40 days pass — watch the sun/moon icon because you transform into a werewolf at night!',
    },
    'msx-manic-miner': {
        rows: [
            [['←', '→'], 'Run Left / Right'],
            [['Space'], 'Jump'],
            [['F1'], 'Pause'],
        ],
        tip: 'Collect every flashing key in each cavern before your oxygen runs out, then dive into the blinking portal!',
    },
    'msx-chuckie-egg': {
        rows: [
            [['←', '→'], 'Run Left / Right'],
            [['↑', '↓'], 'Climb Up / Down Ladders'],
            [['Space'], 'Jump over hens & gaps'],
        ],
    },
    'msx-auf-wiedersehen-monty': {
        rows: [
            [['←', '→'], 'Run Left / Right'],
            [['↑', '↓'], 'Climb ropes / ladders · Jump (Space / Up)'],
        ],
        tip: 'Grab coins & airline tickets across Europe to buy Montos Island — avoid drinking too much wine (reverses controls)!',
    },
    'msx-la-abadia': {
        rows: [
            [['↑'], 'Walk Fray Guillermo forward'],
            [['←', '→'], 'Turn Left / Right'],
            [['↓'], 'Move novice Adso / Interact'],
            [['Space', 'S', 'N'], 'Pick up / Drop item · Answer Yes (S) / No (N)'],
        ],
        tip: 'Follow the Abbot’s strict monastery schedule (Mass, meals, curfew) while secretly investigating the forbidden library!',
    },
    'msx2-dragon-slayer-4': {
        rows: [
            [['↑', '↓', '←', '→'], 'Move / Climb Ladders'],
            [['Space'], 'Jump'],
            [['M', 'Shift'], 'Attack / Use Magic or Equipped Item'],
            [['F1'], 'Inventory / Switch family members at the house'],
        ],
        tip: 'Each Drasle family member (father, mother, son, daughter, pet) has unique abilities needed for different dungeon wings!',
    },
    'msx2-laydock': {
        rows: [
            [['↑', '↓', '←', '→'], 'Pilot Starfighter'],
            [['Space'], 'Primary Weapon Fire'],
            [['M', 'N'], 'Switch Weapon · Special Attack'],
        ],
    },
    'c64-exploding-fist': {
        rows: [
            [['←', '→'], 'Walk / Retreat (Joystick Port 2)'],
            [['↑', '↓'], 'Jump / Duck & Sweep'],
            [['Space', '+', 'Dir'], '16 Martial Arts Kicks, Punches & Flying Attacks'],
        ],
        tip: 'Score two full Yin-Yang points to win each round — time your sweeping low kicks and flying side kicks!',
    },
    'c64-cauldron': {
        rows: [
            [['↑', '↓', '←', '→'], 'Fly Broomstick (overworld) / Walk & Jump (caverns)'],
            [['Space'], 'Fire Magic Bolt (Joystick Port 2)'],
        ],
        tip: 'Collect the colored keys in the night sky to unlock the hidden caverns and gather all 6 magic ingredients!',
    },
    'c64-saboteur': {
        rows: [
            [['←', '→'], 'Run Left / Right (Joystick Port 2)'],
            [['↑', '↓'], 'Climb / Jump · Duck & Pick Up Weapons'],
            [['Space', '+', 'Dir'], 'High Kick / Punch / Throw Shuriken'],
        ],
        tip: 'Watch your energy & countdown timer — grab the floppy disk from the warehouse and escape via the rooftop helicopter!',
    },
    'bbc-codename-droid': {
        rows: [
            [['Z', 'X'], 'Run Left / Right'],
            [[':', '/'], 'Climb / Jet-Jump · Duck / Pick up'],
            [['Enter', 'Space'], 'Fire Laser · Switch Weapon'],
        ],
    },
    'bbc-crazee-rider': {
        rows: [
            [['Z', 'X'], 'Steer Superbike Left / Right'],
            [[':', '/'], 'Accelerate / Brake'],
            [['Space'], 'Shift Gear (Low / High)'],
        ],
        tip: 'Ease off the throttle slightly on hairpin bends to avoid wiping out into roadside signs!',
    },
    'dragon-dungeon-raid': {
        rows: [
            [['↑', '↓', '←', '→'], 'Explore Dungeon (Joystick / Arrows)'],
            [['Space'], 'Attack / Fire'],
        ],
    },
};

function defaultControlsForMachine(exhibit, item) {
    const id = exhibit.id;
    const cat = item?.category || 'Game';
    const isNonGame = cat !== 'Game' && cat !== 'Cassette';

    if (isNonGame) {
        return {
            rows: [
                [['Keys'], 'Open the clickable Vintage Keyboard Map on the monitor bezel'],
                [['Ctrl', '+', 'Shift', '+', 'V'], 'Paste BASIC code or text from host clipboard (also Super+V)'],
                [['Ctrl', '+', 'Shift', '+', 'C'], 'Copy BASIC listing / CRT screen to clipboard (also Super+C)'],
                [['Enter', 'Esc'], 'Confirm commands · Break / Return to menu'],
            ],
            tip: 'Use Drives & Commands → Quick Commands for 1-click DIR / LOAD / BOOT helpers.',
        };
    }

    switch (id) {
        case 'c64':
        case 'c128': {
            const port = item?.joystick?.port || 2;
            return {
                rows: [
                    [['↑', '↓', '←', '→'], `Move / Steer (Joystick Port ${port})`],
                    [['Space'], 'Fire / Jump / Start'],
                    [['F1', 'F3'], 'Common Start / Players / Options keys'],
                    [['Esc'], 'RUN/STOP (Pause / Break)'],
                ],
                tip: `Joystick Port ${port} is active. If controls don’t respond on the title screen, click “Port ${port}” on the bezel to swap ports.`,
            };
        }
        case 'vic20':
            return {
                rows: [
                    [['↑', '↓', '←', '→'], 'Move / Steer (Joystick Port 1)'],
                    [['Space'], 'Fire / Action'],
                    [['F1', 'F3', 'F5'], 'Start game / Difficulty / Players'],
                ],
                tip: 'Most VIC-20 cartridges start when you press F1 or Fire (Space).',
            };
        case 'plus4':
            return {
                rows: [
                    [['↑', '↓', '←', '→'], 'Move / Steer (Joystick)'],
                    [['Space'], 'Fire / Jump / Start'],
                    [['F1', 'F2', 'F3'], 'Start / Options · F1 opens built-in 3-Plus-1 in BASIC'],
                ],
            };
        case 'atari-800xl':
            return {
                rows: [
                    [['↑', '↓', '←', '→'], 'Move / Steer (Joystick Port 1)'],
                    [['Space'], 'Fire / Action'],
                    [['F4'], 'START (begin game)'],
                    [['F3', 'F2'], 'SELECT (game mode) · OPTION (disable BASIC)'],
                ],
                tip: 'Atari console keys: F4 = START, F3 = SELECT, F2 = OPTION.',
            };
        case 'zx-spectrum-48':
        case 'zx-spectrum-128':
            return {
                rows: [
                    [['Q', 'A', 'O', 'P'], 'Classic Spectrum Up / Down / Left / Right'],
                    [['Space', 'M'], 'Fire / Jump'],
                    [['1', '2', '3'], 'Select Keyboard / Kempston / Sinclair at title menu'],
                ],
                tip: 'Pick “Kempston” in the game’s menu to play with a USB/Bluetooth gamepad!',
            };
        case 'zx81':
            return {
                rows: [
                    [['5', '6', '7', '8'], 'Classic Sinclair Left / Down / Up / Right (or Q/A/O/P)'],
                    [['0', 'Space'], 'Fire / Action'],
                    [['Enter'], 'Start / Confirm'],
                ],
            };
        case 'bbc-b':
        case 'bbc-master':
            return {
                rows: [
                    [['Z', 'X'], 'Classic BBC Left / Right'],
                    [[':', '/'], 'Up / Down (or Q / A)'],
                    [['Enter', 'Space'], 'Fire / Jump / Start'],
                ],
                tip: 'Most BBC Micro games let you press K at the title screen to redefine keys.',
            };
        case 'cpc-464':
        case 'cpc-6128':
            return {
                rows: [
                    [['↑', '↓', '←', '→'], 'Move / Steer (CPC Cursor / Joystick)'],
                    [['Space', 'Enter'], 'Fire / Jump / Start'],
                    [['Q', 'A', 'O', 'P'], 'Alternate UK keyboard layout on some titles'],
                ],
            };
        case 'msx1':
        case 'msx2':
            return {
                rows: [
                    [['↑', '↓', '←', '→'], 'Move / Steer (MSX Cursor / Joystick)'],
                    [['Space'], 'Fire / Jump (Button A)'],
                    [['M', 'N', 'Alt'], 'Secondary Action / Sub-weapon (Button B)'],
                    [['F1'], 'Pause (standard on Konami & MSX titles)'],
                ],
            };
        case 'apple2e':
            return {
                rows: [
                    [['←', '→', '↑', '↓'], 'Move / Analog Joystick'],
                    [['Alt', 'Space'], 'Button 0 (Fire / Jump) · Space'],
                    [['Ctrl', '+', 'K'], 'Switch to Keyboard mode in games that support it'],
                ],
            };
        case 'dragon32':
        case 'coco2':
            return {
                rows: [
                    [['↑', '↓', '←', '→'], 'Move / Steer (Analog Joystick or Arrows)'],
                    [['Space'], 'Fire / Jump / Action'],
                ],
            };
        case 'oric-atmos':
            return {
                rows: [
                    [['↑', '↓', '←', '→'], 'Move / Steer (or Z/X / A/Z)'],
                    [['Space'], 'Fire / Action'],
                ],
            };
        case 'pet-4032':
            return {
                rows: [
                    [['4', '6', '8', '2'], 'PET Numpad Left / Right / Up / Down (or Arrows)'],
                    [['Space', 'Enter'], 'Fire / Start'],
                ],
            };
        case 'trs80-m3':
            return {
                rows: [
                    [['↑', '↓', '←', '→'], 'Move / Steer'],
                    [['Space', 'Enter'], 'Fire / Confirm'],
                ],
            };
        default:
            return {
                rows: [
                    [['↑', '↓', '←', '→'], 'Move / Navigate'],
                    [['Space', 'Enter'], 'Action / Start'],
                ],
            };
    }
}

function defaultGamepadSummary(exhibit, item) {
    const port = item?.joystick?.port || exhibit.joystick?.defaultPort || 1;
    const mode = item?.joystick?.mode || exhibit.joystick?.defaultMode || exhibit.joystick?.type || 'joystick';
    if (exhibit.id === 'c64' || exhibit.id === 'c128') {
        return `USB / Bluetooth gamepads work automatically (DB9 Port ${port} · D-Pad/Stick + A/B Fire).`;
    }
    if (exhibit.id === 'vic20' || exhibit.id === 'atari-800xl' || exhibit.id === 'plus4') {
        return 'USB / Bluetooth gamepads work automatically (D-Pad/Stick + A/B Fire, Start button).';
    }
    if (exhibit.id === 'zx-spectrum-48' || exhibit.id === 'zx-spectrum-128') {
        return `USB / Bluetooth gamepads supported (${mode} mode — switch Kempston/Sinclair/QAOP on the bezel).`;
    }
    if (exhibit.id === 'apple2e' || exhibit.id === 'bbc-b' || exhibit.id === 'bbc-master' || exhibit.id === 'dragon32' || exhibit.id === 'coco2') {
        return 'USB / Bluetooth gamepads work automatically as an analog joystick (Stick/D-Pad + Buttons).';
    }
    return 'USB / Bluetooth gamepads are supported — plug in and press any button (A / Cross / Start) to wake it.';
}

export function getControlsCheatsheet(exhibit, item = null) {
    const specific = item?.id ? TITLE_CONTROLS[item.id] : null;
    const base = specific || defaultControlsForMachine(exhibit, item);
    return {
        title: item ? item.name : `${exhibit.name} Controls`,
        subtitle: item
            ? `${exhibit.name} · ${item.year} · ${item.category === 'Cassette' ? 'Game' : item.category}`
            : `${exhibit.year} · ${exhibit.machine}`,
        rows: base.rows,
        tip: base.tip || '',
        gamepadNote: base.gamepadNote || defaultGamepadSummary(exhibit, item),
        isGame: !item || item.category === 'Game' || item.category === 'Cassette',
    };
}
