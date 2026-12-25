// WebGL2 CRT post-processing renderer for 8-bit video framebuffers, with 2D canvas fallback.

const VERTEX_SHADER = `#version 300 es
in vec2 aPos;
out vec2 vUv;
void main() {
    vUv = vec2(aPos.x * 0.5 + 0.5, 0.5 - aPos.y * 0.5);
    gl_Position = vec4(aPos, 0.0, 1.0);
}
`;

const FRAGMENT_SHADER = `#version 300 es
precision mediump float;
uniform sampler2D uTex;
uniform vec2 uTexSize;
uniform vec2 uCanvasSize;
uniform float uCurvature;
uniform float uScanlines;
uniform int uPhosphor; // 0=color, 1=green, 2=amber, 3=bw
in vec2 vUv;
out vec4 fragColor;

vec2 curve(vec2 uv) {
    vec2 c = uv * 2.0 - 1.0;
    vec2 offset = abs(c.yx) / vec2(5.2, 4.2);
    c = c + c * offset * offset * uCurvature;
    return c * 0.5 + 0.5;
}

void main() {
    vec2 uv = uCurvature > 0.0 ? curve(vUv) : vUv;
    if (uv.x < 0.0 || uv.x > 1.0 || uv.y < 0.0 || uv.y > 1.0) {
        fragColor = vec4(0.02, 0.02, 0.02, 1.0);
        return;
    }

    vec3 col = texture(uTex, uv).rgb;

    if (uPhosphor == 1) {
        float luma = dot(col, vec3(0.299, 0.587, 0.114));
        col = vec3(luma * 0.22, luma * 1.05 + 0.03, luma * 0.30);
    } else if (uPhosphor == 2) {
        float luma = dot(col, vec3(0.299, 0.587, 0.114));
        col = vec3(luma * 1.08 + 0.03, luma * 0.68, luma * 0.10);
    } else if (uPhosphor == 3) {
        float luma = dot(col, vec3(0.299, 0.587, 0.114));
        col = vec3(luma * 0.96, luma * 0.98, luma * 1.02);
    }

    if (uScanlines > 0.0) {
        float scan = sin(uv.y * uTexSize.y * 3.14159265 * 2.0);
        float mask = 1.0 - (0.14 * uScanlines) * (0.5 - 0.5 * scan);
        col *= mask;
        // Subtle RGB triad aperture shimmer on high-res displays
        float grille = 1.0 - 0.04 * uScanlines * (0.5 + 0.5 * sin(gl_FragCoord.x * 3.14159));
        col *= grille;
    }

    // Gentle CRT edge vignette
    vec2 vig = uv * (1.0 - uv.yx);
    float v = clamp(pow(vig.x * vig.y * 18.0, 0.14), 0.72, 1.0);
    col *= mix(1.0, v, max(uCurvature, 0.35));

    fragColor = vec4(clamp(col, 0.0, 1.0), 1.0);
}
`;

const PHOSPHOR_MAP = { color: 0, green: 1, amber: 2, bw: 3 };

function compile(gl, type, source) {
    const shader = gl.createShader(type);
    gl.shaderSource(shader, source);
    gl.compileShader(shader);
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
        const msg = gl.getShaderInfoLog(shader);
        gl.deleteShader(shader);
        throw new Error(msg || 'Shader compile error');
    }
    return shader;
}

