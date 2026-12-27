// Internationalization (EN & PT-BR) + 1980s Brazilian Clone Era ("Reserva de Mercado") catalog layer.
// URL slugs & anchors remain 100% identical across languages so links align 1:1.

import { escapeHtml } from './utils/html.js';

const LANG_STORAGE_KEY = 'infinite-8bit-lang';

export const SUPPORTED_LANGS = ['en', 'pt-BR'];

export function normalizeLang(raw) {
    if (!raw) return 'en';
    const low = String(raw).toLowerCase();
    if (low.startsWith('pt')) return 'pt-BR';
    return 'en';
}

export function getLang() {
    try {
        if (typeof window !== 'undefined') {
            const qs = new URLSearchParams(window.location.search).get('lang');
            if (qs) {
                const norm = normalizeLang(qs);
                try { localStorage.setItem(LANG_STORAGE_KEY, norm); } catch { /* ignore */ }
                return norm;
            }
        }
        if (typeof localStorage !== 'undefined') {
            const saved = localStorage.getItem(LANG_STORAGE_KEY);
            if (saved) return normalizeLang(saved);
        }
        if (typeof navigator !== 'undefined' && navigator.language) {
            return normalizeLang(navigator.language);
        }
    } catch { /* ignore */ }
    return 'en';
}

export function setLang(lang) {
    const norm = normalizeLang(lang);
    try {
        if (typeof localStorage !== 'undefined') {
            localStorage.setItem(LANG_STORAGE_KEY, norm);
        }
        if (typeof document !== 'undefined') {
            document.documentElement.lang = norm;
        }
    } catch { /* ignore */ }
    return norm;
}

