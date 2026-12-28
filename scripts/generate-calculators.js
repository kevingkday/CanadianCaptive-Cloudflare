/**
 * generate-calculators.js
 *
 * Generates two ungated, zero-dependency interactive calculators under /calculators/:
 *   1. /calculators/excise-tax-calculator.html
 *      Canadian 10% Federal Excise Tax & Onshore vs. Offshore Cost Calculator
 *   2. /calculators/capital-estimator.html
 *      Global Captive Capital & Fee Estimator (powered directly by data/domiciles.json)
 *
 * Can be run standalone (`node scripts/generate-calculators.js`) or imported
 * and invoked by `scripts/generate-domiciles.js`.
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const DATA_FILE = path.join(ROOT, 'data', 'domiciles.json');
const CALCULATORS_DIR = path.join(ROOT, 'calculators');

const CALCULATOR_PAGES = [
    {
        slug: 'excise-tax-calculator',
        filename: 'excise-tax-calculator.html',
        title: 'Canadian 10% Federal Excise Tax & Captive Cost Calculator',
        shortTitle: '10% Federal Excise Tax Calculator',
        description: 'Model the 10% Canadian Federal Excise Tax (Part I, Excise Tax Act) on direct offshore placements vs. fronted offshore and onshore BC/Alberta captives.'
    },
    {
        slug: 'capital-estimator',
        filename: 'capital-estimator.html',
        title: 'Global Captive Capital & Fee Estimator',
        shortTitle: 'Global Captive Capital & Fee Estimator',
        description: 'Compare up to 3 global captive domiciles side-by-side on regulator-verified pure-captive capital floors, application/annual fees, and licensing timelines.'
    }
];

function getLatestVerifiedDate(domiciles) {
    const dates = domiciles.map(d => d.last_verified).filter(Boolean).sort();
    return dates.length > 0 ? dates[dates.length - 1] : '2026-12-28';
}

function buildWebAppJsonLd({ pageUrl, name, description, latestVerified, DOMAIN }) {
    const json = JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': [
            {
                '@type': 'WebApplication',
                '@id': `${pageUrl}#app`,
                name,
                description,
                url: pageUrl,
                applicationCategory: 'FinanceApplication',
                operatingSystem: 'Any',
                browserRequirements: 'Requires JavaScript',
                isAccessibleForFree: true,
                offers: {
                    '@type': 'Offer',
                    price: '0',
                    priceCurrency: 'CAD'
                },
                dateModified: latestVerified,
                inLanguage: 'en',
                publisher: {
                    '@type': 'Organization',
                    name: 'CanadianCaptive.com',
                    url: `${DOMAIN}/`
                }
            },
            {
                '@type': 'BreadcrumbList',
                '@id': `${pageUrl}#breadcrumb`,
                itemListElement: [
                    { '@type': 'ListItem', position: 1, name: 'Home', item: `${DOMAIN}/` },
                    { '@type': 'ListItem', position: 2, name: 'Domiciles', item: `${DOMAIN}/domiciles.html` },
                    { '@type': 'ListItem', position: 3, name, item: pageUrl }
                ]
            }
        ]
    }, null, 2).replace(/</g, '\\u003c');

    return `    <script type="application/ld+json">\n${json}\n    </script>`;
}

// ── Calculator 1: Canadian 10% Federal Excise Tax Calculator ─────────────────

function generateExciseTaxCalculator(domiciles, helpers) {
    const {
        TAILWIND_CONFIG,
        buildFaviconLinks,
        buildNav,
        buildFooter,
        socialMetaTags,
        escapeAttr,
        DOMAIN
    } = helpers;

    const totalCount = domiciles.length;
    const latestVerified = getLatestVerifiedDate(domiciles);
    const pageUrl = `${DOMAIN}/calculators/excise-tax-calculator.html`;
    const pageTitle = 'Canadian 10% Federal Excise Tax & Captive Cost Calculator (2026) | CanadianCaptive.com';
    const pageDescription = 'Interactive Canadian 10% Federal Excise Tax calculator (Part I, Excise Tax Act). Compare direct unlicensed offshore placement vs. fronted offshore and onshore BC/Alberta licensed captives over 1, 3, and 5 years.';
    const jsonLd = buildWebAppJsonLd({
        pageUrl,
        name: 'Canadian 10% Federal Excise Tax & Onshore vs. Offshore Cost Calculator',
        description: pageDescription,
        latestVerified,
        DOMAIN
    });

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
${buildFaviconLinks('../')}
    <meta name="keywords" content="Canadian 10% federal excise tax calculator, Part I Excise Tax Act insurance, unlicensed offshore insurance tax Canada, fronted captive cost vs onshore BC Alberta captive" />
    <link rel="canonical" href="${pageUrl}" />
${socialMetaTags({ title: escapeAttr(pageTitle), description: escapeAttr(pageDescription), url: pageUrl, type: 'website' })}
    <title>${escapeAttr(pageTitle)}</title>
    <meta name="description" content="${escapeAttr(pageDescription)}" />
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
        <!-- Hero -->
        <section class="relative py-14 md:py-20 bg-surface overflow-hidden">
            <div class="max-w-7xl mx-auto px-6">
                <div class="flex flex-wrap items-center gap-2.5 mb-5 text-sm">
                    <a href="../domiciles.html" class="text-secondary hover:text-primary transition-colors inline-flex items-center gap-1">
                        <span class="material-symbols-outlined text-sm">arrow_back</span> Domiciles &amp; Tools
                    </a>
                    <span class="text-outline-variant">/</span>
                    <span class="text-on-surface font-medium">10% Federal Excise Tax Calculator</span>
                </div>

                <div class="flex flex-wrap items-center gap-3 mb-5">
                    <span class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider bg-inverse-surface text-inverse-on-surface">
                        <span class="material-symbols-outlined text-sm">calculate</span>
                        Interactive Modeling Tool &bull; Free &amp; Ungated
                    </span>
                    <span class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider border bg-red-50 text-red-700 border-red-200">
                        Part I &bull; Excise Tax Act (Canada)
                    </span>
                </div>

                <h1 class="text-4xl md:text-5xl font-headline font-extrabold tracking-tight text-on-surface leading-[1.1] mb-5 max-w-4xl">
                    Canadian <span class="text-primary">10% Federal Excise Tax</span> &amp; Onshore vs. Offshore Calculator
                </h1>
                <div class="horizon-line mb-6"></div>
                <p class="text-lg text-secondary max-w-3xl leading-relaxed">
                    Model the annual and multi-year tax and fronting friction of placing Canadian-situs commercial risks into an unlicensed offshore insurer versus a fronted offshore captive or a licensed onshore Canadian captive (British Columbia or Alberta).
                </p>
            </div>
            <div class="absolute top-0 right-0 w-1/3 h-full bg-surface-container-low -z-10 opacity-50"></div>
        </section>

        <!-- Calculator Workspace -->
        <section class="py-12 md:py-16 bg-surface-container-low border-t border-outline-variant/10">
            <div class="max-w-7xl mx-auto px-6 space-y-8">
                <!-- Inputs Card -->
                <div class="bg-surface-container-lowest rounded-2xl shadow-sm border border-outline-variant/15 overflow-hidden">
                    <div class="bg-inverse-surface text-inverse-on-surface px-6 md:px-8 py-4 flex flex-wrap items-center justify-between gap-3">
                        <div class="text-sm font-bold tracking-tight flex items-center gap-2">
                            <span class="material-symbols-outlined text-base text-primary-fixed-dim">tune</span>
                            Model Parameters
                        </div>
                        <div class="inline-flex items-center gap-1.5 bg-white/10 p-1 rounded-xl" role="group" aria-label="Projection horizon">
                            <button type="button" data-horizon="1" class="horizon-btn px-3 py-1 rounded-lg text-xs font-bold text-white/80 hover:text-white transition-all">1-Year</button>
                            <button type="button" data-horizon="3" class="horizon-btn px-3 py-1 rounded-lg text-xs font-bold text-white/80 hover:text-white transition-all">3-Year</button>
                            <button type="button" data-horizon="5" class="horizon-btn px-3 py-1 rounded-lg text-xs font-bold bg-primary text-on-primary shadow-sm transition-all">5-Year</button>
                        </div>
                    </div>

                    <div class="p-6 md:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
                        <!-- Premium Slider + Input -->
                        <div class="lg:col-span-5 space-y-3">
                            <div class="flex items-center justify-between gap-2">
                                <label for="calc-premium-input" class="text-xs font-label font-bold uppercase tracking-wider text-on-surface">
                                    Annual Commercial Premium (CAD)
                                </label>
                                <span id="calc-premium-display" class="text-base font-extrabold text-primary">CAD $1,500,000</span>
                            </div>
                            <input id="calc-premium-slider" type="range" min="250000" max="10000000" step="50000" value="1500000"
                                class="w-full accent-[#b41d25] cursor-pointer" aria-label="Annual commercial premium slider" />
                            <div class="flex justify-between text-[11px] text-secondary font-medium">
                                <span>$250K</span>
                                <span>$2.5M</span>
                                <span>$5M</span>
                                <span>$10M</span>
                            </div>
                            <div class="relative pt-1">
                                <span class="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-bold text-secondary pt-1">CAD $</span>
                                <input id="calc-premium-input" type="number" min="50000" max="50000000" step="25000" value="1500000"
                                    class="w-full pl-16 pr-4 py-2.5 rounded-xl border border-outline-variant/30 bg-surface text-sm font-semibold text-on-surface focus:border-primary focus:ring-1 focus:ring-primary" />
                            </div>
                        </div>

                        <!-- Province & Provincial Premium Tax Override -->
                        <div class="lg:col-span-4 space-y-3">
                            <label for="calc-province" class="block text-xs font-label font-bold uppercase tracking-wider text-on-surface">
                                Province of Risk
                            </label>
                            <select id="calc-province"
                                class="w-full px-3.5 py-2.5 rounded-xl border border-outline-variant/30 bg-surface text-sm font-medium text-on-surface focus:border-primary focus:ring-1 focus:ring-primary">
                                <option value="bc" data-rate="4.0">British Columbia (4.0% general / 4.4% property)</option>
                                <option value="ab" data-rate="4.0">Alberta (4.0% P&amp;C / 3.0% life &amp; A&amp;S)</option>
                                <option value="on" data-rate="3.0">Ontario (3.0% illustrative P&amp;C)</option>
                                <option value="qc" data-rate="3.48">Quebec (3.48% illustrative P&amp;C)</option>
                                <option value="other" data-rate="3.5">Other / Multi-Province (3.5% illustrative)</option>
                            </select>
                            <div class="flex items-center justify-between gap-3 pt-1">
                                <label for="calc-prov-tax" class="text-xs font-medium text-secondary">Provincial Premium Tax Rate (%)</label>
                                <div class="relative w-28">
                                    <input id="calc-prov-tax" type="number" min="0" max="15" step="0.1" value="4.0"
                                        class="w-full pl-3 pr-7 py-1.5 rounded-lg border border-outline-variant/30 bg-surface text-sm font-semibold text-on-surface text-right focus:border-primary focus:ring-1 focus:ring-primary" />
                                    <span class="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-secondary font-bold">%</span>
                                </div>
                            </div>
                            <p class="text-[11px] text-secondary leading-snug">Editable override so CFOs can match exact statutory rates by line of business.</p>
                        </div>

                        <!-- Fronting Fee Override -->
                        <div class="lg:col-span-3 space-y-3">
                            <label for="calc-fronting-fee" class="block text-xs font-label font-bold uppercase tracking-wider text-on-surface">
                                Fronting Carrier Fee (%)
                            </label>
                            <div class="relative">
                                <input id="calc-fronting-fee" type="number" min="0" max="20" step="0.5" value="7.0"
                                    class="w-full pl-4 pr-8 py-2.5 rounded-xl border border-outline-variant/30 bg-surface text-sm font-semibold text-on-surface focus:border-primary focus:ring-1 focus:ring-primary" />
                                <span class="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs text-secondary font-bold">%</span>
                            </div>
                            <p class="text-[11px] text-secondary leading-relaxed">
                                Illustrative fronting fee (typically 5%–10% of ceded premium) used in the Fronted Offshore column. Does not include letter-of-credit (LOC) or collateral fees.
                            </p>
                        </div>
                    </div>
                </div>

                <!-- Savings Highlight Strip -->
                <div class="bg-inverse-surface text-inverse-on-surface rounded-2xl p-6 md:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-sm">
                    <div>
                        <div class="text-xs font-label uppercase tracking-widest text-emerald-300 font-semibold mb-1">
                            Potential <span class="horizon-label">5-Year</span> Savings Avoiding 10% Federal Excise Tax
                        </div>
                        <div class="text-3xl md:text-4xl font-headline font-extrabold text-white" id="calc-savings-headline">CAD $750,000</div>
                        <p class="text-xs sm:text-sm text-secondary-fixed-dim mt-1.5" id="calc-savings-subtext">
                            Direct 10% federal excise tax avoided over 5 years by placing Canadian risks into a licensed onshore captive instead of an unlicensed direct offshore placement.
                        </p>
                    </div>
                    <div class="flex flex-wrap gap-3 shrink-0">
                        <a id="calc-project-brief-cta" href="../index.html#project-brief"
                            class="bg-primary text-on-primary px-6 py-3.5 rounded-xl font-bold text-sm hover:opacity-90 transition-all inline-flex items-center gap-2 shadow-sm">
                            <span>Model This in a Feasibility Study</span>
                            <span class="material-symbols-outlined text-base">arrow_forward</span>
                        </a>
                    </div>
                </div>

                <!-- 3 Side-by-Side Structure Cards -->
                <div class="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    <!-- Card 1: Onshore Licensed Canadian Captive -->
                    <div class="bg-surface-container-lowest rounded-2xl border-2 border-emerald-500/40 shadow-sm p-6 md:p-7 flex flex-col justify-between">
                        <div>
                            <div class="flex items-center justify-between gap-2 mb-3">
                                <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-200">
                                    Lowest Tax / Fronting Friction
                                </span>
                                <span class="text-xs font-bold text-emerald-700" id="onshore-eff-rate">4.0%</span>
                            </div>
                            <h2 class="text-xl font-headline font-bold text-on-surface mb-1">Onshore Licensed Captive</h2>
                            <p class="text-xs text-secondary mb-5">Licensed domestically in British Columbia or Alberta.</p>

                            <div class="grid grid-cols-2 gap-3 p-4 rounded-xl bg-surface-container-low mb-5">
                                <div>
                                    <div class="text-[10px] font-label uppercase tracking-wider text-secondary">Annual Friction</div>
                                    <div class="text-lg font-extrabold text-on-surface mt-0.5" id="onshore-annual">$60,000</div>
                                </div>
                                <div>
                                    <div class="text-[10px] font-label uppercase tracking-wider text-secondary"><span class="horizon-label">5-Year</span> Total</div>
                                    <div class="text-lg font-extrabold text-emerald-700 mt-0.5" id="onshore-total">$300,000</div>
                                </div>
                            </div>

                            <div class="space-y-2.5 text-sm border-t border-outline-variant/15 pt-4">
                                <div class="flex justify-between">
                                    <span class="text-secondary">10% Federal Excise Tax</span>
                                    <span class="font-bold text-emerald-700">$0 (Exempt)</span>
                                </div>
                                <div class="flex justify-between">
                                    <span class="text-secondary">Provincial Premium Tax</span>
                                    <span class="font-semibold text-on-surface" id="onshore-ptax">$60,000/yr</span>
                                </div>
                                <div class="flex justify-between">
                                    <span class="text-secondary">Fronting Carrier Fee</span>
                                    <span class="font-semibold text-on-surface">$0 (Direct)</span>
                                </div>
                            </div>
                        </div>
                        <div class="mt-6 pt-4 border-t border-outline-variant/15">
                            <a href="../compare/bc-vs-alberta.html" class="text-xs font-bold text-primary hover:underline inline-flex items-center gap-1">
                                Compare BC vs. Alberta Onshore <span class="material-symbols-outlined text-xs">arrow_forward</span>
                            </a>
                        </div>
                    </div>

                    <!-- Card 2: Fronted Offshore Captive -->
                    <div class="bg-surface-container-lowest rounded-2xl border border-outline-variant/20 shadow-sm p-6 md:p-7 flex flex-col justify-between">
                        <div>
                            <div class="flex items-center justify-between gap-2 mb-3">
                                <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold uppercase tracking-wider bg-blue-50 text-blue-700 border border-blue-200">
                                    Licensed Front + Reinsurance
                                </span>
                                <span class="text-xs font-bold text-blue-700" id="fronted-eff-rate">11.0%</span>
                            </div>
                            <h2 class="text-xl font-headline font-bold text-on-surface mb-1">Fronted Offshore Captive</h2>
                            <p class="text-xs text-secondary mb-5">Licensed Canadian insurer fronts the policy and cedes risk to an offshore captive.</p>

                            <div class="grid grid-cols-2 gap-3 p-4 rounded-xl bg-surface-container-low mb-5">
                                <div>
                                    <div class="text-[10px] font-label uppercase tracking-wider text-secondary">Annual Friction</div>
                                    <div class="text-lg font-extrabold text-on-surface mt-0.5" id="fronted-annual">$165,000</div>
                                </div>
                                <div>
                                    <div class="text-[10px] font-label uppercase tracking-wider text-secondary"><span class="horizon-label">5-Year</span> Total</div>
                                    <div class="text-lg font-extrabold text-on-surface mt-0.5" id="fronted-total">$825,000</div>
                                </div>
                            </div>

                            <div class="space-y-2.5 text-sm border-t border-outline-variant/15 pt-4">
                                <div class="flex justify-between">
                                    <span class="text-secondary">10% Federal Excise Tax</span>
                                    <span class="font-bold text-emerald-700">$0 (Avoided)</span>
                                </div>
                                <div class="flex justify-between">
                                    <span class="text-secondary">Provincial Premium Tax</span>
                                    <span class="font-semibold text-on-surface" id="fronted-ptax">$60,000/yr</span>
                                </div>
                                <div class="flex justify-between">
                                    <span class="text-secondary">Fronting Fee (<span id="fronted-fee-pct">7.0</span>%)</span>
                                    <span class="font-semibold text-on-surface" id="fronted-fee-amt">$105,000/yr</span>
                                </div>
                            </div>
                            <p class="text-[11px] text-secondary mt-3 leading-snug">Note: Fronting carriers typically also require collateral (LOC or trust), adding bank fees not modeled above.</p>
                        </div>
                        <div class="mt-6 pt-4 border-t border-outline-variant/15">
                            <a href="../compare/alberta-vs-barbados.html" class="text-xs font-bold text-primary hover:underline inline-flex items-center gap-1">
                                Compare Alberta vs. Barbados <span class="material-symbols-outlined text-xs">arrow_forward</span>
                            </a>
                        </div>
                    </div>

                    <!-- Card 3: Unlicensed Direct Offshore Placement -->
                    <div class="bg-surface-container-lowest rounded-2xl border border-red-200 shadow-sm p-6 md:p-7 flex flex-col justify-between">
                        <div>
                            <div class="flex items-center justify-between gap-2 mb-3">
                                <span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold uppercase tracking-wider bg-red-50 text-red-700 border border-red-200">
                                    10% Excise Tax Exposure
                                </span>
                                <span class="text-xs font-bold text-primary" id="offshore-eff-rate">14.0%</span>
                            </div>
                            <h2 class="text-xl font-headline font-bold text-on-surface mb-1">Unlicensed Direct Offshore</h2>
                            <p class="text-xs text-secondary mb-5">Direct placement with a non-Canadian insurer not licensed in Canada.</p>

                            <div class="grid grid-cols-2 gap-3 p-4 rounded-xl bg-red-50/60 border border-red-100 mb-5">
                                <div>
                                    <div class="text-[10px] font-label uppercase tracking-wider text-secondary">Annual Friction</div>
                                    <div class="text-lg font-extrabold text-primary mt-0.5" id="offshore-annual">$210,000</div>
                                </div>
                                <div>
                                    <div class="text-[10px] font-label uppercase tracking-wider text-secondary"><span class="horizon-label">5-Year</span> Total</div>
                                    <div class="text-lg font-extrabold text-primary mt-0.5" id="offshore-total">$1,050,000</div>
                                </div>
                            </div>

                            <div class="space-y-2.5 text-sm border-t border-outline-variant/15 pt-4">
                                <div class="flex justify-between">
                                    <span class="text-secondary">10% Federal Excise Tax</span>
                                    <span class="font-bold text-primary" id="offshore-excise">$150,000/yr</span>
                                </div>
                                <div class="flex justify-between">
                                    <span class="text-secondary">Provincial / Unlicensed Tax</span>
                                    <span class="font-semibold text-on-surface" id="offshore-ptax">$60,000/yr</span>
                                </div>
                                <div class="flex justify-between">
                                    <span class="text-secondary">Fronting Carrier Fee</span>
                                    <span class="font-semibold text-on-surface">$0</span>
                                </div>
                            </div>
                            <p class="text-[11px] text-secondary mt-3 leading-snug">Several Canadian provinces also impose elevated provincial unlicensed insurance taxes (which may exceed standard licensed rates) unless an exemption applies.</p>
                        </div>
                        <div class="mt-6 pt-4 border-t border-outline-variant/15">
                            <a href="capital-estimator.html" class="text-xs font-bold text-primary hover:underline inline-flex items-center gap-1">
                                Compare Statutory Capital &amp; Fees <span class="material-symbols-outlined text-xs">arrow_forward</span>
                            </a>
                        </div>
                    </div>
                </div>

                <!-- Legal / Tax Disclaimer -->
                <div class="bg-amber-50 border border-amber-200 text-amber-950 rounded-2xl p-6 text-xs sm:text-sm leading-relaxed">
                    <div class="font-bold mb-1 flex items-center gap-1.5">
                        <span class="material-symbols-outlined text-base">gavel</span>
                        Illustrative Modeling Estimate &amp; Canadian Tax Disclaimer
                    </div>
                    <p>
                        This calculator provides illustrative estimates for preliminary feasibility planning only and does not constitute legal, tax, or actuarial advice. Under <strong>Part I of the Excise Tax Act (Canada)</strong>, a 10% federal excise tax generally applies to net premiums paid for insurance placed with an insurer not authorized under Canadian federal or provincial law (unless a statutory exemption applies, such as coverage unavailable in Canada or certain marine/nuclear classes). Provincial unlicensed insurance taxes, corporate income tax, Foreign Accrual Property Income (FAPI) rules, and fronting collateral terms vary significantly by province and corporate structure. Confirm all tax and licensing conclusions with qualified Canadian tax and insurance counsel.
                    </p>
                </div>
            </div>
        </section>

        <!-- Next Steps CTA -->
        <section class="py-16 bg-surface border-t border-outline-variant/10">
            <div class="max-w-7xl mx-auto px-6">
                <div class="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <a href="../compare/bc-vs-alberta.html" class="bg-surface-container-lowest p-6 rounded-xl border border-outline-variant/15 hover:border-primary/40 hover:shadow-sm transition-all flex items-center justify-between gap-3 group">
                        <div>
                            <div class="text-[10px] font-label uppercase tracking-widest text-primary font-bold mb-1">Onshore Comparison</div>
                            <div class="font-bold text-on-surface group-hover:text-primary transition-colors">British Columbia vs. Alberta</div>
                        </div>
                        <span class="material-symbols-outlined text-secondary group-hover:text-primary">arrow_forward</span>
                    </a>
                    <a href="../compare/alberta-vs-barbados.html" class="bg-surface-container-lowest p-6 rounded-xl border border-outline-variant/15 hover:border-primary/40 hover:shadow-sm transition-all flex items-center justify-between gap-3 group">
                        <div>
                            <div class="text-[10px] font-label uppercase tracking-widest text-primary font-bold mb-1">Onshore vs. Offshore</div>
                            <div class="font-bold text-on-surface group-hover:text-primary transition-colors">Alberta vs. Barbados</div>
                        </div>
                        <span class="material-symbols-outlined text-secondary group-hover:text-primary">arrow_forward</span>
                    </a>
                    <a href="capital-estimator.html" class="bg-surface-container-lowest p-6 rounded-xl border border-outline-variant/15 hover:border-primary/40 hover:shadow-sm transition-all flex items-center justify-between gap-3 group">
                        <div>
                            <div class="text-[10px] font-label uppercase tracking-widest text-primary font-bold mb-1">Companion Tool</div>
                            <div class="font-bold text-on-surface group-hover:text-primary transition-colors">Global Captive Capital &amp; Fee Estimator</div>
                        </div>
                        <span class="material-symbols-outlined text-secondary group-hover:text-primary">arrow_forward</span>
                    </a>
                </div>
                <div class="mt-8 pt-6 border-t border-outline-variant/15">
                    <div class="text-xs font-label uppercase tracking-widest text-secondary font-bold mb-3">Guides &amp; Resources</div>
                    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                        <a href="../guides/cra-captive-tax-deductibility.html" class="text-xs font-semibold text-on-surface hover:text-primary transition-colors inline-flex items-center gap-1">CRA Captive Tax Deductibility &rarr;</a>
                        <a href="../guides/fronting-carrier-fees-canada.html" class="text-xs font-semibold text-on-surface hover:text-primary transition-colors inline-flex items-center gap-1">Fronting Carrier Fees in Canada &rarr;</a>
                        <a href="../guides/pure-vs-cell-vs-group-captives.html" class="text-xs font-semibold text-on-surface hover:text-primary transition-colors inline-flex items-center gap-1">Pure vs. Cell vs. Group Captives &rarr;</a>
                        <a href="../guides/canadian-industry-captives.html" class="text-xs font-semibold text-on-surface hover:text-primary transition-colors inline-flex items-center gap-1">Canadian Industry Captive Hubs &rarr;</a>
                    </div>
                </div>
            </div>
        </section>
    </main>

${buildFooter('../')}

    <script>
    (function () {
        var sliderEl = document.getElementById('calc-premium-slider');
        var inputEl = document.getElementById('calc-premium-input');
        var displayEl = document.getElementById('calc-premium-display');
        var provinceEl = document.getElementById('calc-province');
        var provTaxEl = document.getElementById('calc-prov-tax');
        var frontingEl = document.getElementById('calc-fronting-fee');
        var horizonBtns = Array.prototype.slice.call(document.querySelectorAll('.horizon-btn'));
        var briefCta = document.getElementById('calc-project-brief-cta');

        var years = 5;

        function fmtCad(n) {
            return '$' + Math.round(n).toLocaleString('en-CA');
        }

        function updateHorizonButtons() {
            horizonBtns.forEach(function (btn) {
                var active = Number(btn.getAttribute('data-horizon')) === years;
                if (active) {
                    btn.className = 'horizon-btn px-3 py-1 rounded-lg text-xs font-bold bg-primary text-on-primary shadow-sm transition-all';
                } else {
                    btn.className = 'horizon-btn px-3 py-1 rounded-lg text-xs font-bold text-white/80 hover:text-white transition-all';
                }
            });
            document.querySelectorAll('.horizon-label').forEach(function (el) {
                el.textContent = years + '-Year';
            });
        }

        function syncUrl(premium, prov, ptax, fronting) {
            try {
                var p = new URLSearchParams();
                p.set('premium', String(Math.round(premium)));
                p.set('province', prov);
                p.set('ptax', String(ptax));
                p.set('fronting', String(fronting));
                p.set('years', String(years));
                window.history.replaceState(null, '', window.location.pathname + '?' + p.toString());
            } catch (e) {}
        }

        function recalc(shouldSyncUrl) {
            var premium = Math.max(0, Number(inputEl.value) || 0);
            var provTaxPct = Math.max(0, Math.min(25, Number(provTaxEl.value) || 0));
            var frontingPct = Math.max(0, Math.min(30, Number(frontingEl.value) || 0));

            displayEl.textContent = 'CAD ' + fmtCad(premium);

            var provTaxAmt = premium * (provTaxPct / 100);
            var frontingAmt = premium * (frontingPct / 100);
            var exciseAmt = premium * 0.10;

            var onshoreAnnual = provTaxAmt;
            var frontedAnnual = provTaxAmt + frontingAmt;
            var offshoreAnnual = exciseAmt + provTaxAmt;

            var onshoreTotal = onshoreAnnual * years;
            var frontedTotal = frontedAnnual * years;
            var offshoreTotal = offshoreAnnual * years;
            var exciseSavedTotal = exciseAmt * years;

            document.getElementById('onshore-annual').textContent = fmtCad(onshoreAnnual);
            document.getElementById('onshore-total').textContent = fmtCad(onshoreTotal);
            document.getElementById('onshore-ptax').textContent = fmtCad(provTaxAmt) + '/yr';
            document.getElementById('onshore-eff-rate').textContent = provTaxPct.toFixed(1) + '%';

            document.getElementById('fronted-annual').textContent = fmtCad(frontedAnnual);
            document.getElementById('fronted-total').textContent = fmtCad(frontedTotal);
            document.getElementById('fronted-ptax').textContent = fmtCad(provTaxAmt) + '/yr';
            document.getElementById('fronted-fee-pct').textContent = frontingPct.toFixed(1);
            document.getElementById('fronted-fee-amt').textContent = fmtCad(frontingAmt) + '/yr';
            document.getElementById('fronted-eff-rate').textContent = (provTaxPct + frontingPct).toFixed(1) + '%';

            document.getElementById('offshore-annual').textContent = fmtCad(offshoreAnnual);
            document.getElementById('offshore-total').textContent = fmtCad(offshoreTotal);
            document.getElementById('offshore-excise').textContent = fmtCad(exciseAmt) + '/yr';
            document.getElementById('offshore-ptax').textContent = fmtCad(provTaxAmt) + '/yr';
            document.getElementById('offshore-eff-rate').textContent = (10 + provTaxPct).toFixed(1) + '%';

            document.getElementById('calc-savings-headline').textContent = 'CAD ' + fmtCad(exciseSavedTotal);
            document.getElementById('calc-savings-subtext').textContent =
                'Direct 10% federal excise tax avoided over ' + years + (years === 1 ? ' year' : ' years') +
                ' on ' + fmtCad(premium) + ' annual premium (vs. ' + fmtCad(frontedAnnual - onshoreAnnual) + '/yr in modeled fronting fees).';

            if (briefCta) {
                briefCta.href = '../index.html?modeled_premium=' + Math.round(premium) + '#project-brief';
            }

            if (shouldSyncUrl) {
                syncUrl(premium, provinceEl.value, provTaxPct, frontingPct);
            }
        }

        // Load initial URL params if bookmarked
        try {
            var q = new URLSearchParams(window.location.search);
            if (q.get('premium')) {
                var premVal = Number(q.get('premium'));
                if (premVal >= 50000) {
                    inputEl.value = premVal;
                    sliderEl.value = Math.min(10000000, Math.max(250000, premVal));
                }
            }
            if (q.get('province') && provinceEl.querySelector('option[value="' + q.get('province') + '"]')) {
                provinceEl.value = q.get('province');
            }
            if (q.get('ptax') !== null && q.get('ptax') !== '') {
                provTaxEl.value = Number(q.get('ptax'));
            }
            if (q.get('fronting') !== null && q.get('fronting') !== '') {
                frontingEl.value = Number(q.get('fronting'));
            }
            if (q.get('years') && [1, 3, 5].indexOf(Number(q.get('years'))) !== -1) {
                years = Number(q.get('years'));
            }
        } catch (e) {}

        sliderEl.addEventListener('input', function () {
            inputEl.value = sliderEl.value;
            recalc(true);
        });
        inputEl.addEventListener('input', function () {
            var v = Number(inputEl.value) || 0;
            sliderEl.value = Math.min(10000000, Math.max(250000, v));
            recalc(true);
        });
        provinceEl.addEventListener('change', function () {
            var opt = provinceEl.options[provinceEl.selectedIndex];
            if (opt && opt.getAttribute('data-rate')) {
                provTaxEl.value = opt.getAttribute('data-rate');
            }
            recalc(true);
        });
        provTaxEl.addEventListener('input', function () { recalc(true); });
        frontingEl.addEventListener('input', function () { recalc(true); });
        horizonBtns.forEach(function (btn) {
            btn.addEventListener('click', function () {
                years = Number(btn.getAttribute('data-horizon')) || 5;
                updateHorizonButtons();
                recalc(true);
            });
        });

        updateHorizonButtons();
        recalc(false);
    })();
    </script>
</body>
</html>`;

    const outPath = path.join(CALCULATORS_DIR, 'excise-tax-calculator.html');
    fs.writeFileSync(outPath, html, 'utf-8');
    console.log('  ✓ calculators/excise-tax-calculator.html');
}

// ── Calculator 2: Global Captive Capital & Fee Estimator ────────────────────

function generateCapitalEstimator(domiciles, helpers) {
    const {
        TAILWIND_CONFIG,
        buildFaviconLinks,
        buildNav,
        buildFooter,
        socialMetaTags,
        escapeAttr,
        escapeTemplateValue,
        extractScreenerPureCapital,
        getSlug,
        DOMAIN
    } = helpers;

    const totalCount = domiciles.length;
    const latestVerified = getLatestVerifiedDate(domiciles);
    const pageUrl = `${DOMAIN}/calculators/capital-estimator.html`;
    const pageTitle = `Global Captive Capital & Fee Estimator (${totalCount} Domiciles) | CanadianCaptive.com`;
    const pageDescription = `Compare up to 3 global captive insurance domiciles side-by-side using regulator-verified pure-captive capital floors, application and annual fees, licensing timelines, and active captive counts.`;
    const jsonLd = buildWebAppJsonLd({
        pageUrl,
        name: 'Global Captive Capital & Fee Estimator',
        description: pageDescription,
        latestVerified,
        DOMAIN
    });

    // Check which domiciles have dedicated /service-providers/<slug>.html pages
    let providerDomicileSlugs = new Set();
    try {
        const spModule = require('./generate-service-providers');
        const spEntries = spModule.getDomicileProviderEntries(spModule.loadProviders());
        providerDomicileSlugs = new Set(spEntries.map(e => e.slug));
    } catch (e) {
        // Fallback: no per-domicile provider slugs known
    }

    // Build compact, verified-only JSON payload embedded for zero-latency client-side comparison
    const sorted = [...domiciles].sort((a, b) => a.name.localeCompare(b.name));
    const embeddedRecords = sorted.map(d => {
        const slug = getSlug(d);
        const cap = extractScreenerPureCapital(d);
        return {
            slug,
            name: d.name,
            jurisdiction: d.jurisdiction,
            capitalDisplay: cap.display || null,
            capitalFull: cap.full || null,
            appFee: d.fees?.licensing_incorporation || null,
            annualFee: d.fees?.annual_fees || null,
            timeline: d.licensing_speed || null,
            activeCaptives: (d.stats && d.stats.total_captives !== null && d.stats.total_captives !== undefined)
                ? { count: Number(d.stats.total_captives), year: d.stats.reporting_year || null }
                : null,
            regulatorName: d.regulator?.name || null,
            regulatorUrl: d.regulator?.website || null,
            lastVerified: d.last_verified || null,
            hasProviderDir: providerDomicileSlugs.has(slug)
        };
    });

    const optionsHtml = sorted.map(d => {
        const slug = getSlug(d);
        return `<option value="${escapeAttr(slug)}">${escapeTemplateValue(d.name)} (${escapeTemplateValue(d.jurisdiction)})</option>`;
    }).join('\n                            ');

    const safeDataJson = JSON.stringify(embeddedRecords).replace(/</g, '\\u003c');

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
${buildFaviconLinks('../')}
    <meta name="keywords" content="captive insurance capital calculator, captive domicile fee comparison, minimum pure captive capital by domicile, Bermuda Cayman Vermont Alberta BC captive fees" />
    <link rel="canonical" href="${pageUrl}" />
${socialMetaTags({ title: escapeAttr(pageTitle), description: escapeAttr(pageDescription), url: pageUrl, type: 'website' })}
    <title>${escapeAttr(pageTitle)}</title>
    <meta name="description" content="${escapeAttr(pageDescription)}" />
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
        <!-- Hero -->
        <section class="relative py-14 md:py-20 bg-surface overflow-hidden">
            <div class="max-w-7xl mx-auto px-6">
                <div class="flex flex-wrap items-center gap-2.5 mb-5 text-sm">
                    <a href="../domiciles.html" class="text-secondary hover:text-primary transition-colors inline-flex items-center gap-1">
                        <span class="material-symbols-outlined text-sm">arrow_back</span> Domiciles &amp; Tools
                    </a>
                    <span class="text-outline-variant">/</span>
                    <span class="text-on-surface font-medium">Global Captive Capital &amp; Fee Estimator</span>
                </div>

                <div class="flex flex-wrap items-center gap-3 mb-5">
                    <span class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider bg-inverse-surface text-inverse-on-surface">
                        <span class="material-symbols-outlined text-sm">compare</span>
                        3-Way Side-by-Side Estimator &bull; ${totalCount} Domiciles
                    </span>
                    <span class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider border bg-emerald-50 text-emerald-700 border-emerald-200">
                        <span class="material-symbols-outlined text-sm">verified</span>
                        Regulator-Verified Data through ${escapeTemplateValue(latestVerified)}
                    </span>
                </div>

                <h1 class="text-4xl md:text-5xl font-headline font-extrabold tracking-tight text-on-surface leading-[1.1] mb-5 max-w-4xl">
                    Global Captive <span class="text-primary">Capital &amp; Fee Estimator</span>
                </h1>
                <div class="horizon-line mb-6"></div>
                <p class="text-lg text-secondary max-w-3xl leading-relaxed">
                    Build a custom, bookmarkable 3-way shortlist from all ${totalCount} verified captive insurance domiciles. Compare statutory pure-captive capital floors, application and annual renewal fees, licensing timelines, and active captive counts side by side.
                </p>
            </div>
            <div class="absolute top-0 right-0 w-1/3 h-full bg-surface-container-low -z-10 opacity-50"></div>
        </section>

        <!-- Estimator Workspace -->
        <section class="py-12 md:py-16 bg-surface-container-low border-t border-outline-variant/10">
            <div class="max-w-7xl mx-auto px-6 space-y-6">
                <!-- Controls Card -->
                <div class="bg-surface-container-lowest rounded-2xl shadow-sm border border-outline-variant/15 p-6 space-y-5">
                    <div class="flex flex-wrap items-center justify-between gap-3">
                        <div class="flex flex-wrap items-center gap-2">
                            <span class="text-xs font-label uppercase tracking-wider text-secondary font-bold mr-1">Quick Presets:</span>
                            <button type="button" data-preset="british-columbia,alberta,barbados" class="preset-btn px-3 py-1.5 rounded-full text-xs font-semibold border border-outline-variant/25 bg-surface text-on-surface hover:border-primary hover:text-primary transition-all">BC · Alberta · Barbados</button>
                            <button type="button" data-preset="vermont,bermuda,cayman-islands" class="preset-btn px-3 py-1.5 rounded-full text-xs font-semibold border border-outline-variant/25 bg-surface text-on-surface hover:border-primary hover:text-primary transition-all">Vermont · Bermuda · Cayman</button>
                            <button type="button" data-preset="vermont,delaware,utah" class="preset-btn px-3 py-1.5 rounded-full text-xs font-semibold border border-outline-variant/25 bg-surface text-on-surface hover:border-primary hover:text-primary transition-all">Vermont · Delaware · Utah</button>
                            <button type="button" data-preset="guernsey,isle-of-man,luxembourg" class="preset-btn px-3 py-1.5 rounded-full text-xs font-semibold border border-outline-variant/25 bg-surface text-on-surface hover:border-primary hover:text-primary transition-all">Guernsey · Isle of Man · Luxembourg</button>
                        </div>
                        <button type="button" id="est-copy-link"
                            class="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-inverse-surface text-inverse-on-surface text-xs font-bold hover:opacity-90 transition-all shrink-0">
                            <span class="material-symbols-outlined text-sm">link</span>
                            <span id="est-copy-label">Copy Shareable Link</span>
                        </button>
                    </div>

                    <div class="grid grid-cols-1 md:grid-cols-3 gap-4 pt-3 border-t border-outline-variant/10">
                        <div>
                            <label for="est-slot-0" class="block text-xs font-label font-bold uppercase tracking-wider text-primary mb-1.5">Domicile 1</label>
                            <select id="est-slot-0" class="est-select w-full px-3.5 py-2.5 rounded-xl border border-outline-variant/30 bg-surface text-sm font-semibold text-on-surface focus:border-primary focus:ring-1 focus:ring-primary">
                                ${optionsHtml}
                            </select>
                        </div>
                        <div>
                            <label for="est-slot-1" class="block text-xs font-label font-bold uppercase tracking-wider text-primary mb-1.5">Domicile 2</label>
                            <select id="est-slot-1" class="est-select w-full px-3.5 py-2.5 rounded-xl border border-outline-variant/30 bg-surface text-sm font-semibold text-on-surface focus:border-primary focus:ring-1 focus:ring-primary">
                                ${optionsHtml}
                            </select>
                        </div>
                        <div>
                            <label for="est-slot-2" class="block text-xs font-label font-bold uppercase tracking-wider text-primary mb-1.5">Domicile 3 <span class="text-secondary font-normal normal-case">(optional)</span></label>
                            <select id="est-slot-2" class="est-select w-full px-3.5 py-2.5 rounded-xl border border-outline-variant/30 bg-surface text-sm font-semibold text-on-surface focus:border-primary focus:ring-1 focus:ring-primary">
                                <option value="">— None (2-way comparison) —</option>
                                ${optionsHtml}
                            </select>
                        </div>
                    </div>
                </div>

                <!-- Dynamic Side-by-Side Comparison Table -->
                <div class="bg-surface-container-lowest rounded-2xl shadow-sm border border-outline-variant/15 overflow-hidden">
                    <div class="overflow-x-auto">
                        <table id="estimator-table" class="w-full text-left border-collapse min-w-[700px]">
                            <thead id="estimator-thead"></thead>
                            <tbody id="estimator-tbody"></tbody>
                        </table>
                    </div>
                </div>

                <p class="text-xs text-secondary">
                    Every figure is pulled directly from verified records in our domicile dataset. Fields marked &ldquo;Not published&rdquo; or &ldquo;Unverified&rdquo; indicate data not published in primary regulator sources.
                </p>

                <!-- CTA Banner -->
                <div class="bg-on-surface text-surface rounded-2xl overflow-hidden mt-8">
                    <div class="p-8 md:p-12 flex flex-col md:flex-row md:items-center justify-between gap-6">
                        <div class="max-w-2xl">
                            <span class="text-xs font-label uppercase tracking-widest text-primary-fixed-dim font-semibold block mb-2">Independent Feasibility &amp; Structuring</span>
                            <h2 class="text-2xl md:text-3xl font-headline font-extrabold tracking-tight mb-2">Need a Full Total-Cost-of-Ownership Model?</h2>
                            <p class="text-sm text-secondary-fixed-dim leading-relaxed">
                                Statutory capital and regulatory fees are only part of the picture. Share your shortlist and risk profile to compare actuarial, management, fronting, and tax costs end-to-end.
                            </p>
                        </div>
                        <div class="flex flex-wrap gap-3 shrink-0">
                            <a id="est-brief-cta" href="../index.html#project-brief"
                                class="bg-primary text-on-primary px-6 py-3.5 rounded-xl font-bold text-sm hover:opacity-90 transition-all inline-flex items-center gap-2">
                                <span>Start a Project Brief</span>
                                <span class="material-symbols-outlined text-base">arrow_forward</span>
                            </a>
                            <a href="excise-tax-calculator.html"
                                class="border border-white/30 text-white px-5 py-3.5 rounded-xl font-bold text-sm hover:bg-white/10 transition-all inline-flex items-center gap-2">
                                <span>10% Excise Tax Calculator</span>
                            </a>
                        </div>
                    </div>
                </div>

                <!-- Guides & Resources Links -->
                <div class="pt-6 border-t border-outline-variant/15">
                    <div class="text-xs font-label uppercase tracking-widest text-secondary font-bold mb-3">Guides &amp; Resources</div>
                    <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                        <a href="../guides/cra-captive-tax-deductibility.html" class="text-xs font-semibold text-on-surface hover:text-primary transition-colors inline-flex items-center gap-1">CRA Captive Tax Deductibility &rarr;</a>
                        <a href="../guides/fronting-carrier-fees-canada.html" class="text-xs font-semibold text-on-surface hover:text-primary transition-colors inline-flex items-center gap-1">Fronting Carrier Fees in Canada &rarr;</a>
                        <a href="../guides/pure-vs-cell-vs-group-captives.html" class="text-xs font-semibold text-on-surface hover:text-primary transition-colors inline-flex items-center gap-1">Pure vs. Cell vs. Group Captives &rarr;</a>
                        <a href="../guides/canadian-industry-captives.html" class="text-xs font-semibold text-on-surface hover:text-primary transition-colors inline-flex items-center gap-1">Canadian Industry Captive Hubs &rarr;</a>
                    </div>
                </div>
            </div>
        </section>
    </main>

${buildFooter('../')}

    <script>
    (function () {
        var DOMICILES = ${safeDataJson};
        var bySlug = {};
        DOMICILES.forEach(function (d) { bySlug[d.slug] = d; });

        var slotEls = [
            document.getElementById('est-slot-0'),
            document.getElementById('est-slot-1'),
            document.getElementById('est-slot-2')
        ];
        var theadEl = document.getElementById('estimator-thead');
        var tbodyEl = document.getElementById('estimator-tbody');
        var copyBtn = document.getElementById('est-copy-link');
        var copyLabel = document.getElementById('est-copy-label');
        var briefCta = document.getElementById('est-brief-cta');

        function esc(str) {
            return String(str == null ? '' : str)
                .replace(/&/g, '&amp;')
                .replace(/</g, '&lt;')
                .replace(/>/g, '&gt;')
                .replace(/"/g, '&quot;');
        }

        function notPub(label) {
            return '<span class="text-slate-400 italic text-xs">' + (label || 'Not published') + '</span>';
        }

        function getSelected() {
            var list = [];
            slotEls.forEach(function (el) {
                var s = el ? el.value : '';
                if (s && bySlug[s]) list.push(bySlug[s]);
            });
            return list;
        }

        function syncUrl(selected) {
            try {
                var slugs = selected.map(function (d) { return d.slug; }).join(',');
                var next = window.location.pathname + (slugs ? '?d=' + encodeURIComponent(slugs) : '');
                window.history.replaceState(null, '', next);
            } catch (e) {}
        }

        function render(shouldSyncUrl) {
            var selected = getSelected();
            if (selected.length === 0) return;

            if (shouldSyncUrl) syncUrl(selected);

            var colWidth = selected.length === 2 ? 'w-[38%]' : 'w-[26%]';
            var headCols = '<th scope="col" class="px-5 py-4 text-xs font-label uppercase tracking-widest text-secondary-fixed-dim w-[22%]">Verified Metric</th>';
            selected.forEach(function (d) {
                headCols += '<th scope="col" class="px-5 py-4 border-l border-white/10 ' + colWidth + '">' +
                    '<a href="../domiciles/' + esc(d.slug) + '.html" class="text-base font-headline font-bold text-white hover:underline inline-flex items-center gap-1">' +
                    esc(d.name) + '<span class="material-symbols-outlined text-xs opacity-75">open_in_new</span></a>' +
                    '<div class="text-[11px] text-secondary-fixed-dim font-normal mt-0.5">' + esc(d.jurisdiction) + '</div>' +
                    '</th>';
            });
            theadEl.innerHTML = '<tr class="bg-inverse-surface text-inverse-on-surface">' + headCols + '</tr>';

            var rowDefs = [
                {
                    label: 'Minimum Pure Captive Capital',
                    render: function (d) {
                        if (!d.capitalDisplay && !d.capitalFull) return notPub();
                        var out = '';
                        if (d.capitalDisplay) out += '<div class="font-bold text-primary text-sm mb-1">' + esc(d.capitalDisplay) + '</div>';
                        if (d.capitalFull) out += '<div class="text-xs text-secondary leading-relaxed">' + esc(d.capitalFull) + '</div>';
                        return out;
                    }
                },
                {
                    label: 'Application / Initial Fee',
                    render: function (d) {
                        return d.appFee ? '<div class="text-xs text-on-surface leading-relaxed">' + esc(d.appFee) + '</div>' : notPub();
                    }
                },
                {
                    label: 'Annual License / Renewal Fee',
                    render: function (d) {
                        return d.annualFee ? '<div class="text-xs text-on-surface leading-relaxed">' + esc(d.annualFee) + '</div>' : notPub();
                    }
                },
                {
                    label: 'Typical Licensing Timeline',
                    render: function (d) {
                        return d.timeline ? '<div class="text-xs text-on-surface leading-relaxed">' + esc(d.timeline) + '</div>' : notPub();
                    }
                },
                {
                    label: 'Active Captives',
                    render: function (d) {
                        if (!d.activeCaptives) return notPub();
                        return '<div class="font-bold text-sm text-on-surface">' + d.activeCaptives.count.toLocaleString('en-US') +
                            (d.activeCaptives.year ? ' <span class="text-xs font-normal text-secondary">(' + esc(d.activeCaptives.year) + ')</span>' : '') + '</div>';
                    }
                },
                {
                    label: 'Regulator',
                    render: function (d) {
                        if (!d.regulatorName) return notPub();
                        var out = '<div class="font-semibold text-xs text-on-surface">' + esc(d.regulatorName) + '</div>';
                        if (d.regulatorUrl) {
                            out += '<a href="' + esc(d.regulatorUrl) + '" target="_blank" rel="noopener noreferrer" class="text-primary text-[11px] hover:underline inline-flex items-center gap-0.5 mt-1 break-all">' +
                                esc(d.regulatorUrl) + ' <span class="material-symbols-outlined text-[10px]">open_in_new</span></a>';
                        }
                        return out;
                    }
                },
                {
                    label: 'Last Verified Date',
                    render: function (d) {
                        if (!d.lastVerified) return notPub('Unverified');
                        return '<span class="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">' +
                            '<span class="material-symbols-outlined text-sm">verified</span> ' + esc(d.lastVerified) + '</span>';
                    }
                },
                {
                    label: 'Next Steps & Advisors',
                    render: function (d) {
                        var spHref = d.hasProviderDir ? ('../service-providers/' + esc(d.slug) + '.html') : '../service-providers.html';
                        var spLabel = d.hasProviderDir ? (esc(d.name) + ' Service Providers') : 'Browse Service Providers';
                        return '<div class="flex flex-col gap-2">' +
                            '<a href="../domiciles/' + esc(d.slug) + '.html" class="inline-flex items-center gap-1 text-xs font-bold text-primary hover:underline">Full ' + esc(d.name) + ' Profile <span class="material-symbols-outlined text-xs">arrow_forward</span></a>' +
                            '<a href="' + spHref + '" class="inline-flex items-center gap-1 text-xs font-semibold text-on-surface hover:text-primary transition-colors">' + spLabel + ' <span class="material-symbols-outlined text-xs">handshake</span></a>' +
                            '</div>';
                    }
                }
            ];

            tbodyEl.innerHTML = rowDefs.map(function (row) {
                var cells = selected.map(function (d) {
                    return '<td class="px-5 py-4 border-l border-outline-variant/10 align-top">' + row.render(d) + '</td>';
                }).join('');
                return '<tr class="border-b border-outline-variant/15 last:border-0">' +
                    '<th scope="row" class="px-5 py-4 text-xs font-label uppercase tracking-wider font-bold text-primary bg-surface-container-low/60 align-top">' + esc(row.label) + '</th>' +
                    cells + '</tr>';
            }).join('');

            if (briefCta) {
                var shortlist = selected.map(function (d) { return d.name; }).join(', ');
                briefCta.href = '../index.html?shortlist=' + encodeURIComponent(shortlist) + '#project-brief';
            }
        }

        // Apply default or bookmarked ?d=slug1,slug2,slug3
        var initialSlugs = ['british-columbia', 'alberta', 'barbados'];
        try {
            var q = new URLSearchParams(window.location.search);
            var raw = (q.get('d') || '').trim();
            if (raw) {
                var parsed = raw.split(',').map(function (s) { return s.trim(); }).filter(function (s) { return Boolean(bySlug[s]); });
                if (parsed.length >= 1) initialSlugs = parsed.slice(0, 3);
            }
        } catch (e) {}

        slotEls[0].value = initialSlugs[0] || 'british-columbia';
        slotEls[1].value = initialSlugs[1] || 'alberta';
        slotEls[2].value = initialSlugs[2] || '';

        slotEls.forEach(function (el) {
            el.addEventListener('change', function () { render(true); });
        });

        document.querySelectorAll('.preset-btn').forEach(function (btn) {
            btn.addEventListener('click', function () {
                var parts = (btn.getAttribute('data-preset') || '').split(',');
                slotEls[0].value = parts[0] || 'british-columbia';
                slotEls[1].value = parts[1] || 'alberta';
                slotEls[2].value = parts[2] || '';
                render(true);
            });
        });

        if (copyBtn) {
            copyBtn.addEventListener('click', function () {
                var url = window.location.href;
                if (navigator.clipboard && navigator.clipboard.writeText) {
                    navigator.clipboard.writeText(url).then(function () {
                        if (copyLabel) copyLabel.textContent = 'Link Copied!';
                        setTimeout(function () { if (copyLabel) copyLabel.textContent = 'Copy Shareable Link'; }, 2000);
                    }).catch(function () {});
                }
            });
        }

        render(false);
    })();
    </script>
</body>
</html>`;

    const outPath = path.join(CALCULATORS_DIR, 'capital-estimator.html');
    fs.writeFileSync(outPath, html, 'utf-8');
    console.log('  ✓ calculators/capital-estimator.html');
}

function generateCalculators(domiciles, helpers) {
    if (!fs.existsSync(CALCULATORS_DIR)) {
        fs.mkdirSync(CALCULATORS_DIR, { recursive: true });
    }
    generateExciseTaxCalculator(domiciles, helpers);
    generateCapitalEstimator(domiciles, helpers);
    return CALCULATOR_PAGES;
}

module.exports = {
    CALCULATOR_PAGES,
    generateCalculators
};

if (require.main === module) {
    const helpers = require('./generate-domiciles');
    const domiciles = JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
    console.log('Generating interactive calculators...');
    generateCalculators(domiciles, helpers);
    console.log('Done!');
}
