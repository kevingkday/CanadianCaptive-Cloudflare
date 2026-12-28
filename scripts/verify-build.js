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
const { COMPARISONS } = require('./generate-comparisons');
const compareFiles = COMPARISONS.map(c => `${c.slug}.html`);

const errors = [];

function checkHtmlLinks(filePath) {
    const html = fs.readFileSync(filePath, 'utf8').replace(/<script\b[\s\S]*?<\/script>/gi, '');
    const dir = path.dirname(filePath);
    const hrefRegex = /href="([^"]+)"/g;
    let m;
    while ((m = hrefRegex.exec(html)) !== null) {
        const href = m[1];
        if (href.startsWith('http://') || href.startsWith('https://') || href.startsWith('mailto:') || href.startsWith('#')) continue;
        const [relPath] = href.split(/[?#]/);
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

// 1. Verify all 77 domicile pages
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
    const expectedSpHref = `../service-providers.html?domicile=${encodeURIComponent(d.name)}#submit-provider`;
    if (!html.includes(`href="${expectedSpHref}"`)) {
        errors.push(`Missing service provider CTA link in ${d.slug}: expected ${expectedSpHref}`);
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

// 2. Verify all 24 comparison pages
for (const pair of COMPARISONS) {
    const f = `${pair.slug}.html`;
    const fp = path.join(ROOT, 'compare', f);
    if (!fs.existsSync(fp)) {
        errors.push(`Missing compare page: ${f}`);
        continue;
    }
    const html = fs.readFileSync(fp, 'utf8');
    if (!html.includes(`rel="canonical" href="https://canadiancaptive.com/compare/${f}"`)) {
        errors.push(`Missing apex canonical URL: ${f}`);
    }
    if (!html.includes('property="og:title"') || !html.includes('name="twitter:card"')) errors.push(`Missing OG/X: ${f}`);
    if (pair.group === 'canada-cross-border') {
        if (!html.includes('Key Takeaways for Canadian Parents')) errors.push(`Missing Canadian Takeaways heading: ${f}`);
    } else {
        if (!html.includes('>Key Takeaways<')) errors.push(`Missing global Key Takeaways heading: ${f}`);
        if (!html.includes('Notes for Canadian Parents')) errors.push(`Missing secondary Notes for Canadian Parents callout: ${f}`);
    }
    if (!html.includes('../index.html#project-brief')) errors.push(`Missing Project Brief CTA: ${f}`);
    const m = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    if (!m) {
        errors.push(`Missing JSON-LD: ${f}`);
    } else {
        try {
            const parsed = JSON.parse(m[1]);
            const wp = (parsed['@graph'] || [parsed]).find(n => n['@type'] === 'WebPage');
            if (!wp || !wp.dateModified) errors.push(`Missing WebPage dateModified: ${f}`);
            if (wp && !String(wp.url).startsWith('https://canadiancaptive.com/')) {
                errors.push(`Non-apex JSON-LD URL in ${f}: ${wp.url}`);
            }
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
if (!dirHtml.includes('href="2026-global-captive-domicile-audit.html"')) errors.push('Missing 2026 Audit Report banner link on domiciles.html');
for (const f of compareFiles) {
    if (!dirHtml.includes(`compare/${f}`)) errors.push(`domiciles.html missing link to compare/${f}`);
}
checkHtmlLinks(dirPath);

// 4. Verify 2026 Audit Report page
const auditFile = '2026-global-captive-domicile-audit.html';
const auditPath = path.join(ROOT, auditFile);
if (!fs.existsSync(auditPath)) {
    errors.push(`Missing audit report page: ${auditFile}`);
} else {
    const auditHtml = fs.readFileSync(auditPath, 'utf8');
    if (!auditHtml.includes(`rel="canonical" href="https://canadiancaptive.com/${auditFile}"`)) {
        errors.push(`Missing canonical URL in ${auditFile}`);
    }
    if (!auditHtml.includes('property="og:title"') || !auditHtml.includes('name="twitter:card"')) {
        errors.push(`Missing OG/X tags in ${auditFile}`);
    }
    const auditSections = [
        'Regional Breakdown',
        'Top 10 Largest Captive Domiciles',
        'Lowest Verified Minimum Pure-Captive Capital',
        'Fastest Verified Licensing Timelines',
        'Key Findings for Canadian Parents',
        'Methodology &amp; Primary-Source Verification'
    ];
    for (const s of auditSections) {
        if (!auditHtml.includes(s)) errors.push(`Missing section "${s}" in ${auditFile}`);
    }
    const m = auditHtml.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    if (!m) {
        errors.push(`Missing JSON-LD in ${auditFile}`);
    } else {
        try {
            const parsed = JSON.parse(m[1]);
            const graph = parsed['@graph'] || [parsed];
            const article = graph.find(n => n['@type'] === 'Article');
            const dataset = graph.find(n => n['@type'] === 'Dataset');
            const breadcrumb = graph.find(n => n['@type'] === 'BreadcrumbList');
            if (!article || !article.datePublished || !article.dateModified) {
                errors.push(`Missing Article JSON-LD or dates in ${auditFile}`);
            }
            if (!dataset) errors.push(`Missing Dataset JSON-LD in ${auditFile}`);
            if (!breadcrumb) errors.push(`Missing BreadcrumbList JSON-LD in ${auditFile}`);
        } catch (e) {
            errors.push(`Invalid JSON-LD in ${auditFile}: ${e.message}`);
        }
    }
    checkHtmlLinks(auditPath);
}

// 5. Verify service-providers.html submission & verification flow
const spPath = path.join(ROOT, 'service-providers.html');
if (!fs.existsSync(spPath)) {
    errors.push('Missing service-providers.html');
} else {
    const spHtml = fs.readFileSync(spPath, 'utf8');
    const spRequiredTokens = [
        'id="submit-provider"',
        'id="provider-submission-form"',
        'id="sp-firm-name"',
        'id="sp-category"',
        'id="sp-contact-name"',
        'id="sp-email"',
        'id="sp-website"',
        'id="sp-domiciles"',
        'id="sp-license"',
        'id="sp-description"',
        'id="sp-sponsorship"',
        "fetch('/api/submit'",
        'Service Provider Verification',
        'id="verified-badge"',
        'id="badge-domicile-select"',
        'id="badge-embed-code"',
        'assets/verified-provider-badge-2026.svg'
    ];
    for (const token of spRequiredTokens) {
        if (!spHtml.includes(token)) errors.push(`service-providers.html missing ${token}`);
    }
    const badgeSvgPath = path.join(ROOT, 'assets', 'verified-provider-badge-2026.svg');
    if (!fs.existsSync(badgeSvgPath)) {
        errors.push('Missing assets/verified-provider-badge-2026.svg');
    }
    const spScripts = [...spHtml.matchAll(/<script>([\s\S]*?)<\/script>/g)];
    const spFormScript = spScripts.find(m => m[1].includes('provider-submission-form'));
    if (!spFormScript) {
        errors.push('service-providers.html missing inline submission script');
    } else {
        try {
            new Function(spFormScript[1]);
        } catch (e) {
            errors.push(`Syntax error in service-providers.html inline script: ${e.message}`);
        }
    }
    checkHtmlLinks(spPath);
}

// 5b. Verify per-domicile /service-providers/<slug>.html pages
const spDir = path.join(ROOT, 'service-providers');
let spDomicileFiles = [];
if (!fs.existsSync(spDir)) {
    errors.push('Missing service-providers/ directory');
} else {
    spDomicileFiles = fs.readdirSync(spDir).filter(f => f.endsWith('.html'));
    if (spDomicileFiles.length === 0) {
        errors.push('No generated HTML files in service-providers/');
    }
    for (const f of spDomicileFiles) {
        const fp = path.join(spDir, f);
        const html = fs.readFileSync(fp, 'utf8');
        if (!html.includes('rel="canonical"')) errors.push(`Missing canonical in service-providers/${f}`);
        if (!html.includes('property="og:title"') || !html.includes('name="twitter:card"')) {
            errors.push(`Missing OG/X in service-providers/${f}`);
        }
        if (!html.includes('application/ld+json')) errors.push(`Missing JSON-LD in service-providers/${f}`);
        checkHtmlLinks(fp);
    }
}

// 5c. Verify /calculators/*.html interactive tools
const calcFiles = ['excise-tax-calculator.html', 'capital-estimator.html'];
for (const f of calcFiles) {
    const fp = path.join(ROOT, 'calculators', f);
    if (!fs.existsSync(fp)) {
        errors.push(`Missing calculator page: calculators/${f}`);
        continue;
    }
    const html = fs.readFileSync(fp, 'utf8');
    if (!html.includes(`rel="canonical" href="https://canadiancaptive.com/calculators/${f}"`)) {
        errors.push(`Missing apex canonical in calculators/${f}`);
    }
    if (!html.includes('property="og:title"') || !html.includes('name="twitter:card"')) {
        errors.push(`Missing OG/X in calculators/${f}`);
    }
    const m = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    if (!m) {
        errors.push(`Missing JSON-LD in calculators/${f}`);
    } else {
        try {
            const parsed = JSON.parse(m[1]);
            const graph = parsed['@graph'] || [parsed];
            const app = graph.find(n => n['@type'] === 'WebApplication');
            const bc = graph.find(n => n['@type'] === 'BreadcrumbList');
            if (!app || !app.dateModified) errors.push(`Missing WebApplication JSON-LD or dateModified in calculators/${f}`);
            if (!bc) errors.push(`Missing BreadcrumbList JSON-LD in calculators/${f}`);
        } catch (e) {
            errors.push(`Invalid JSON-LD in calculators/${f}: ${e.message}`);
        }
    }
    const inlineScripts = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)];
    const calcScript = inlineScripts.find(s => s[1].includes('function ') && !s[1].includes('gtag('));
    if (!calcScript) {
        errors.push(`Missing inline calculator script in calculators/${f}`);
    } else {
        try {
            new Function(calcScript[1]);
        } catch (e) {
            errors.push(`Syntax error in calculators/${f} inline script: ${e.message}`);
        }
    }
    checkHtmlLinks(fp);
}

// 5d. Verify /guides/*.html evergreen guides
const guideFiles = [
    'cra-captive-tax-deductibility.html',
    'fronting-carrier-fees-canada.html',
    'pure-vs-cell-vs-group-captives.html',
    'canadian-industry-captives.html'
];
for (const f of guideFiles) {
    const fp = path.join(ROOT, 'guides', f);
    if (!fs.existsSync(fp)) {
        errors.push(`Missing guide page: guides/${f}`);
        continue;
    }
    const html = fs.readFileSync(fp, 'utf8');
    if (!html.includes(`rel="canonical" href="https://canadiancaptive.com/guides/${f}"`)) {
        errors.push(`Missing apex canonical in guides/${f}`);
    }
    if (!html.includes('property="og:title"') || !html.includes('name="twitter:card"')) {
        errors.push(`Missing OG/X in guides/${f}`);
    }
    const m = html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/);
    if (!m) {
        errors.push(`Missing JSON-LD in guides/${f}`);
    } else {
        try {
            const parsed = JSON.parse(m[1]);
            const graph = parsed['@graph'] || [parsed];
            const article = graph.find(n => n['@type'] === 'Article');
            const faq = graph.find(n => n['@type'] === 'FAQPage');
            const bc = graph.find(n => n['@type'] === 'BreadcrumbList');
            if (!article || article.dateModified !== '2026-12-28') {
                errors.push(`Missing Article JSON-LD or dateModified 2026-12-28 in guides/${f}`);
            }
            if (!faq || !Array.isArray(faq.mainEntity) || faq.mainEntity.length < 3) {
                errors.push(`Missing FAQPage JSON-LD with >=3 questions in guides/${f}`);
            }
            if (!bc) errors.push(`Missing BreadcrumbList JSON-LD in guides/${f}`);
        } catch (e) {
            errors.push(`Invalid JSON-LD in guides/${f}: ${e.message}`);
        }
    }
    checkHtmlLinks(fp);
}

// 6. Verify sitemap.xml
const sitemap = fs.readFileSync(path.join(ROOT, 'sitemap.xml'), 'utf8');
if (!sitemap.includes(`https://canadiancaptive.com/${auditFile}`)) {
    errors.push(`sitemap.xml missing ${auditFile}`);
}
for (const f of calcFiles) {
    if (!sitemap.includes(`https://canadiancaptive.com/calculators/${f}`)) {
        errors.push(`sitemap.xml missing calculators/${f}`);
    }
}
for (const f of guideFiles) {
    if (!sitemap.includes(`https://canadiancaptive.com/guides/${f}`)) {
        errors.push(`sitemap.xml missing guides/${f}`);
    }
}
for (const f of compareFiles) {
    if (!sitemap.includes(`https://canadiancaptive.com/compare/${f}`)) {
        errors.push(`sitemap.xml missing compare/${f}`);
    }
}
for (const f of spDomicileFiles) {
    if (!sitemap.includes(`https://canadiancaptive.com/service-providers/${f}`)) {
        errors.push(`sitemap.xml missing service-providers/${f}`);
    }
}

console.log(`Checked ${domiciles.length} domicile pages, ${compareFiles.length} comparison pages, ${spDomicileFiles.length} domicile provider pages, ${calcFiles.length} calculators, ${guideFiles.length} guides, 1 audit report, domiciles.html (${rowMatches.length} static screener rows), service-providers.html, and sitemap.xml.`);
console.log(`Verification errors: ${errors.length}`);
if (errors.length > 0) {
    console.error(errors.join('\n'));
    process.exit(1);
}
console.log('ALL CHECKS PASSED!');