// Per-machine Brazilian 1980s historical overlay (PT-BR ONLY).
// - Cloned machines: display Brazilian clone name as main title, Brazilian 3D model, Brazilian exploded studio art,
//   and explicit lineage explaining the original machine they cloned.
// - Non-cloned machines: retain original name/model/art and explicitly note in PT-BR that they were never
//   commercially available in Brazil during the 1980s Reserva de Mercado.
export const BR_MACHINE_OVERRIDES = {
    'trs80-m3': {
        isClone: true,
        name: 'Prológica CP-500',
        originalName: 'Tandy TRS-80 Model III',
        manufacturer: 'Prológica (São Paulo, Brasil · 1982)',
        region: 'Brasil (Clone do TRS-80 Model III)',
        machine: 'Zilog Z80 · 48 KB (128 KB M80 / CP/M) · CRT Monocromático',
        internalsSrc: '/assets/internals/br/trs80-m3.webp',
        description: 'O lendário micro pessoal e profissional da Prológica, ícone dos escritórios, escolas e residências brasileiras nos anos 80, com gabinete em dois tons, dois drives de 5¼" e suporte opcional a CP/M.',
        cloneHistory: 'Fabricado em São Paulo pela Prológica a partir de 1982, o CP-500 foi o clone brasileiro mais famoso do Tandy TRS-80 Model III (1980). Rodava DOS 500 (equivalente ao TRSDOS/LDOS) e ganhou o módulo CP-500/M80 (e a evolução CP-500 Turbo / Model 4) para rodar CP/M em 80 colunas — presente aqui na aba Placas de Expansão e no disco CP/M Plus 3.0.',
    },
    zx81: {
        isClone: true,
        name: 'Microdigital TK82-C / TK85',
        originalName: 'Sinclair ZX81',
        manufacturer: 'Microdigital Eletrônica (São Paulo, Brasil · 1982–1983)',
        region: 'Brasil (Clone do Sinclair ZX81)',
        machine: 'Zilog Z80A · 16 KB RAM na Placa · Teclado de Borracha · P&B',
        internalsSrc: '/assets/internals/br/zx81.webp',
        description: 'A porta de entrada de toda uma geração de programadores brasileiros: o TK85 trouxe o hardware do ZX81 com 16 KB integrados, porta de joystick e um gabinete estiloso com teclas de borracha.',
        cloneHistory: 'Lançados em São Paulo pela Microdigital Eletrônica, o TK82-C (1982) e o revolucionário TK85 (1983) eram clones brasileiros do britânico Sinclair ZX81 (1981). Enquanto o ZX81 original vinha com apenas 1 KB e teclado de membrana plano, o TK85 já trazia 16 KB de RAM internos, saída de joystick e o icônico gabinete preto com faixa diagonal vermelha/laranja/amarela e teclas de borracha inspiradas no ZX Spectrum.',
    },
    'zx-spectrum-48': {
        isClone: true,
        name: 'Microdigital TK90X',
        originalName: 'Sinclair ZX Spectrum 48K',
        manufacturer: 'Microdigital Eletrônica (São Paulo, Brasil · 1985)',
        region: 'Brasil (Clone do Sinclair ZX Spectrum 48K)',
        machine: 'Zilog Z80A · 48 KB · Teclas de Borracha · Vídeo PAL-M · Joystick',
        internalsSrc: '/assets/internals/br/zx-spectrum-48.webp',
        description: 'Um dos micros mais amados da história do Brasil: compacto, preto fosco com detalhes em prata e vermelho, teclado de borracha, cores PAL-M e milhares de jogos em fita K7.',
        cloneHistory: 'Lançado em 1985 pela Microdigital Eletrônica em São Paulo, o TK90X era o clone brasileiro do Sinclair ZX Spectrum 48K (1982). A engenharia nacional adaptou o vídeo para o padrão PAL-M brasileiro, incorporou interface de joystick na própria placa (sem exigir adaptador externo) e adicionou caracteres acentuados do português na ROM (UDG).',
    },
    apple2e: {
        isClone: true,
        name: 'Unitron AP II / Microdigital TK2000 II',
        originalName: 'Apple II / Apple IIe',
        manufacturer: 'Unitron & Microdigital (Brasil · 1982–1986)',
        region: 'Brasil (Clones da linha Apple II / IIe)',
        machine: '6502 · 128 KB (TK3000 //e) · Mockingboard · Dois Drives 5¼"',
        internalsSrc: '/assets/internals/br/apple2e.webp',
        description: 'Os grandes representantes da arquitetura Apple II na Reserva de Mercado brasileira — do clássico Unitron AP II aos compactos Microdigital TK2000 II e TK3000 //e com monitor de fósforo verde.',
        cloneHistory: 'Como a Apple não atuava oficialmente no Brasil durante a Reserva de Mercado, empresas nacionais criaram um próspero ecossistema de clones do Apple II e Apple IIe: o Unitron AP II (1982) popularizou o formato clássico com slots de expansão, seguido pelo Microdigital TK2000 II (1984) e pelo TK3000 //e (1986), clone direto do Apple IIe com 128 KB e 80 colunas.',
    },
    coco2: {
        isClone: true,
        name: 'Prológica CP-400 Color',
        originalName: 'Tandy TRS-80 Color Computer 2 (CoCo 2)',
        manufacturer: 'Prológica (São Paulo, Brasil · 1984)',
        region: 'Brasil (Clone do TRS-80 Color Computer 2)',
        machine: 'Motorola 6809E · 64 KB · Color BASIC · RS-DOS · PAL-M',
        internalsSrc: '/assets/internals/br/coco2.webp',
        description: 'O lendário micro doméstico colorido da Prológica com gabinete cinza-grafite futurista, barra prateada com listras RGB, cartuchos instantâneos e clássicos nacionais como Donkey Monkey da Engesoft.',
        cloneHistory: 'Lançado em 1984 pela Prológica (e atualizado em 1985 como CP-400 Color II com teclado profissional), o CP-400 Color era o clone brasileiro do norte-americano Tandy TRS-80 Color Computer 2 (CoCo 2). Equipado com o poderoso processador Motorola 6809E e vídeo PAL-M, gerou uma enorme cena de software nacional com produtoras como Engesoft, Microsistemas e Prologica.',
    },
    msx1: {
        isClone: true,
        name: 'Gradiente Expert XP-800',
        originalName: 'MSX (MSX1)',
        manufacturer: 'Gradiente Eletrônica (Manaus, Brasil · 1985)',
        region: 'Brasil (Padrão MSX1 — Expert & HotBit)',
        machine: 'Z80A · 512 KB Mapper · Som SCC · Drive 3½" · Teclado Destacável',
        internalsSrc: '/assets/internals/br/msx1.webp',
        description: 'O sonho de consumo dos anos 80 no Brasil: gabinete modular preto-grafite com dois slots de cartucho e o inconfundível teclado profissional destacável, rivalizando com o Sharp HotBit HB-8000.',
        cloneHistory: 'Lançado em 1985 pela Gradiente na Zona Franca de Manaus, o Expert XP-800 (ao lado do concorrente Sharp HotBit HB-8000) trouxe oficialmente o padrão japonês MSX1 ao Brasil com vídeo PAL-M e layout brasileiro. Seu design modular de duas peças com teclado destacável conquistou gerações de jogadores e programadores com clássicos da Konami e produções nacionais.',
    },
    msx2: {
        isClone: true,
        name: 'Gradiente Expert DD Plus / MSX2',
        originalName: 'MSX2',
        manufacturer: 'Gradiente & Kits Brasileiros ACVS / CIEL / DDX (1989)',
        region: 'Brasil (MSX2 Nacional & Kits de Upgrade)',
        machine: 'MSX2+ · V9938 · 4 MB RAM · FM-PAC + SCC-I · Drive 3½" Integrado',
        internalsSrc: '/assets/internals/br/msx2.webp',
        description: 'A evolução máxima do MSX no Brasil: o Expert DD Plus com drive de disquete 3½" integrado, elevado ao padrão MSX2 (V9938) pelos lendários kits de hardware brasileiros da ACVS, CIEL e DDX.',
        cloneHistory: 'Enquanto o Japão recebia o MSX2 (1985) com o chip gráfico Yamaha V9938, no Brasil a Gradiente lançou o Expert Plus e o Expert DD Plus (com drive 3½" embutido) e a comunidade brasileira desenvolveu kits completos de transformação MSX2 / MSX2+ (ACVS, CIEL, DDX, Ademir Carchano) para rodar joias como Metal Gear, Vampire Killer e SD Snatcher.',
    },
    'zx-spectrum-128': {
        isClone: true,
        name: 'Microdigital TK95',
        originalName: 'Sinclair ZX Spectrum 128K / +3',
        manufacturer: 'Microdigital Eletrônica (São Paulo, Brasil · 1986)',
        region: 'Brasil (Evolução do TK90X / Família ZX Spectrum)',
        machine: 'Z80A · 128 KB (+3) · Teclado Profissional · TurboSound · Drive 3"',
        internalsSrc: '/assets/internals/br/zx-spectrum-128.webp',
        description: 'A evolução brasileira do TK90X com teclado profissional de curso completo e gabinete cinza-escuro moderno — aqui equipado com 128 KB, som AY e drive +3 para toda a biblioteca avançada do Spectrum.',
        cloneHistory: 'Lançado em 1986 pela Microdigital como sucessor do TK90X, o TK95 manteve compatibilidade com a linha Sinclair ZX Spectrum enquanto substituía o teclado de borracha por teclas mecânicas profissionais num gabinete inspirado no Commodore Plus/4. Neste acervo, o hardware emulado também oferece o modo Spectrum 128K/+3 (com chip de som AY-3-8912 e disquete 3") para explorar todo o ápice da família Spectrum.',
    },

    // --- Máquinas NUNCA clonadas nem vendidas oficialmente no Brasil nos anos 80 ---
    'pet-4032': {
        isClone: false,
        region: 'América do Norte / Europa (Ausente no Brasil)',
        description: 'Um dos pioneiros da Trindade de 1977 que inaugurou a computação pessoal, com gabinete metálico monobloco, CRT de fósforo verde e o icônico teclado gráfico PETSCII.',
        notAvailableBr: 'Este computador nunca foi fabricado, clonado nem vendido oficialmente no Brasil durante os anos 80. A política de Reserva de Mercado (SEI / Lei de Informática) restringiu importações antes da popularização da linha Commodore no país.',
    },
    vic20: {
        isClone: false,
        region: 'Global (Ausente no Brasil)',
        description: 'O primeiro computador doméstico a ultrapassar 1 milhão de unidades vendidas no mundo, famoso pelos pixels coloridos e cartuchos de arcade.',
        notAvailableBr: 'O Commodore VIC-20 nunca foi comercializado oficialmente nem ganhou clones no Brasil nos anos 80. As raríssimas unidades vistas no país chegaram apenas por importação independente.',
    },
    'bbc-b': {
        isClone: false,
        region: 'Reino Unido (Ausente no Brasil)',
        description: 'Desenvolvido pela Acorn para o projeto de alfabetização digital da BBC britânica. Célebre pelo BBC BASIC ultrarrápido, teclas de função vermelhas e por ser o berço do clássico Elite.',
        notAvailableBr: 'O BBC Micro Model B nunca esteve disponível no Brasil. Foi um projeto educacional voltado ao Reino Unido que não recebeu distribuição oficial nem clones nacionais durante a Reserva de Mercado.',
    },
    c64: {
        isClone: false,
        region: 'Global (Ausente oficialmente no Brasil)',
        description: 'O modelo único de computador mais vendido da história, lendário pelos sprites em hardware, pelo chip sintetizador SID 6581 e por uma biblioteca imensa de jogos e demos.',
        notAvailableBr: 'Apesar de ser o computador de 8 bits mais vendido do planeta — e de ter sido fabricado oficialmente na vizinha Argentina como Drean Commodore 64 —, o Commodore 64 nunca foi fabricado nem vendido oficialmente no Brasil durante a Reserva de Mercado dos anos 80, chegando apenas por importação informal.',
    },
    dragon32: {
        isClone: false,
        region: 'País de Gales / Reino Unido (Ausente no Brasil)',
        description: 'Fabricado em Port Talbot, no País de Gales, em torno do elegante processador Motorola 6809E — parente arquitetural próximo do TRS-80 Color Computer.',
        notAvailableBr: 'O galês Dragon 32 nunca foi vendido nem clonado no Brasil. A família Motorola 6809 foi representada nas lojas brasileiras pelo seu primo direto, o Prológica CP-400 Color (clone do Tandy CoCo 2).',
    },
    'atari-800xl': {
        isClone: false,
        region: 'América do Norte / Europa Central (Ausente no Brasil)',
        description: 'Projetado pela equipe de Jay Miner com coprocessadores gráficos ANTIC/GTIA e som POKEY — ícone nos EUA e na Europa Central.',
        notAvailableBr: 'Embora o videogame Atari 2600 (Polyvox) tenha sido um fenômeno nacional, a linha de microcomputadores Atari 8-bit (400/800/800XL/130XE) nunca foi comercializada oficialmente nem clonada no Brasil nos anos 80.',
    },
    plus4: {
        isClone: false,
        region: 'Europa / América do Norte (Ausente no Brasil)',
        description: 'Micro elegante cinza-grafite da Commodore com vídeo TED de 121 cores, BASIC 3.5 e suíte de escritório em ROM — muito popular na Hungria e Europa Central.',
        notAvailableBr: 'O Commodore Plus/4 nunca esteve disponível oficialmente no Brasil. Curiosamente, o visual externo do seu gabinete inspirou a Microdigital brasileira ao desenhar o chassi do TK95!',
    },
    'oric-atmos': {
        isClone: false,
        region: 'Reino Unido / França (Ausente no Brasil)',
        description: 'Ícone do design industrial de 1984 em vermelho vibrante e preto. Sucesso estrondoso na França e no Reino Unido com processador 6502A e som AY-3-8912.',
        notAvailableBr: 'O Oric Atmos nunca foi vendido nem clonado no Brasil, permanecendo um clássico europeu (especialmente na França e no Reino Unido) desconhecido das lojas brasileiras dos anos 80.',
    },
    'cpc-464': {
        isClone: false,
        region: 'Reino Unido / França / Espanha (Ausente no Brasil)',
        description: 'O sistema completo "tudo na caixa" de Alan Sugar com teclas coloridas, gravador cassete embutido, Locomotive BASIC e monitor dedicado.',
        notAvailableBr: 'O Amstrad CPC 464 nunca esteve disponível oficialmente no Brasil. Foi um gigante na Europa Ocidental (Reino Unido, França e Espanha), mas ausente do mercado brasileiro durante a Reserva de Mercado.',
    },
    c128: {
        isClone: false,
        region: 'Global (Ausente no Brasil)',
        description: 'Três computadores em um único gabinete: modo nativo de 128 KB com vídeo de 80 colunas, compatibilidade total com C64 e um processador Z80 real para rodar CP/M 3.0.',
        notAvailableBr: 'O Commodore 128 nunca foi fabricado nem comercializado oficialmente no Brasil nos anos 80, existindo apenas em coleções e raras importações particulares.',
    },
    'cpc-6128': {
        isClone: false,
        region: 'Reino Unido / França / Espanha (Ausente no Brasil)',
        description: 'A versão refinada de 128 KB da linha Amstrad CPC com drive de disquete de 3" integrado, AMSDOS e CP/M Plus.',
        notAvailableBr: 'O Amstrad CPC 6128 nunca foi vendido nem clonado no Brasil durante os anos 80, tendo reinado principalmente na França, Espanha e Reino Unido.',
    },
    'bbc-master': {
        isClone: false,
        region: 'Reino Unido (Ausente no Brasil)',
        description: 'A estação de trabalho 8-bit definitiva da Acorn, expandindo o BBC Micro com 128 KB de RAM, suíte View/ViewSheet em ROM e teclado numérico.',
        notAvailableBr: 'O BBC Master 128 nunca esteve disponível no Brasil, tendo sido produzido exclusivamente para escolas, universidades e usuários do Reino Unido.',
    },
};

