 /* ════════════════ COLOR MATH ════════════════ */
        function clamp(v, min, max) { return Math.max(min, Math.min(max, v)); }

        function hslToRgb(h, s, l) {
            h = ((h % 360) + 360) % 360; s = clamp(s, 0, 100) / 100; l = clamp(l, 0, 100) / 100;
            const k = n => (n + h / 30) % 12;
            const a = s * Math.min(l, 1 - l);
            const f = n => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
            return [Math.round(f(0) * 255), Math.round(f(8) * 255), Math.round(f(4) * 255)];
        }
        function rgbToHex(r, g, b) {
            return '#' + [r, g, b].map(v => clamp(Math.round(v), 0, 255).toString(16).padStart(2, '0')).join('');
        }
        function hexToRgb(hex) {
            let h = (hex || '').replace('#', '').trim();
            if (h.length === 3) h = h.split('').map(c => c + c).join('');
            if (h.length !== 6 || /[^0-9a-fA-F]/.test(h)) return null;
            const num = parseInt(h, 16);
            return [(num >> 16) & 255, (num >> 8) & 255, num & 255];
        }
        function normalizeHex(hex) {
            const rgb = hexToRgb(hex);
            return rgb ? rgbToHex(rgb[0], rgb[1], rgb[2]) : null;
        }
        function hexToHsl(hex) {
            const rgb = hexToRgb(hex);
            if (!rgb) return [0, 0, 0];
            let [r, g, b] = rgb.map(v => v / 255);
            const max = Math.max(r, g, b), min = Math.min(r, g, b);
            let h = 0, s = 0, l = (max + min) / 2;
            if (max !== min) {
                const d = max - min;
                s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
                switch (max) {
                    case r: h = (g - b) / d + (g < b ? 6 : 0); break;
                    case g: h = (b - r) / d + 2; break;
                    case b: h = (r - g) / d + 4; break;
                }
                h *= 60;
            }
            return [Math.round(h), Math.round(s * 100), Math.round(l * 100)];
        }
        function relLuminance(r, g, b) {
            const a = [r, g, b].map(v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); });
            return 0.2126 * a[0] + 0.7152 * a[1] + 0.0722 * a[2];
        }
        function mkHex(h, s, l) {
            const [r, g, b] = hslToRgb(h, s, l);
            return rgbToHex(r, g, b);
        }
        function randHue() { return Math.floor(Math.random() * 360); }
        function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }

        /* ════════════════ COLOR NAMING ════════════════ */
        const HUE_NAMES = [
            { max: 15, names: ['Crimson', 'Scarlet', 'Ruby', 'Cherry', 'Brick'] },
            { max: 45, names: ['Amber', 'Tangerine', 'Copper', 'Ember', 'Rust'] },
            { max: 70, names: ['Gold', 'Honey', 'Mustard', 'Lemon', 'Wheat'] },
            { max: 95, names: ['Lime', 'Chartreuse', 'Citron', 'Moss'] },
            { max: 150, names: ['Emerald', 'Jade', 'Fern', 'Forest', 'Sage'] },
            { max: 185, names: ['Teal', 'Mint', 'Seafoam', 'Lagoon'] },
            { max: 215, names: ['Cyan', 'Sky', 'Azure', 'Cerulean'] },
            { max: 255, names: ['Sapphire', 'Cobalt', 'Indigo', 'Denim', 'Navy'] },
            { max: 290, names: ['Violet', 'Amethyst', 'Iris', 'Plum'] },
            { max: 330, names: ['Magenta', 'Orchid', 'Fuchsia', 'Berry'] },
            { max: 361, names: ['Rose', 'Blush', 'Raspberry', 'Crimson'] }
        ];
        function hueNoun(h) {
            for (const r of HUE_NAMES) { if (h < r.max) return pick(r.names); }
            return pick(HUE_NAMES[0].names);
        }
        function grayName(l) {
            if (l < 10) return 'Onyx';
            if (l < 25) return 'Charcoal';
            if (l < 40) return 'Slate';
            if (l < 60) return 'Stone';
            if (l < 75) return 'Ash';
            if (l < 90) return 'Pearl';
            return 'Snow';
        }
        function lightnessPrefix(l, s) {
            let opts;
            if (s < 28) opts = ['Dusty', 'Muted', 'Faded', 'Soft'];
            else if (l < 22) opts = ['Midnight', 'Deep', 'Shadow'];
            else if (l < 42) opts = ['Dusky', 'Dark', null];
            else if (l < 65) opts = [null, 'True', null];
            else if (l < 85) opts = ['Soft', 'Pale', 'Light'];
            else opts = ['Ghost', 'Frost', 'Pale'];
            return pick(opts);
        }
        function getColorName(hex) {
            const [h, s, l] = hexToHsl(hex);
            if (s < 8) return grayName(l);
            const noun = hueNoun(h);
            const prefix = lightnessPrefix(l, s);
            return prefix ? prefix + ' ' + noun : noun;
        }

        /* ════════════════ HARMONY GENERATORS ════════════════ */
        const harmonyGenerators = {
            random: () => Array.from({ length: 5 }, () => mkHex(randHue(), 40 + Math.random() * 50, 25 + Math.random() * 60)),
            pastel: () => {
                const base = randHue();
                const spread = 18 + Math.random() * 18;
                return [0, 1, 2, 3, 4].map(i => mkHex(base + i * spread, 25 + Math.random() * 25, 76 + Math.random() * 14));
            },
            monochromatic: () => {
                const h = randHue();
                const s = 45 + Math.random() * 30;
                return [14, 30, 48, 66, 84].map(l => mkHex(h, s + (Math.random() * 10 - 5), l + (Math.random() * 6 - 3)));
            },
            analogous: () => {
                const h = randHue();
                return [-40, -20, 0, 20, 40].map(o => mkHex(h + o, 50 + Math.random() * 30, 42 + Math.random() * 30));
            },
            complementary: () => {
                const h = randHue(), h2 = (h + 180) % 360;
                return [[h, 28], [h, 50], [h2, 50], [h, 72], [h2, 30]].map(([hue, l]) => mkHex(hue, 55 + Math.random() * 25, l + (Math.random() * 8 - 4)));
            },
            triadic: () => {
                const h1 = randHue(), h2 = (h1 + 120) % 360, h3 = (h1 + 240) % 360;
                return [[h1, 35], [h2, 35], [h3, 35], [h1, 68], [h2, 68]].map(([hue, l]) => mkHex(hue, 55 + Math.random() * 25, l + (Math.random() * 8 - 4)));
            }
        };

        /* ════════════════ ICONS ════════════════ */
        const LOCK_ICON = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 0110 0v4"/></svg>';
        const UNLOCK_ICON = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="11" width="18" height="11" rx="2"/><path d="M7 11V7a5 5 0 019.9-1"/></svg>';
        const SHUFFLE_ICON = '<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M16 3h5v5"/><path d="M4 20L21 3"/><path d="M21 16v5h-5"/><path d="M15 15l6 6"/><path d="M4 4l5 5"/></svg>';

        /* ════════════════ STATE ════════════════ */
        let palette = Array.from({ length: 5 }, () => ({ hex: '#cccccc', locked: false, name: '' }));
        let currentMode = 'random';

        const row = document.getElementById('paletteRow');
        const hueMarkers = document.getElementById('hueMarkers');
        const brandMark = document.getElementById('brandMark');
        const toast = document.getElementById('toast');

        /* ════════════════ RENDER ════════════════ */
        function render() {
            row.innerHTML = palette.map((sw, i) => {
                const rgb = hexToRgb(sw.hex) || [204, 204, 204];
                const lum = relLuminance(rgb[0], rgb[1], rgb[2]);
                const isLight = lum > 0.55;
                const iconColor = isLight ? 'rgba(0,0,0,0.55)' : 'rgba(255,255,255,0.85)';
                const iconBg = isLight ? 'rgba(0,0,0,0.07)' : 'rgba(255,255,255,0.16)';
                const hexUpper = sw.hex.toUpperCase();
                return `
    <div class="swatch">
      <div class="swatch-color" data-i="${i}" style="background:${sw.hex}">
        <div class="hole"></div>
        <div class="swatch-actions" style="--icon-color:${iconColor};--icon-bg:${iconBg}">
          <button class="icon-btn" data-action="lock" data-i="${i}" title="${sw.locked ? 'Unlock color' : 'Lock color'}" aria-label="${sw.locked ? 'Unlock color' : 'Lock color'}">${sw.locked ? LOCK_ICON : UNLOCK_ICON}</button>
          <button class="icon-btn" data-action="shuffle" data-i="${i}" title="Shuffle this color" aria-label="Shuffle this color">${SHUFFLE_ICON}</button>
        </div>
        <div class="copy-hint" style="--icon-color:${iconColor}">Click to copy</div>
      </div>
      <div class="swatch-label">
        <div class="swatch-name">${sw.name}</div>
        <div class="swatch-codes">
          <input class="hex-input" data-i="${i}" value="${hexUpper}" maxlength="7" spellcheck="false" aria-label="Hex code">
          <span class="rgb-value">${rgb[0]}, ${rgb[1]}, ${rgb[2]}</span>
        </div>
        <div class="lock-badge">${sw.locked ? 'LOCKED' : ''}</div>
      </div>
    </div>`;
            }).join('');
            renderHueStrip();
            brandMark.style.background = palette[0].hex;
        }

        function renderHueStrip() {
            hueMarkers.innerHTML = palette.map(sw => {
                const [h] = hexToHsl(sw.hex);
                const pct = (h / 360) * 100;
                return `<div class="hue-marker" style="left:${pct}%;background:${sw.hex}"></div>`;
            }).join('');
        }

        /* live-update a single swatch while typing, without re-rendering (keeps input focus) */
        function updateSwatchLive(i, hex) {
            const colorEls = row.querySelectorAll('.swatch-color');
            const el = colorEls[i];
            if (!el) return;
            el.style.background = hex;
            const rgb = hexToRgb(hex);
            const rgbEl = el.parentElement.querySelector('.rgb-value');
            if (rgbEl) rgbEl.textContent = `${rgb[0]}, ${rgb[1]}, ${rgb[2]}`;
            const lum = relLuminance(rgb[0], rgb[1], rgb[2]);
            const isLight = lum > 0.55;
            const iconColor = isLight ? 'rgba(0,0,0,0.55)' : 'rgba(255,255,255,0.85)';
            const iconBg = isLight ? 'rgba(0,0,0,0.07)' : 'rgba(255,255,255,0.16)';
            const actions = el.querySelector('.swatch-actions');
            const hint = el.querySelector('.copy-hint');
            if (actions) { actions.style.setProperty('--icon-color', iconColor); actions.style.setProperty('--icon-bg', iconBg); }
            if (hint) { hint.style.setProperty('--icon-color', iconColor); }
            if (i === 0) brandMark.style.background = hex;
        }

        function commitHexEdit(i, inputEl) {
            const norm = normalizeHex(inputEl.value);
            if (norm) {
                palette[i].hex = norm;
                palette[i].name = getColorName(norm);
            }
            render();
        }

        /* ════════════════ GENERATE ════════════════ */
        function generate() {
            const fn = harmonyGenerators[currentMode] || harmonyGenerators.random;
            const fresh = fn();
            palette.forEach((sw, i) => {
                if (!sw.locked) {
                    sw.hex = fresh[i];
                    sw.name = getColorName(sw.hex);
                }
            });
            render();
        }

        /* ════════════════ TOAST ════════════════ */
        let toastTimer = null;
        function showToast(msg) {
            toast.textContent = msg;
            toast.classList.add('show');
            clearTimeout(toastTimer);
            toastTimer = setTimeout(() => toast.classList.remove('show'), 1600);
        }

        /* ════════════════ CLIPBOARD ════════════════ */
        function fallbackCopy(text) {
            const ta = document.createElement('textarea');
            ta.value = text; ta.style.position = 'fixed'; ta.style.opacity = '0';
            ta.style.left = '-9999px';
            document.body.appendChild(ta);
            ta.select();
            try { document.execCommand('copy'); } catch (e) { }
            document.body.removeChild(ta);
        }
        function copyToClipboard(text) {
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(text).catch(() => fallbackCopy(text));
            } else {
                fallbackCopy(text);
            }
        }

        /* ════════════════ EVENTS ════════════════ */
        row.addEventListener('click', e => {
            const btn = e.target.closest('.icon-btn');
            if (btn) {
                const i = +btn.dataset.i;
                if (btn.dataset.action === 'lock') {
                    palette[i].locked = !palette[i].locked;
                    render();
                } else if (btn.dataset.action === 'shuffle') {
                    palette[i].hex = mkHex(randHue(), 40 + Math.random() * 50, 25 + Math.random() * 60);
                    palette[i].name = getColorName(palette[i].hex);
                    render();
                }
                return;
            }
            const colorArea = e.target.closest('.swatch-color');
            if (colorArea) {
                const i = +colorArea.dataset.i;
                const hexUpper = palette[i].hex.toUpperCase();
                copyToClipboard(hexUpper);
                showToast(hexUpper + ' copied');
            }
        });

        row.addEventListener('input', e => {
            if (e.target.classList.contains('hex-input')) {
                const i = +e.target.dataset.i;
                const norm = normalizeHex(e.target.value);
                if (norm) updateSwatchLive(i, norm);
            }
        });
        row.addEventListener('focusout', e => {
            if (e.target.classList.contains('hex-input')) {
                const i = +e.target.dataset.i;
                commitHexEdit(i, e.target);
            }
        });
        row.addEventListener('keydown', e => {
            if (e.target.classList.contains('hex-input') && e.key === 'Enter') {
                e.target.blur();
            }
        });

        document.getElementById('modePills').addEventListener('click', e => {
            const btn = e.target.closest('.pill');
            if (!btn) return;
            document.querySelectorAll('.pill').forEach(p => p.classList.remove('active'));
            btn.classList.add('active');
            currentMode = btn.dataset.mode;
            generate();
        });

        document.getElementById('generateBtn').addEventListener('click', generate);

        document.querySelectorAll('.export-btn').forEach(btn => {
            btn.addEventListener('click', () => {
                const type = btn.dataset.export;
                let text = '', msg = '';
                if (type === 'hex') {
                    text = palette.map(p => p.hex.toUpperCase()).join(', ');
                    msg = 'Hex codes copied';
                } else if (type === 'css') {
                    text = ':root {\\n' + palette.map((p, i) => '  --color-' + (i + 1) + ': ' + p.hex + ';').join('\\n') + '\\n}';
                    msg = 'CSS variables copied';
                } else if (type === 'json') {
                    text = JSON.stringify(palette.map(p => ({ name: p.name, hex: p.hex })), null, 2);
                    msg = 'JSON copied';
                }
                copyToClipboard(text);
                showToast(msg);
            });
        });

        document.addEventListener('keydown', e => {
            const tag = (e.target.tagName || '').toLowerCase();
            if (tag === 'input' || tag === 'textarea') return;
            if (e.code === 'Space' || e.key === ' ') {
                e.preventDefault();
                generate();
            } else if (e.key >= '1' && e.key <= '5') {
                const i = +e.key - 1;
                palette[i].locked = !palette[i].locked;
                render();
            }
        });

        /* ════════════════ INIT ════════════════ */
        generate();