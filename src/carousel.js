// Tactile horizontal shelf carousel controller for Software Library, Cartridges, and Expansion Cards.
// Supports mouse wheel horizontal scroll, click-and-drag, touch swipe, prev/next buttons,
// and keyboard ArrowLeft/ArrowRight/PageUp/PageDown/Home/End navigation.

export function attachShelfCarousel(wrapper) {
    if (!wrapper) return { refresh() {}, destroy() {} };
    const track = wrapper.querySelector('[data-carousel-track]');
    const prevBtn = wrapper.querySelector('[data-carousel-prev]');
    const nextBtn = wrapper.querySelector('[data-carousel-next]');
    if (!track) return { refresh() {}, destroy() {} };

    function updateNav() {
        if (!prevBtn || !nextBtn) return;
        const maxScroll = Math.max(0, track.scrollWidth - track.clientWidth);
        const canScroll = maxScroll > 6;
        prevBtn.hidden = !canScroll;
        nextBtn.hidden = !canScroll;
        prevBtn.disabled = track.scrollLeft <= 4;
        nextBtn.disabled = track.scrollLeft >= maxScroll - 4;
    }

    function cardPitch() {
        const card = track.querySelector('[data-carousel-card]');
        return card ? (card.getBoundingClientRect().width + 14) : 220;
    }

    function stepBy(dir) {
        const step = Math.max(cardPitch() * 2, track.clientWidth * 0.7);
        track.scrollBy({ left: dir * step, behavior: 'smooth' });
    }

    function pageBy(dir) {
        const pageStep = Math.max(cardPitch() * 2, track.clientWidth * 0.88);
        track.scrollBy({ left: dir * pageStep, behavior: 'smooth' });
    }

    prevBtn?.addEventListener('click', () => stepBy(-1));
    nextBtn?.addEventListener('click', () => stepBy(1));
    track.addEventListener('scroll', updateNav, { passive: true });

    // Vertical mouse wheel scrolls the shelf horizontally smoothly
    track.addEventListener('wheel', ev => {
        if (Math.abs(ev.deltaY) > Math.abs(ev.deltaX) && track.scrollWidth > track.clientWidth + 4) {
            ev.preventDefault();
            track.scrollLeft += ev.deltaY * 1.15;
        }
    }, { passive: false });

    // Keyboard navigation across cards inside the carousel (Arrows / PageUp / PageDown / Home / End)
    track.addEventListener('keydown', ev => {
        if (ev.target.closest('select, input, textarea')) return;
        const cards = [...track.querySelectorAll('[data-carousel-card]')];
        if (!cards.length) return;
        const current = ev.target.closest('[data-carousel-card]');
        const idx = cards.indexOf(current);
        const pageCards = Math.max(1, Math.floor(track.clientWidth / cardPitch()));
        let nextIdx = -1;
        if (ev.key === 'ArrowRight') nextIdx = idx < 0 ? 0 : Math.min(cards.length - 1, idx + 1);
        else if (ev.key === 'ArrowLeft') nextIdx = idx < 0 ? 0 : Math.max(0, idx - 1);
        else if (ev.key === 'PageDown') nextIdx = idx < 0 ? Math.min(cards.length - 1, pageCards) : Math.min(cards.length - 1, idx + pageCards);
        else if (ev.key === 'PageUp') nextIdx = idx < 0 ? 0 : Math.max(0, idx - pageCards);
        else if (ev.key === 'Home') nextIdx = 0;
        else if (ev.key === 'End') nextIdx = cards.length - 1;
        if (nextIdx >= 0) {
            ev.preventDefault();
            ev.stopPropagation();
            const target = cards[nextIdx];
            target.focus({ preventScroll: true });
            target.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
        }
    });

    // Global PageUp / PageDown works whenever this carousel's drawer is open (even before focusing a card)
    function onWindowKeyDown(ev) {
        if (ev.key !== 'PageUp' && ev.key !== 'PageDown') return;
        if (ev.ctrlKey || ev.altKey || ev.metaKey) return;
        if (ev.target?.closest?.('input, textarea, select')) return;
        if (document.querySelector('dialog[open]')) return;
        const drawer = wrapper.closest('details.drawer');
        if (drawer && !drawer.open) return;
        if (track.scrollWidth <= track.clientWidth + 4) return;
        ev.preventDefault();
        pageBy(ev.key === 'PageDown' ? 1 : -1);
    }
    window.addEventListener('keydown', onWindowKeyDown);

    const ro = new ResizeObserver(updateNav);
    ro.observe(track);
    requestAnimationFrame(updateNav);

    return {
        refresh() {
            requestAnimationFrame(updateNav);
        },
        destroy() {
            window.removeEventListener('keydown', onWindowKeyDown);
            ro.disconnect();
        },
    };
}
