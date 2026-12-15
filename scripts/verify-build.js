/**
 * verify-build.js
 *
 * Verifies generated domicile pages, comparison pages, the interactive
 * domiciles.html screener, JSON-LD schema, and sitemap.xml.
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const domiciles = JSON.parse(fs.readFileSync(path.join(ROOT, 'data', 'domiciles.json'), 'utf8'));
const compareFiles = [
    'bc-vs-alberta.html',
    'alberta-vs-barbados.html',
    'bc-vs-barbados.html',
    'bermuda-vs-cayman.html',
    'vermont-vs-utah.html',
    'guernsey-vs-cayman.html'
];

const errors = [];

function checkHtmlLinks(filePath) {
    const html = fs.readFileSync(filePath, 'utf8');
    const dir = path.dirname(filePath);
    const hrefRegex = /href="([^"]+)"/g;
    let m;
    while ((m = hrefRegex.exec(html)) !== null) {
        const href = m[1];
        if (href.startsWith('http://') || href.startsWith('https://') || href.startsWith('mailto:') || href.startsWith('#')) continue;
        const [relPath] = href.split('#');
        if (!relPath) continue;
        const resolved = path.resolve(dir, relPath);
        if (!fs.existsSync(resolved)) {
            errors.push(`Broken link in ${path.relative(ROOT, filePath)}: ${href}`);
        }
    }
}

function checkJsonLd(filePath, expectedDateModified) {
    const html = fs.readFileSync(filePath, 'utf8');
    const m = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    if (!m) {
        errors.push(`Missing JSON-LD in ${path.relative(ROOT, filePath)}`);
        return null;
    }
    try {
        const parsed = JSON.parse(m[1]);
        const graph = parsed['@graph'] || [parsed];
        const webPage = graph.find(n => n['@type'] === 'WebPage');
        if (!webPage) errors.push(`Missing WebPage in JSON-LD: ${path.relative(ROOT, filePath)}`);
        if (expectedDateModified) {
            if (webPage && webPage.dateModified !== expectedDateModified) {
                errors.push(`dateModified mismatch in ${path.relative(ROOT, filePath)}: got ${webPage.dateModified}, expected ${expectedDateModified}`);
            }
        } else if (webPage && webPage.dateModified) {
            errors.push(`Unexpected dateModified on unverified domicile: ${path.relative(ROOT, filePath)}`);
        }
        return graph;
    } catch (e) {
        errors.push(`Invalid JSON-LD in ${path.relative(ROOT, filePath)}: ${e.message}`);
        return null;
    }
}

// 1. Verify all 68 domicile pages
for (const d of domiciles) {
    const fp = path.join(ROOT, 'domiciles', `${d.slug}.html`);
    if (!fs.existsSync(fp)) {
        errors.push(`Missing domicile page: ${fp}`);
        continue;
    }
    const html = fs.readFileSync(fp, 'utf8');
    if (!/<title>.*<\/title>/.test(html)) errors.push(`Missing title: ${d.slug}`);
    if (!html.includes('property="og:title"') || !html.includes('name="twitter:card"')) {
        errors.push(`Missing OG/X tags: ${d.slug}`);
    }
    if (d.last_verified && !html.includes(`Regulator / Statute Verified: ${d.last_verified}`)) {
        errors.push(`Missing Regulator / Statute Verified badge: ${d.slug}`);
    }
    const graph = checkJsonLd(fp, d.last_verified);
    if (graph && !graph.some(n => n['@type'] === 'Dataset')) {
        errors.push(`Missing Dataset in JSON-LD: ${d.slug}`);
    }
    if (d.regulator && d.regulator.name && graph && !graph.some(n => n['@type'] === 'GovernmentService')) {
        errors.push(`Missing GovernmentService in JSON-LD: ${d.slug}`);
    }
    checkHtmlLinks(fp);
}

// 2. Verify all 6 comparison pages
for (const f of compareFiles) {
    const fp = path.join(ROOT, 'compare', f);
    if (!fs.existsSync(fp)) {
        errors.push(`Missing compare page: ${f}`);
        continue;
    }
    const html = fs.readFileSync(fp, 'utf8');
    if (!html.includes('rel="canonical"')) errors.push(`Missing canonical: ${f}`);
    if (!html.includes('property="og:title"') || !html.includes('name="twitter:card"')) errors.push(`Missing OG/X: ${f}`);
    if (!html.includes('Key Takeaways for Canadian Parents')) errors.push(`Missing Takeaways: ${f}`);
    if (!html.includes('../index.html#project-brief')) errors.push(`Missing Project Brief CTA: ${f}`);
    const m = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    if (!m) {
        errors.push(`Missing JSON-LD: ${f}`);
    } else {
        try {
            const parsed = JSON.parse(m[1]);
            const wp = (parsed['@graph'] || [parsed]).find(n => n['@type'] === 'WebPage');
            if (!wp || !wp.dateModified) errors.push(`Missing WebPage dateModified: ${f}`);
        } catch (e) {
            errors.push(`Invalid JSON-LD in ${f}: ${e.message}`);
        }
    }
    checkHtmlLinks(fp);
}

// 3. Verify domiciles.html interactive screener
const dirPath = path.join(ROOT, 'domiciles.html');
const dirHtml = fs.readFileSync(dirPath, 'utf8');
const requiredIds = [
    'id="domicile-screener"',
    'id="screener-search"',
    'id="screener-sort"',
    'id="screener-verified"',
    'id="screener-counter"',
    'id="screener-list"',
    'id="screener-empty"'
];
for (const token of requiredIds) {
    if (!dirHtml.includes(token)) errors.push(`domiciles.html missing ${token}`);
}

const requiredRegions = ['all', 'canada', 'us', 'offshore-caribbean', 'europe-uk', 'middle-east-asia'];
for (const r of requiredRegions) {
    if (!dirHtml.includes(`data-region-pill="${r}"`)) errors.push(`domiciles.html missing region pill: ${r}`);
}

const requiredSorts = ['captives-desc', 'capital-asc', 'verified-desc', 'name-asc'];
for (const s of requiredSorts) {
    if (!dirHtml.includes(`value="${s}"`)) errors.push(`domiciles.html missing sort option: ${s}`);
}

// Verify every domicile link is statically rendered in initial DOM
const rowMatches = dirHtml.match(/class="screener-row /g) || [];
if (rowMatches.length !== domiciles.length) {
    errors.push(`Expected ${domiciles.length} screener rows in domiciles.html, found ${rowMatches.length}`);
}
for (const d of domiciles) {
    if (!dirHtml.includes(`href="domiciles/${d.slug}.html"`)) {
        errors.push(`domiciles.html missing static link to domiciles/${d.slug}.html`);
    }
}

// Verify inline vanilla JS parses cleanly
const inlineScripts = [...dirHtml.matchAll(/<script>([\s\S]*?)<\/script>/g)];
const screenerScript = inlineScripts.find(m => m[1].includes('screener-list'));
if (!screenerScript) {
    errors.push('domiciles.html missing inline screener script');
} else {
    try {
        new Function(screenerScript[1]);
    } catch (e) {
        errors.push(`Syntax error in domiciles.html inline screener script: ${e.message}`);
    }
}

if (!dirHtml.includes('Popular Domicile Comparisons')) errors.push('Missing Popular Domicile Comparisons on domiciles.html');
for (const f of compareFiles) {
    if (!dirHtml.includes(`compare/${f}`)) errors.push(`domiciles.html missing link to compare/${f}`);
}
checkHtmlLinks(dirPath);

// 4. Verify sitemap.xml
const sitemap = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
for (const f of compareFiles) {
    if (!sitemap.includes(`https://canadiancaptive.com/compare/${f}`)) {
        errors.push(`sitemap.xml missing compare/${f}`);
    }
}

console.log(`Checked ${domiciles.length} domicile pages, ${compareFiles.length} comparison pages, domiciles.html (${rowMatches.length} static screener rows), and sitemap.xml.`);
console.log(`Verification errors: ${errors.length}`);
if (errors.length > 0) {
    console.error(errors.join('\n'));
    process.exit(1);
}
console.log('ALL CHECKS PASSED!');
