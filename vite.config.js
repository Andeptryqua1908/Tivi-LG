import fs from 'node:fs';
import path from 'node:path';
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

  const r = +4.0767416621 * l3 - 3.3077115913 * m3 + 0.2309699292 * s3;
  const g = -1.2684380046 * l3 + 2.6097574011 * m3 - 0.3413193965 * s3;
  const bl = -0.0041960863 * l3 - 0.7034186147 * m3 + 1.7076147010 * s3;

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

function transformCssForAllPhones(rawCss) {
  let css = String(rawCss);

  // 1. Remove empty @layer statements and unwrap @layer blocks (iOS < 15.4, Android & Zalo WebViews)
  css = css.replace(/@layer\s+[a-zA-Z0-9_-]+\s*;/g, '');
  css = unwrapAtBlocks(css, /@layer\s+[a-zA-Z0-9_-]+\s*\{/g);

  // 2. Unwrap Tailwind v4's @supports fallback wrapper so --tw-* vars always initialize
  css = unwrapAtBlocks(css, /@supports\s*\(\(\(-webkit-hyphens:none\)\)[\s\S]*?\)\s*\{/g);

  // 3. Convert oklch(...) colors to universal #rrggbb hex
  css = css.replace(
    /oklch\(\s*([0-9.]+%?)\s+([0-9.]+)\s+([0-9.]+)\s*\)/g,
    (_, l, c, h) => oklchToHex(l, c, h)
  );

  // 4. Remove " in oklab" from linear-gradient directions
  css = css.replace(/\s+in\s+oklab/g, '');

  // 5. Expand logical properties & standalone translate/scale for older mobile WebViews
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

  return css;
}

function zaloSingleFilePlugin() {
  let isBuild = false;
  let rootDir = process.cwd();

  return {
    name: 'zalo-singlefile-and-mobile-compat',
    enforce: 'post',
    configResolved(config) {
      isBuild = config.command === 'build';
      rootDir = config.root;
    },
    generateBundle(_, bundle) {
      if (!isBuild) return;

      const htmlAsset = bundle['index.html'];
      if (!htmlAsset || htmlAsset.type !== 'asset') return;

      let combinedCss = '';
      let combinedJs = '';
      const toDelete = [];

      for (const [fileName, item] of Object.entries(bundle)) {
        if (fileName === 'index.html') continue;
        if (item.type === 'asset' && fileName.endsWith('.css')) {
          combinedCss += transformCssForAllPhones(item.source) + '\n';
          toDelete.push(fileName);
        } else if (item.type === 'chunk' && fileName.endsWith('.js')) {
          combinedJs += item.code + '\n';
          toDelete.push(fileName);
        }
      }

      let html = String(htmlAsset.source);

      // 1. Strip the GitHub root-to-dist redirect script from the built standalone HTML
      html = html.replace(/<script data-gh-branch-redirect>[\s\S]*?<\/script>\s*/g, '');

      // 2. Remove Vite's external <script type="module" ...>, <link rel="modulepreload" ...>, and <link rel="stylesheet" ...>
      html = html.replace(/<script\b[^>]*\bsrc=["'][^"']*["'][^>]*>\s*<\/script>\s*/gi, '');
      html = html.replace(/<link\b[^>]*\brel=["']modulepreload["'][^>]*>\s*/gi, '');
      html = html.replace(/<link\b[^>]*\brel=["']stylesheet["'][^>]*>\s*/gi, '');

      // 3. Inline universal CSS right before </head>
      const safeCss = combinedCss.replace(/<\/style/gi, '<\\/style');
      html = html.replace(/<\/head>/i, () => `<style>\n${safeCss}\n</style>\n</head>`);

      // 4. Inline classic non-module IIFE JS right before </body> (works on https://, file://, content://, and Zalo!)
      const safeJs = combinedJs.replace(/<\/script/gi, '<\\/script');
      html = html.replace(
        /<\/body>/i,
        () => `<script>\n(function(){\n${safeJs}\n})();\n</script>\n</body>`
      );

      htmlAsset.source = html;

      // Clean up separate asset chunks since everything is now 100% self-contained in index.html
      for (const f of toDelete) {
        delete bundle[f];
      }
    },
    closeBundle() {
      if (!isBuild) return;
      const distHtml = path.resolve(rootDir, 'dist', 'index.html');
      const zaloHtml = path.resolve(rootDir, 'Green-Tet-3D-Zalo.html');
      if (fs.existsSync(distHtml)) {
        fs.copyFileSync(distHtml, zaloHtml);
      }
    }
  };
}

export default defineConfig({
  base: './',
  plugins: [tailwindcss(), zaloSingleFilePlugin()],
  build: {
    target: ['es2019', 'safari13', 'ios13', 'chrome80'],
    cssTarget: ['safari13', 'ios13', 'chrome80'],
    cssCodeSplit: false,
    assetsInlineLimit: 100000000,
    rollupOptions: {
      output: {
        inlineDynamicImports: true
      }
    }
  },
  server: {
    port: 5173,
    open: false
  }
});