export function localizeExhibit(exhibit, lang = getLang()) {
    if (lang !== 'pt-BR') {
        return {
            ...exhibit,
            originalName: exhibit.name,
            internalsSrc: `/assets/internals/${exhibit.id}.webp`,
            brInfo: null,
        };
    }
    const ov = BR_MACHINE_OVERRIDES[exhibit.id];
    if (!ov) {
        return {
            ...exhibit,
            originalName: exhibit.name,
            internalsSrc: `/assets/internals/${exhibit.id}.webp`,
            brInfo: null,
        };
    }
    return {
        ...exhibit,
        originalName: exhibit.name,
        name: ov.name || exhibit.name,
        region: ov.region || exhibit.region,
        machine: ov.machine || exhibit.machine,
        description: ov.description || exhibit.description,
        internalsSrc: ov.internalsSrc || `/assets/internals/${exhibit.id}.webp`,
        brInfo: ov,
    };
}

export function cloneBannerMarkup(localizedExhibit, lang = getLang()) {
    if (lang !== 'pt-BR' || !localizedExhibit?.brInfo) return '';
    const info = localizedExhibit.brInfo;
    if (info.isClone) {
        return `<aside class="br-history-card is-clone" aria-label="História da Era dos Clones no Brasil">
            <div class="br-history-head">
                <span class="br-flag-pill">🇧🇷 Era dos Clones no Brasil</span>
                <span class="br-origin-pill">Clonado de: <strong>${escapeHtml(info.originalName)}</strong></span>
            </div>
            <p class="br-history-maker">${escapeHtml(info.manufacturer)}</p>
            <p>${escapeHtml(info.cloneHistory)}</p>
        </aside>`;
    }
    return `<aside class="br-history-card is-unavailable" aria-label="Disponibilidade no Brasil nos anos 80">
        <div class="br-history-head">
            <span class="br-flag-pill is-muted">🇧🇷 Reserva de Mercado (Anos 80)</span>
            <span class="br-origin-pill">Nunca disponível oficialmente no Brasil</span>
        </div>
        <p>${escapeHtml(info.notAvailableBr)}</p>
    </aside>`;
}

