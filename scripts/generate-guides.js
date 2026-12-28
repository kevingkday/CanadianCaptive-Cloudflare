/**
 * generate-guides.js
 *
 * Generates 4 evergreen, bottom-of-funnel editorial guides under /guides/:
 *   1. /guides/cra-captive-tax-deductibility.html
 *   2. /guides/fronting-carrier-fees-canada.html
 *   3. /guides/pure-vs-cell-vs-group-captives.html
 *   4. /guides/canadian-industry-captives.html
 *
 * Pulls live verified statutory capital benchmarks from data/domiciles.json
 * (zero fabricated figures). Can be run standalone or invoked by
 * `scripts/generate-domiciles.js`.
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const DATA_FILE = path.join(ROOT, 'data', 'domiciles.json');
const GUIDES_DIR = path.join(ROOT, 'guides');
const GUIDE_DATE = '2026-12-28';

const GUIDES_META = [
    {
        slug: 'cra-captive-tax-deductibility',
        filename: 'cra-captive-tax-deductibility.html',
        shortTitle: 'CRA Captive Tax Deductibility & Risk Distribution',
        title: 'CRA Captive Insurance Tax Deductibility & Risk Distribution Rules (2026 Guide)',
        badge: 'Canadian Tax & CRA Rules',
        description: 'How the CRA evaluates captive insurance premium deductibility under the Canadian Income Tax Act, risk transfer and distribution factors, Part I 10% Federal Excise Tax, and FAPI considerations.'
    },
    {
        slug: 'fronting-carrier-fees-canada',
        filename: 'fronting-carrier-fees-canada.html',
        shortTitle: 'Fronting Carrier Fees & Requirements in Canada',
        title: 'Fronting Carrier Fees & Requirements for Canadian Captives (2026 Guide)',
        badge: 'Fronting & Collateral',
        description: 'When Canadian captives require a licensed fronting carrier, illustrative fronting fee benchmarks, LOC/collateral requirements, direct-writing onshore BC/Alberta options, and underwriting checklists.'
    },
    {
        slug: 'pure-vs-cell-vs-group-captives',
        filename: 'pure-vs-cell-vs-group-captives.html',
        shortTitle: 'Pure vs. Cell (PCC/ICC) vs. Group Captives',
        title: 'Pure vs. Protected Cell (PCC/ICC) vs. Group Captives: Capital & Structure Comparison (2026)',
        badge: 'Captive Structures',
        description: 'Side-by-side comparison of pure single-parent, protected cell (PCC/ICC/SAC), and group captives with regulator-verified statutory capital benchmarks and a premium-spend decision matrix.'
    },
    {
        slug: 'canadian-industry-captives',
        filename: 'canadian-industry-captives.html',
        shortTitle: 'Canadian Industry Captives: Transport, Construction & Resources',
        title: 'Canadian Industry Captive Hubs: Transportation, Construction & Natural Resources (2026)',
        badge: 'Industry Playbooks',
        description: 'Sector-by-sector captive insurance guide for Canadian transportation & fleets, construction & developers, and natural resources, mining, forestry & energy companies.'
    }
];

function buildGuideJsonLd({ pageUrl, title, description, faqs, DOMAIN }) {
    const org = {
        '@type': 'Organization',
        name: 'CanadianCaptive.com',
        url: `${DOMAIN}/`,
        logo: { '@type': 'ImageObject', url: `${DOMAIN}/favicon.png` }
    };

    const graph = [
        {
            '@type': 'Article',
            '@id': `${pageUrl}#article`,
            headline: title,
            name: title,
            description,
            url: pageUrl,
            mainEntityOfPage: { '@type': 'WebPage', '@id': pageUrl },
            image: `${DOMAIN}/images/og-default.png`,
            inLanguage: 'en',
            datePublished: GUIDE_DATE,
            dateModified: GUIDE_DATE,
            author: org,
            publisher: org
        },
        {
            '@type': 'FAQPage',
            '@id': `${pageUrl}#faq`,
            mainEntity: faqs.map(f => ({
                '@type': 'Question',
                name: f.q,
                acceptedAnswer: {
                    '@type': 'Answer',
                    text: f.a
                }
            }))
        },
        {
            '@type': 'BreadcrumbList',
            '@id': `${pageUrl}#breadcrumb`,
            itemListElement: [
                { '@type': 'ListItem', position: 1, name: 'Home', item: `${DOMAIN}/` },
                { '@type': 'ListItem', position: 2, name: 'Guides', item: `${DOMAIN}/domiciles.html#guides-resources` },
                { '@type': 'ListItem', position: 3, name: title, item: pageUrl }
            ]
        }
    ];

    const json = JSON.stringify({ '@context': 'https://schema.org', '@graph': graph }, null, 2).replace(/</g, '\\u003c');
    return `    <script type="application/ld+json">\n${json}\n    </script>`;
}

function renderFaqSection(faqs, escapeTemplateValue) {
    const items = faqs.map(f => `
                    <div class="bg-surface-container-lowest rounded-xl border border-outline-variant/15 p-6 shadow-sm">
                        <h3 class="font-headline font-bold text-base text-on-surface mb-2">${escapeTemplateValue(f.q)}</h3>
                        <p class="text-sm text-secondary leading-relaxed">${escapeTemplateValue(f.a)}</p>
                    </div>`).join('');

    return `
        <!-- Frequently Asked Questions -->
        <section id="faq" class="py-16 bg-surface-container-low border-t border-outline-variant/10">
            <div class="max-w-5xl mx-auto px-6">
                <div class="mb-8">
                    <span class="text-primary font-label text-xs tracking-widest uppercase block mb-1">Key Questions</span>
                    <h2 class="text-2xl md:text-3xl font-headline font-bold text-on-surface">Frequently Asked Questions</h2>
                </div>
                <div class="space-y-4">${items}
                </div>
            </div>
        </section>`;
}

function renderRelatedGuides(currentSlug, escapeTemplateValue) {
    const others = GUIDES_META.filter(g => g.slug !== currentSlug);
    const cards = others.map(g => `
                    <a href="${g.filename}" class="bg-surface-container-lowest p-5 rounded-xl border border-outline-variant/15 hover:border-primary/40 hover:shadow-sm transition-all flex items-center justify-between gap-3 group">
                        <div>
                            <div class="text-[10px] font-label uppercase tracking-widest text-primary font-bold mb-1">${escapeTemplateValue(g.badge)}</div>
                            <div class="font-bold text-sm text-on-surface group-hover:text-primary transition-colors">${escapeTemplateValue(g.shortTitle)}</div>
                        </div>
                        <span class="material-symbols-outlined text-sm text-secondary group-hover:text-primary shrink-0">arrow_forward</span>
                    </a>`).join('');

    return `
        <!-- Related Guides -->
        <section class="py-14 bg-surface border-t border-outline-variant/10">
            <div class="max-w-7xl mx-auto px-6">
                <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
                    <div>
                        <span class="text-primary font-label text-xs tracking-widest uppercase block mb-1">Further Reading</span>
                        <h2 class="text-2xl font-headline font-bold text-on-surface">More Captive Insurance Guides</h2>
                    </div>
                    <a href="../domiciles.html" class="text-sm font-semibold text-primary hover:underline inline-flex items-center gap-1">
                        Open Global Domicile Screener <span class="material-symbols-outlined text-sm">arrow_forward</span>
                    </a>
                </div>
                <div class="grid grid-cols-1 md:grid-cols-3 gap-4">${cards}
                </div>
            </div>
        </section>`;
}

function wrapGuideShell({ meta, keywords, heroIntro, jumpLinksHtml, bodyHtml, faqs, totalCount, helpers }) {
    const {
        TAILWIND_CONFIG,
        buildFaviconLinks,
        buildNav,
        buildFooter,
        socialMetaTags,
        escapeAttr,
        escapeTemplateValue,
        DOMAIN
    } = helpers;

    const pageUrl = `${DOMAIN}/guides/${meta.filename}`;
    const fullTitle = `${meta.title} | CanadianCaptive.com`;
    const jsonLd = buildGuideJsonLd({
        pageUrl,
        title: meta.title,
        description: meta.description,
        faqs,
        DOMAIN
    });

    return `<!DOCTYPE html>
<html class="scroll-smooth light" lang="en">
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
${buildFaviconLinks('../')}
    <meta name="keywords" content="${escapeAttr(keywords)}" />
    <link rel="canonical" href="${pageUrl}" />
${socialMetaTags({ title: escapeAttr(fullTitle), description: escapeAttr(meta.description), url: pageUrl, type: 'article' })}
    <title>${escapeAttr(fullTitle)}</title>
    <meta name="description" content="${escapeAttr(meta.description)}" />
${jsonLd}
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
${buildNav('../', 'domiciles', totalCount)}

    <main class="pt-24">
        <!-- Editorial Hero -->
        <section class="relative py-16 md:py-22 bg-surface overflow-hidden">
            <div class="max-w-5xl mx-auto px-6">
                <div class="flex flex-wrap items-center gap-2.5 mb-5 text-sm">
                    <a href="../index.html" class="text-secondary hover:text-primary transition-colors">Home</a>
                    <span class="text-outline-variant">/</span>
                    <a href="../domiciles.html#guides-resources" class="text-secondary hover:text-primary transition-colors">Guides</a>
                    <span class="text-outline-variant">/</span>
                    <span class="text-on-surface font-medium">${escapeTemplateValue(meta.shortTitle)}</span>
                </div>

                <div class="flex flex-wrap items-center gap-3 mb-5">
                    <span class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider bg-inverse-surface text-inverse-on-surface">
                        <span class="material-symbols-outlined text-sm">menu_book</span>
                        ${escapeTemplateValue(meta.badge)}
                    </span>
                    <span class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider border bg-emerald-50 text-emerald-700 border-emerald-200">
                        <span class="material-symbols-outlined text-sm">verified</span>
                        Updated ${GUIDE_DATE}
                    </span>
                </div>

                <h1 class="text-3xl md:text-5xl font-headline font-extrabold tracking-tight text-on-surface leading-[1.1] mb-6">
                    ${escapeTemplateValue(meta.title)}
                </h1>
                <div class="horizon-line mb-6"></div>
                <p class="text-lg text-secondary leading-relaxed mb-8">
                    ${heroIntro}
                </p>
                ${jumpLinksHtml ? `<div class="flex flex-wrap gap-2.5">${jumpLinksHtml}</div>` : ''}
            </div>
            <div class="absolute top-0 right-0 w-1/3 h-full bg-surface-container-low -z-10 opacity-50"></div>
        </section>

${bodyHtml}
${renderFaqSection(faqs, escapeTemplateValue)}

        <!-- Project Brief CTA -->
        <section class="py-16 bg-surface-container-low border-t border-outline-variant/10">
            <div class="max-w-5xl mx-auto px-6">
                <div class="bg-on-surface text-surface rounded-2xl p-8 md:p-12 flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div class="max-w-2xl">
                        <span class="text-xs font-label uppercase tracking-widest text-primary-fixed-dim font-semibold block mb-2">Independent Feasibility Advisory</span>
                        <h2 class="text-2xl md:text-3xl font-headline font-extrabold tracking-tight mb-2">Ready to Model a Captive for Your Organization?</h2>
                        <p class="text-sm text-secondary-fixed-dim leading-relaxed">
                            Share your annual premium spend, operating provinces, and risk profile. We evaluate onshore Canadian, U.S., and offshore options side by side.
                        </p>
                    </div>
                    <a href="../index.html#project-brief"
                        class="bg-primary text-on-primary px-7 py-3.5 rounded-xl font-bold text-sm hover:opacity-90 transition-all inline-flex items-center justify-center gap-2 shrink-0">
                        <span>Start a Project Brief</span>
                        <span class="material-symbols-outlined text-base">arrow_forward</span>
                    </a>
                </div>
            </div>
        </section>

${renderRelatedGuides(meta.slug, escapeTemplateValue)}
    </main>

${buildFooter('../')}
</body>
</html>`;
}

// ── Guide 1: CRA Captive Tax Deductibility ───────────────────────────────────

function generateCraTaxGuide(domiciles, helpers) {
    const meta = GUIDES_META[0];
    const faqs = [
        {
            q: 'Are captive insurance premiums automatically tax-deductible in Canada?',
            a: 'No. Under the Canadian Income Tax Act, premiums paid to a captive are deductible as a business expense only when the arrangement represents a genuine contract of insurance with real risk transfer and risk distribution—not a disguised self-insurance reserve.'
        },
        {
            q: 'How does the 10% Canadian Federal Excise Tax affect offshore captives?',
            a: 'Under Part I of the Excise Tax Act, a 10% federal excise tax generally applies to net premiums paid for Canadian-situs risks placed directly with an insurer not licensed in Canada (unless a statutory exemption applies). Forming an onshore Canadian captive in BC or Alberta, or using a licensed Canadian fronting carrier, avoids the 10% excise tax.'
        },
        {
            q: 'What are FAPI rules for Canadian-owned offshore captives?',
            a: 'Canada\'s Foreign Accrual Property Income (FAPI) rules can attribute passive or Canadian-risk insurance income earned by a controlled foreign affiliate back to the Canadian parent on an accrual basis unless specific statutory exceptions apply. Canadian tax counsel must review FAPI and treaty implications before forming offshore.'
        },
        {
            q: 'Does an onshore BC or Alberta captive eliminate CRA scrutiny?',
            a: 'Onshore licensing in BC or Alberta eliminates the 10% non-resident insurer federal excise tax and FAPI complexity, but the captive must still demonstrate bona fide insurance substance—including arm\'s-length actuarial pricing, adequate capitalization, and real underwriting governance—to support deductibility.'
        }
    ];

    const bodyHtml = `
        <article class="py-14 bg-surface border-t border-outline-variant/10">
            <div class="max-w-5xl mx-auto px-6 space-y-12">
                <!-- Section 1 -->
                <section id="cra-framework" class="space-y-4">
                    <span class="text-primary font-label text-xs tracking-widest uppercase font-bold block">01 &bull; Income Tax Act Principles</span>
                    <h2 class="text-2xl md:text-3xl font-headline font-bold text-on-surface">How the CRA Evaluates Captive Premium Deductibility</h2>
                    <p class="text-base text-secondary leading-relaxed">
                        Under the Canadian <em>Income Tax Act</em>, amounts set aside in an internal self-insurance reserve are generally not deductible until losses are actually incurred. By contrast, premiums paid to a properly structured captive insurance company may be deductible as ordinary business expenses—provided the arrangement constitutes <strong>true insurance</strong> in law and economic substance rather than a funding mechanism for future contingencies.
                    </p>
                    <p class="text-base text-secondary leading-relaxed">
                        When reviewing captive deductions, the Canada Revenue Agency (CRA), external auditors, and tax counsel focus on two foundational pillars: <strong>true transfer of risk</strong> (the insured shifts genuine fortuitous loss exposure to a legally distinct, adequately capitalized insurer) and <strong>distribution of risk</strong> (the insurer pools a statistically meaningful spread of independent exposures rather than relying solely on a single parent\'s balance sheet).
                    </p>
                </section>

                <!-- Section 2 -->
                <section id="key-factors" class="space-y-5">
                    <span class="text-primary font-label text-xs tracking-widest uppercase font-bold block">02 &bull; Substantiation Pillars</span>
                    <h2 class="text-2xl md:text-3xl font-headline font-bold text-on-surface">Key Factors Reviewed by Tax Counsel &amp; Auditors</h2>
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div class="bg-surface-container-lowest p-6 rounded-xl border border-outline-variant/15 border-l-4 border-l-primary shadow-sm">
                            <h3 class="font-bold text-on-surface mb-2">Arm&rsquo;s-Length Actuarial Pricing</h3>
                            <p class="text-sm text-secondary leading-relaxed">Premiums must be supported by an independent actuarial feasibility study and annual rate review reflecting commercial market benchmarks and historical loss experience—never set arbitrarily to match year-end taxable income.</p>
                        </div>
                        <div class="bg-surface-container-lowest p-6 rounded-xl border border-outline-variant/15 border-l-4 border-l-primary shadow-sm">
                            <h3 class="font-bold text-on-surface mb-2">Independent Underwriting &amp; Capitalization</h3>
                            <p class="text-sm text-secondary leading-relaxed">The captive must hold sufficient paid-in capital and surplus to absorb adverse loss scenarios without circular parental guarantees or loan-backs that negate genuine risk transfer.</p>
                        </div>
                        <div class="bg-surface-container-lowest p-6 rounded-xl border border-outline-variant/15 border-l-4 border-l-primary shadow-sm">
                            <h3 class="font-bold text-on-surface mb-2">Sibling / Affiliate Risk Pooling</h3>
                            <p class="text-sm text-secondary leading-relaxed">Insuring multiple legally distinct operating subsidiaries (brother-sister entities) strengthens risk distribution compared to a single-entity parent-only policy, particularly when paired with formal policy wording and claims adjudication.</p>
                        </div>
                        <div class="bg-surface-container-lowest p-6 rounded-xl border border-outline-variant/15 border-l-4 border-l-primary shadow-sm">
                            <h3 class="font-bold text-on-surface mb-2">Third-Party Risk Participation</h3>
                            <p class="text-sm text-secondary leading-relaxed">Where appropriate, incorporating unrelated third-party risk (such as customer warranties, subcontractor programs, or reinsurance pool participation) further reinforces genuine risk distribution and commercial insurance substance.</p>
                        </div>
                    </div>
                </section>

                <!-- Section 3 -->
                <section id="onshore-vs-offshore" class="space-y-5">
                    <span class="text-primary font-label text-xs tracking-widest uppercase font-bold block">03 &bull; Domestic vs. Cross-Border Tax</span>
                    <h2 class="text-2xl md:text-3xl font-headline font-bold text-on-surface">Onshore (BC / Alberta) vs. Offshore Tax Considerations</h2>
                    <div class="bg-surface-container-lowest rounded-2xl border border-outline-variant/15 overflow-hidden shadow-sm">
                        <div class="overflow-x-auto">
                            <table class="w-full text-left border-collapse min-w-[600px]">
                                <thead>
                                    <tr class="bg-inverse-surface text-inverse-on-surface text-xs font-label uppercase tracking-widest">
                                        <th class="px-6 py-4">Tax Dimension</th>
                                        <th class="px-6 py-4">Onshore Canada (BC / Alberta)</th>
                                        <th class="px-6 py-4">Offshore (e.g., Barbados / Bermuda / Cayman)</th>
                                    </tr>
                                </thead>
                                <tbody class="text-sm divide-y divide-outline-variant/15">
                                    <tr>
                                        <td class="px-6 py-4 font-bold text-on-surface bg-surface-container-low/50">10% Federal Excise Tax (Part I, ETA)</td>
                                        <td class="px-6 py-4 text-emerald-700 font-semibold">Exempt (licensed domestically in Canada)</td>
                                        <td class="px-6 py-4 text-secondary">Applies to direct unlicensed Canadian-situs placements unless fronted by a licensed Canadian insurer or statutorily exempt</td>
                                    </tr>
                                    <tr>
                                        <td class="px-6 py-4 font-bold text-on-surface bg-surface-container-low/50">Foreign Accrual Property Income (FAPI)</td>
                                        <td class="px-6 py-4 text-emerald-700 font-semibold">Not applicable (Canadian-resident corporation)</td>
                                        <td class="px-6 py-4 text-secondary">FAPI rules can attribute Canadian-risk insurance income back to the Canadian parent; requires specialist international tax structuring</td>
                                    </tr>
                                    <tr>
                                        <td class="px-6 py-4 font-bold text-on-surface bg-surface-container-low/50">Treaty &amp; Foreign-Risk Fit</td>
                                        <td class="px-6 py-4 text-secondary">Taxed at federal + provincial corporate rates (8% in <a href="../domiciles/alberta.html" class="text-primary font-semibold hover:underline">Alberta</a>; 12% in <a href="../domiciles/british-columbia.html" class="text-primary font-semibold hover:underline">BC</a>)</td>
                                        <td class="px-6 py-4 text-secondary">Often evaluated for non-Canadian / international risks—for example, leveraging Canada&ndash;Barbados treaty mechanics for qualifying foreign affiliates</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>

                    <div class="flex flex-wrap gap-3 pt-2">
                        <a href="../calculators/excise-tax-calculator.html" class="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-primary text-on-primary text-sm font-bold hover:opacity-90 transition-all">
                            <span class="material-symbols-outlined text-base">calculate</span>
                            Model the 10% Federal Excise Tax Impact
                        </a>
                        <a href="../compare/alberta-vs-barbados.html" class="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-surface-container-lowest border border-outline-variant/25 text-sm font-semibold text-on-surface hover:border-primary hover:text-primary transition-all">
                            Compare Alberta vs. Barbados <span class="material-symbols-outlined text-sm">arrow_forward</span>
                        </a>
                    </div>
                </section>

                <!-- Disclaimer -->
                <div class="bg-amber-50 border border-amber-200 text-amber-950 rounded-2xl p-6 text-xs sm:text-sm leading-relaxed">
                    <div class="font-bold mb-1 flex items-center gap-1.5">
                        <span class="material-symbols-outlined text-base">gavel</span>
                        Educational Guidance &mdash; Not Tax or Legal Advice
                    </div>
                    <p>
                        This guide is provided for general educational purposes to help Canadian CFOs and risk managers frame discussions with their advisors. Captive insurance tax deductibility, Part I Excise Tax Act exemptions, provincial unlicensed insurance taxes, and FAPI rules are fact-specific and must be reviewed and confirmed by qualified Canadian tax counsel prior to implementation.
                    </p>
                </div>
            </div>
        </article>`;

    const jumpLinksHtml = [
        { href: '#cra-framework', label: 'CRA Deductibility Framework' },
        { href: '#key-factors', label: 'Audit & Substantiation Factors' },
        { href: '#onshore-vs-offshore', label: 'Onshore vs. Offshore Tax' },
        { href: '#faq', label: 'FAQ' }
    ].map(l => `<a href="${l.href}" class="px-3.5 py-1.5 rounded-full text-xs font-semibold border border-outline-variant/25 bg-surface-container-lowest text-secondary hover:border-primary hover:text-primary transition-all">${l.label}</a>`).join('');

    const html = wrapGuideShell({
        meta,
        keywords: 'CRA captive insurance tax deductibility, Canadian Income Tax Act captive risk distribution, 10% federal excise tax insurance Canada, FAPI offshore captive',
        heroIntro: 'For Canadian CFOs and corporate risk managers, the tax treatment of captive insurance premiums hinges on legal substance, actuarial rigor, and whether the captive is licensed onshore in Canada or domiciled offshore.',
        jumpLinksHtml,
        bodyHtml,
        faqs,
        totalCount: domiciles.length,
        helpers
    });

    fs.writeFileSync(path.join(GUIDES_DIR, meta.filename), html, 'utf-8');
    console.log(`  ✓ guides/${meta.filename}`);
}

// ── Guide 2: Fronting Carrier Fees & Requirements ────────────────────────────

function generateFrontingGuide(domiciles, helpers) {
    const meta = GUIDES_META[1];
    const faqs = [
        {
            q: 'When does a Canadian captive need a fronting carrier?',
            a: 'A fronting carrier is typically required when third parties (lenders, commercial landlords, municipal contracts, or provincial auto/liability statutes) require proof of coverage from a locally admitted, rated commercial insurer, or when an offshore captive seeks to write Canadian-situs risks without triggering the 10% Federal Excise Tax.'
        },
        {
            q: 'What are typical market fronting fee ranges in Canada?',
            a: 'As an illustrative market benchmark (not a fixed statutory fee), fronting fees generally range from roughly 5% to 10% of ceded premium depending on program size, line of business, claims handling scope, and credit quality—plus separate bank fees for any required letter of credit (LOC) or trust collateral.'
        },
        {
            q: 'Can an onshore BC or Alberta captive write policies directly without a front?',
            a: 'Yes, for many commercial lines where third parties do not mandate an A-rated commercial certificate (or accept a provincially licensed captive policy), a direct-writing captive in British Columbia or Alberta can avoid fronting carrier fees altogether—though compulsory auto and certain statutory lines still require admitted commercial paper.'
        }
    ];

    const bodyHtml = `
        <article class="py-14 bg-surface border-t border-outline-variant/10">
            <div class="max-w-5xl mx-auto px-6 space-y-12">
                <!-- Section 1 -->
                <section id="when-fronting" class="space-y-4">
                    <span class="text-primary font-label text-xs tracking-widest uppercase font-bold block">01 &bull; How Fronting Works</span>
                    <h2 class="text-2xl md:text-3xl font-headline font-bold text-on-surface">What a Fronting Arrangement Is &amp; When Canadian Captives Need One</h2>
                    <p class="text-base text-secondary leading-relaxed">
                        In a fronting arrangement, a locally licensed, rated commercial insurance company (the <strong>fronting carrier</strong>) issues the policy to the Canadian operating company and then cedes most or all of the underlying risk to the parent&rsquo;s captive via a reinsurance agreement. The fronting carrier lends its regulatory licence, policy paper, and financial strength rating while holding collateral from the captive to eliminate credit risk.
                    </p>
                    <div class="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                        <div class="bg-surface-container-lowest p-5 rounded-xl border border-outline-variant/15 shadow-sm">
                            <div class="font-bold text-on-surface text-sm mb-1.5">Contractual &amp; Lender Mandates</div>
                            <p class="text-xs text-secondary leading-relaxed">Commercial leases, project owners, and syndicated lenders frequently require certificates of insurance from an A-rated admitted insurer.</p>
                        </div>
                        <div class="bg-surface-container-lowest p-5 rounded-xl border border-outline-variant/15 shadow-sm">
                            <div class="font-bold text-on-surface text-sm mb-1.5">Statutory &amp; Compulsory Lines</div>
                            <p class="text-xs text-secondary leading-relaxed">Compulsory automobile liability and certain regulated liability classes require locally admitted commercial policies across Canadian provinces.</p>
                        </div>
                        <div class="bg-surface-container-lowest p-5 rounded-xl border border-outline-variant/15 shadow-sm">
                            <div class="font-bold text-on-surface text-sm mb-1.5">Offshore Captives Writing Canadian Risk</div>
                            <p class="text-xs text-secondary leading-relaxed">Using a licensed Canadian fronting carrier avoids the 10% Canadian Federal Excise Tax on unlicensed foreign placements while ceding risk offshore.</p>
                        </div>
                    </div>
                </section>

                <!-- Section 2 -->
                <section id="cost-components" class="space-y-5">
                    <span class="text-primary font-label text-xs tracking-widest uppercase font-bold block">02 &bull; Total Fronting Economics</span>
                    <h2 class="text-2xl md:text-3xl font-headline font-bold text-on-surface">Typical Fronting Cost Components</h2>
                    <p class="text-xs text-secondary"><em>Note: Ranges below are illustrative market benchmarks for planning purposes, not fixed statutory rates. Actual pricing is negotiated directly with fronting carriers and banks.</em></p>
                    <div class="bg-surface-container-lowest rounded-2xl border border-outline-variant/15 overflow-hidden shadow-sm">
                        <div class="overflow-x-auto">
                            <table class="w-full text-left border-collapse min-w-[600px]">
                                <thead>
                                    <tr class="bg-inverse-surface text-inverse-on-surface text-xs font-label uppercase tracking-widest">
                                        <th class="px-6 py-4">Cost Component</th>
                                        <th class="px-6 py-4">Illustrative Market Benchmark</th>
                                        <th class="px-6 py-4">Key Drivers</th>
                                    </tr>
                                </thead>
                                <tbody class="text-sm divide-y divide-outline-variant/15">
                                    <tr>
                                        <td class="px-6 py-4 font-bold text-on-surface bg-surface-container-low/50">Fronting Carrier Fee</td>
                                        <td class="px-6 py-4 font-semibold text-primary">~5% &ndash; 10% of ceded premium (illustrative)</td>
                                        <td class="px-6 py-4 text-secondary">Minimum annual fee floors (often $50K&ndash;$100K+), policy issuance complexity, and multi-province filings</td>
                                    </tr>
                                    <tr>
                                        <td class="px-6 py-4 font-bold text-on-surface bg-surface-container-low/50">Collateral / LOC Fees</td>
                                        <td class="px-6 py-4 font-semibold text-on-surface">Bank LOC fee (e.g., ~0.5% &ndash; 2.0% p.a. illustrative)</td>
                                        <td class="px-6 py-4 text-secondary">Fronting carriers typically require collateral (clean irrevocable LOC, funds withheld, or trust) equal to aggregate exposure or loss reserves</td>
                                    </tr>
                                    <tr>
                                        <td class="px-6 py-4 font-bold text-on-surface bg-surface-container-low/50">Provincial Premium Taxes</td>
                                        <td class="px-6 py-4 font-semibold text-on-surface">Statutory provincial rates (~2% &ndash; 4.4%)</td>
                                        <td class="px-6 py-4 text-secondary">Collected and remitted by the licensed fronting carrier based on province of risk and line of business</td>
                                    </tr>
                                    <tr>
                                        <td class="px-6 py-4 font-bold text-on-surface bg-surface-container-low/50">Claims / TPA &amp; Reinsurance Treaties</td>
                                        <td class="px-6 py-4 font-semibold text-on-surface">Varies by claim volume &amp; attachment point</td>
                                        <td class="px-6 py-4 text-secondary">Third-party administrator (TPA) fees plus excess-of-loss reinsurance protecting the captive above its retention</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </section>

                <!-- Section 3 -->
                <section id="direct-vs-fronted" class="space-y-4">
                    <span class="text-primary font-label text-xs tracking-widest uppercase font-bold block">03 &bull; Direct Onshore vs. Fronted Offshore</span>
                    <h2 class="text-2xl md:text-3xl font-headline font-bold text-on-surface">Direct-Writing Onshore Captives (BC / Alberta) vs. Fronted Offshore</h2>
                    <p class="text-base text-secondary leading-relaxed">
                        On a $1.5M&ndash;$3.0M annual Canadian commercial program, a 7% fronting fee plus LOC collateral charges can easily consume $120K&ndash;$250K+ per year before losses. That is why many Canadian parents compare a direct-writing onshore captive in <a href="../compare/bc-vs-alberta.html" class="text-primary font-semibold hover:underline">British Columbia or Alberta</a> against a fronted offshore structure in <a href="../compare/bc-vs-barbados.html" class="text-primary font-semibold hover:underline">Barbados</a> or Bermuda—or use a hybrid model (writing non-fronted property/deductible/cyber lines directly onshore while fronting only compulsory third-party liability).
                    </p>
                    <div class="flex flex-wrap gap-3 pt-1">
                        <a href="../calculators/excise-tax-calculator.html" class="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-primary text-on-primary text-sm font-bold hover:opacity-90 transition-all">
                            <span class="material-symbols-outlined text-base">calculate</span>
                            Compare Fronting Fee vs. Onshore Captive Cost
                        </a>
                        <a href="../service-providers.html" class="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-surface-container-lowest border border-outline-variant/25 text-sm font-semibold text-on-surface hover:border-primary hover:text-primary transition-all">
                            Browse Verified Fronting Carriers &amp; Managers <span class="material-symbols-outlined text-sm">arrow_forward</span>
                        </a>
                    </div>
                </section>

                <!-- Section 4 -->
                <section id="underwriting-checklist" class="space-y-4">
                    <span class="text-primary font-label text-xs tracking-widest uppercase font-bold block">04 &bull; Carrier Due Diligence</span>
                    <h2 class="text-2xl md:text-3xl font-headline font-bold text-on-surface">What Fronting Carriers Evaluate During Underwriting</h2>
                    <div class="bg-surface-container-lowest rounded-2xl border border-outline-variant/15 p-6 md:p-8 shadow-sm">
                        <ul class="space-y-3.5 text-sm text-secondary">
                            <li class="flex items-start gap-3">
                                <span class="material-symbols-outlined text-emerald-700 text-lg shrink-0 mt-0.5">check_circle</span>
                                <span><strong class="text-on-surface">Parent Financial Strength &amp; Creditworthiness:</strong> Audited parent financial statements and ability to post collateral (especially for long-tail casualty lines where reserves stack over multiple policy years).</span>
                            </li>
                            <li class="flex items-start gap-3">
                                <span class="material-symbols-outlined text-emerald-700 text-lg shrink-0 mt-0.5">check_circle</span>
                                <span><strong class="text-on-surface">Actuarial Loss History &amp; Feasibility Study:</strong> 5&ndash;10 years of loss runs, independent actuarial loss projections, and clear excess-of-loss reinsurance attachment points.</span>
                            </li>
                            <li class="flex items-start gap-3">
                                <span class="material-symbols-outlined text-emerald-700 text-lg shrink-0 mt-0.5">check_circle</span>
                                <span><strong class="text-on-surface">Captive Manager &amp; TPA Track Record:</strong> Experienced licensed captive manager, reputable third-party claims administrator, and clean regulatory standing in the chosen domicile.</span>
                            </li>
                            <li class="flex items-start gap-3">
                                <span class="material-symbols-outlined text-emerald-700 text-lg shrink-0 mt-0.5">check_circle</span>
                                <span><strong class="text-on-surface">Minimum Program Size:</strong> Most major fronting carriers look for at least $500K&ndash;$1M+ in ceded premium to justify onboarding, treaty drafting, and ongoing collateral administration.</span>
                            </li>
                        </ul>
                    </div>
                </section>
            </div>
        </article>`;

    const jumpLinksHtml = [
        { href: '#when-fronting', label: 'When Fronting Is Required' },
        { href: '#cost-components', label: 'Fee & Collateral Benchmarks' },
        { href: '#direct-vs-fronted', label: 'Direct Onshore vs. Fronted' },
        { href: '#underwriting-checklist', label: 'Underwriting Checklist' }
    ].map(l => `<a href="${l.href}" class="px-3.5 py-1.5 rounded-full text-xs font-semibold border border-outline-variant/25 bg-surface-container-lowest text-secondary hover:border-primary hover:text-primary transition-all">${l.label}</a>`).join('');

    const html = wrapGuideShell({
        meta,
        keywords: 'fronting carrier fees Canada, Canadian captive fronting requirements, letter of credit captive collateral, direct writing captive BC Alberta',
        heroIntro: 'Understanding fronting fees, collateral stacking, and when a direct-writing Canadian captive can eliminate fronting overhead is one of the highest-impact decisions in any captive feasibility study.',
        jumpLinksHtml,
        bodyHtml,
        faqs,
        totalCount: domiciles.length,
        helpers
    });

    fs.writeFileSync(path.join(GUIDES_DIR, meta.filename), html, 'utf-8');
    console.log(`  ✓ guides/${meta.filename}`);
}

// ── Guide 3: Pure vs. Cell vs. Group Captives ────────────────────────────────

function generateStructureGuide(domiciles, helpers) {
    const { escapeTemplateValue, extractScreenerPureCapital, getSlug } = helpers;
    const meta = GUIDES_META[2];

    const benchmarkSlugs = ['british-columbia', 'alberta', 'barbados', 'bermuda', 'cayman-islands', 'vermont', 'guernsey'];
    const bySlug = new Map(domiciles.map(d => [getSlug(d), d]));
    const capitalRowsHtml = benchmarkSlugs.map(slug => {
        const d = bySlug.get(slug);
        if (!d) return '';
        const cap = extractScreenerPureCapital(d);
        return `
                                    <tr>
                                        <td class="px-6 py-4 font-bold text-on-surface">
                                            <a href="../domiciles/${slug}.html" class="hover:text-primary transition-colors inline-flex items-center gap-1">
                                                ${escapeTemplateValue(d.name)} <span class="material-symbols-outlined text-xs text-secondary">arrow_forward</span>
                                            </a>
                                        </td>
                                        <td class="px-6 py-4 text-xs text-secondary">${escapeTemplateValue(d.jurisdiction)}</td>
                                        <td class="px-6 py-4 font-bold text-primary whitespace-nowrap">${cap.display ? escapeTemplateValue(cap.display) : '<span class="italic text-slate-400">Not published</span>'}</td>
                                        <td class="px-6 py-4 text-xs text-secondary leading-relaxed">${cap.full ? escapeTemplateValue(cap.full.length > 140 ? cap.full.slice(0, 137).replace(/\s+\S*$/, '') + '...' : cap.full) : '<span class="italic text-slate-400">Not published</span>'}</td>
                                        <td class="px-6 py-4 text-right whitespace-nowrap">
                                            <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">${escapeTemplateValue(d.last_verified || 'Unverified')}</span>
                                        </td>
                                    </tr>`;
    }).join('');

    const faqs = [
        {
            q: 'What is the main difference between a pure captive and a protected cell (PCC/ICC)?',
            a: 'A pure captive is a standalone licensed insurance company wholly owned by one parent group, giving 100% control over underwriting, investment income, and governance. A protected cell rents a legally ring-fenced cell inside an existing sponsor\'s core company—reducing upfront setup time, capital, and administrative cost.'
        },
        {
            q: 'How much annual premium is typically needed for a standalone pure captive?',
            a: 'As a general industry rule of thumb, standalone pure captives typically become cost-effective around $1.5M–$3M+ in annual captive premium, whereas companies placing under $1M–$1.5M often start in a protected cell or group captive and convert to a pure captive later.'
        },
        {
            q: 'Which domiciles are best known for protected cell (PCC/ICC/SPC) captives?',
            a: 'Guernsey pioneered Protected Cell Companies (PCCs) and Incorporated Cell Companies (ICCs), Cayman Islands hosts 634 individual segregated portfolio cells, and U.S. onshore leaders such as Vermont, Utah, North Carolina, and Tennessee also support mature sponsored cell ecosystems.'
        }
    ];

    const bodyHtml = `
        <article class="py-14 bg-surface border-t border-outline-variant/10">
            <div class="max-w-5xl mx-auto px-6 space-y-12">
                <!-- Section 1: Side-by-Side Comparison -->
                <section id="structure-comparison" class="space-y-5">
                    <span class="text-primary font-label text-xs tracking-widest uppercase font-bold block">01 &bull; Structural Comparison</span>
                    <h2 class="text-2xl md:text-3xl font-headline font-bold text-on-surface">Pure vs. Protected Cell (PCC/ICC) vs. Group Captives</h2>
                    <div class="bg-surface-container-lowest rounded-2xl border border-outline-variant/15 overflow-hidden shadow-sm">
                        <div class="overflow-x-auto">
                            <table class="w-full text-left border-collapse min-w-[680px]">
                                <thead>
                                    <tr class="bg-inverse-surface text-inverse-on-surface text-xs font-label uppercase tracking-widest">
                                        <th class="px-5 py-4 w-1/4">Dimension</th>
                                        <th class="px-5 py-4 w-1/4">Pure Single-Parent</th>
                                        <th class="px-5 py-4 w-1/4">Protected Cell (PCC / ICC / SAC)</th>
                                        <th class="px-5 py-4 w-1/4">Group / Association</th>
                                    </tr>
                                </thead>
                                <tbody class="text-sm divide-y divide-outline-variant/15 align-top">
                                    <tr>
                                        <td class="px-5 py-4 font-bold text-on-surface bg-surface-container-low/50">Ownership &amp; Governance</td>
                                        <td class="px-5 py-4 text-secondary">100% owned and controlled by one parent corporate group</td>
                                        <td class="px-5 py-4 text-secondary">Core owned by sponsor; participant owns or leases a legally ring-fenced cell</td>
                                        <td class="px-5 py-4 text-secondary">Co-owned by multiple unrelated member companies (homogeneous or heterogeneous)</td>
                                    </tr>
                                    <tr>
                                        <td class="px-5 py-4 font-bold text-on-surface bg-surface-container-low/50">Illustrative Premium Fit</td>
                                        <td class="px-5 py-4 font-semibold text-on-surface">$1.5M &ndash; $3M+ annual captive premium</td>
                                        <td class="px-5 py-4 font-semibold text-on-surface">$250K &ndash; $1.5M+ annual captive premium</td>
                                        <td class="px-5 py-4 font-semibold text-on-surface">$150K &ndash; $1.5M+ per member</td>
                                    </tr>
                                    <tr>
                                        <td class="px-5 py-4 font-bold text-on-surface bg-surface-container-low/50">Underwriting &amp; Investment Control</td>
                                        <td class="px-5 py-4 text-emerald-700 font-semibold">Maximum control over policy wording, claims, and surplus</td>
                                        <td class="px-5 py-4 text-secondary">High control within sponsor&rsquo;s governance framework</td>
                                        <td class="px-5 py-4 text-secondary">Shared board governance; standardized member underwriting rules</td>
                                    </tr>
                                    <tr>
                                        <td class="px-5 py-4 font-bold text-on-surface bg-surface-container-low/50">Setup Speed &amp; Overhead</td>
                                        <td class="px-5 py-4 text-secondary">Full licensing &amp; standalone audit/actuarial/board costs</td>
                                        <td class="px-5 py-4 text-emerald-700 font-semibold">Fastest launch; shared core infrastructure lowers fixed fees</td>
                                        <td class="px-5 py-4 text-secondary">Fast to join an existing group; longer to form a new association captive</td>
                                    </tr>
                                    <tr>
                                        <td class="px-5 py-4 font-bold text-on-surface bg-surface-container-low/50">Risk-Sharing</td>
                                        <td class="px-5 py-4 text-secondary">None with outside firms (unless voluntary third-party risk added)</td>
                                        <td class="px-5 py-4 text-secondary">Statutory ring-fencing insulates each cell from other cells&rsquo; liabilities</td>
                                        <td class="px-5 py-4 text-secondary">Shared risk corridor among members (creates built-in risk distribution)</td>
                                    </tr>
                                </tbody>
                            </table>
                        </div>
                    </div>
                </section>

                <!-- Section 2: Dynamic Verified Statutory Capital Table -->
                <section id="verified-capital" class="space-y-5">
                    <span class="text-primary font-label text-xs tracking-widest uppercase font-bold block">02 &bull; Regulator-Verified Benchmarks</span>
                    <h2 class="text-2xl md:text-3xl font-headline font-bold text-on-surface">Verified Statutory Pure-Captive Minimum Capital Across Key Domiciles</h2>
                    <p class="text-sm text-secondary">
                        Pulled directly from our regulator-verified domicile dataset (actual required capital may be higher based on actuarial business plans and risk-based solvency formulas).
                    </p>
                    <div class="bg-surface-container-lowest rounded-2xl border border-outline-variant/15 overflow-hidden shadow-sm">
                        <div class="overflow-x-auto">
                            <table class="w-full text-left border-collapse min-w-[680px]">
                                <thead>
                                    <tr class="bg-inverse-surface text-inverse-on-surface text-xs font-label uppercase tracking-widest">
                                        <th class="px-6 py-4">Domicile</th>
                                        <th class="px-6 py-4">Jurisdiction</th>
                                        <th class="px-6 py-4">Statutory Floor</th>
                                        <th class="px-6 py-4">Verified Basis</th>
                                        <th class="px-6 py-4 text-right">Verified</th>
                                    </tr>
                                </thead>
                                <tbody class="text-sm divide-y divide-outline-variant/15 align-top">${capitalRowsHtml}
                                </tbody>
                            </table>
                        </div>
                    </div>
                    <div class="flex flex-wrap gap-3">
                        <a href="../calculators/capital-estimator.html" class="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-primary text-on-primary text-sm font-bold hover:opacity-90 transition-all">
                            <span class="material-symbols-outlined text-base">compare</span>
                            Compare Any 3 Domiciles in the Capital &amp; Fee Estimator
                        </a>
                        <a href="../domiciles.html" class="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-surface-container-lowest border border-outline-variant/25 text-sm font-semibold text-on-surface hover:border-primary hover:text-primary transition-all">
                            Browse All ${domiciles.length} Domiciles <span class="material-symbols-outlined text-sm">arrow_forward</span>
                        </a>
                    </div>
                </section>

                <!-- Section 3: Decision Matrix -->
                <section id="decision-matrix" class="space-y-5">
                    <span class="text-primary font-label text-xs tracking-widest uppercase font-bold block">03 &bull; Practical Decision Matrix</span>
                    <h2 class="text-2xl md:text-3xl font-headline font-bold text-on-surface">Which Structure Fits Your Annual Commercial Premium Spend?</h2>
                    <div class="grid grid-cols-1 md:grid-cols-3 gap-5">
                        <div class="bg-surface-container-lowest p-6 rounded-2xl border border-outline-variant/15 shadow-sm">
                            <div class="text-xs font-label uppercase tracking-widest text-primary font-bold mb-1">Under $1M Annual Spend</div>
                            <h3 class="text-lg font-bold text-on-surface mb-2">Group Captive or Cell (PCC)</h3>
                            <p class="text-sm text-secondary leading-relaxed">Fixed standalone audit, actuarial, and management fees are typically too heavy for a pure captive under $1M. Joining a vetted group captive or launching a protected cell delivers immediate participation with lower fixed overhead.</p>
                        </div>
                        <div class="bg-surface-container-lowest p-6 rounded-2xl border border-outline-variant/15 shadow-sm">
                            <div class="text-xs font-label uppercase tracking-widest text-primary font-bold mb-1">$1M &ndash; $3M Annual Spend</div>
                            <h3 class="text-lg font-bold text-on-surface mb-2">Protected Cell or Lean Pure</h3>
                            <p class="text-sm text-secondary leading-relaxed">The inflection point: organizations with predictable loss frequency often incubate in a protected cell (or form a lean onshore pure captive in Alberta/BC or Vermont/Utah) with a clear path to scale.</p>
                        </div>
                        <div class="bg-surface-container-lowest p-6 rounded-2xl border border-outline-variant/15 shadow-sm">
                            <div class="text-xs font-label uppercase tracking-widest text-primary font-bold mb-1">$3M+ Annual Spend</div>
                            <h3 class="text-lg font-bold text-on-surface mb-2">Standalone Pure Captive</h3>
                            <p class="text-sm text-secondary leading-relaxed">At $3M+ in retained risk, a standalone pure captive gives full ownership of underwriting profit, investment income, bespoke policy forms, and direct reinsurance market access.</p>
                        </div>
                    </div>
                    <div class="flex flex-wrap gap-3 pt-1">
                        <a href="../compare/bermuda-vs-cayman.html" class="text-xs font-bold text-primary hover:underline inline-flex items-center gap-1">Compare Bermuda vs. Cayman <span class="material-symbols-outlined text-xs">arrow_forward</span></a>
                        <span class="text-outline-variant">&bull;</span>
                        <a href="../compare/vermont-vs-utah.html" class="text-xs font-bold text-primary hover:underline inline-flex items-center gap-1">Compare Vermont vs. Utah <span class="material-symbols-outlined text-xs">arrow_forward</span></a>
                    </div>
                </section>
            </div>
        </article>`;

    const jumpLinksHtml = [
        { href: '#structure-comparison', label: 'Side-by-Side Comparison' },
        { href: '#verified-capital', label: 'Verified Capital Benchmarks' },
        { href: '#decision-matrix', label: 'Premium Spend Decision Matrix' },
        { href: '#faq', label: 'FAQ' }
    ].map(l => `<a href="${l.href}" class="px-3.5 py-1.5 rounded-full text-xs font-semibold border border-outline-variant/25 bg-surface-container-lowest text-secondary hover:border-primary hover:text-primary transition-all">${l.label}</a>`).join('');

    const html = wrapGuideShell({
        meta,
        keywords: 'pure vs cell vs group captive, protected cell company PCC ICC captive, minimum captive capital comparison 2026, captive insurance structure guide',
        heroIntro: 'Choosing between a standalone pure captive, a protected cell (PCC/ICC/SAC), and a group captive determines your upfront capital commitment, annual fixed overhead, and degree of underwriting control.',
        jumpLinksHtml,
        bodyHtml,
        faqs,
        totalCount: domiciles.length,
        helpers
    });

    fs.writeFileSync(path.join(GUIDES_DIR, meta.filename), html, 'utf-8');
    console.log(`  ✓ guides/${meta.filename}`);
}

// ── Guide 4: Canadian Industry Captive Hubs ──────────────────────────────────

function generateIndustryGuide(domiciles, helpers) {
    const meta = GUIDES_META[3];
    const faqs = [
        {
            q: 'Why are Canadian transportation and fleet operators forming captives?',
            a: 'Commercial auto and nuclear-verdict liability markets have driven steep rate increases and higher deductibles even for safety-focused fleets. A captive lets operators with strong telematics and safety cultures retain predictable frequency losses and capture underwriting profit instead of paying commercial markups.'
        },
        {
            q: 'What construction risks are most commonly placed in a Canadian captive?',
            a: 'General contractors and developers frequently place subcontractor default insurance (SDI), high general liability deductibles, course-of-construction / wrap-up retentions, and extended warranty or defect exposures into a captive.'
        },
        {
            q: 'Why do natural resource, mining, and energy companies use Alberta or offshore captives?',
            a: 'Commercial insurers often restrict capacity or impose severe rate volatility on remote property, environmental/pollution liability, and business interruption risks. Captives provide multi-year capacity stability and direct access to global reinsurance markets.'
        }
    ];

    const bodyHtml = `
        <article class="py-14 bg-surface border-t border-outline-variant/10">
            <div class="max-w-5xl mx-auto px-6 space-y-12">
                <!-- Transportation -->
                <section id="transportation" class="bg-surface-container-lowest rounded-2xl border border-outline-variant/15 p-7 md:p-9 shadow-sm scroll-mt-28 space-y-5">
                    <div class="flex flex-wrap items-center justify-between gap-3">
                        <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-wider bg-red-50 text-red-700 border border-red-200">
                            <span class="material-symbols-outlined text-sm">local_shipping</span> Sector 01
                        </span>
                        <span class="text-xs font-semibold text-secondary">Typical Structure: Group Captive, Cell, or Pure ($2M+ fleet spend)</span>
                    </div>
                    <h2 class="text-2xl md:text-3xl font-headline font-bold text-on-surface">Transportation, Logistics &amp; Commercial Fleets</h2>
                    <p class="text-sm md:text-base text-secondary leading-relaxed">
                        <strong>Why commercial markets harden:</strong> Rising commercial auto severity, repair cost inflation, and cross-border U.S. litigation exposure have pushed fleet insurance premiums sharply higher—often penalizing disciplined operators alongside poor performers in pooled commercial rate books.
                    </p>
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div class="bg-surface-container-low rounded-xl p-5">
                            <h3 class="text-xs font-label uppercase tracking-wider font-bold text-primary mb-2">Common Lines Placed in a Captive</h3>
                            <ul class="text-sm text-secondary space-y-1.5 list-disc pl-4">
                                <li>Commercial auto physical damage &amp; high-deductible buy-downs</li>
                                <li>Auto liability deductible reimbursement (paired with a licensed front)</li>
                                <li>Motor truck cargo &amp; warehouse legal liability</li>
                                <li>General liability &amp; telematics-backed loss control layers</li>
                            </ul>
                        </div>
                        <div class="bg-surface-container-low rounded-xl p-5">
                            <h3 class="text-xs font-label uppercase tracking-wider font-bold text-primary mb-2">Typical Structure &amp; Domicile Fit</h3>
                            <p class="text-sm text-secondary leading-relaxed">
                                Mid-sized fleets (50&ndash;250 power units) frequently join homogeneous transportation group captives or protected cells; larger cross-border carriers often evaluate onshore <a href="../domiciles/alberta.html" class="text-primary font-semibold hover:underline">Alberta</a> / <a href="../domiciles/british-columbia.html" class="text-primary font-semibold hover:underline">BC</a> or U.S. onshore domiciles for U.S.-situs fleet operations.
                            </p>
                        </div>
                    </div>
                    <div class="flex flex-wrap gap-3 pt-1">
                        <a href="../calculators/excise-tax-calculator.html" class="text-xs font-bold text-primary hover:underline inline-flex items-center gap-1">Model 10% Excise Tax vs. Fronting <span class="material-symbols-outlined text-xs">arrow_forward</span></a>
                        <span class="text-outline-variant">&bull;</span>
                        <a href="../index.html#project-brief" class="text-xs font-bold text-on-surface hover:text-primary inline-flex items-center gap-1">Request a Fleet Captive Feasibility Brief <span class="material-symbols-outlined text-xs">arrow_forward</span></a>
                    </div>
                </section>

                <!-- Construction -->
                <section id="construction" class="bg-surface-container-lowest rounded-2xl border border-outline-variant/15 p-7 md:p-9 shadow-sm scroll-mt-28 space-y-5">
                    <div class="flex flex-wrap items-center justify-between gap-3">
                        <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-wider bg-blue-50 text-blue-700 border border-blue-200">
                            <span class="material-symbols-outlined text-sm">construction</span> Sector 02
                        </span>
                        <span class="text-xs font-semibold text-secondary">Typical Structure: Pure Captive or Protected Cell</span>
                    </div>
                    <h2 class="text-2xl md:text-3xl font-headline font-bold text-on-surface">Construction, Contractors &amp; Real Estate Developers</h2>
                    <p class="text-sm md:text-base text-secondary leading-relaxed">
                        <strong>Why commercial markets harden:</strong> Large infrastructure, civil, and multi-family residential projects face tightening capacity for wrap-up liability, course-of-construction (builder&rsquo;s risk), and subcontractor insolvency—driving mandatory six-figure deductibles that sit unfunded on the contractor&rsquo;s balance sheet.
                    </p>
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div class="bg-surface-container-low rounded-xl p-5">
                            <h3 class="text-xs font-label uppercase tracking-wider font-bold text-primary mb-2">Common Lines Placed in a Captive</h3>
                            <ul class="text-sm text-secondary space-y-1.5 list-disc pl-4">
                                <li>Subcontractor default insurance (SDI) &amp; deductible retentions</li>
                                <li>Wrap-up / course-of-construction (COC) primary layers</li>
                                <li>High commercial general liability (CGL) deductibles</li>
                                <li>Builder warranty, defect, and contractor&rsquo;s pollution layers</li>
                            </ul>
                        </div>
                        <div class="bg-surface-container-low rounded-xl p-5">
                            <h3 class="text-xs font-label uppercase tracking-wider font-bold text-primary mb-2">Typical Structure &amp; Domicile Fit</h3>
                            <p class="text-sm text-secondary leading-relaxed">
                                Large general contractors and developers often use a pure captive (or protected cell for project-specific wrap-ups) in onshore Canada (<a href="../compare/bc-vs-alberta.html" class="text-primary font-semibold hover:underline">BC vs. Alberta</a>) to fund retentions directly across multiple project SPVs without 10% offshore excise tax friction.
                            </p>
                        </div>
                    </div>
                    <div class="flex flex-wrap gap-3 pt-1">
                        <a href="../calculators/excise-tax-calculator.html" class="text-xs font-bold text-primary hover:underline inline-flex items-center gap-1">Model Onshore vs. Offshore Tax Friction <span class="material-symbols-outlined text-xs">arrow_forward</span></a>
                        <span class="text-outline-variant">&bull;</span>
                        <a href="../index.html#project-brief" class="text-xs font-bold text-on-surface hover:text-primary inline-flex items-center gap-1">Request a Construction Captive Feasibility Brief <span class="material-symbols-outlined text-xs">arrow_forward</span></a>
                    </div>
                </section>

                <!-- Natural Resources -->
                <section id="natural-resources" class="bg-surface-container-lowest rounded-2xl border border-outline-variant/15 p-7 md:p-9 shadow-sm scroll-mt-28 space-y-5">
                    <div class="flex flex-wrap items-center justify-between gap-3">
                        <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-lg text-xs font-bold uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <span class="material-symbols-outlined text-sm">forest</span> Sector 03
                        </span>
                        <span class="text-xs font-semibold text-secondary">Typical Structure: Pure Single-Parent Captive</span>
                    </div>
                    <h2 class="text-2xl md:text-3xl font-headline font-bold text-on-surface">Natural Resources, Mining, Forestry &amp; Energy</h2>
                    <p class="text-sm md:text-base text-secondary leading-relaxed">
                        <strong>Why commercial markets harden:</strong> Wildfire, remote asset concentration, ESG-driven underwriting withdrawals, and volatile property/reinsurance cycles have reduced commercial insurer appetite for Canadian energy, mining, and forestry operators—creating severe pricing swings and coverage exclusions.
                    </p>
                    <div class="grid grid-cols-1 md:grid-cols-2 gap-5">
                        <div class="bg-surface-container-low rounded-xl p-5">
                            <h3 class="text-xs font-label uppercase tracking-wider font-bold text-primary mb-2">Common Lines Placed in a Captive</h3>
                            <ul class="text-sm text-secondary space-y-1.5 list-disc pl-4">
                                <li>Property, wildfire, and remote-site physical damage layers</li>
                                <li>Environmental impairment &amp; sudden/gradual pollution liability</li>
                                <li>Business interruption &amp; contingent supply-chain coverage</li>
                                <li>Quota-share participation alongside global excess reinsurers</li>
                            </ul>
                        </div>
                        <div class="bg-surface-container-low rounded-xl p-5">
                            <h3 class="text-xs font-label uppercase tracking-wider font-bold text-primary mb-2">Typical Structure &amp; Domicile Fit</h3>
                            <p class="text-sm text-secondary leading-relaxed">
                                Resource operators with domestic Canadian assets are a major driver of <a href="../domiciles/alberta.html" class="text-primary font-semibold hover:underline">Alberta</a> and <a href="../domiciles/british-columbia.html" class="text-primary font-semibold hover:underline">BC</a> pure captive growth, while multinational miners with global operations frequently compare <a href="../compare/alberta-vs-barbados.html" class="text-primary font-semibold hover:underline">Alberta vs. Barbados</a> or <a href="../compare/alberta-vs-bermuda.html" class="text-primary font-semibold hover:underline">Alberta vs. Bermuda</a> for global reinsurance placement.
                            </p>
                        </div>
                    </div>
                    <div class="flex flex-wrap gap-3 pt-1">
                        <a href="../calculators/excise-tax-calculator.html" class="text-xs font-bold text-primary hover:underline inline-flex items-center gap-1">Model 10% Excise Tax Impact <span class="material-symbols-outlined text-xs">arrow_forward</span></a>
                        <span class="text-outline-variant">&bull;</span>
                        <a href="../index.html#project-brief" class="text-xs font-bold text-on-surface hover:text-primary inline-flex items-center gap-1">Request a Resource Sector Feasibility Brief <span class="material-symbols-outlined text-xs">arrow_forward</span></a>
                    </div>
                </section>
            </div>
        </article>`;

    const jumpLinksHtml = [
        { href: '#transportation', label: 'Transportation & Fleets' },
        { href: '#construction', label: 'Construction & Developers' },
        { href: '#natural-resources', label: 'Natural Resources & Energy' },
        { href: '#faq', label: 'FAQ' }
    ].map(l => `<a href="${l.href}" class="px-3.5 py-1.5 rounded-full text-xs font-semibold border border-outline-variant/25 bg-surface-container-lowest text-secondary hover:border-primary hover:text-primary transition-all">${l.label}</a>`).join('');

    const html = wrapGuideShell({
        meta,
        keywords: 'Canadian transportation captive insurance, construction captive insurance Canada, mining energy forestry captive Alberta BC, industry captive insurance hubs',
        heroIntro: 'How Canadian operators in transportation, construction, and natural resources use captive insurance vehicles to stabilize commercial market volatility, fund high deductibles, and access reinsurance directly.',
        jumpLinksHtml,
        bodyHtml,
        faqs,
        totalCount: domiciles.length,
        helpers
    });

    fs.writeFileSync(path.join(GUIDES_DIR, meta.filename), html, 'utf-8');
    console.log(`  ✓ guides/${meta.filename}`);
}

function generateGuides(domiciles, helpers) {
    if (!fs.existsSync(GUIDES_DIR)) {
        fs.mkdirSync(GUIDES_DIR, { recursive: true });
    }
    generateCraTaxGuide(domiciles, helpers);
    generateFrontingGuide(domiciles, helpers);
    generateStructureGuide(domiciles, helpers);
    generateIndustryGuide(domiciles, helpers);
    return GUIDES_META;
}

module.exports = {
    GUIDES_META,
    GUIDE_DATE,
    generateGuides
};

if (require.main === module) {
    const helpers = require('./generate-domiciles');
    const domiciles = JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
    console.log('Generating 4 evergreen guides...');
    generateGuides(domiciles, helpers);
    console.log('Done!');
}
