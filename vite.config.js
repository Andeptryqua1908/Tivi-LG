import { defineConfig } from 'vite';
import tailwindcss from '@tailwindcss/vite';

function oklchToHex(lStr, cStr, hStr) {
  const l = lStr.endsWith('%') ? parseFloat(lStr) / 100 : parseFloat(lStr);
  const c = parseFloat(cStr);
  const h = (parseFloat(hStr) * Math.PI) / 180;

  const a = c * Math.cos(h);
  const b = c * Math.sin(h);

  const l_ = l + 0.3963377774 * a + 0.2158037573 * b;
  const m_ = l - 0.1055613458 * a - 0.0638541728 * b;
  const s_ = l - 0.0894841775 * a - 1.2914855480 * b;

  const l3 = l_ * l_ * l_;
  const m3 = m_ * m_ * m_;
  const s3 = s_ * s_ * s_;

  let r = +4.0767416621 * l3 - 3.3077115913 * m3 + 0.2309699292 * s3;
  let g = -1.2684380046 * l3 + 2.6097574011 * m3 - 0.3413193965 * s3;
  let bl = -0.0041960863 * l3 - 0.7034186147 * m3 + 1.7076147010 * s3;

  const toSrgb = (v) => {
    const clamped = Math.max(0, Math.min(1, v));
    const gamma = clamped <= 0.0031308 ? 12.92 * clamped : 1.055 * Math.pow(clamped, 1 / 2.4) - 0.055;
    return Math.round(Math.max(0, Math.min(255, gamma * 255)))
      .toString(16)
      .padStart(2, '0');
  };

  return `#${toSrgb(r)}${toSrgb(g)}${toSrgb(bl)}`;
}

function unwrapAtBlocks(css, headerRegex) {
  let result = css;
  let match;
  while ((match = headerRegex.exec(result)) !== null) {
    const startIdx = match.index;
    const openBraceIdx = startIdx + match[0].length - 1;
    let depth = 1;
    let i = openBraceIdx + 1;
    while (i < result.length && depth > 0) {
      if (result[i] === '{') depth++;
      else if (result[i] === '}') depth--;
      i++;
    }
    if (depth === 0) {
      const inner = result.slice(openBraceIdx + 1, i - 1);
      result = result.slice(0, startIdx) + inner + result.slice(i);
      headerRegex.lastIndex = 0;
    } else {
      break;
    }
  }
  return result;
}

function universalMobileCompatPlugin() {
  let isBuild = false;
  return {
    name: 'universal-mobile-compat',
    configResolved(config) {
      isBuild = config.command === 'build';
    },
    transformIndexHtml(html) {
      if (!isBuild) return html;
      // Remove the branch-root redirect script inside dist/index.html so dist/ never redirects to itself
      return html.replace(/<script data-gh-branch-redirect>[\s\S]*?<\/script>\s*/g, '');
    },
    generateBundle(_, bundle) {
      for (const fileName of Object.keys(bundle)) {
        const chunk = bundle[fileName];
        if (chunk.type === 'asset' && fileName.endsWith('.css')) {
          let css = String(chunk.source);

          // 1. Remove empty @layer declarations and unwrap @layer blocks for iOS < 15.4 & Android WebViews
          css = css.replace(/@layer\s+[a-zA-Z0-9_-]+\s*;/g, '');
          css = unwrapAtBlocks(css, /@layer\s+[a-zA-Z0-9_-]+\s*\{/g);

          // 2. Unwrap Tailwind v4's @supports fallback wrapper so --tw-* vars always initialize on all phones
          css = unwrapAtBlocks(css, /@supports\s*\(\(\(-webkit-hyphens:none\)\)[\s\S]*?\)\s*\{/g);

          // 3. Convert oklch(...) colors to universal #rrggbb hex
          css = css.replace(
            /oklch\(\s*([0-9.]+%?)\s+([0-9.]+)\s+([0-9.]+)\s*\)/g,
            (_, l, c, h) => oklchToHex(l, c, h)
          );

          // 4. Remove " in oklab" from linear-gradient directions
          css = css.replace(/\s+in\s+oklab/g, '');

          // 5. Expand logical properties & standalone translate/scale for older mobile browsers
          css = css.replace(
            /translate:var\(--tw-translate-x\)\s+var\(--tw-translate-y\)/g,
            'transform:translate(var(--tw-translate-x),var(--tw-translate-y))'
          );
          css = css.replace(
            /scale:var\(--tw-scale-x\)\s+var\(--tw-scale-y\)/g,
            'transform:scale(var(--tw-scale-x),var(--tw-scale-y))'
          );
          css = css.replace(/inset-inline:([^;}]+)/g, 'left:$1;right:$1');
          css = css.replace(/margin-inline:([^;}]+)/g, 'margin-left:$1;margin-right:$1');
          css = css.replace(/margin-block:([^;}]+)/g, 'margin-top:$1;margin-bottom:$1');
          css = css.replace(/padding-inline:([^;}]+)/g, 'padding-left:$1;padding-right:$1');
          css = css.replace(/padding-block:([^;}]+)/g, 'padding-top:$1;padding-bottom:$1');

          // 6. Add vh/vw fallbacks right before dvh/dvw declarations
          css = css.replace(/(max-height|height):([0-9.]+)dvh/g, '$1:$2vh;$1:$2dvh');
          css = css.replace(/(max-width|width):([0-9.]+)dvw/g, '$1:$2vw;$1:$2dvw');

          chunk.source = css;
        }
      }
    }
  };
}

export default defineConfig({
  base: './',
  plugins: [tailwindcss(), universalMobileCompatPlugin()],
  build: {
    target: ['es2019', 'safari13', 'ios13', 'chrome80'],
    cssTarget: ['safari13', 'ios13', 'chrome80'],
    rollupOptions: {
      output: {
        manualChunks: {
          three: ['three']
        }
      }
    }
  },
  server: {
    port: 5173,
    open: false
  }
});