export const PERIODS_I18N = {
    en: {
        trinity: { label: '1977–1981', title: 'The 1977 Trinity & Early Pioneers' },
        boom: { label: '1982–1983', title: 'The Home Computer Boom' },
        color: { label: '1984–1985', title: 'Color, Sound & European Classics' },
        peak: { label: '1986–1992', title: 'Peak 8-Bit & 128 KB Workstations' },
    },
    'pt-BR': {
        trinity: { label: '1977–1981', title: 'Os Pioneiros & Início dos Clones Nacionais' },
        boom: { label: '1982–1983', title: 'A Explosão dos Micros Domésticos & Clones' },
        color: { label: '1984–1985', title: 'Cor, Som & Reserva de Mercado no Brasil' },
        peak: { label: '1986–1992', title: 'O Ápice dos 8 Bits & Estações de 128 KB' },
    },
};

export const UI_STRINGS = {
    en: {
        siteTagline: 'A browser museum of the 8-bit microcomputer era.',
        siteTitle: 'Infinite 8-Bit — The classic 8-bit microcomputer archive',
        skipToContent: 'Skip to content',
        navCatalog: 'Catalog',
        navSoftware: 'Software',
        navAbout: 'About',
        aboutFooter: 'About & Self-Hosting',
        wipNotice: 'Work in progress.',
        shareFeedback: 'Share feedback or report a bug',
        shareFeedbackGh: 'Share feedback or report a bug on GitHub',
        viewSource: 'View the source',
        orText: 'or',
        selfHostDocker: 'self-host with Docker',
        settingUpDesk: 'Setting up the desk…',
        prevMachine: 'Previous microcomputer',
        nextMachine: 'Next microcomputer',
        viewDesk: 'Desk',
        viewShelf: 'Shelf',
        travelAria: 'Travel through 8-bit history',
        catalogTitle: '8-Bit Microcomputer Catalog',
        catalogIntro: 'Explore {n} iconic microcomputers from the 1977 Trinity through late-80s global classics. Every machine includes CRT WebGL shaders, gamepad joystick mapping, clipboard BASIC paste, graphical keyboard maps, and personal floppies/cassettes.',
        allEras: 'All eras',
        searchSystems: 'Search systems, CPUs, regions…',
        noMatchingSystems: 'No matching 8-bit microcomputers.',
        openMachine: 'Open {name}',
        libraryTitle: 'Era Software & Games Library',
        libraryIntro: '{n} historically significant productivity tools, assemblers, operating systems, demoscene showcases, and games curated across all {m} microcomputers.',
        allSystems: 'All Systems',
        searchSoftware: 'Search software & games…',
        noMatchingSoftware: 'No matching software found.',
        openOn: 'Open on {name}',
        aboutTitle: 'About Infinite 8-Bit',
        aboutIntro: 'Infinite 8-Bit preserves the golden age of 8-bit microcomputers (1977–1992) in an interactive WebGL & WebAssembly museum inspired by Infinite Mac and Infinite PC.',
        aboutArchTitle: 'Architecture & Emulators',
        aboutArchBody: 'Commodore (PET, VIC-20, C64, Plus/4, C128), Sinclair (ZX81, ZX Spectrum 48K/128K/+3), Amstrad CPC (464/6128), and Atari 800XL run on our standalone minimal Libretro-WASM host. BBC Micro Model B & Master 128 use jsbeeb, MSX1 & MSX2 use WebMSX, Apple IIe uses Apple2TS, Dragon 32 & TRS-80 CoCo 2 use XRoar WASM, Oric Atmos uses Oricutron WASM, and TRS-80 Model III / Model 4 CP/M uses trs-80-emulator.',
        aboutXdgTitle: 'Linux XDG Storage & Self-Hosting',
        aboutXdgBody: 'The Git repository contains no copyrighted ROMs or commercial software. Provision local data into ~/.local/share/infinite-8bit/ (symlinkable to a local NAS) using scripts/init-local.sh, emulators/build-cores.sh, and scripts/media.py, then run via docker compose up -d --build or publish to S3 + Netlify.',
        backTimeline: '← Timeline',
        power: 'POWER',
        reset: 'Reset',
        keys: 'Keys',
        symbolic: 'Symbolic',
        positional: 'Positional',
        crtMenu: 'CRT ▾',
        overlayHint: 'Press <strong>POWER</strong> on the monitor bezel below to boot — or drop a disk, tape, or cartridge anywhere on the CRT.',
        readyStatus: 'Ready. Click Power On to boot {name}.',
        drawerDetails: 'Machine Details',
        drawerDrives: 'Drives & Commands',
        drawerSoftware: 'Software Library ({n} ready)',
        drawerMyMedia: 'My Media',
        drawerExpansion: 'Expansion Cards',
        quickCommands: 'Quick Commands:',
        loadLocalFile: 'Load local file…',
        eject: 'Eject',
        empty: 'Empty',
        allMedia: 'All Media',
        cartridges: 'Cartridges',
        floppies: 'Floppies',
        cassettes: 'Cassettes',
        romCartridges: 'ROM Cartridges',
        allCats: 'All',
        catGame: 'Games',
        catProductivity: 'Productivity',
        catProgramming: 'Programming',
        catCreativity: 'Creativity',
        catDemo: 'Demos',
        searchMachineSoftware: 'Search {name} software…',
        noMatchingFilter: 'No matching titles for this filter.',
        swap: 'Swap',
        disk: 'Disk',
        port: 'Port',
        autofire: 'Autofire',
        noGamepad: 'No gamepad',
        padConnected: '🎮 Pad {n}',
        applyReboot: 'Apply & Reboot',
        safeDefaults: 'Safe Defaults',
        expansionHeadTitle: '{name} — Expansion Slots & Jumpers',
        expansionHeadDesc: 'Safe defaults keep maximum software compatibility. Click any toggle card to install or remove it, then reboot to apply.',
        myMediaDesc: 'Personal disks, tapes & ROM cartridges saved locally in your browser.',
        personalCartsTitle: 'Personal ROM Cartridges',
        personalCartsDesc: 'Upload your own {fmt} cartridge dumps for instant plug & boot.',
        addRomCart: 'Add ROM cartridge ({fmt})',
        saveInsertCart: 'Save & Insert Cartridge',
        menuPaste: 'Paste Text / BASIC…',
        menuCopy: 'Copy BASIC / Screen',
        menuControls: 'Game Controls…',
        menuSettings: 'Display & Audio…',
        menuSaveState: 'Save State',
        menuLoadState: 'Restore State',
        menuScreenshot: 'Save Screenshot',
        menuFullscreen: 'Fullscreen',
        settingsTitle: '{name} — Display & Audio',
        phosphor: 'Phosphor',
        scaling: 'Scaling',
        curvature: 'CRT screen curvature',
        scanlines: 'Scanlines & shadow mask',
        muteAudio: 'Mute computer audio',
        driveAudio: 'Drive, cassette & cartridge mechanical sounds',
        clearStates: 'Clear saved states',
        close: 'Close',
        pasteTitle: 'Paste Text / BASIC into {name}',
        pasteDesc: 'Types your text directly into the emulator using {kb} key translation. Works great for pasting BASIC listings from your host clipboard.',
        typingSpeed: 'Typing speed',
        readClipboard: 'Read Host Clipboard',
        typeIntoMachine: 'Type into Machine',
        cancelClose: 'Cancel / Close',
        insideHardware: '{name} — Inside the Hardware',
        detailsLabels: {
            family: 'Family',
            region: 'Region',
            config: 'Configuration',
            keyboardMap: 'Keyboard Map',
            joystick: 'Joystick / Gamepad',
            storage: 'Storage & Media',
            networking: 'Networking',
            webmsxNetplay: 'Built-in WebRTC NetPlay (via WebMSX toolbar)',
            documentaries: 'Documentaries — The 8-Bit Guy',
            playlist: 'YouTube Playlist',
            video: 'YouTube Documentary',
            internalsBadge: 'Inside the Hardware · Click to zoom ⤢',
            inspectTitle: 'Click to inspect full-resolution motherboard & exploded hardware view',
            internalsCaptionTemplate: 'Exploded cutaway view of the {name} chassis, motherboard, and signature 8-bit chips ({machine}).',
            builtInRom: 'Built-in ROM',
            keyboardPresets: 'Keyboard-mapped presets',
            portWord: 'port',
        },
        shareLinkCopied: 'Copied direct boot link for {name} on {machine}!',
        bootingShared: 'Loading {name}…',
        shelfLabels: {
            disk: 'Disk',
            mountedPill: '● MOUNTED',
            localPill: 'LOCAL',
            mountedCta: '● Mounted — Click to Eject',
            insertBootCta: 'Click to Insert & Boot',
            mountBootCta: 'Click to Mount & Boot',
            clickToEject: 'Click to eject',
            clickToMount: 'Click to mount & boot',
            dropLocal: 'Drop local file onto CRT',
            dropPrefix: 'Drop',
            dropSuffix: 'onto CRT',
            shareLinkTitle: 'Copy direct boot link',
            shareLinkAria: 'Copy direct boot link for {name}',
            categories: {
                Game: 'Game',
                Productivity: 'Productivity',
                Programming: 'Programming',
                Creativity: 'Creativity',
                Demo: 'Demo',
            },
        },
        controlsLabels: {
            kicker: 'Controls Cheatsheet',
            closeAria: 'Close cheatsheet',
            tip: 'Tip:',
            padReady: '🎮 Pad {n} Ready',
            gamepadSupported: '🎮 Gamepad Supported',
            dontAutoShow: "Don't auto-show on game load",
            playCta: 'Got it — Play!',
        },
        hwLabels: {
            installed: '● INSTALLED',
            off: 'OFF',
            safeDefault: 'SAFE DEFAULT',
            custom: '● CUSTOM',
            clickRemove: '● Installed — Click to Remove',
            clickInstall: 'Click to Install Card',
        },
    },
    'pt-BR': {
        siteTagline: 'Um museu interativo no navegador da era dos microcomputadores de 8 bits — com a história dos clones brasileiros dos anos 80.',
        siteTitle: 'Infinite 8-Bit — Museu de Microcomputadores 8-Bit & Era dos Clones no Brasil',
        skipToContent: 'Pular para o conteúdo',
        navCatalog: 'Catálogo',
        navSoftware: 'Software',
        navAbout: 'Sobre',
        aboutFooter: 'Sobre & Auto-hospedagem',
        wipNotice: 'Projeto em desenvolvimento.',
        shareFeedback: 'Enviar sugestões ou reportar bugs',
        shareFeedbackGh: 'Enviar sugestões ou reportar bugs no GitHub',
        viewSource: 'Ver código-fonte',
        orText: 'ou',
        selfHostDocker: 'auto-hospedar com Docker',
        settingUpDesk: 'Preparando a bancada…',
        prevMachine: 'Microcomputador anterior',
        nextMachine: 'Próximo microcomputador',
        viewDesk: 'Bancada',
        viewShelf: 'Estante',
        travelAria: 'Viajar pela história dos 8 bits',
        catalogTitle: 'Catálogo de Microcomputadores 8-Bit (Edição Brasil)',
        catalogIntro: 'Explore {n} microcomputadores clássicos — destacando os lendários clones brasileiros da Reserva de Mercado dos anos 80 (CP-500, CP-400 Color, TK85, TK90X, TK95, Unitron AP II / TK2000, Gradiente Expert XP-800 & DD Plus) junto aos ícones mundiais.',
        allEras: 'Todas as eras',
        searchSystems: 'Buscar micros, clones, CPUs, regiões…',
        noMatchingSystems: 'Nenhum microcomputador 8-bit encontrado.',
        openMachine: 'Abrir {name}',
        libraryTitle: 'Biblioteca de Software & Jogos da Era',
        libraryIntro: '{n} ferramentas de produtividade, assemblers, sistemas operacionais (incluindo CP/M), demos e jogos clássicos curados para todos os {m} microcomputadores.',
        allSystems: 'Todos os Sistemas',
        searchSoftware: 'Buscar jogos e softwares…',
        noMatchingSoftware: 'Nenhum software encontrado.',
        openOn: 'Abrir no {name}',
        aboutTitle: 'Sobre o Infinite 8-Bit',
        aboutIntro: 'O Infinite 8-Bit preserva a era de ouro dos microcomputadores de 8 bits (1977–1992) em um museu interativo em WebGL e WebAssembly — celebrando em português a fascinante história dos clones brasileiros da Reserva de Mercado.',
        aboutArchTitle: 'Arquitetura, Emuladores & Era dos Clones no Brasil',
        aboutArchBody: 'Na versão em português, os micros que marcaram a computação brasileira dos anos 80 ganham modelos 3D, vistas explodidas de estúdio e fichas históricas dedicadas (Prológica CP-500 e CP-400 Color, Microdigital TK85, TK90X, TK95, Unitron AP II / TK2000 II e Gradiente Expert XP-800 / DD Plus), explicando exatamente de quais máquinas estrangeiras derivaram — além de identificar quais clássicos internacionais nunca chegaram oficialmente ao Brasil. Os emuladores rodam 100% no navegador via Libretro-WASM, jsbeeb, WebMSX, Apple2TS, XRoar, Oricutron e trs-80-emulator (com suporte a TRSDOS e CP/M Plus 3.0).',
        aboutXdgTitle: 'Armazenamento Local & Auto-hospedagem',
        aboutXdgBody: 'O repositório Git não contém ROMs nem softwares comerciais protegidos. Os dados locais ficam em ~/.local/share/infinite-8bit/ (com suporte a NAS) usando scripts/init-local.sh, emulators/build-cores.sh e scripts/media.py, podendo rodar via docker compose up -d --build.',
        backTimeline: '← Linha do Tempo',
        power: 'LIGAR',
        reset: 'Resetar',
        keys: 'Teclado',
        symbolic: 'Simbólico',
        positional: 'Posicional',
        crtMenu: 'CRT ▾',
        overlayHint: 'Pressione <strong>LIGAR</strong> na moldura do monitor abaixo — ou arraste um disquete, fita K7 ou cartucho para a tela.',
        readyStatus: 'Pronto. Clique em Ligar para iniciar o {name}.',
        drawerDetails: 'Detalhes da Máquina',
        drawerDrives: 'Drives & Comandos',
        drawerSoftware: 'Biblioteca de Software ({n} prontos)',
        drawerMyMedia: 'Minhas Mídias',
        drawerExpansion: 'Placas de Expansão',
        quickCommands: 'Comandos Rápidos:',
        loadLocalFile: 'Carregar arquivo local…',
        eject: 'Ejetar',
        empty: 'Vazio',
        allMedia: 'Todas as Mídias',
        cartridges: 'Cartuchos',
        floppies: 'Disquetes',
        cassettes: 'Fitas K7',
        romCartridges: 'Cartuchos ROM',
        allCats: 'Todos',
        catGame: 'Jogos',
        catProductivity: 'Produtividade',
        catProgramming: 'Programação',
        catCreativity: 'Criatividade',
        catDemo: 'Demos',
        searchMachineSoftware: 'Buscar software para {name}…',
        noMatchingFilter: 'Nenhum título encontrado para este filtro.',
        swap: 'Trocar',
        disk: 'Disco',
        port: 'Porta',
        autofire: 'Tiro Auto',
        noGamepad: 'Sem controle',
        padConnected: '🎮 Controle {n}',
        applyReboot: 'Aplicar & Reiniciar',
        safeDefaults: 'Padrão Seguro',
        expansionHeadTitle: '{name} — Slots de Expansão & Jumpers',
        expansionHeadDesc: 'Os padrões seguros garantem máxima compatibilidade. Clique em uma placa para instalar ou remover e reinicie para aplicar.',
        myMediaDesc: 'Seus disquetes, fitas K7 e cartuchos ROM salvos localmente no navegador.',
        personalCartsTitle: 'Cartuchos ROM Pessoais',
        personalCartsDesc: 'Envie seus próprios arquivos {fmt} para encaixar e rodar instantaneamente.',
        addRomCart: 'Adicionar cartucho ROM ({fmt})',
        saveInsertCart: 'Salvar & Inserir Cartucho',
        menuPaste: 'Colar Texto / BASIC…',
        menuCopy: 'Copiar BASIC / Tela',
        menuControls: 'Controles do Jogo…',
        menuSettings: 'Vídeo & Áudio…',
        menuSaveState: 'Salvar Estado',
        menuLoadState: 'Restaurar Estado',
        menuScreenshot: 'Salvar Captura de Tela',
        menuFullscreen: 'Tela Cheia',
        settingsTitle: '{name} — Vídeo & Áudio',
        phosphor: 'Fósforo',
        scaling: 'Escala',
        curvature: 'Curvatura da tela CRT',
        scanlines: 'Scanlines e máscara de sombra',
        muteAudio: 'Silenciar áudio do computador',
        driveAudio: 'Sons mecânicos de disquete, fita K7 e cartucho',
        clearStates: 'Limpar estados salvos',
        close: 'Fechar',
        pasteTitle: 'Colar Texto / BASIC no {name}',
        pasteDesc: 'Digita seu texto diretamente no emulador usando tradução de teclado {kb}. Ideal para colar listagens em BASIC.',
        typingSpeed: 'Velocidade de digitação',
        readClipboard: 'Ler Área de Transferência',
        typeIntoMachine: 'Digitar na Máquina',
        cancelClose: 'Cancelar / Fechar',
        insideHardware: '{name} — Por Dentro do Hardware',
        detailsLabels: {
            family: 'Família',
            region: 'Região / Origem',
            config: 'Configuração',
            keyboardMap: 'Mapa de Teclado',
            joystick: 'Joystick / Controle',
            storage: 'Armazenamento & Mídia',
            networking: 'Rede',
            webmsxNetplay: 'WebRTC NetPlay integrado (barra do WebMSX)',
            documentaries: 'Documentários — The 8-Bit Guy',
            playlist: 'Playlist no YouTube',
            video: 'Documentário no YouTube',
            internalsBadge: 'Por Dentro do Hardware · Clique para ampliar ⤢',
            inspectTitle: 'Clique para inspecionar a placa-mãe e a vista explodida em alta resolução',
            internalsCaptionTemplate: 'Vista explodida do gabinete, placa-mãe e circuitos integrados clássicos do {name} ({machine}).',
            builtInRom: 'ROM Integrada',
            keyboardPresets: 'Mapeamento via teclado',
            portWord: 'porta',
        },
        shareLinkCopied: 'Link direto copiado para iniciar {name} no {machine}!',
        bootingShared: 'Carregando {name}…',
        shelfLabels: {
            disk: 'Disco',
            mountedPill: '● INSERIDO',
            localPill: 'LOCAL',
            mountedCta: '● Inserido — Clique para Ejetar',
            insertBootCta: 'Clique para Inserir & Rodar',
            mountBootCta: 'Clique para Montar & Rodar',
            clickToEject: 'Clique para ejetar',
            clickToMount: 'Clique para montar e iniciar',
            dropLocal: 'Arraste um arquivo local na tela',
            dropPrefix: 'Arraste',
            dropSuffix: 'na tela',
            shareLinkTitle: 'Copiar link direto para iniciar',
            shareLinkAria: 'Copiar link direto para iniciar {name}',
            categories: {
                Game: 'Jogo',
                Productivity: 'Produtividade',
                Programming: 'Programação',
                Creativity: 'Criatividade',
                Demo: 'Demo',
            },
        },
        controlsLabels: {
            kicker: 'Guia de Controles',
            closeAria: 'Fechar guia de controles',
            tip: 'Dica:',
            padReady: '🎮 Controle {n} Pronto',
            gamepadSupported: '🎮 Compatível com Controle',
            dontAutoShow: 'Não abrir automaticamente ao carregar jogos',
            playCta: 'Entendi — Jogar!',
        },
        hwLabels: {
            installed: '● INSTALADA',
            off: 'DESLIGADA',
            safeDefault: 'PADRÃO SEGURO',
            custom: '● PERSONALIZADO',
            clickRemove: '● Instalada — Clique para Remover',
            clickInstall: 'Clique para Instalar Placa',
        },
    },
};

export function t(key, vars = {}, lang = getLang()) {
    const dict = UI_STRINGS[lang] || UI_STRINGS.en;
    let val = dict[key] ?? UI_STRINGS.en[key] ?? key;
    if (typeof val === 'string') {
        for (const [k, v] of Object.entries(vars)) {
            val = val.replaceAll(`{${k}}`, String(v));
        }
    }
    return val;
}

export function langSwitcherMarkup(lang = getLang()) {
    return `<div class="lang-switch" role="group" aria-label="Language / Idioma">
        <button type="button" class="lang-btn${lang === 'en' ? ' is-active' : ''}" data-set-lang="en" aria-pressed="${lang === 'en' ? 'true' : 'false'}" title="English (Global originals)">EN</button>
        <button type="button" class="lang-btn${lang === 'pt-BR' ? ' is-active' : ''}" data-set-lang="pt-BR" aria-pressed="${lang === 'pt-BR' ? 'true' : 'false'}" title="Português (Era dos Clones no Brasil)">PT-BR</button>
    </div>`;
}
