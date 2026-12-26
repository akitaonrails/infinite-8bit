import './backdrop.css';
import * as THREE from 'three';
import { furnish } from './looks.js';
import { DESK_FOV, createRenderer, createRoom, loadFonts } from './scene.js';
import { updateWindowView } from './room.js';

// Draws the exhibit's 3D room & monitor bezel OVER the guest screen with a depth-tested
// transparent cutout at the CRT glass, so the live emulator canvas/iframe sits physically
// UNDER the 3D monitor bezel with zero pointer-event interference.
const BEZEL_OVERLAP_PX = 4;

export async function attachBackdrop(root, exhibit, { lang = 'en' } = {}) {
    const page = root.closest('.exhibit-page');
    const screen = root.querySelector('.guest-screen');
    if (!screen) return;
    await loadFonts();
    const renderer = createRenderer({ alpha: true });
    renderer.setClearColor(0x1c0e09, 1);
    const furnished = furnish(exhibit, lang);
    const { scene, sun, stations: [station] } = createRoom(renderer, [furnished]);
    const { screenMesh, screenSize } = station;
    const camera = new THREE.PerspectiveCamera(DESK_FOV, 1, 0.1, 420);
    const canvas = renderer.domElement;
    canvas.className = 'exhibit-backdrop';
    canvas.setAttribute('aria-hidden', 'true');
    sun.position.set(-7, 15, 11);
    // The player has its own power lamp, so the ones on the case stay dark.
    for (const { light } of station.leds) light.color.set('#5b4a35');
    // Its controls also cover the part of the monitor that carries a logo.
    station.monitorLogo?.removeFromParent();

    // Depth-tested alpha cutout: renders last, overwriting RGBA -> (0,0,0,0) strictly where
    // the recessed CRT glass is NOT occluded by the 3D monitor bezel rim in front of it.
    screenMesh.material = new THREE.MeshBasicMaterial({
        color: 0x000000,
        transparent: true,
        depthTest: true,
        depthWrite: false,
        blending: THREE.CustomBlending,
        blendEquation: THREE.AddEquation,
        blendSrc: THREE.ZeroFactor,
        blendDst: THREE.ZeroFactor,
        blendEquationAlpha: THREE.AddEquation,
        blendSrcAlpha: THREE.ZeroFactor,
        blendDstAlpha: THREE.ZeroFactor,
    });
    screenMesh.renderOrder = 999;

    function draw() {
        const isFullscreen = Boolean(document.fullscreenElement);
        canvas.hidden = isFullscreen;
        if (isFullscreen) return;
        const { innerWidth: width, innerHeight: height } = window;
        const bounds = screen.getBoundingClientRect();
        if (!bounds.width) return;
        renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
        renderer.setSize(width, height, false);

        // Align the 3D monitor's front bezel aperture (at local +dz in front of screenMesh)
        // slightly inside .guest-screen bounds so the rounded 3D bezel lip cleanly overlaps its edges.
        const targetW = Math.max(120, bounds.width - BEZEL_OVERLAP_PX * 2);
        const targetH = Math.max(90, bounds.height - BEZEL_OVERLAP_PX * 2);
        const unit = Math.max(targetW / screenSize.width, targetH / screenSize.height);
        const distToAperture = height / unit / (2 * Math.tan(DESK_FOV * Math.PI / 360));
        const apertureDz = screenSize.dz || 0;

        screenMesh.updateWorldMatrix(true, false);
        screenMesh.getWorldQuaternion(camera.quaternion);
        camera.position.set(
            (width / 2 - bounds.left - bounds.width / 2) / unit,
            (bounds.top + bounds.height / 2 - height / 2) / unit,
            distToAperture + apertureDz,
        ).applyMatrix4(screenMesh.matrixWorld);
        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        updateWindowView(station, camera, false);
        renderer.render(scene, camera);
    }

    page.prepend(canvas);
    page.classList.add('on-desk');
    page.classList.toggle('dark-case', ['corporate', 'luggable'].includes(furnished.look.build));
    const observer = new ResizeObserver(draw);
    observer.observe(page);
    observer.observe(screen);
    window.addEventListener('resize', draw);
    document.addEventListener('fullscreenchange', draw);
    draw();
    requestAnimationFrame(draw);

    return {
        destroy() {
            observer.disconnect();
            window.removeEventListener('resize', draw);
            document.removeEventListener('fullscreenchange', draw);
            renderer.dispose();
            canvas.remove();
        },
    };
}