export function createCrtRenderer(canvas, initialOptions = {}) {
    const state = {
        curvature: initialOptions.curvature !== false,
        scanlines: initialOptions.scanlines !== false,
        phosphor: initialOptions.phosphor || 'color',
        scaling: initialOptions.scaling || 'sharp',
        texWidth: 320,
        texHeight: 200,
    };

    let gl = null;
    try {
        gl = canvas.getContext('webgl2', { antialias: false, preserveDrawingBuffer: true });
    } catch {
        gl = null;
    }

    if (!gl) {
        const ctx = canvas.getContext('2d');
        const scratch = document.createElement('canvas');
        const sctx = scratch.getContext('2d');
        return {
            webgl: false,
            setOptions(opts) { Object.assign(state, opts); },
            presentRgba(pixels, width, height) {
                if (!ctx || !sctx) return;
                if (scratch.width !== width || scratch.height !== height) {
                    scratch.width = width;
                    scratch.height = height;
                }
                const img = sctx.createImageData(width, height);
                img.data.set(pixels.subarray(0, width * height * 4));
                sctx.putImageData(img, 0, 0);
                if (canvas.width !== width || canvas.height !== height) {
                    canvas.width = width;
                    canvas.height = height;
                }
                ctx.imageSmoothingEnabled = state.scaling === 'smooth';
                ctx.drawImage(scratch, 0, 0, canvas.width, canvas.height);
            },
            presentCanvas(source) {
                if (!ctx) return;
                if (canvas.width !== source.width || canvas.height !== source.height) {
                    canvas.width = source.width;
                    canvas.height = source.height;
                }
                ctx.imageSmoothingEnabled = state.scaling === 'smooth';
                ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
            },
            resize(w, h) {
                canvas.width = Math.max(1, Math.round(w));
                canvas.height = Math.max(1, Math.round(h));
            },
            capturePng() {
                return new Promise((resolve, reject) =>
                    canvas.toBlob(b => (b ? resolve(b) : reject(new Error('Capture failed'))), 'image/png'));
            },
            destroy() {},
        };
    }

    const program = gl.createProgram();
    gl.attachShader(program, compile(gl, gl.VERTEX_SHADER, VERTEX_SHADER));
    gl.attachShader(program, compile(gl, gl.FRAGMENT_SHADER, FRAGMENT_SHADER));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
        throw new Error(gl.getProgramInfoLog(program) || 'Program link error');
    }

    const vao = gl.createVertexArray();
    gl.bindVertexArray(vao);
    const vbo = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const posLoc = gl.getAttribLocation(program, 'aPos');
    gl.enableVertexAttribArray(posLoc);
    gl.vertexAttribPointer(posLoc, 2, gl.FLOAT, false, 0, 0);

    const tex = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);

    const uniforms = {
        tex: gl.getUniformLocation(program, 'uTex'),
        texSize: gl.getUniformLocation(program, 'uTexSize'),
        canvasSize: gl.getUniformLocation(program, 'uCanvasSize'),
        curvature: gl.getUniformLocation(program, 'uCurvature'),
        scanlines: gl.getUniformLocation(program, 'uScanlines'),
        phosphor: gl.getUniformLocation(program, 'uPhosphor'),
    };

    function applyFilter() {
        const mode = state.scaling === 'smooth' ? gl.LINEAR : gl.NEAREST;
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, mode);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, mode);
    }
    applyFilter();

    function draw() {
        gl.viewport(0, 0, canvas.width, canvas.height);
        gl.useProgram(program);
        gl.bindVertexArray(vao);
        gl.activeTexture(gl.TEXTURE0);
        gl.bindTexture(gl.TEXTURE_2D, tex);
        gl.uniform1i(uniforms.tex, 0);
        gl.uniform2f(uniforms.texSize, state.texWidth, state.texHeight);
        gl.uniform2f(uniforms.canvasSize, canvas.width, canvas.height);
        gl.uniform1f(uniforms.curvature, state.curvature ? 1.0 : 0.0);
        gl.uniform1f(uniforms.scanlines, state.scanlines ? 1.0 : 0.0);
        gl.uniform1i(uniforms.phosphor, PHOSPHOR_MAP[state.phosphor] ?? 0);
        gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    }

    return {
        webgl: true,
        setOptions(opts) {
            Object.assign(state, opts);
            applyFilter();
            draw();
        },
        resize(w, h) {
            const width = Math.max(1, Math.round(w));
            const height = Math.max(1, Math.round(h));
            if (canvas.width !== width || canvas.height !== height) {
                canvas.width = width;
                canvas.height = height;
            }
            draw();
        },
        presentRgba(pixels, width, height) {
            gl.bindTexture(gl.TEXTURE_2D, tex);
            if (state.texWidth !== width || state.texHeight !== height) {
                state.texWidth = width;
                state.texHeight = height;
                gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, width, height, 0, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
            } else {
                gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, width, height, gl.RGBA, gl.UNSIGNED_BYTE, pixels);
            }
            draw();
        },
        presentCanvas(source) {
            if (!source.width || !source.height) return;
            gl.bindTexture(gl.TEXTURE_2D, tex);
            state.texWidth = source.width;
            state.texHeight = source.height;
            gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, source);
            draw();
        },
        capturePng() {
            draw();
            return new Promise((resolve, reject) =>
                canvas.toBlob(b => (b ? resolve(b) : reject(new Error('Capture failed'))), 'image/png'));
        },
        destroy() {
            gl.deleteTexture(tex);
            gl.deleteBuffer(vbo);
            gl.deleteVertexArray(vao);
            gl.deleteProgram(program);
        },
    };
}
