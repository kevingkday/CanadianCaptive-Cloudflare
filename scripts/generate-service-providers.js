/**
 * generate-service-providers.js
 *
 * Reads data/service-providers.json and generates:
 *   1. service-providers.html — filterable by category and domicile
 *   2. A "Service providers" section on each domiciles/<slug>.html page
 *      whose domicile name is listed in domiciles_served
 *
 * Later batches should keep slugs stable and union new domicile names into
 * domiciles_served instead of adding a second record for the same firm.
 * Use mergeProviderRecord() for that.
 *
 * Usage:  node scripts/generate-service-providers.js
 * Also invoked at the end of scripts/generate-domiciles.js.
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const DATA_FILE = path.join(ROOT, 'data', 'service-providers.json');
const DOMICILES_FILE = path.join(ROOT, 'data', 'domiciles.json');
const OUTPUT_FILE = path.join(ROOT, 'service-providers.html');
const DOMICILES_DIR = path.join(ROOT, 'domiciles');
const SITEMAP_FILE = path.join(ROOT, 'sitemap.xml');
const SECTION_START = '<!-- service-providers:start -->';
const SECTION_END = '<!-- service-providers:end -->';

const CATEGORIES = [
    'Captive Manager',
    'Legal & Tax Counsel',
    'Actuarial & Feasibility',
    'Independent Auditor',
    'Fronting Carrier',
    'Banking & Asset Management'
];

function helpers() {
    return require('./generate-domiciles');
}

function escapeHtml(value) {
    return String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');
}

function loadProviders() {
    const data = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    if (!Array.isArray(data)) {
        throw new Error('data/service-providers.json must be an array');
    }
    const slugs = new Set();
    data.forEach((record) => {
        if (!record.slug || slugs.has(record.slug)) {
            throw new Error(`Duplicate or missing slug: ${record.slug}`);
        }
        slugs.add(record.slug);
        if (!CATEGORIES.includes(record.category)) {
            throw new Error(`${record.slug} has unknown category ${record.category}`);
        }
        (record.secondary_categories || []).forEach((category) => {
            if (!CATEGORIES.includes(category) || category === record.category) {
                throw new Error(`${record.slug} has invalid secondary category ${category}`);
            }
        });
        if (!record.description || record.description.length > 325) {
            throw new Error(`${record.slug} description must be 1-325 characters`);
        }
        if (!Array.isArray(record.source_urls) || record.source_urls.length === 0) {
            throw new Error(`${record.slug} needs at least one source_urls entry`);
        }
        if (!/^\d{4}-\d{2}-\d{2}$/.test(record.last_verified || '')) {
            throw new Error(`${record.slug} needs last_verified YYYY-MM-DD`);
        }
    });
    return data;
}

function loadDomiciles() {
    return JSON.parse(fs.readFileSync(DOMICILES_FILE, 'utf8'));
}

function latestVerified(providers) {
    return providers.map((p) => p.last_verified).filter(Boolean).sort().pop() || '';
}

function disclaimerText(verifiedDate) {
    return `This listing is informational, not an endorsement. It is compiled from public regulator and firm sources. Last verified ${verifiedDate}.`;
}

function providerMatchesCategory(provider, category) {
    if (category === 'All') return true;
    return provider.category === category || (provider.secondary_categories || []).includes(category);
}

function domicileList(provider) {
    return (provider.domiciles_served || []).slice().sort((a, b) => a.localeCompare(b));
}

function contactBlock(provider) {
    const rows = [];
    if (provider.headquarters) {
        rows.push(`<div class="flex items-start gap-2 text-secondary"><span class="material-symbols-outlined text-base">location_on</span><span>${escapeHtml(provider.headquarters)}</span></div>`);
    }
    if (provider.contact_email) {
        rows.push(`<div class="flex items-center gap-2 text-secondary"><span class="material-symbols-outlined text-base">mail</span><a href="mailto:${escapeHtml(provider.contact_email)}" class="hover:text-primary transition-colors hover:underline break-all">${escapeHtml(provider.contact_email)}</a></div>`);
    }
    if (provider.phone) {
        rows.push(`<div class="flex items-center gap-2 text-secondary"><span class="material-symbols-outlined text-base">phone</span><span>${escapeHtml(provider.phone)}</span></div>`);
    }
    if (provider.regulatory_license_ref) {
        rows.push(`<div class="flex items-start gap-2 text-secondary"><span class="material-symbols-outlined text-base">badge</span><span>${escapeHtml(provider.regulatory_license_ref)}</span></div>`);
    }
    return rows.join('\n');
}

function linkRow(provider) {
    const practiceDiffers = provider.captive_practice_url && provider.captive_practice_url !== provider.website;
    return `<div class="flex flex-col gap-2">
        <a href="${escapeHtml(provider.website)}" target="_blank" rel="noopener noreferrer" class="w-full text-center border border-primary/30 text-primary px-4 py-2.5 rounded-lg text-sm font-semibold hover:bg-primary hover:text-on-primary transition-all inline-flex items-center justify-center gap-1.5">Website<span class="material-symbols-outlined text-sm">open_in_new</span></a>
        ${practiceDiffers ? `<a href="${escapeHtml(provider.captive_practice_url)}" target="_blank" rel="noopener noreferrer" class="w-full text-center border border-slate-200 text-slate-700 px-4 py-2.5 rounded-lg text-sm font-semibold hover:border-primary hover:text-primary transition-all inline-flex items-center justify-center gap-1.5">Captive practice page<span class="material-symbols-outlined text-sm">open_in_new</span></a>` : ''}
    </div>`;
}

function buildCard(provider) {
    const domiciles = domicileList(provider).map((name) =>
        `<span class="inline-block bg-red-50 text-red-700 border border-red-200 px-2 py-0.5 rounded text-[11px] font-semibold">${escapeHtml(name)}</span>`
    ).join(' ');
    const secondary = (provider.secondary_categories || []).map((category) =>
        `<span class="inline-block bg-slate-50 text-slate-600 border border-slate-200 px-2 py-0.5 rounded text-[11px] font-medium">${escapeHtml(category)}</span>`
    ).join(' ');
    const categories = [provider.category, ...(provider.secondary_categories || [])].join('|');
    return `            <article class="provider-card bg-surface-container-lowest border border-outline-variant/10 rounded-xl p-8 shadow-sm flex flex-col justify-between hover:shadow-md transition-all" data-category="${escapeHtml(categories)}" data-domiciles="${escapeHtml(domicileList(provider).join('|'))}" data-name="${escapeHtml(provider.firm_name).toLowerCase()}">
                <div>
                    <div class="flex items-start justify-between gap-4 mb-4">
                        <div>
                            <span class="inline-block bg-slate-100 text-slate-700 px-2.5 py-1 rounded text-xs font-semibold tracking-wide border border-slate-200 mb-2">${escapeHtml(provider.category)}</span>
                            <h3 class="font-headline font-bold text-xl text-on-surface leading-tight">${escapeHtml(provider.firm_name)}</h3>
                        </div>
                        <span class="inline-flex items-center gap-1 bg-emerald-50 border border-emerald-200 text-emerald-700 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider shrink-0">
                            <span class="material-symbols-outlined text-[12px]">verified</span> ${escapeHtml(provider.last_verified)}
                        </span>
                    </div>
                    ${secondary ? `<div class="flex flex-wrap gap-1.5 mb-3">${secondary}</div>` : ''}
                    <div class="flex flex-wrap gap-1.5 mb-4">${domiciles}</div>
                    <p class="text-secondary text-sm leading-relaxed mb-6">${escapeHtml(provider.description)}</p>
                    <div class="space-y-2.5 border-t border-outline-variant/10 pt-4 mb-6 text-sm">
                        ${contactBlock(provider)}
                    </div>
                </div>
                ${linkRow(provider)}
            </article>`;
}

function buildSection(domicileName, providers, pathPrefix) {
    const verifiedDate = latestVerified(providers);
    const cards = providers
        .slice()
        .sort((a, b) => a.category.localeCompare(b.category) || a.firm_name.localeCompare(b.firm_name))
        .map((provider) => {
            const practice = provider.captive_practice_url || provider.website;
            return `<a href="${escapeHtml(practice)}" target="_blank" rel="noopener noreferrer" class="block bg-surface-container-lowest border border-outline-variant/10 rounded-xl p-6 hover:shadow-md transition-all">
                <div class="flex items-start justify-between gap-3 mb-2">
                    <h3 class="font-headline font-bold text-lg text-on-surface">${escapeHtml(provider.firm_name)}</h3>
                    <span class="text-[10px] font-bold uppercase tracking-wider text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded shrink-0">${escapeHtml(provider.last_verified)}</span>
                </div>
                <div class="text-xs font-semibold text-slate-600 mb-3">${escapeHtml(provider.category)}</div>
                <p class="text-sm text-secondary leading-relaxed mb-4">${escapeHtml(provider.description)}</p>
                <div class="text-sm text-primary font-semibold inline-flex items-center gap-1">Captive practice page <span class="material-symbols-outlined text-sm">open_in_new</span></div>
            </a>`;
        }).join('\n');

    return `        <section id="service-providers" class="py-16 bg-surface border-t border-outline-variant/10">
            <div class="max-w-7xl mx-auto px-6">
                <div class="mb-8 max-w-3xl">
                    <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-red-50 border border-red-200 text-red-700 mb-4">
                        <span class="material-symbols-outlined text-sm">handshake</span> Service providers
                    </span>
                    <h2 class="text-3xl font-headline font-bold text-on-surface mb-3">Service providers</h2>
                    <p class="text-secondary text-sm leading-relaxed">${escapeHtml(disclaimerText(verifiedDate))} A firm is listed for ${escapeHtml(domicileName)} when a regulator names it there, or when the firm's own site states captive services in ${escapeHtml(domicileName)} or in Canada.</p>
                </div>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
                    ${cards}
                </div>
                <div class="mt-8">
                    <a href="${pathPrefix}service-providers.html" class="text-primary font-semibold text-sm inline-flex items-center gap-1 hover:underline">Browse the full service-provider directory <span class="material-symbols-outlined text-sm">arrow_forward</span></a>
                </div>
            </div>
        </section>`;
}

function injectDomicileSections(providers) {
    const domiciles = loadDomiciles();
    let injected = 0;
    domiciles.forEach((domicile) => {
        const filePath = path.join(DOMICILES_DIR, `${domicile.slug}.html`);
        if (!fs.existsSync(filePath)) return;
        const matches = providers.filter((provider) => (provider.domiciles_served || []).includes(domicile.name));
        let html = fs.readFileSync(filePath, 'utf8');
        const block = matches.length
            ? `\n${SECTION_START}\n${buildSection(domicile.name, matches, '../')}\n${SECTION_END}\n`
            : '';
        const pattern = new RegExp(`${SECTION_START}[\\s\\S]*?${SECTION_END}\\n?`);
        if (pattern.test(html)) {
            html = html.replace(pattern, block);
        } else if (block && html.includes('<!-- Action Button Section -->')) {
            html = html.replace('<!-- Action Button Section -->', `${block}\n        <!-- Action Button Section -->`);
        } else if (block) {
            console.warn(`  ! No insertion point in domiciles/${domicile.slug}.html`);
            return;
        }
        fs.writeFileSync(filePath, html, 'utf8');
        if (matches.length) {
            injected += 1;
            console.log(`  ✓ domiciles/${domicile.slug}.html (${matches.length} providers)`);
        }
    });
    return injected;
}

function updateSitemapDate(verifiedDate) {
    if (!verifiedDate || !fs.existsSync(SITEMAP_FILE)) return;
    const xml = fs.readFileSync(SITEMAP_FILE, 'utf8');
    const updated = xml.replace(
        /(<loc>https:\/\/canadiancaptive\.com\/service-providers\.html<\/loc>\s*<lastmod>)[^<]+(<\/lastmod>)/,
        `$1${verifiedDate}$2`
    );
    if (updated !== xml) {
        fs.writeFileSync(SITEMAP_FILE, updated, 'utf8');
        console.log(`  ✓ sitemap.xml service-providers lastmod ${verifiedDate}`);
    }
}

function generatePage(providers) {
    const { TAILWIND_CONFIG, buildFaviconLinks, buildNav, buildFooter, socialMetaTags } = helpers();
    const domiciles = loadDomiciles();
    const totalCount = domiciles.length;
    const verifiedDate = latestVerified(providers);
    const domicileNames = Array.from(new Set(providers.flatMap((provider) => provider.domiciles_served || []))).sort();
    const pageTitle = 'Captive Insurance Service Providers | CanadianCaptive.com';
    const pageDescription = `Filterable directory of captive managers, counsel, actuaries, auditors, fronting carriers, and asset managers compiled from public regulator and firm sources. Last verified ${verifiedDate}.`;
    const pageUrl = 'https://canadiancaptive.com/service-providers.html';
    const cards = providers.map(buildCard).join('\n');
    const categoryButtons = ['All', ...CATEGORIES].map((category, index) => {
        const active = index === 0
            ? 'bg-primary text-on-primary border-primary'
            : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300';
        return `                        <button type="button" onclick="selectCategory('${escapeHtml(category)}', this)" class="category-btn px-4 py-2 rounded-lg text-sm font-medium border transition-all ${active} whitespace-nowrap">${escapeHtml(category)}</button>`;
    }).join('\n');
    const domicileOptions = ['<option value="All">All domiciles</option>']
        .concat(domicileNames.map((name) => `<option value="${escapeHtml(name)}">${escapeHtml(name)}</option>`))
        .join('');

    const html = `<!DOCTYPE html>
<html class="light" lang="en">
<head>
    <!-- Google tag (gtag.js) -->
    <script async src="https://www.googletagmanager.com/gtag/js?id=G-XW6PXCXNZC"></script>
    <script>
      window.dataLayer = window.dataLayer || [];
      function gtag(){dataLayer.push(arguments);}
      gtag('js', new Date());
      gtag('config', 'G-XW6PXCXNZC');
    </script>
    <meta charset="utf-8" />
    <meta content="width=device-width, initial-scale=1.0" name="viewport" />
${buildFaviconLinks('')}
    <meta name="description" content="${escapeHtml(pageDescription)}" />
    <link rel="canonical" href="${pageUrl}" />
${socialMetaTags({ title: escapeHtml(pageTitle), description: escapeHtml(pageDescription), url: pageUrl, type: 'website' })}
    <title>${escapeHtml(pageTitle)}</title>
    <script src="https://cdn.tailwindcss.com?plugins=forms,container-queries"></script>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&amp;display=swap" rel="stylesheet" />
    <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=swap" rel="stylesheet" />
    <script id="tailwind-config">${TAILWIND_CONFIG}</script>
    <style>
        .material-symbols-outlined { font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24; display: inline-block; vertical-align: middle; }
        .horizon-line { height: 2px; background: linear-gradient(90deg, #b41d25 0%, transparent 100%); width: 40%; }
        .glass-nav { background-color: rgba(255, 255, 255, 0.8); backdrop-filter: blur(24px); }
    </style>
</head>
<body class="bg-surface font-body text-on-surface antialiased">
${buildNav('', 'service-providers', totalCount)}

    <main class="pt-24">
        <section class="py-20 md:py-28 bg-surface relative overflow-hidden">
            <div class="max-w-3xl mx-auto px-6 relative z-10 text-center">
                <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-red-50 border border-red-200 text-red-700 mb-6">
                    <span class="material-symbols-outlined text-sm">handshake</span> Public-source directory
                </span>
                <h1 class="text-4xl md:text-5xl font-headline font-extrabold tracking-tight text-on-surface leading-tight mb-6">
                    Captive Insurance Service Providers
                </h1>
                <div class="horizon-line mx-auto mb-6"></div>
                <p class="text-lg md:text-xl text-secondary leading-relaxed mb-8">
                    Captive managers, legal and tax counsel, actuarial and feasibility firms, auditors, fronting carriers, and banking or asset managers named in public sources for Canadian and other listed domiciles.
                </p>
                <a href="#submit-provider" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-inverse-surface text-inverse-on-surface text-sm font-semibold hover:opacity-90 transition-all shadow-sm">
                    <span class="material-symbols-outlined text-base text-emerald-300">verified</span>
                    List or Verify Your Firm
                    <span class="material-symbols-outlined text-sm">arrow_downward</span>
                </a>
            </div>
        </section>

        <section class="pb-24 bg-surface">
            <div class="max-w-7xl mx-auto px-6">
                <div class="bg-amber-50 border border-amber-200 text-amber-950 rounded-xl px-5 py-4 mb-8 text-sm leading-relaxed">
                    ${escapeHtml(disclaimerText(verifiedDate))} Blank contact fields were not confirmed in a primary source. Personal email addresses are not listed.
                </div>
                <div class="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-outline-variant/10 mb-10 flex flex-col gap-6">
                    <div class="flex flex-col md:flex-row gap-4 justify-between items-center">
                        <div class="relative w-full md:max-w-md">
                            <span class="material-symbols-outlined absolute left-3.5 top-3 text-slate-400">search</span>
                            <input type="text" id="search-box" oninput="filterProviders()" placeholder="Search providers by name..." class="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-red-700">
                        </div>
                        <label class="flex items-center gap-2 text-sm text-slate-600 w-full md:w-auto">
                            <span class="font-semibold whitespace-nowrap">Domicile</span>
                            <select id="domicile-filter" onchange="filterProviders()" class="w-full md:w-auto px-3 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-red-700">
                                ${domicileOptions}
                            </select>
                        </label>
                    </div>
                    <div class="flex gap-2 overflow-x-auto w-full pb-1">
${categoryButtons}
                    </div>
                </div>

                <div id="providers-grid" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
${cards}
                </div>

                <div id="empty-state" class="hidden text-center py-20 bg-white border border-outline-variant/10 rounded-2xl shadow-sm">
                    <span class="material-symbols-outlined text-slate-300 text-6xl mb-4">person_search</span>
                    <h3 class="font-headline font-bold text-xl mb-2 text-on-surface">No service providers found</h3>
                    <p class="text-secondary text-sm">Try another category, domicile, or search term.</p>
                </div>
            </div>
        </section>

        <!-- Service Provider Verification & Listing Submission -->
        <section id="submit-provider" class="py-20 md:py-24 bg-surface-container-low border-t border-outline-variant/10 scroll-mt-24">
            <div class="max-w-7xl mx-auto px-6">
                <div class="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
                    <!-- Editorial Left Column -->
                    <div class="lg:col-span-5 space-y-6">
                        <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-semibold uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <span class="material-symbols-outlined text-sm">verified</span>
                            Free Verified Directory Listing
                        </span>
                        <h2 class="text-3xl md:text-4xl font-headline font-extrabold tracking-tight text-on-surface leading-tight">
                            List or Verify Your Firm
                        </h2>
                        <div class="horizon-line"></div>
                        <p class="text-secondary text-base leading-relaxed">
                            Standard verified listings are <strong class="text-on-surface">free</strong> for licensed captive insurance service providers serving Canadian or international captive structures.
                        </p>
                        <p class="text-secondary text-sm leading-relaxed">
                            Looking for category prominence or placement on high-intent domicile profiles? <strong class="text-on-surface">Featured Partner</strong> and <strong class="text-on-surface">Domicile Sponsorship</strong> placements are available upon request.
                        </p>

                        <div class="bg-inverse-surface text-inverse-on-surface rounded-2xl p-6 space-y-4 shadow-sm">
                            <div class="text-xs font-label uppercase tracking-widest text-emerald-300 font-semibold">What You Receive</div>
                            <ul class="space-y-3 text-sm text-secondary-fixed-dim">
                                <li class="flex items-start gap-2.5">
                                    <span class="material-symbols-outlined text-emerald-300 text-base mt-0.5 shrink-0">check_circle</span>
                                    <span><strong class="text-white">Verified Badge</strong> once regulatory registration or professional standing is confirmed.</span>
                                </li>
                                <li class="flex items-start gap-2.5">
                                    <span class="material-symbols-outlined text-emerald-300 text-base mt-0.5 shrink-0">check_circle</span>
                                    <span><strong class="text-white">Direct Discovery</strong> by CFOs and risk managers evaluating feasibility, formation, and management.</span>
                                </li>
                                <li class="flex items-start gap-2.5">
                                    <span class="material-symbols-outlined text-emerald-300 text-base mt-0.5 shrink-0">check_circle</span>
                                    <span><strong class="text-white">Optional Sponsorship</strong> for Featured Partner cards and specific domicile profile placements.</span>
                                </li>
                            </ul>
                        </div>
                    </div>

                    <!-- Submission Form Card -->
                    <div class="lg:col-span-7">
                        <div id="provider-form-card" class="bg-surface-container-lowest rounded-2xl shadow-sm border border-outline-variant/15 overflow-hidden">
                            <div class="bg-inverse-surface text-inverse-on-surface px-6 md:px-8 py-4 flex flex-wrap items-center justify-between gap-2">
                                <div class="text-sm font-bold tracking-tight">Service Provider Verification Application</div>
                                <span id="sp-prefill-badge" class="hidden text-[0.7rem] font-semibold bg-emerald-500/20 text-emerald-200 px-2.5 py-1 rounded border border-emerald-400/30"></span>
                            </div>

                            <form id="provider-submission-form" class="p-6 md:p-8 space-y-5" novalidate>
                                <div id="sp-form-error" class="hidden rounded-xl bg-red-50 border border-red-200 px-4 py-3 text-xs sm:text-sm text-red-800 font-medium" role="alert"></div>

                                <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                                    <div>
                                        <label for="sp-firm-name" class="block text-xs font-label font-semibold uppercase tracking-wider text-on-surface mb-1.5">Firm Name <span class="text-primary">*</span></label>
                                        <input type="text" id="sp-firm-name" name="firm_name" required autocomplete="organization"
                                            placeholder="e.g., Pacific Captive Management Ltd."
                                            class="w-full px-4 py-2.5 rounded-xl border border-outline-variant/30 bg-surface text-sm text-on-surface placeholder:text-secondary/60 focus:border-primary focus:ring-1 focus:ring-primary" />
                                    </div>
                                    <div>
                                        <label for="sp-category" class="block text-xs font-label font-semibold uppercase tracking-wider text-on-surface mb-1.5">Service Category <span class="text-primary">*</span></label>
                                        <select id="sp-category" name="service_category" required
                                            class="w-full px-4 py-2.5 rounded-xl border border-outline-variant/30 bg-surface text-sm text-on-surface focus:border-primary focus:ring-1 focus:ring-primary">
                                            <option value="">Select a category...</option>
                                            <option value="Captive Manager">Captive Manager</option>
                                            <option value="Legal & Tax Counsel">Legal &amp; Tax Counsel</option>
                                            <option value="Actuarial & Feasibility">Actuarial &amp; Feasibility</option>
                                            <option value="Independent Auditor">Independent Auditor</option>
                                            <option value="Fronting Carrier">Fronting Carrier</option>
                                            <option value="Banking & Asset Management">Banking &amp; Asset Management</option>
                                            <option value="Other">Other</option>
                                        </select>
                                    </div>
                                </div>

                                <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                                    <div>
                                        <label for="sp-contact-name" class="block text-xs font-label font-semibold uppercase tracking-wider text-on-surface mb-1.5">Primary Contact Name <span class="text-primary">*</span></label>
                                        <input type="text" id="sp-contact-name" name="contact_name" required autocomplete="name"
                                            placeholder="Full name &amp; title"
                                            class="w-full px-4 py-2.5 rounded-xl border border-outline-variant/30 bg-surface text-sm text-on-surface placeholder:text-secondary/60 focus:border-primary focus:ring-1 focus:ring-primary" />
                                    </div>
                                    <div>
                                        <label for="sp-email" class="block text-xs font-label font-semibold uppercase tracking-wider text-on-surface mb-1.5">Corporate Email <span class="text-primary">*</span></label>
                                        <input type="email" id="sp-email" name="corporate_email" required autocomplete="email"
                                            placeholder="name@yourfirm.com"
                                            class="w-full px-4 py-2.5 rounded-xl border border-outline-variant/30 bg-surface text-sm text-on-surface placeholder:text-secondary/60 focus:border-primary focus:ring-1 focus:ring-primary" />
                                    </div>
                                </div>

                                <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                                    <div>
                                        <label for="sp-website" class="block text-xs font-label font-semibold uppercase tracking-wider text-on-surface mb-1.5">Website URL <span class="text-primary">*</span></label>
                                        <input type="url" id="sp-website" name="website_url" required autocomplete="url"
                                            placeholder="https://yourfirm.com"
                                            class="w-full px-4 py-2.5 rounded-xl border border-outline-variant/30 bg-surface text-sm text-on-surface placeholder:text-secondary/60 focus:border-primary focus:ring-1 focus:ring-primary" />
                                    </div>
                                    <div>
                                        <label for="sp-license" class="block text-xs font-label font-semibold uppercase tracking-wider text-on-surface mb-1.5">Regulatory License / Registration # <span class="text-secondary font-normal normal-case">(optional)</span></label>
                                        <input type="text" id="sp-license" name="license_number"
                                            placeholder="e.g., BCFSA / BMA / CIMA license ID"
                                            class="w-full px-4 py-2.5 rounded-xl border border-outline-variant/30 bg-surface text-sm text-on-surface placeholder:text-secondary/60 focus:border-primary focus:ring-1 focus:ring-primary" />
                                    </div>
                                </div>

                                <div>
                                    <label for="sp-domiciles" class="block text-xs font-label font-semibold uppercase tracking-wider text-on-surface mb-1.5">Active Domiciles Served <span class="text-primary">*</span></label>
                                    <input type="text" id="sp-domiciles" name="active_domiciles" required
                                        placeholder="e.g., British Columbia, Alberta, Barbados, Bermuda, Cayman Islands"
                                        class="w-full px-4 py-2.5 rounded-xl border border-outline-variant/30 bg-surface text-sm text-on-surface placeholder:text-secondary/60 focus:border-primary focus:ring-1 focus:ring-primary" />
                                    <p class="text-[0.7rem] text-secondary mt-1">Comma-separated list of jurisdictions where your firm actively serves captive clients.</p>
                                </div>

                                <div>
                                    <div class="flex items-center justify-between mb-1.5">
                                        <label for="sp-description" class="block text-xs font-label font-semibold uppercase tracking-wider text-on-surface">Brief Firm Description <span class="text-secondary font-normal normal-case">(max 300 chars)</span></label>
                                        <span id="sp-desc-count" class="text-[0.7rem] font-medium text-secondary">0 / 300</span>
                                    </div>
                                    <textarea id="sp-description" name="firm_description" rows="3" maxlength="300"
                                        placeholder="Summarize your captive practice, key specialties, and Canadian parent experience..."
                                        class="w-full px-4 py-2.5 rounded-xl border border-outline-variant/30 bg-surface text-sm text-on-surface placeholder:text-secondary/60 focus:border-primary focus:ring-1 focus:ring-primary"></textarea>
                                </div>

                                <div class="rounded-xl bg-surface-container-low border border-outline-variant/20 p-4">
                                    <label for="sp-sponsorship" class="flex items-start gap-3 cursor-pointer select-none">
                                        <input type="checkbox" id="sp-sponsorship" name="sponsorship_interest"
                                            class="mt-0.5 h-4 w-4 rounded border-outline-variant/40 text-primary focus:ring-primary" />
                                        <span class="text-sm text-on-surface font-medium leading-snug">
                                            I&rsquo;m interested in Featured Partner / Domicile Page Sponsorship opportunities
                                            <span class="block text-xs text-secondary font-normal mt-0.5">We&rsquo;ll follow up with placement availability and editorial guidelines.</span>
                                        </span>
                                    </label>
                                </div>

                                <div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
                                    <p class="text-xs text-secondary">
                                        Submissions are reviewed by our editorial team before publication.
                                    </p>
                                    <button type="submit" id="sp-submit-btn"
                                        class="bg-primary text-on-primary px-7 py-3.5 rounded-xl font-bold text-sm hover:opacity-90 transition-all inline-flex items-center justify-center gap-2 shrink-0 shadow-sm">
                                        <span>Submit for Verification</span>
                                        <span class="material-symbols-outlined text-base">arrow_forward</span>
                                    </button>
                                </div>
                            </form>

                            <!-- Inline Confirmation State -->
                            <div id="sp-confirmation" class="hidden p-8 md:p-10 text-center space-y-4">
                                <div class="w-14 h-14 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-700 mx-auto flex items-center justify-center">
                                    <span class="material-symbols-outlined text-3xl">verified</span>
                                </div>
                                <h3 class="text-2xl font-headline font-bold text-on-surface">Verification Request Received</h3>
                                <p id="sp-confirmation-summary" class="text-sm text-secondary max-w-lg mx-auto leading-relaxed"></p>
                                <div id="sp-confirmation-sponsorship" class="hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-200">
                                    <span class="material-symbols-outlined text-sm">workspace_premium</span>
                                    Flagged for Featured Partner / Domicile Sponsorship follow-up
                                </div>
                                <div class="pt-4 flex flex-col sm:flex-row items-center justify-center gap-3">
                                    <button type="button" id="sp-submit-another"
                                        class="px-5 py-2.5 rounded-xl border border-outline-variant/30 text-sm font-semibold text-on-surface hover:border-primary/40 hover:text-primary transition-colors">
                                        Submit Another Firm
                                    </button>
                                    <a href="mailto:hello@canadiancaptive.com?subject=Service%20Provider%20Verification%20Credentials"
                                        class="text-xs font-semibold text-primary hover:underline">
                                        Email supporting credentials to hello@canadiancaptive.com
                                    </a>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    </main>

${buildFooter('')}

    <script>
        let activeCategory = 'All';

        function filterProviders() {
            const query = document.getElementById('search-box').value.toLowerCase();
            const domicile = document.getElementById('domicile-filter').value;
            const cards = document.querySelectorAll('.provider-card');
            let visibleCount = 0;

            cards.forEach(card => {
                const name = card.getAttribute('data-name') || '';
                const categories = (card.getAttribute('data-category') || '').split('|');
                const domiciles = (card.getAttribute('data-domiciles') || '').split('|');
                const matchesSearch = !query || name.includes(query);
                const matchesCategory = activeCategory === 'All' || categories.indexOf(activeCategory) !== -1;
                const matchesDomicile = domicile === 'All' || domiciles.indexOf(domicile) !== -1;
                if (matchesSearch && matchesCategory && matchesDomicile) {
                    card.classList.remove('hidden');
                    visibleCount++;
                } else {
                    card.classList.add('hidden');
                }
            });

            const emptyState = document.getElementById('empty-state');
            const grid = document.getElementById('providers-grid');
            if (visibleCount === 0) {
                emptyState.classList.remove('hidden');
                grid.classList.add('hidden');
            } else {
                emptyState.classList.add('hidden');
                grid.classList.remove('hidden');
            }
        }

        function selectCategory(cat, btn) {
            activeCategory = cat;
            document.querySelectorAll('.category-btn').forEach(b => {
                b.className = 'category-btn px-4 py-2 rounded-lg text-sm font-medium border transition-all bg-white text-slate-600 border-slate-200 hover:border-slate-300 whitespace-nowrap';
            });
            btn.className = 'category-btn px-4 py-2 rounded-lg text-sm font-medium border transition-all bg-primary text-on-primary border-primary whitespace-nowrap';
            filterProviders();
        }

        // --- Service Provider Verification Form & Domicile Pre-fill ---
        (function () {
            var form = document.getElementById('provider-submission-form');
            if (!form) return;

            var domicilesInput = document.getElementById('sp-domiciles');
            var prefillBadge = document.getElementById('sp-prefill-badge');
            var descInput = document.getElementById('sp-description');
            var descCount = document.getElementById('sp-desc-count');
            var errorBox = document.getElementById('sp-form-error');
            var submitBtn = document.getElementById('sp-submit-btn');
            var confirmationBox = document.getElementById('sp-confirmation');
            var confirmationSummary = document.getElementById('sp-confirmation-summary');
            var confirmationSponsorship = document.getElementById('sp-confirmation-sponsorship');
            var submitAnotherBtn = document.getElementById('sp-submit-another');

            // Auto-prefill Active Domiciles Served from ?domicile=...
            try {
                var params = new URLSearchParams(window.location.search);
                var prefillDomicile = (params.get('domicile') || '').trim();
                if (prefillDomicile && domicilesInput && !domicilesInput.value) {
                    domicilesInput.value = prefillDomicile;
                    if (prefillBadge) {
                        prefillBadge.textContent = 'Pre-filled: ' + prefillDomicile;
                        prefillBadge.classList.remove('hidden');
                    }
                }
            } catch (e) {
                // Ignore malformed query string
            }

            // Live character counter for description
            if (descInput && descCount) {
                descInput.addEventListener('input', function () {
                    descCount.textContent = descInput.value.length + ' / 300';
                });
            }

            function showError(msg, focusEl) {
                if (errorBox) {
                    errorBox.textContent = msg;
                    errorBox.classList.remove('hidden');
                    errorBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
                }
                if (focusEl && typeof focusEl.focus === 'function') {
                    focusEl.focus();
                }
            }

            function clearError() {
                if (!errorBox) return;
                errorBox.textContent = '';
                errorBox.classList.add('hidden');
            }

            function setSubmitting(isSubmitting) {
                if (!submitBtn) return;
                submitBtn.disabled = isSubmitting;
                submitBtn.classList.toggle('opacity-70', isSubmitting);
                submitBtn.classList.toggle('cursor-wait', isSubmitting);
                var labelSpan = submitBtn.querySelector('span');
                if (labelSpan) {
                    labelSpan.textContent = isSubmitting ? 'Submitting...' : 'Submit for Verification';
                }
            }

            form.addEventListener('submit', function (e) {
                e.preventDefault();
                clearError();

                var firmEl = document.getElementById('sp-firm-name');
                var catEl = document.getElementById('sp-category');
                var contactEl = document.getElementById('sp-contact-name');
                var emailEl = document.getElementById('sp-email');
                var websiteEl = document.getElementById('sp-website');

                var firmName = (firmEl.value || '').trim();
                var category = (catEl.value || '').trim();
                var contactName = (contactEl.value || '').trim();
                var email = (emailEl.value || '').trim();
                var website = (websiteEl.value || '').trim();
                var domicilesServed = (domicilesInput.value || '').trim();
                var licenseNumber = (document.getElementById('sp-license').value || '').trim();
                var description = (descInput.value || '').trim();
                var sponsorshipChecked = Boolean(document.getElementById('sp-sponsorship').checked);

                var requiredChecks = [
                    { val: firmName, el: firmEl, label: 'Firm Name' },
                    { val: category, el: catEl, label: 'Service Category' },
                    { val: contactName, el: contactEl, label: 'Primary Contact Name' },
                    { val: email, el: emailEl, label: 'Corporate Email' },
                    { val: website, el: websiteEl, label: 'Website URL' },
                    { val: domicilesServed, el: domicilesInput, label: 'Active Domiciles Served' }
                ];
                for (var i = 0; i < requiredChecks.length; i++) {
                    if (!requiredChecks[i].val) {
                        showError('Please complete the required field: ' + requiredChecks[i].label + '.', requiredChecks[i].el);
                        return;
                    }
                }
                if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)) {
                    showError('Please enter a valid corporate email address.', emailEl);
                    return;
                }
                if (!/^https?:\\/\\//i.test(website)) {
                    website = 'https://' + website;
                    websiteEl.value = website;
                }
                if (description.length > 300) {
                    showError('Brief Firm Description must be 300 characters or fewer.', descInput);
                    return;
                }

                setSubmitting(true);

                var subjectTag = sponsorshipChecked
                    ? 'Service Provider Verification [Sponsorship Inquiry]: ' + firmName
                    : 'Service Provider Verification: ' + firmName;

                var payload = {
                    _subject: subjectTag,
                    submission_type: 'Service Provider Verification',
                    sponsorship_interest: sponsorshipChecked ? 'Yes - Featured Partner / Domicile Sponsorship' : 'No - Standard Free Verified Listing',
                    firm_name: firmName,
                    service_category: category,
                    contact_name: contactName,
                    corporate_email: email,
                    website_url: website,
                    active_domiciles: domicilesServed,
                    license_number: licenseNumber || 'Not provided',
                    firm_description: description || 'Not provided'
                };

                var mailtoBody = [
                    'Firm Name: ' + firmName,
                    'Service Category: ' + category,
                    'Primary Contact: ' + contactName,
                    'Corporate Email: ' + email,
                    'Website URL: ' + website,
                    'Active Domiciles Served: ' + domicilesServed,
                    'License / Registration #: ' + (licenseNumber || 'Not provided'),
                    'Sponsorship Interest: ' + payload.sponsorship_interest,
                    'Description: ' + (description || 'Not provided')
                ].join('\\n');
                var mailtoHref = 'mailto:kevin@canadiancaptive.com?subject=' + encodeURIComponent(subjectTag) + '&body=' + encodeURIComponent(mailtoBody);

                function showConfirmation(deliveredOk, fallbackReason) {
                    form.classList.add('hidden');
                    if (confirmationSummary) {
                        if (deliveredOk) {
                            confirmationSummary.textContent = 'Thank you, ' + contactName + '. We have received the verification request for ' + firmName + ' (' + category + ' — ' + domicilesServed + '). Our editorial team will review your details and follow up at ' + email + '.';
                        } else {
                            confirmationSummary.textContent = 'Your details for ' + firmName + ' are ready, but our notification service returned an error' + (fallbackReason ? ' (' + fallbackReason + ')' : '') + '. Please click the email link below to send your pre-filled application directly to kevin@canadiancaptive.com.';
                        }
                    }
                    var emailLink = confirmationBox ? confirmationBox.querySelector('a[href^="mailto:"]') : null;
                    if (emailLink) {
                        emailLink.href = mailtoHref;
                        emailLink.textContent = deliveredOk
                            ? 'Email supporting credentials to kevin@canadiancaptive.com'
                            : 'Send Pre-Filled Application via Email (kevin@canadiancaptive.com)';
                    }
                    if (confirmationSponsorship) {
                        confirmationSponsorship.classList.toggle('hidden', !sponsorshipChecked);
                    }
                    if (confirmationBox) {
                        confirmationBox.classList.remove('hidden');
                        confirmationBox.scrollIntoView({ behavior: 'smooth', block: 'center' });
                    }
                }

                var controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
                var timeoutId = controller ? setTimeout(function () { controller.abort(); }, 10000) : null;

                try {
                    fetch('/api/submit', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
                        body: JSON.stringify(payload),
                        signal: controller ? controller.signal : undefined
                    }).then(function (res) {
                        return res.json().catch(function () { return {}; }).then(function (data) {
                            var ok = res.ok && data.ok === true;
                            showConfirmation(ok, data.error || (res.ok ? '' : 'HTTP ' + res.status));
                        });
                    }).catch(function () {
                        showConfirmation(false, 'network error');
                    }).finally(function () {
                        if (timeoutId) clearTimeout(timeoutId);
                        setSubmitting(false);
                    });
                } catch (err) {
                    if (timeoutId) clearTimeout(timeoutId);
                    setSubmitting(false);
                    showConfirmation(false, 'request error');
                }
            });

            if (submitAnotherBtn) {
                submitAnotherBtn.addEventListener('click', function () {
                    form.reset();
                    if (descCount) descCount.textContent = '0 / 300';
                    clearError();
                    if (confirmationBox) confirmationBox.classList.add('hidden');
                    form.classList.remove('hidden');
                });
            }
        })();
    </script>
</body>
</html>`;

    fs.writeFileSync(OUTPUT_FILE, html, 'utf8');
    console.log(`  ✓ service-providers.html (${providers.length} providers)`);
}

/**
 * Merge a later-batch record into an existing list.
 * Same slug: union domiciles_served and secondary_categories, then overlay other fields.
 * New slug: append. Returns the updated array (not written to disk).
 */
function mergeProviderRecord(providers, record) {
    const next = providers.slice();
    const index = next.findIndex((provider) => provider.slug === record.slug);
    if (index === -1) {
        next.push(record);
        return next;
    }
    const current = next[index];
    next[index] = {
        ...current,
        ...record,
        domiciles_served: Array.from(new Set([...(current.domiciles_served || []), ...(record.domiciles_served || [])])),
        secondary_categories: Array.from(new Set([...(current.secondary_categories || []), ...(record.secondary_categories || [])]))
            .filter((category) => category !== (record.category || current.category))
    };
    return next;
}

function generateAll() {
    console.log('Reading service provider data...');
    const providers = loadProviders();
    generatePage(providers);
    injectDomicileSections(providers);
    updateSitemapDate(latestVerified(providers));
}

module.exports = {
    generateAll,
    mergeProviderRecord,
    loadProviders,
    CATEGORIES
};

if (require.main === module) {
    generateAll();
}
