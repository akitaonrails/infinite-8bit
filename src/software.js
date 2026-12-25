// Curated era-specific productivity software, programming tools, demos, and iconic games
// for every 8-bit microcomputer exhibit.

export const software = [
    // --- Commodore PET ---
    { id: 'pet-wordpro', name: 'WordPro 4 Plus', exhibits: ['pet-4032'], category: 'Productivity', kind: 'Floppy', year: 1980, source: 'pet/wordpro4', note: 'Early PET business word processor supporting 40- and 80-column screens.' },
    { id: 'pet-supermon', name: 'Supermon 64 / PET', exhibits: ['pet-4032'], category: 'Programming', kind: 'Floppy', year: 1981, source: 'pet/supermon', note: 'Jim Butterfield’s classic 6502 machine-language monitor.' },
    { id: 'pet-microchess', name: 'Microchess', exhibits: ['pet-4032'], category: 'Game', kind: 'Cassette', year: 1978, source: 'pet/microchess', note: 'Peter Jennings’s historic chess program—one of the first commercial micro hits.' },
    { id: 'pet-space-invaders', name: 'Space Invaders (PET)', exhibits: ['pet-4032'], category: 'Game', kind: 'Cassette', year: 1979, source: 'pet/space-invaders', note: 'Fast PETSCII arcade shooter showcasing the PET’s character graphics.' },
    { id: 'pet-lunar-lander', name: 'Lunar Lander (PET)', exhibits: ['pet-4032'], category: 'Game', kind: 'Cassette', year: 1978, source: 'pet/lunar-lander', note: 'Classic thrust-and-fuel physics landing simulation.' },

    // --- Tandy TRS-80 Model III ---
    { id: 'trs80-scripsit', name: 'Scripsit', exhibits: ['trs80-m3'], category: 'Productivity', kind: 'Floppy', year: 1980, source: 'trs80/scripsit', note: 'Radio Shack’s flagship TRS-80 word processor.' },
    { id: 'trs80-visicalc', name: 'VisiCalc (TRS-80)', exhibits: ['trs80-m3'], category: 'Productivity', kind: 'Floppy', year: 1980, source: 'trs80/visicalc', note: 'The electronic spreadsheet that brought microcomputers into offices.' },
    { id: 'trs80-edtasm', name: 'EDTASM+', exhibits: ['trs80-m3'], category: 'Programming', kind: 'Floppy', year: 1981, source: 'trs80/edtasm', note: 'Z80 editor, assembler, and debugger for the TRS-80.' },
    { id: 'trs80-galaxy-invasion', name: 'Galaxy Invasion', exhibits: ['trs80-m3'], category: 'Game', kind: 'Floppy', year: 1980, source: 'trs80/galaxy-invasion', note: 'Big Five Software’s iconic Galaxian-inspired shooter.' },
    { id: 'trs80-pyramid-2000', name: 'Pyramid 2000', exhibits: ['trs80-m3'], category: 'Game', kind: 'Cassette', year: 1979, source: 'trs80/pyramid-2000', note: 'Classic Egyptian text adventure in the Colossal Cave tradition.' },
    { id: 'trs80-time-bandit', name: 'Time Bandit', exhibits: ['trs80-m3'], category: 'Game', kind: 'Floppy', year: 1983, source: 'trs80/time-bandit', note: 'Fast multi-world maze arcade classic created for the Model III.' },

    // --- Commodore VIC-20 ---
    { id: 'vic20-vicmon', name: 'VICMON Machine Language Monitor', exhibits: ['vic20'], category: 'Programming', kind: 'Cartridge', year: 1982, source: 'vic20/vicmon', note: 'Commodore’s official 6502 assembler/monitor cartridge.' },
    { id: 'vic20-gridrunner', name: 'Gridrunner', exhibits: ['vic20'], category: 'Game', kind: 'Cartridge', year: 1982, source: 'vic20/gridrunner', joystick: { port: 1 }, note: 'Jeff Minter’s frantic psychedelic arcade shooter.' },
    { id: 'vic20-omega-race', name: 'Omega Race', exhibits: ['vic20'], category: 'Game', kind: 'Cartridge', year: 1982, source: 'vic20/omega-race', joystick: { port: 1 }, note: 'Vector-style space arena shooter from Bally Midway / Commodore.' },
    { id: 'vic20-radar-rat-race', name: 'Radar Rat Race', exhibits: ['vic20'], category: 'Game', kind: 'Cartridge', year: 1981, source: 'vic20/radar-rat-race', joystick: { port: 1 }, note: 'Fast Rally-X inspired maze chase cartridge.' },
    { id: 'vic20-choplifter', name: 'Choplifter! (VIC-20)', exhibits: ['vic20'], category: 'Game', kind: 'Cartridge', year: 1982, source: 'vic20/choplifter', joystick: { port: 1 }, note: 'Rescue hostages by helicopter across hostile territory.' },

    // --- Sinclair ZX81 ---
    { id: 'zx81-vucalc', name: 'VU-Calc', exhibits: ['zx81'], category: 'Productivity', kind: 'Cassette', year: 1982, source: 'zx81/vucalc', note: 'Psion’s compact spreadsheet fitting in a 16K RAM pack.' },
    { id: 'zx81-3d-monster-maze', name: '3D Monster Maze', exhibits: ['zx81'], category: 'Game', kind: 'Cassette', year: 1981, source: 'zx81/3d-monster-maze', note: 'Malcolm Evans’s groundbreaking first-person survival horror in blocky 3D.' },
    { id: 'zx81-mazogs', name: 'Mazogs', exhibits: ['zx81'], category: 'Game', kind: 'Cassette', year: 1982, source: 'zx81/mazogs', note: 'Bug-Byte’s sprawling sword-and-treasure labyrinth adventure.' },
    { id: 'zx81-flight-sim', name: 'Psion Flight Simulation', exhibits: ['zx81'], category: 'Game', kind: 'Cassette', year: 1982, source: 'zx81/flight-sim', note: 'Real-time instrument flight simulator in 16 KB of RAM.' },
    { id: 'zx81-1k-chess', name: '1K ZX Chess', exhibits: ['zx81'], category: 'Game', kind: 'Cassette', year: 1983, source: 'zx81/1k-chess', note: 'David Horne’s legendary chess engine packed into just 672 bytes.' },

    // --- BBC Micro Model B & Master 128 ---
    { id: 'bbc-view', name: 'Acornsoft View & ViewSheet', exhibits: ['bbc-b', 'bbc-master'], category: 'Productivity', kind: 'Floppy', year: 1984, source: 'bbc/view', note: 'Acorn’s word processor and spreadsheet suite.' },
    { id: 'bbc-logo', name: 'Acornsoft Logo', exhibits: ['bbc-b', 'bbc-master'], category: 'Programming', kind: 'Floppy', year: 1984, source: 'bbc/logo', note: 'Turtle graphics and functional programming for UK schools.' },
    { id: 'bbc-elite', name: 'Elite (1984 Original)', exhibits: ['bbc-b', 'bbc-master'], category: 'Game', kind: 'Floppy', year: 1984, source: 'bbc/elite', note: 'Ian Bell & David Braben’s open-world 3D space trading masterpiece. Mount in Drive 0 and press Shift+Break.' },
    { id: 'bbc-chuckie-egg', name: 'Chuckie Egg', exhibits: ['bbc-b', 'bbc-master'], category: 'Game', kind: 'Floppy', year: 1983, source: 'bbc/chuckie-egg', note: 'A&F Software’s crisp 6502 ladder-and-egg platformer.' },
    { id: 'bbc-repton', name: 'Repton 1–3', exhibits: ['bbc-b', 'bbc-master'], category: 'Game', kind: 'Floppy', year: 1985, source: 'bbc/repton', note: 'Superior Software’s beloved boulder-puzzle series.' },
    { id: 'bbc-exile', name: 'Exile', exhibits: ['bbc-b', 'bbc-master'], category: 'Game', kind: 'Floppy', year: 1988, source: 'bbc/exile', note: 'Remarkable Newtonian physics-driven Metroidvania on an 8-bit 6502.' },
    { id: 'bbc-revs', name: 'Revs (Geoff Crammond)', exhibits: ['bbc-b', 'bbc-master'], category: 'Game', kind: 'Floppy', year: 1984, source: 'bbc/revs', note: 'Pioneering 3D Formula 3 racing simulator—great with analog gamepad.' },
    { id: 'bbc-thrust', name: 'Thrust', exhibits: ['bbc-b', 'bbc-master'], category: 'Game', kind: 'Floppy', year: 1986, source: 'bbc/thrust', note: 'Jeremy Smith’s razor-sharp gravity-and-pod arcade classic.' },
    { id: 'bbc-citadel', name: 'Citadel', exhibits: ['bbc-b', 'bbc-master'], category: 'Game', kind: 'Floppy', year: 1985, source: 'bbc/citadel', note: 'Flip-screen action adventure across a vast fortress.' },

    // --- Commodore 64 ---
    { id: 'c64-simons-basic', name: "Simons' BASIC (Cartridge)", exhibits: ['c64'], category: 'Programming', kind: 'Cartridge', year: 1983, source: 'c64/simons-basic', note: 'Commodore’s official 114-command BASIC extension cartridge adding sprites, hi-res graphics, and structured loops.' },
    { id: 'c64-geos', name: 'GEOS 2.0 (Graphical OS)', exhibits: ['c64'], category: 'Productivity', kind: 'Floppy', year: 1988, source: 'c64/geos20', note: 'Berkeley Softworks’ WIMP graphical desktop with geoWrite and geoPaint on 64 KB.' },
    { id: 'c64-speedscript', name: 'SpeedScript 3.2', exhibits: ['c64'], category: 'Productivity', kind: 'Floppy', year: 1985, source: 'c64/speedscript', note: 'COMPUTE!’s iconic fast machine-language word processor.' },
    { id: 'c64-koalapainter', name: 'KoalaPainter', exhibits: ['c64'], category: 'Creativity', kind: 'Floppy', year: 1984, source: 'c64/koalapainter', note: 'Multicolor C64 bitmap paint program that defined the `.koa` art format.' },
    { id: 'c64-tmp', name: 'Turbo Macro Pro (6510 Assembler)', exhibits: ['c64'], category: 'Programming', kind: 'Floppy', year: 1985, source: 'c64/tmp', note: 'The legendary resident 6510 macro assembler used by C64 coders.' },
    { id: 'c64-sid-wizard', name: 'SID-Wizard Tracker', exhibits: ['c64'], category: 'Creativity', kind: 'Floppy', year: 1988, source: 'c64/sid-wizard', note: 'Compose authentic 3-voice 6581/8580 SID chiptunes natively on the C64.' },
    { id: 'c64-last-ninja', name: 'The Last Ninja', exhibits: ['c64'], category: 'Game', kind: 'Floppy', year: 1987, source: 'c64/last-ninja', joystick: { port: 2 }, note: 'System 3’s isometric martial-arts classic with Ben Daglish & Anthony Lees’s SID score.' },
    { id: 'c64-impossible-mission', name: 'Impossible Mission', exhibits: ['c64'], category: 'Game', kind: 'Floppy', year: 1984, source: 'c64/impossible-mission', joystick: { port: 2 }, note: '“Another visitor. Stay a while—stay forever!” Digitized speech & fluid rotoscoped animation.' },
    { id: 'c64-turrican2', name: 'Turrican II: The Final Fight', exhibits: ['c64'], category: 'Game', kind: 'Floppy', year: 1991, source: 'c64/turrican2', joystick: { port: 2 }, note: 'Manfred Trenz’s technical marvel of C64 run-and-gun action.' },
    { id: 'c64-boulder-dash', name: 'Boulder Dash', exhibits: ['c64'], category: 'Game', kind: 'Floppy', year: 1984, source: 'c64/boulder-dash', joystick: { port: 2 }, note: 'Collect diamonds and dodge falling boulders in Rockford’s caves.' },
    { id: 'c64-maniac-mansion', name: 'Maniac Mansion', exhibits: ['c64'], category: 'Game', kind: 'Floppy', year: 1987, source: 'c64/maniac-mansion', joystick: { port: 2 }, note: 'Lucasfilm Games’ debut SCUMM point-and-click adventure—built originally on the C64.' },
    { id: 'c64-bruce-lee', name: 'Bruce Lee', exhibits: ['c64'], category: 'Game', kind: 'Floppy', year: 1984, source: 'c64/bruce-lee', joystick: { port: 2 }, note: 'Datasoft’s timeless 1- or 2-player martial arts platformer.' },
    { id: 'c64-ik-plus', name: 'International Karate+ (IK+)', exhibits: ['c64'], category: 'Game', kind: 'Floppy', year: 1987, source: 'c64/ik-plus', joystick: { port: 2 }, note: 'Archer Maclean’s 3-way karate fighter with Rob Hubbard’s iconic SID track.' },
    { id: 'c64-wizball', name: 'Wizball', exhibits: ['c64'], category: 'Game', kind: 'Floppy', year: 1987, source: 'c64/wizball', joystick: { port: 2 }, note: 'Sensible Software & Martin Galway’s color-restoring psychedelic masterpiece.' },
    { id: 'c64-paradroid', name: 'Paradroid', exhibits: ['c64'], category: 'Game', kind: 'Floppy', year: 1985, source: 'c64/paradroid', joystick: { port: 2 }, note: 'Andrew Braybrook’s top-down sci-fi droid-takeover classic.' },
    { id: 'c64-mule', name: 'M.U.L.E.', exhibits: ['c64'], category: 'Game', kind: 'Floppy', year: 1983, source: 'c64/mule', joystick: { port: 1 }, note: 'Dani Bunten’s multiplayer economic strategy masterpiece.' },
    { id: 'c64-edge-of-disgrace', name: 'Edge of Disgrace (Booze Design)', exhibits: ['c64'], category: 'Demo', kind: 'Floppy', year: 1990, source: 'c64/edge-of-disgrace', note: 'Hall-of-fame C64 demoscene production pushing VIC-II and SID to their limits.' },

    // --- ZX Spectrum 48K / 128K / +3 ---
    { id: 'zx-tasword', name: 'Tasword Two / +3', exhibits: ['zx-spectrum-48', 'zx-spectrum-128'], category: 'Productivity', kind: 'Cassette', year: 1983, source: 'zx/tasword', note: '64-column word processor squeezing double-width text onto the Spectrum screen.' },
    { id: 'zx-art-studio', name: 'OCP Art Studio', exhibits: ['zx-spectrum-48', 'zx-spectrum-128'], category: 'Creativity', kind: 'Cassette', year: 1985, source: 'zx/art-studio', note: 'Windowed pixel-art suite used by countless 1980s British game artists.' },
    { id: 'zx-devpac', name: 'HiSoft Devpac (GENS/MONS)', exhibits: ['zx-spectrum-48', 'zx-spectrum-128'], category: 'Programming', kind: 'Cassette', year: 1984, source: 'zx/devpac', note: 'The Z80 assembler and disassembler behind dozens of UK hits.' },
    { id: 'zx-quill', name: 'The Quill Adventure System', exhibits: ['zx-spectrum-48', 'zx-spectrum-128'], category: 'Creativity', kind: 'Cassette', year: 1983, source: 'zx/quill', note: 'Gilsoft’s text-adventure authoring tool.' },
    { id: 'zx-manic-miner', name: 'Manic Miner', exhibits: ['zx-spectrum-48', 'zx-spectrum-128'], category: 'Game', kind: 'Cassette', year: 1983, source: 'zx/manic-miner', joystick: { mode: 'kempston' }, note: 'Matthew Smith’s 20-cavern surreal platformer with in-game beeper music.' },
    { id: 'zx-jet-set-willy', name: 'Jet Set Willy', exhibits: ['zx-spectrum-48', 'zx-spectrum-128'], category: 'Game', kind: 'Cassette', year: 1984, source: 'zx/jet-set-willy', joystick: { mode: 'kempston' }, note: 'Explore 60 eccentric mansion rooms to tidy up after the party.' },
    { id: 'zx-knight-lore', name: 'Knight Lore', exhibits: ['zx-spectrum-48', 'zx-spectrum-128'], category: 'Game', kind: 'Cassette', year: 1984, source: 'zx/knight-lore', joystick: { mode: 'kempston' }, note: 'Ultimate Play the Game’s revolutionary Filmation 3D isometric adventure.' },
    { id: 'zx-head-over-heels', name: 'Head Over Heels', exhibits: ['zx-spectrum-48', 'zx-spectrum-128'], category: 'Game', kind: 'Cassette', year: 1987, source: 'zx/head-over-heels', joystick: { mode: 'kempston' }, note: 'Jon Ritman & Bernie Drummond’s dual-character isometric masterpiece.' },
    { id: 'zx-skool-daze', name: 'Skool Daze', exhibits: ['zx-spectrum-48', 'zx-spectrum-128'], category: 'Game', kind: 'Cassette', year: 1984, source: 'zx/skool-daze', joystick: { mode: 'kempston' }, note: 'Living sandbox school simulation years ahead of its time.' },
    { id: 'zx-lords-of-midnight', name: 'The Lords of Midnight', exhibits: ['zx-spectrum-48', 'zx-spectrum-128'], category: 'Game', kind: 'Cassette', year: 1984, source: 'zx/lords-of-midnight', note: 'Mike Singleton’s sweeping first-person fantasy strategy epic.' },
    { id: 'zx-chaos', name: 'Chaos: The Battle of Wizards', exhibits: ['zx-spectrum-48', 'zx-spectrum-128'], category: 'Game', kind: 'Cassette', year: 1985, source: 'zx/chaos', note: 'Julian Gollop’s addictive turn-based wizard tactics game.' },
    { id: 'zx-r-type', name: 'R-Type (ZX Spectrum)', exhibits: ['zx-spectrum-48', 'zx-spectrum-128'], category: 'Game', kind: 'Cassette', year: 1988, source: 'zx/r-type', joystick: { mode: 'kempston' }, note: 'Bob Pape’s astonishing single-handed Spectrum conversion of the arcade legend.' },
    { id: 'zx-target-renegade', name: 'Target: Renegade (128K)', exhibits: ['zx-spectrum-128'], category: 'Game', kind: 'Floppy', year: 1988, source: 'zx/target-renegade', joystick: { mode: 'kempston' }, note: 'Co-op street brawler showcasing 128K AY-3-8912 music.' },
    { id: 'zx-cpm-plus3', name: 'CP/M Plus (+3 Disk)', exhibits: ['zx-spectrum-128'], category: 'Productivity', kind: 'Floppy', year: 1987, source: 'zx/cpm-plus3', note: 'Run Digital Research CP/M Plus natively on the Spectrum +3 3-inch drive.' },

    // --- Dragon 32 ---
    { id: 'dragon-os9', name: 'OS-9 Level 1 (6809)', exhibits: ['dragon32'], category: 'Productivity', kind: 'Floppy', year: 1983, source: 'dragon32/os9', note: 'Real-time multitasking Unix-like OS for the Motorola 6809.' },
    { id: 'dragon-cuthbert', name: 'Cuthbert Goes Walkabout', exhibits: ['dragon32'], category: 'Game', kind: 'Cassette', year: 1983, source: 'dragon32/cuthbert', note: 'Microdeal’s signature Welsh mascot arcade platformer.' },
    { id: 'dragon-chuckie-egg', name: 'Chuckie Egg (Dragon)', exhibits: ['dragon32'], category: 'Game', kind: 'Cassette', year: 1984, source: 'dragon32/chuckie-egg', note: 'Silky-smooth 6809 port of the UK platform hit.' },
    { id: 'dragon-downland', name: 'Downland', exhibits: ['dragon32'], category: 'Game', kind: 'Cartridge', year: 1983, source: 'dragon32/downland', note: 'Challenging cave-jumping classic for 6809 machines.' },

    // --- Apple IIe ---
    { id: 'a2-visicalc', name: 'VisiCalc (1979)', exhibits: ['apple2e'], category: 'Productivity', kind: 'Floppy', year: 1979, source: 'apple2/visicalc', note: 'Dan Bricklin & Bob Frankston’s killer app that made the Apple II a business phenomenon.' },
    { id: 'a2-appleworks', name: 'AppleWorks 2.0', exhibits: ['apple2e'], category: 'Productivity', kind: 'Floppy', year: 1986, source: 'apple2/appleworks', note: 'Integrated word processor, spreadsheet, and database suite.' },
    { id: 'a2-print-shop', name: 'The Print Shop', exhibits: ['apple2e'], category: 'Creativity', kind: 'Floppy', year: 1984, source: 'apple2/print-shop', note: 'Brøderbund’s iconic banner, sign, and greeting-card studio.' },
    { id: 'a2-merlin', name: 'Merlin 8 Assembler', exhibits: ['apple2e'], category: 'Programming', kind: 'Floppy', year: 1984, source: 'apple2/merlin', note: 'The 6502 assembler used to write Prince of Persia and countless Apple II titles.' },
    { id: 'a2-oregon-trail', name: 'The Oregon Trail (1985)', exhibits: ['apple2e'], category: 'Game', kind: 'Floppy', year: 1985, source: 'apple2/oregon-trail', note: 'MECC’s unforgettable pioneer survival classic.' },
    { id: 'a2-prince-of-persia', name: 'Prince of Persia (1989)', exhibits: ['apple2e'], category: 'Game', kind: 'Floppy', year: 1989, source: 'apple2/prince-of-persia', note: 'Jordan Mechner’s rotoscoped cinematic platforming breakthrough—written on Apple II.' },
    { id: 'a2-lode-runner', name: 'Lode Runner', exhibits: ['apple2e'], category: 'Game', kind: 'Floppy', year: 1983, source: 'apple2/lode-runner', note: '150 puzzle-action levels plus the iconic built-in level editor.' },
    { id: 'a2-karateka', name: 'Karateka', exhibits: ['apple2e'], category: 'Game', kind: 'Floppy', year: 1984, source: 'apple2/karateka', note: 'Cinematic side-scrolling martial-arts adventure.' },
    { id: 'a2-ultima4', name: 'Ultima IV: Quest of the Avatar', exhibits: ['apple2e'], category: 'Game', kind: 'Floppy', year: 1985, source: 'apple2/ultima4', note: 'Richard Garriott’s landmark RPG built around the Eight Virtues.' },
    { id: 'a2-zork1', name: 'Zork I: The Great Underground Empire', exhibits: ['apple2e'], category: 'Game', kind: 'Floppy', year: 1980, source: 'apple2/zork1', note: 'Infocom’s legendary interactive fiction.' },

    // --- Atari 800XL ---
    { id: 'a8-atariwriter', name: 'AtariWriter', exhibits: ['atari-800xl'], category: 'Productivity', kind: 'Cartridge', year: 1983, source: 'atari800/atariwriter', note: 'Atari’s crisp, instantaneous ROM word processor.' },
    { id: 'a8-action', name: 'OSS Action! Language', exhibits: ['atari-800xl'], category: 'Programming', kind: 'Cartridge', year: 1983, source: 'atari800/action', note: 'Blazing-fast structured 6502 compiled language in a cartridge.' },
    { id: 'a8-mac65', name: 'OSS MAC/65 Assembler', exhibits: ['atari-800xl'], category: 'Programming', kind: 'Cartridge', year: 1984, source: 'atari800/mac65', note: 'Premier 6502 macro assembler for the Atari 8-bit line.' },
    { id: 'a8-star-raiders', name: 'Star Raiders', exhibits: ['atari-800xl'], category: 'Game', kind: 'Cartridge', year: 1979, source: 'atari800/star-raiders', joystick: { port: 1 }, note: 'Doug Neubauer’s revolutionary first-person 3D space combat sim.' },
    { id: 'a8-donkey-kong', name: 'Donkey Kong (Atari 8-Bit)', exhibits: ['atari-800xl'], category: 'Game', kind: 'Cartridge', year: 1983, source: 'atari800/donkey-kong', joystick: { port: 1 }, note: 'Landon Dyer’s celebrated arcade-faithful 4-screen cartridge conversion.' },
    { id: 'a8-centipede', name: 'Centipede (Atari 8-Bit)', exhibits: ['atari-800xl'], category: 'Game', kind: 'Cartridge', year: 1982, source: 'atari800/centipede', joystick: { port: 1 }, note: 'Fast mushroom-field arcade shooter with crisp ANTIC/GTIA color.' },
    { id: 'a8-rescue-fractalus', name: 'Rescue on Fractalus!', exhibits: ['atari-800xl'], category: 'Game', kind: 'Floppy', year: 1984, source: 'atari800/fractalus', joystick: { port: 1 }, note: 'Lucasfilm Games’ real-time fractal mountain terrain engine.' },
    { id: 'a8-ballblazer', name: 'Ballblazer', exhibits: ['atari-800xl'], category: 'Game', kind: 'Floppy', year: 1984, source: 'atari800/ballblazer', joystick: { port: 1 }, note: 'High-speed 3D checkerboard hover-sport with procedural jazz POKEY music.' },
    { id: 'a8-montezuma', name: "Montezuma's Revenge", exhibits: ['atari-800xl'], category: 'Game', kind: 'Floppy', year: 1984, source: 'atari800/montezuma', joystick: { port: 1 }, note: 'Robert Jaeger’s iconic Aztec pyramid exploration platformer.' },
    { id: 'a8-alley-cat', name: 'Alley Cat', exhibits: ['atari-800xl'], category: 'Game', kind: 'Floppy', year: 1983, source: 'atari800/alley-cat', joystick: { port: 1 }, note: 'Bill Williams’s charming multi-minigame feline caper.' },
    { id: 'a8-dropzone', name: 'Dropzone', exhibits: ['atari-800xl'], category: 'Game', kind: 'Floppy', year: 1984, source: 'atari800/dropzone', joystick: { port: 1 }, note: 'Archer Maclean’s blisteringly fast Defender homage on Io.' },

    // --- MSX1 & MSX2 ---
    { id: 'msx-dos', name: 'MSX-DOS / MSX-DOS 2', exhibits: ['msx1', 'msx2'], category: 'Productivity', kind: 'Floppy', year: 1984, source: 'msx/msxdos', note: 'CP/M- and FAT12-compatible disk OS for MSX with Turbo Pascal and assembly tools.' },
    { id: 'msx-graphsaurus', name: 'Graph Saurus 2', exhibits: ['msx2'], category: 'Creativity', kind: 'Floppy', year: 1987, source: 'msx/graphsaurus', note: 'Bit2’s powerhouse V9938 256-color pixel-art paint program.' },
    { id: 'msx-moonblaster', name: 'MoonBlaster FM Tracker', exhibits: ['msx2'], category: 'Creativity', kind: 'Floppy', year: 1990, source: 'msx/moonblaster', note: 'European MSX2 demoscene tracker for FM-PAC & MSX-Audio.' },
    { id: 'msx-knightmare', name: 'Knightmare (Majou Densetsu)', exhibits: ['msx1', 'msx2'], category: 'Game', kind: 'Cartridge', year: 1986, source: 'msx/knightmare', note: 'Konami’s beloved vertical fantasy shooter—massive hit in Brazil & Europe.' },
    { id: 'msx-nemesis', name: 'Nemesis (Gradius)', exhibits: ['msx1', 'msx2'], category: 'Game', kind: 'Cartridge', year: 1986, source: 'msx/nemesis', note: 'Konami’s iconic side-scrolling space shooter.' },
    { id: 'msx-antarctic', name: 'Antarctic Adventure', exhibits: ['msx1', 'msx2'], category: 'Game', kind: 'Cartridge', year: 1983, source: 'msx/antarctic-adventure', note: 'Konami’s joyful pseudo-3D penguin race across Antarctica.' },
    { id: 'msx-kings-valley', name: "King's Valley", exhibits: ['msx1', 'msx2'], category: 'Game', kind: 'Cartridge', year: 1985, source: 'msx/kings-valley', note: 'Pyramid puzzle-platformer with pickaxes and spinning knives.' },
    { id: 'msx-goonies', name: 'The Goonies (MSX)', exhibits: ['msx1', 'msx2'], category: 'Game', kind: 'Cartridge', year: 1986, source: 'msx/goonies', note: 'Konami’s unforgettable MSX-exclusive action-adventure.' },
    { id: 'msx-road-fighter', name: 'Road Fighter', exhibits: ['msx1', 'msx2'], category: 'Game', kind: 'Cartridge', year: 1985, source: 'msx/road-fighter', note: 'Konami’s razor-sharp top-down arcade highway racer.' },
    { id: 'msx-galaga', name: 'Galaga (MSX)', exhibits: ['msx1', 'msx2'], category: 'Game', kind: 'Cartridge', year: 1984, source: 'msx/galaga', note: 'Namco’s crisp MSX ROM cartridge conversion of the arcade legend.' },
    { id: 'msx-penguin-adventure', name: 'Penguin Adventure (Yume Tairiku)', exhibits: ['msx1', 'msx2'], category: 'Game', kind: 'Cartridge', year: 1986, source: 'msx/penguin-adventure', note: 'Konami’s expanded Antarctic sequel — Hideo Kojima’s very first credited game.' },
    { id: 'msx2-metal-gear', name: 'Metal Gear (1987 Original)', exhibits: ['msx2'], category: 'Game', kind: 'Cartridge', year: 1987, source: 'msx/metal-gear', note: 'Hideo Kojima’s original stealth-action classic created for MSX2.' },
    { id: 'msx2-metal-gear-2', name: 'Metal Gear 2: Solid Snake', exhibits: ['msx2'], category: 'Game', kind: 'Cartridge', year: 1990, source: 'msx/metal-gear-2', note: 'Pinnacle of 8-bit narrative stealth with SCC+ audio.' },
    { id: 'msx2-vampire-killer', name: 'Vampire Killer (Castlevania)', exhibits: ['msx2'], category: 'Game', kind: 'Cartridge', year: 1986, source: 'msx/vampire-killer', note: 'Exploration-driven companion release to NES Castlevania.' },
    { id: 'msx2-space-manbow', name: 'Space Manbow', exhibits: ['msx2'], category: 'Game', kind: 'Cartridge', year: 1989, source: 'msx/space-manbow', note: 'Silky-smooth scrolling Konami SCC shoot-’em-up.' },
    { id: 'msx2-aleste', name: 'Aleste', exhibits: ['msx2'], category: 'Game', kind: 'Floppy', year: 1988, source: 'msx/aleste', note: 'Compile’s blistering vertical shooter on MSX2.' },

    // --- Commodore Plus/4 ---
    { id: 'plus4-jack-attack', name: 'Jack Attack', exhibits: ['plus4'], category: 'Game', kind: 'Cartridge', year: 1984, source: 'plus4/jack-attack', note: 'Crisp arcade block-squashing action showcasing the 121-color TED palette.' },
    { id: 'plus4-icicle-works', name: 'Icicle Works', exhibits: ['plus4'], category: 'Game', kind: 'Cassette', year: 1985, source: 'plus4/icicle-works', note: 'Classic Plus/4 Boulder Dash-inspired winter puzzle action.' },
    { id: 'plus4-mercenary', name: 'Mercenary: Escape from Targ', exhibits: ['plus4'], category: 'Game', kind: 'Cassette', year: 1986, source: 'plus4/mercenary', note: 'Novagen’s remarkable 3D wireframe open-world sci-fi adventure.' },
    { id: 'plus4-kikstart', name: 'Kikstart', exhibits: ['plus4'], category: 'Game', kind: 'Cassette', year: 1985, source: 'plus4/kikstart', note: 'Mastertronic’s beloved split-screen stunt-bike racer.' },

    // --- Oric Atmos ---
    { id: 'oric-sedoric', name: 'Sedoric 3.0 DOS', exhibits: ['oric-atmos'], category: 'Productivity', kind: 'Floppy', year: 1985, source: 'oric/sedoric', note: 'French-developed Microdisc operating system for Oric Atmos.' },
    { id: 'oric-defence-force', name: 'Defence Force', exhibits: ['oric-atmos'], category: 'Game', kind: 'Cassette', year: 1983, source: 'oric/defence-force', note: 'Fast Defender-style horizontal shooter showcasing Oric Atmos speed.' },
    { id: 'oric-xenon1', name: 'Xenon 1', exhibits: ['oric-atmos'], category: 'Game', kind: 'Cassette', year: 1983, source: 'oric/xenon1', note: 'IJK Software’s signature space shoot-’em-up.' },
    { id: 'oric-aigle-dor', name: "L'Aigle d'Or", exhibits: ['oric-atmos'], category: 'Game', kind: 'Cassette', year: 1984, source: 'oric/aigle-dor', note: 'Loriciels’ celebrated French isometric castle adventure.' },

    // --- Amstrad CPC 464 & 6128 ---
    { id: 'cpc-cpm', name: 'CP/M Plus (Amstrad 6128)', exhibits: ['cpc-6128'], category: 'Productivity', kind: 'Floppy', year: 1985, source: 'cpc/cpm-plus', note: 'Digital Research CP/M 3.0 with 80-column Mode 2 text and Dr. Logo.' },
    { id: 'cpc-protext', name: 'Arnor Protext', exhibits: ['cpc-6128'], category: 'Productivity', kind: 'Floppy', year: 1986, source: 'cpc/protext', note: 'Acclaimed British word processor for the Amstrad CPC.' },
    { id: 'cpc-maxam', name: 'Arnor Maxam Z80 Assembler', exhibits: ['cpc-464', 'cpc-6128'], category: 'Programming', kind: 'Floppy', year: 1986, source: 'cpc/maxam', note: 'Fast resident Z80 assembler and debugger.' },
    { id: 'cpc-abadia', name: 'La Abadía del Crimen', exhibits: ['cpc-464', 'cpc-6128'], category: 'Game', kind: 'Floppy', year: 1987, source: 'cpc/abadia', note: 'Opera Soft’s legendary Spanish isometric abbey mystery—widely hailed as the zenith of Spanish 8-bit gaming.' },
    { id: 'cpc-sorcery', name: 'Sorcery+', exhibits: ['cpc-464', 'cpc-6128'], category: 'Game', kind: 'Floppy', year: 1985, source: 'cpc/sorcery-plus', note: 'Virgin Games’ lush colorful Mode 0 wizard adventure.' },
    { id: 'cpc-gryzor', name: 'Gryzor (Contra)', exhibits: ['cpc-464', 'cpc-6128'], category: 'Game', kind: 'Floppy', year: 1987, source: 'cpc/gryzor', note: 'Ocean’s acclaimed, vibrant CPC conversion of Konami’s Contra.' },
    { id: 'cpc-roland-ropes', name: 'Roland on the Ropes', exhibits: ['cpc-464', 'cpc-6128'], category: 'Cassette', kind: 'Cassette', year: 1984, source: 'cpc/roland-ropes', note: 'Amsoft’s iconic launch-era mascot platformer.' },
    { id: 'cpc-harrier-attack', name: 'Harrier Attack', exhibits: ['cpc-464', 'cpc-6128'], category: 'Game', kind: 'Cassette', year: 1984, source: 'cpc/harrier-attack', note: 'Durell’s crisp launch classic included with millions of CPC 464s.' },
    { id: 'cpc-fruity-frank', name: 'Fruity Frank', exhibits: ['cpc-464', 'cpc-6128'], category: 'Game', kind: 'Cassette', year: 1984, source: 'cpc/fruity-frank', note: 'Kuma’s colorful Mr. Do!-inspired arcade gem.' },
    { id: 'cpc-barbarian', name: 'Barbarian: The Ultimate Warrior', exhibits: ['cpc-464', 'cpc-6128'], category: 'Game', kind: 'Floppy', year: 1987, source: 'cpc/barbarian', note: 'Palace Software’s famed sword-dueling fighter.' },

    // --- Commodore 128 ---
    { id: 'c128-cpm3', name: 'Commodore 128 CP/M 3.0 Plus', exhibits: ['c128'], category: 'Productivity', kind: 'Floppy', year: 1985, source: 'c128/cpm3', note: 'Boot the C128’s real Z80 CPU into 80-column CP/M 3.0 with WordStar & Turbo Pascal.' },
    { id: 'c128-geos128', name: 'GEOS 128 2.0 (80-Column)', exhibits: ['c128'], category: 'Productivity', kind: 'Floppy', year: 1988, source: 'c128/geos128', note: 'High-resolution 640×200 VDC desktop environment for the C128.' },
    { id: 'c128-last-v8', name: 'The Last V8 (128 Mode)', exhibits: ['c128'], category: 'Game', kind: 'Floppy', year: 1985, source: 'c128/last-v8', joystick: { port: 2 }, note: 'Mastertronic’s post-apocalyptic racer with Rob Hubbard SID audio and extra C128 stages.' },
    { id: 'c128-ultima5', name: 'Ultima V (C128 Music)', exhibits: ['c128'], category: 'Game', kind: 'Floppy', year: 1988, source: 'c128/ultima5', note: 'Origin’s RPG enhanced with full SID soundtrack exclusive to C128 RAM.' },
];

export function softwareFor(exhibit, titles = software) {
    return titles.filter(item => item.exhibits.includes(exhibit.id));
}

export function normalizeSoftwareCategory(item) {
    return item.category === 'Cassette' ? 'Game' : (item.category || 'Software');
}
