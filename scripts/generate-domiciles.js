/**
 * generate-domiciles.js
 * 
 * Reads data/domiciles.json and generates:
 *   1. Individual HTML pages for each domicile (in /domiciles/ directory)
 *   2. A domiciles directory page (domiciles.html) listing all domiciles
 *   3. Updated sitemap.xml with all static + domicile pages
 *   4. Synchronized dynamic domicile counts across root HTML pages
 * 
 * Usage:  node scripts/generate-domiciles.js
 * Run weekly (or whenever domiciles.json is updated) to regenerate pages.
 */

const fs = require('fs');
const path = require('path');
const {
    COMPARISONS,
    generateComparisons,
    getComparisonsForDomicile,
    getLatestVerifiedDate
} = require('./generate-comparisons');

const ROOT = path.join(__dirname, '..');
const DATA_FILE = path.join(ROOT, 'data', 'domiciles.json');
const DOMICILES_DIR = path.join(ROOT, 'domiciles');
const SITEMAP_FILE = path.join(ROOT, 'sitemap.xml');
const DOMAIN = 'https://canadiancaptive.com';

// ── Helpers ──────────────────────────────────────────────────────────────────

function fallbackSlugify(name) {
    return String(name).toLowerCase()
        .replace(/^the\s+/i, '')
        .replace(/[']/g, '')
        .replace(/[^a-z0-9]+/g, '-')
        .replace(/-+/g, '-')
        .replace(/^-|-$/g, '');
}

function getSlug(domicile) {
    return domicile.slug || fallbackSlugify(domicile.name);
}

function jurisdictionBadgeColor(jurisdiction) {
    const j = jurisdiction.toLowerCase();
    if (j.includes('canada')) return { bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200' };
    if (j.includes('usa') || j.includes('us territory')) return { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200' };
    if (j.includes('eu') || j.includes('eea')) return { bg: 'bg-indigo-50', text: 'text-indigo-700', border: 'border-indigo-200' };
    if (j.includes('offshore')) return { bg: 'bg-emerald-50', text: 'text-emerald-700', border: 'border-emerald-200' };
    return { bg: 'bg-slate-50', text: 'text-slate-700', border: 'border-slate-200' };
}

function jurisdictionCategory(jurisdiction) {
    const j = jurisdiction.toLowerCase();
    if (j.includes('canada')) return 'Canadian';
    if (j.includes('usa') && !j.includes('territory')) return 'United States';
    if (j.includes('usa territory') || j.includes('us territory')) return 'US Territories';
    if (j.includes('eu') || j.includes('eea')) return 'European';
    if (j.includes('offshore')) return 'Offshore / International';
    return 'Other Onshore';
}

function escapeTemplateValue(value) {
    if (value === null || value === undefined) return '';
    return String(value)
        .replace(/`/g, '&#96;')
        .replace(/\$\{/g, '&#36;{');
}

const OG_IMAGE = `${DOMAIN}/images/og-default.png`;

// Open Graph + X card tags. title/description must already be attribute-safe.
function socialMetaTags({ title, description, url, type }) {
    return `    <meta property="og:title" content="${title}" />
    <meta property="og:description" content="${description}" />
    <meta property="og:image" content="${OG_IMAGE}" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:url" content="${url}" />
    <meta property="og:type" content="${type}" />
    <meta property="og:site_name" content="CanadianCaptive.com" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="${title}" />
    <meta name="twitter:description" content="${description}" />
    <meta name="twitter:image" content="${OG_IMAGE}" />`;
}

function escapeAttr(value) {
    return escapeTemplateValue(value).replace(/"/g, '&quot;');
}

function buildDomicileTitle(domicile) {
    const year = domicile.last_verified ? domicile.last_verified.slice(0, 4) : '2026';
    const name = domicile.name;
    const candidates = [
        `${name} Captive Domicile (${year}): Capital, Fees & Licensing | CanadianCaptive.com`,
        `${name} Captive Domicile (${year}): Capital & Fees | CanadianCaptive.com`,
        `${name} Captive Domicile (${year}) | CanadianCaptive.com`,
        `${name} Captive (${year}) | CanadianCaptive.com`
    ];
    for (const candidate of candidates) {
        if (candidate.length <= 72) return candidate;
    }
    return candidates[candidates.length - 1];
}

function buildDomicileDescription(domicile) {
    const year = domicile.last_verified ? domicile.last_verified.slice(0, 4) : '2026';
    const parts = [`${domicile.name} captive insurance domicile (${year}): ${domicile.jurisdiction}.`];

    if (domicile.stats && domicile.stats.total_captives !== null && domicile.stats.total_captives !== undefined) {
        const yr = domicile.stats.reporting_year ? ` (${domicile.stats.reporting_year})` : '';
        parts.push(`${Number(domicile.stats.total_captives).toLocaleString('en-US')} active captives${yr}.`);
    }

    if (domicile.licensing_speed && domicile.licensing_speed.length <= 45) {
        parts.push(`Licensing: ${domicile.licensing_speed}.`);
    }

    if (domicile.last_verified) {
        parts.push(`Regulator-verified ${domicile.last_verified}.`);
    }

    const base = parts.join(' ');
    if (base.length >= 115 && base.length <= 165) {
        return base;
    }

    // Supplement with summary excerpt if short, or trim cleanly to ~160 chars
    const combined = base.length < 115
        ? `${base} ${domicile.summary}`
        : base;
    if (combined.length <= 160) return combined;
    return `${combined.slice(0, 157).replace(/\s+\S*$/, '')}...`;
}

function buildDomicileJsonLd(domicile, slug, pageTitle, pageDescription, pageUrl) {
    const webPage = {
        '@type': 'WebPage',
        '@id': `${pageUrl}#webpage`,
        url: pageUrl,
        name: pageTitle,
        description: pageDescription,
        inLanguage: 'en',
        isPartOf: {
            '@type': 'WebSite',
            '@id': `${DOMAIN}/#website`,
            name: 'CanadianCaptive.com',
            url: `${DOMAIN}/`
        },
        publisher: {
            '@type': 'Organization',
            name: 'CanadianCaptive.com',
            url: `${DOMAIN}/`
        },
        mainEntity: {
            '@id': `${pageUrl}#dataset`
        },
        breadcrumb: {
            '@id': `${pageUrl}#breadcrumb`
        }
    };

    if (domicile.last_verified) {
        webPage.dateModified = domicile.last_verified;
    }

    const variablesMeasured = ['Minimum Capital Requirements', 'Tax Environment', 'Captive Insurance Legislation'];
    if (domicile.stats && domicile.stats.total_captives !== null && domicile.stats.total_captives !== undefined) {
        variablesMeasured.push('Active Captive Insurers Count');
    }
    if (domicile.fees && (domicile.fees.licensing_incorporation || domicile.fees.annual_fees)) {
        variablesMeasured.push('Licensing and Annual Regulatory Fees');
    }
    if (domicile.licensing_speed) {
        variablesMeasured.push('Typical Licensing Timeline');
    }

    const dataset = {
        '@type': 'Dataset',
        '@id': `${pageUrl}#dataset`,
        name: `${domicile.name} Captive Insurance Domicile Regulatory Profile`,
        description: domicile.summary,
        url: pageUrl,
        identifier: slug,
        inLanguage: 'en',
        spatialCoverage: {
            '@type': 'Place',
            name: domicile.name
        },
        creator: {
            '@type': 'Organization',
            name: 'CanadianCaptive.com',
            url: `${DOMAIN}/`
        },
        variableMeasured: variablesMeasured
    };

    if (domicile.last_verified) {
        dataset.dateModified = domicile.last_verified;
    }
    if (Array.isArray(domicile.source_urls) && domicile.source_urls.length > 0) {
        dataset.citation = domicile.source_urls;
    }

    const graph = [webPage, dataset];

    if (domicile.regulator && domicile.regulator.name) {
        const serviceOperator = {
            '@type': 'GovernmentOrganization',
            name: domicile.regulator.name
        };
        if (domicile.regulator.website) {
            serviceOperator.url = domicile.regulator.website;
        }
        const govService = {
            '@type': 'GovernmentService',
            '@id': `${pageUrl}#regulator-service`,
            name: `${domicile.name} Captive Insurance Licensing & Supervision`,
            serviceType: 'Captive Insurance Regulation',
            areaServed: {
                '@type': 'AdministrativeArea',
                name: domicile.name
            },
            serviceOperator
        };
        if (domicile.regulator.website) {
            govService.url = domicile.regulator.website;
        }
        webPage.about = { '@id': `${pageUrl}#regulator-service` };
        graph.push(govService);
    }

    const breadcrumb = {
        '@type': 'BreadcrumbList',
        '@id': `${pageUrl}#breadcrumb`,
        itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${DOMAIN}/` },
            { '@type': 'ListItem', position: 2, name: 'Domiciles', item: `${DOMAIN}/domiciles.html` },
            { '@type': 'ListItem', position: 3, name: domicile.name, item: pageUrl }
        ]
    };
    graph.push(breadcrumb);

    const json = JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': graph
    }, null, 2).replace(/</g, '\\u003c');

    return `    <script type="application/ld+json">\n${json}\n    </script>`;
}

function formatSourceLabel(url) {
    try {
        const parsed = new URL(url);
        const host = parsed.hostname.replace(/^www\./, '');
        const cleanPath = parsed.pathname.replace(/\/$/, '');
        if (!cleanPath || cleanPath === '') return host;
        const segments = cleanPath.split('/').filter(Boolean);
        const last = segments[segments.length - 1];
        return `${host} / ${last.length > 42 ? last.substring(0, 39) + '...' : last}`;
    } catch {
        return url;
    }
}

function buildCapitalRows(minCapital) {
    return Object.entries(minCapital).map(([type, amount]) =>
        `                            <tr class="border-b border-outline-variant/10 last:border-0">
                                <td class="px-8 py-4 text-on-surface font-medium">${escapeTemplateValue(type)}</td>
                                <td class="px-8 py-4 text-secondary">${escapeTemplateValue(amount)}</td>
                            </tr>`
    ).join('\n');
}

function renderMetric(value, fallback = 'Pending verification') {
    if (value === null || value === undefined || value === '') {
        if (fallback === 'Pending verification') {
            return `<span class="text-slate-400 italic font-normal">${fallback}</span>`;
        }
        return escapeTemplateValue(fallback);
    }
    return escapeTemplateValue(value);
}

function renderStaffCount(value) {
    if (value === null || value === undefined || value === '') {
        return `<span class="text-slate-400 italic font-normal">Pending verification</span>`;
    }
    const text = String(value).trim();
    if (/^\d[\d,]*$/.test(text)) {
        return `${escapeTemplateValue(text)} FTEs`;
    }
    return escapeTemplateValue(text);
}

// Display labels for counts the schema stores as integers. A few domiciles
// publish categories that do not match the default labels. Other domiciles
// keep those defaults.
function statDisplay(domicile) {
    if (!domicile) return {};
    if (domicile.slug === 'guernsey') {
        return {
            total: 'Non-cellular captives',
            newLabel: 'New non-cellular captives',
            exitLabel: 'Non-cellular surrenders',
            pureFallback: 'Permitted; separate count not published',
            groupFallback: 'Permitted; separate count not published',
            sponsoredLabel: 'International insurance PCCs and ICCs',
            sponsoredFallback: '44 PCCs, 222 PCC cells excluding ILS, 14 ICCs and 46 ICC cells at 31 December 2025. These totals cover the wider international insurance sector and are not all captives. Of cells reported by type of insurer, 126 were classified as captives.',
            sponsoredWide: true,
            cellLabel: 'Captive cells',
            otherLabel: 'Category 6 / ILS (separate)',
            otherFallback: 'Not necessarily captive business; no captive count is published',
            otherWide: true,
        };
    }
    if (domicile.slug === 'france') {
        return {
            total: 'Captive reinsurers the ACPR said had been authorized as of 12 November 2024',
            totalWide: true,
            pureFallback: 'Direct captive insurers are defined. No count is published',
            groupFallback: 'No separate count is published',
            sponsoredFallback: 'No cell regime is stated in the Code des assurances articles reviewed',
            otherFallback: 'The stored total is captive reinsurers only',
        };
    }
    if (domicile.slug === 'british-virgin-islands') {
        return {
            total: 'Captive insurers at year-end 2024',
            newLabel: 'New licences, each year 2021-2024',
            exitLabel: 'Discontinued in 2024',
            pureFallback: 'Not classified as pure or group (regulator correspondence, November 2026)',
            groupFallback: 'Not classified as pure or group (regulator correspondence, November 2026)',
        };
    }
    if (domicile.slug === 'british-columbia') {
        return {
            pureLabel: 'Pure Captives',
            groupLabel: 'Association Captives',
            otherLabel: 'Sophisticated Captives',
        };
    }
    if (domicile.slug === 'utah') {
        return {
            total: 'Total RBEs',
            newLabel: 'New captive formations',
            exitLabel: 'Captive licences surrendered',
            pureLabel: 'Pure captives',
            groupLabel: 'Group captives',
            sponsoredLabel: 'Cell structures',
            cellLabel: 'Series/cell captives',
            otherLabel: 'Other - Pools & Agencies',
        };
    }
    if (domicile.slug === 'tennessee') {
        return {
            total: 'Companies on the statistics list',
            pureLabel: 'Pure',
            groupLabel: 'Association',
            sponsoredLabel: 'Protected cell companies',
            cellLabel: 'Individual cells',
            otherLabel: 'Other types on the list',
            otherFallback: 'Not a separate column. Risk retention groups, industrial insureds, agency captives, branches, and special purpose financial captives are not broken out.',
        };
    }
    if (domicile.slug === 'arizona') {
        return {
            total: 'Captives at 30 June 2026',
            pureLabel: 'Pure, including reinsurers',
            groupLabel: 'Industry group and association',
            sponsoredLabel: 'Protected cell captives',
            otherLabel: 'Agency captives and RRGs',
        };
    }
    if (domicile.slug === 'south-carolina') {
        return {
            total: 'Active captives as of November 2026, per the SC Department of Insurance (regulator correspondence)',
            totalWide: true,
        };
    }
    if (domicile.slug === 'hawaii') {
        return {
            total: 'Active captives as of 30 September 2026. Year-end 2025 total was 269 (Hawaii Insurance Division, regulator correspondence, November 2026)',
            totalWide: true,
            newLabel: '2026 formations through 30 September',
            exitLabel: '2026 surrenders and dissolutions through 30 September',
            pureLabel: 'Class 1 (28) and Class 2 (194) pure captives',
            groupLabel: 'Class 3 association and risk retention',
            sponsoredLabel: 'Class 4 sponsored captives',
            cellLabel: 'Individual protected cells',
            cellFallback: 'Not reported separately. The 30 September 2026 census counts 12 Class 4 sponsored captives.',
            otherLabel: 'Class 5 (9) and pre-class structure (19)',
        };
    }
    if (domicile.slug === 'texas') {
        return {
            total: 'State-domiciled captives',
            pureFallback: 'No pure-versus-exchange split was published. TDI described one captive type.',
            groupFallback: 'Chapter 964 does not provide for group or association captives.',
            sponsoredFallback: 'Cell captives are not authorized by Chapter 964.',
            cellLabel: 'Individual cells',
            cellFallback: 'Not authorized by Chapter 964.',
            otherFallback: 'Captive exchanges are authorized. No separate count was published.',
        };
    }
    if (domicile.slug === 'nevada') {
        return {
            total: 'Captive insurers as of October 2024',
            pureFallback: 'Not published with the October 2024 census',
            groupFallback: 'Not published with the October 2024 census',
            sponsoredFallback: 'Sponsored companies are inside the 147 insurers. Cells are counted separately.',
            sponsoredWide: true,
            cellLabel: 'Sponsored captive cells',
            otherFallback: 'Not published with the October 2024 census',
        };
    }
    if (domicile.slug === 'district-of-columbia') {
        return {
            total: 'Active risk-bearing entities at 30 October 2025',
            totalWide: true,
            newLabel: 'Licensed in 2025 through 30 October',
            pureLabel: 'Pure, including 6 PCC cores',
            groupLabel: 'Association, non-RRG',
            sponsoredFallback: 'Not a separate total. PCC cores sit inside the type counts: 1 agency, 3 association, 6 pure, and 16 rental.',
            sponsoredWide: true,
            cellLabel: 'Protected cells (78 unincorporated, 28 incorporated)',
            otherLabel: 'Agency (1), branch (4), rental (16), and RRGs (29)',
            otherWide: true,
        };
    }
    if (domicile.slug === 'puerto-rico') {
        return {
            total: 'Authorized international insurers and reinsurers, year-end 2025',
            totalWide: true,
            newLabel: 'New international insurers authorized in 2025',
            pureLabel: 'Class 1',
            groupLabel: 'Class 2',
            sponsoredLabel: 'Insurers authorized to form segregated asset plans',
            sponsoredWide: true,
            cellLabel: 'Segregated asset plans',
            otherLabel: 'Classes 3, 3 and 5, and 5',
            otherWide: true,
        };
    }
    if (domicile.slug === 'singapore') {
        return {
            total: 'Captive insurer licences on the MAS Financial Institutions Directory, 14 December 2026',
            totalWide: true,
            pureFallback: 'Not published as pure or group. The directory listed 1 life, 78 general and 7 composite captive licences.',
            groupFallback: 'Not published as pure or group. The directory listed 1 life, 78 general and 7 composite captive licences.',
            sponsoredFallback: 'No protected-cell captive is provided for in the Insurance Act materials reviewed.',
            cellFallback: 'Not applicable on the materials reviewed.',
            otherFallback: 'The 86 licences are the life, general and composite captive licences.',
        };
    }
    if (domicile.slug === 'south-dakota') {
        return {
            total: 'No captive census on the Division of Insurance site',
            pureFallback: 'Pure captives are authorized. No count is published.',
            groupFallback: 'Group captives are authorized. No count is published.',
            sponsoredFallback: 'Sponsored captives are authorized. No count is published.',
            cellFallback: 'Protected cells are authorized. No count is published.',
            otherFallback: 'Agency, special purpose and trust captives are authorized. No count is published.',
        };
    }
    if (domicile.slug === 'st-lucia') {
        return {
            total: 'International insurance entities at the end of 2025',
            totalWide: true,
            newLabel: 'New licences in 2025',
            exitLabel: 'Incorporated cells approved to surrender',
            pureLabel: 'Class A1 international insurance companies',
            groupFallback: 'No separate group count. Subclass 2 is the broad licence.',
            sponsoredLabel: 'Incorporated cell companies',
            cellLabel: 'Incorporated cells',
            otherLabel: 'Class A2 (7) and Class C2 (1)',
        };
    }
    if (domicile.slug === 'kazakhstan') {
        return {
            total: 'Authorised captive insurers as of 14 December 2026 (2 active)',
            totalWide: true,
            pureFallback: 'Not published',
            groupFallback: 'Not published',
            sponsoredFallback: 'Not published',
            cellFallback: 'Not published',
            otherFallback: 'Not published',
        };
    }
    return {};
}

function renderStatsBlock(stats, exitLabel = 'Surrendered Licenses', labels = {}) {
    if (!stats) {
        return `
            <div class="col-span-full bg-surface-container-lowest p-8 rounded-xl border border-outline-variant/10 text-center py-12">
                <span class="material-symbols-outlined text-4xl text-slate-300 mb-2">analytics</span>
                <p class="text-secondary italic">Statistical profile pending verification for this domicile.</p>
            </div>
        `;
    }

    const cellText = (stats.individual_cells_count !== null && stats.individual_cells_count !== undefined)
        ? (stats.individual_cells_count > 0
            ? `${stats.individual_cells_count}${stats.individual_cells_estimated ? ' (estimated)' : ''}${stats.individual_cells_year ? ` as of ${stats.individual_cells_year}` : ''}`
            : '0')
        : (labels.cellFallback || 'Pending verification');
    const resolvedExitLabel = labels.exitLabel || exitLabel;

    return `
        <!-- Domicile Statistics -->
        <div class="bg-surface-container-lowest p-8 rounded-xl shadow-sm border border-outline-variant/10 flex flex-col justify-between">
            <div>
                <h4 class="font-bold text-lg mb-6 text-on-surface flex items-center gap-2">
                    <span class="material-symbols-outlined text-primary text-xl">bar_chart</span>
                    Captive Market Volume
                </h4>
                <div class="space-y-4">
                    <div class="flex justify-between items-center border-b border-outline-variant/10 pb-3 text-sm">
                        <span class="text-secondary">Reporting Year</span>
                        <span class="font-semibold text-on-surface">${renderMetric(stats.reporting_year)}</span>
                    </div>
                    <div class="flex justify-between ${labels.totalWide ? 'items-start gap-4' : 'items-center'} border-b border-outline-variant/10 pb-3 text-sm">
                        <span class="text-secondary${labels.totalWide ? ' min-w-0' : ''}">${labels.total || 'Total Active Captives'}</span>
                        <span class="font-bold text-primary text-base${labels.totalWide ? ' shrink-0' : ''}">${renderMetric(stats.total_captives)}</span>
                    </div>
                    <div class="flex justify-between items-center border-b border-outline-variant/10 pb-3 text-sm">
                        <span class="text-secondary">${labels.newLabel || 'New Captives Licensed'}</span>
                        <span class="font-semibold text-on-surface">${renderMetric(stats.new_captives)}</span>
                    </div>
                    <div class="flex justify-between items-center pb-1 text-sm">
                        <span class="text-secondary">${resolvedExitLabel}</span>
                        <span class="font-semibold text-on-surface">${renderMetric(stats.surrendered_licenses)}</span>
                    </div>
                </div>
            </div>
        </div>

        <!-- Captive Breakdown -->
        <div class="bg-surface-container-lowest p-8 rounded-xl shadow-sm border border-outline-variant/10 flex flex-col justify-between">
            <div>
                <h4 class="font-bold text-lg mb-6 text-on-surface flex items-center gap-2">
                    <span class="material-symbols-outlined text-primary text-xl">pie_chart</span>
                    Structure Distribution
                </h4>
                <div class="space-y-4">
                    <div class="flex justify-between ${labels.pureFallback ? 'items-start gap-4' : 'items-center'} border-b border-outline-variant/10 pb-3 text-sm">
                        <span class="text-secondary">${labels.pureLabel || 'Pure / Single Parent'}</span>
                        <span class="font-semibold text-on-surface${labels.pureFallback ? ' text-right' : ''}">${renderMetric(stats.pure_captives, labels.pureFallback)}</span>
                    </div>
                    <div class="flex justify-between ${labels.groupFallback ? 'items-start gap-4' : 'items-center'} border-b border-outline-variant/10 pb-3 text-sm">
                        <span class="text-secondary">${labels.groupLabel || 'Group / Association'}</span>
                        <span class="font-semibold text-on-surface${labels.groupFallback ? ' text-right' : ''}">${renderMetric(stats.group_captives, labels.groupFallback)}</span>
                    </div>
                    <div class="flex justify-between ${labels.sponsoredWide ? 'items-start gap-4' : 'items-center'} border-b border-outline-variant/10 pb-3 text-sm">
                        <span class="text-secondary${labels.sponsoredWide ? ' shrink-0 max-w-[42%]' : ''}">${labels.sponsoredLabel || 'Sponsored / Cell Captives'}</span>
                        <span class="font-semibold text-on-surface${labels.sponsoredWide ? ' text-right min-w-0' : ''}">${renderMetric(stats.sponsored_cell_captives, labels.sponsoredFallback)}</span>
                    </div>
                    <div class="flex justify-between items-center border-b border-outline-variant/10 pb-3 text-sm">
                        <span class="text-secondary">${labels.cellLabel || 'Individual Segregated Cells'}</span>
                        <span class="font-semibold text-on-surface">${cellText}</span>
                    </div>
                    <div class="flex justify-between ${labels.otherWide ? 'items-start gap-4' : 'items-center'} pb-1 text-sm">
                        <span class="text-secondary${labels.otherWide ? ' shrink-0 max-w-[42%]' : ''}">${labels.otherLabel || 'Other Allowed Types'}</span>
                        <span class="font-semibold text-on-surface${labels.otherWide ? ' text-right min-w-0' : ''}">${renderMetric(stats.other_captives, labels.otherFallback)}</span>
                    </div>
                </div>
            </div>
        </div>
    `;
}

// ── Shared HTML Components ───────────────────────────────────────────────────

const TAILWIND_CONFIG = `tailwind.config = {
            darkMode: "class",
            theme: {
                extend: {
                    colors: {
                        "secondary-fixed-dim": "#b8c8db",
                        "on-error": "#ffffff",
                        "surface-container-highest": "#d3e4f7",
                        "tertiary-container": "#426bea",
                        "primary-fixed-dim": "#ffb3ae",
                        "on-secondary-fixed-variant": "#394857",
                        "error-container": "#ffdad6",
                        "on-tertiary-container": "#fffbff",
                        "on-background": "#0c1d2a",
                        "surface-variant": "#d3e4f7",
                        "on-primary": "#ffffff",
                        "on-tertiary": "#ffffff",
                        "surface-container": "#e2efff",
                        "primary": "#b41d25",
                        "on-primary-fixed-variant": "#930014",
                        "on-error-container": "#93000a",
                        "on-secondary": "#ffffff",
                        "tertiary-fixed": "#dce1ff",
                        "inverse-on-surface": "#e7f2ff",
                        "outline-variant": "#e3bebb",
                        "background": "#f7f9ff",
                        "tertiary": "#2250d0",
                        "secondary": "#506070",
                        "surface-tint": "#b72027",
                        "surface-bright": "#f7f9ff",
                        "primary-fixed": "#ffdad7",
                        "secondary-fixed": "#d3e4f7",
                        "error": "#ba1a1a",
                        "on-tertiary-fixed-variant": "#003ab1",
                        "on-surface-variant": "#5a403e",
                        "on-secondary-container": "#566676",
                        "on-primary-container": "#fffbff",
                        "on-primary-fixed": "#410004",
                        "inverse-primary": "#ffb3ae",
                        "surface-container-lowest": "#ffffff",
                        "secondary-container": "#d3e4f7",
                        "primary-container": "#d7383a",
                        "surface-container-high": "#d9eafd",
                        "surface-container-low": "#edf4ff",
                        "surface": "#f7f9ff",
                        "on-surface": "#0c1d2a",
                        "inverse-surface": "#223240",
                        "outline": "#8f706d",
                        "on-secondary-fixed": "#0c1d2a",
                        "tertiary-fixed-dim": "#b6c4ff",
                        "surface-dim": "#cbdcef",
                        "on-tertiary-fixed": "#001550"
                    },
                    fontFamily: {
                        "headline": ["Inter", "sans-serif"],
                        "body": ["Inter", "sans-serif"],
                        "label": ["Inter", "sans-serif"]
                    },
                    borderRadius: { "DEFAULT": "0.125rem", "lg": "0.25rem", "xl": "0.5rem", "full": "0.75rem" },
                },
            },
        }`;

function buildFaviconLinks(pathPrefix) {
    return `    <link rel="icon" type="image/png" sizes="32x32" href="${pathPrefix}favicon-32x32.png" />
    <link rel="icon" type="image/png" sizes="192x192" href="${pathPrefix}favicon.png" />
    <link rel="apple-touch-icon" sizes="180x180" href="${pathPrefix}apple-touch-icon.png" />
    <link rel="shortcut icon" href="${pathPrefix}favicon.ico" />`;
}

function buildNav(pathPrefix, activePage, totalCount) {
    // pathPrefix: '' for root pages, '../' for /domiciles/ pages
    const homeActive = activePage === 'home';
    const lifecycleActive = activePage === 'lifecycle';
    const advantagesActive = activePage === 'advantages';
    const domicilesActive = activePage === 'domiciles';
    const serviceProvidersActive = activePage === 'service-providers';

    return `    <nav class="fixed top-0 w-full z-50 glass-nav shadow-sm">
        <div class="flex justify-between items-center max-w-7xl mx-auto px-4 sm:px-6 py-3.5 md:py-4">
            <a href="${pathPrefix}index.html" class="flex items-center gap-2.5 text-xl sm:text-2xl font-bold tracking-tighter text-red-700 hover:opacity-80 transition-opacity shrink-0">
                <img src="${pathPrefix}favicon.png" alt="CanadianCaptive.com logo" class="w-7 h-7 sm:w-8 sm:h-8 rounded-md shadow-sm" />
                <span>CanadianCaptive.com</span>
            </a>
            <div class="hidden lg:flex items-center gap-x-6 xl:gap-x-8 text-sm xl:text-base">
                <a class="${homeActive ? 'text-red-700 font-semibold border-b-2 border-red-700 pb-1' : 'text-slate-600 hover:text-red-600 transition-colors'} font-sans antialiased tracking-tight whitespace-nowrap"
                    href="${pathPrefix}index.html">Home</a>
                <a class="${lifecycleActive ? 'text-red-700 font-semibold border-b-2 border-red-700 pb-1' : 'text-slate-600 hover:text-red-600 transition-colors'} font-sans antialiased tracking-tight whitespace-nowrap"
                    href="${pathPrefix}index.html#services">Captive Lifecycle Phases</a>
                <a class="${advantagesActive ? 'text-red-700 font-semibold border-b-2 border-red-700 pb-1' : 'text-slate-600 hover:text-red-600 transition-colors'} font-sans antialiased tracking-tight whitespace-nowrap"
                    href="${pathPrefix}captive-advantages.html">Captive Advantages</a>
                <div class="relative group">
                    <a class="${domicilesActive ? 'text-red-700 font-semibold border-b-2 border-red-700 pb-1' : 'text-slate-600 hover:text-red-600 transition-colors'} font-sans antialiased tracking-tight cursor-pointer flex items-center gap-1 whitespace-nowrap"
                        href="${pathPrefix}domiciles.html">Domiciles <span class="material-symbols-outlined text-sm">expand_more</span></a>
                    <div class="absolute top-full left-0 pt-2 hidden group-hover:block z-50">
                        <div class="bg-white rounded-xl shadow-lg border border-slate-200 py-2 min-w-[240px] max-h-[400px] overflow-y-auto">
                            <div class="px-4 py-1.5 text-[0.65rem] font-bold uppercase tracking-widest text-red-700">Canadian</div>
                            <a class="block px-5 py-2 text-sm text-slate-600 hover:text-red-600 hover:bg-slate-50 transition-colors"
                                href="${pathPrefix}domiciles/british-columbia.html">British Columbia</a>
                            <a class="block px-5 py-2 text-sm text-slate-600 hover:text-red-600 hover:bg-slate-50 transition-colors"
                                href="${pathPrefix}domiciles/alberta.html">Alberta</a>
                            <div class="border-t border-slate-100 my-1"></div>
                            <a class="block px-5 py-2.5 text-sm text-red-700 font-semibold hover:bg-red-50 transition-colors flex items-center gap-1"
                                href="${pathPrefix}domiciles.html">Browse All ${totalCount} Domiciles <span class="material-symbols-outlined text-sm">arrow_forward</span></a>
                        </div>
                    </div>
                </div>
                <a class="${serviceProvidersActive ? 'text-red-700 font-semibold border-b-2 border-red-700 pb-1' : 'text-slate-600 hover:text-red-600 transition-colors'} font-sans antialiased tracking-tight whitespace-nowrap"
                    href="${pathPrefix}service-providers.html">Service Providers</a>
                <a class="text-slate-600 hover:text-red-600 transition-colors font-sans antialiased tracking-tight whitespace-nowrap"
                    href="${pathPrefix}index.html#news">Captive News</a>
            </div>
            <div class="flex items-center gap-2 sm:gap-3">
                <a href="${pathPrefix}domiciles.html"
                    class="lg:hidden inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-bold ${domicilesActive ? 'bg-red-700 text-white' : 'bg-red-50 text-red-700 border border-red-200'} hover:bg-red-100 transition-colors whitespace-nowrap">
                    <span class="material-symbols-outlined text-sm">public</span>
                    Domiciles
                </a>
                <a href="${pathPrefix}index.html#contact"
                    class="hidden sm:inline-flex bg-primary text-on-primary px-4 md:px-6 py-2 rounded-xl text-sm md:text-base font-semibold hover:opacity-90 transition-all whitespace-nowrap">
                    Contact Us
                </a>
                <button type="button" aria-label="Toggle navigation menu" aria-expanded="false"
                    onclick="const m=document.getElementById('mobile-nav-menu'); const icon=this.querySelector('.material-symbols-outlined'); const open=m.classList.toggle('hidden'); this.setAttribute('aria-expanded', !open); icon.textContent = open ? 'menu' : 'close';"
                    class="lg:hidden inline-flex items-center justify-center p-2 rounded-xl text-slate-700 hover:text-red-700 hover:bg-slate-100 transition-colors focus:outline-none">
                    <span class="material-symbols-outlined text-2xl">menu</span>
                </button>
            </div>
        </div>
        <!-- Mobile Navigation Drawer -->
        <div id="mobile-nav-menu" class="hidden lg:hidden border-t border-slate-200/80 bg-white/95 backdrop-blur-xl shadow-xl max-h-[calc(100vh-4rem)] overflow-y-auto">
            <div class="max-w-7xl mx-auto px-6 py-5 space-y-2">
                <div class="p-3.5 rounded-xl bg-red-50/70 border border-red-200/70 mb-3">
                    <div class="flex items-center justify-between mb-2">
                        <span class="text-[0.7rem] font-bold uppercase tracking-widest text-red-700 flex items-center gap-1">
                            <span class="material-symbols-outlined text-sm">public</span> Featured Domiciles
                        </span>
                        <a href="${pathPrefix}domiciles.html" class="text-xs font-bold text-red-700 hover:underline flex items-center gap-0.5">
                            View All ${totalCount} <span class="material-symbols-outlined text-xs">arrow_forward</span>
                        </a>
                    </div>
                    <div class="grid grid-cols-2 gap-2">
                        <a href="${pathPrefix}domiciles/british-columbia.html" class="bg-white px-3 py-2 rounded-lg text-xs font-semibold text-slate-800 hover:text-red-700 border border-slate-200/80 flex items-center justify-between">
                            <span>British Columbia</span>
                            <span class="material-symbols-outlined text-xs text-red-700">chevron_right</span>
                        </a>
                        <a href="${pathPrefix}domiciles/alberta.html" class="bg-white px-3 py-2 rounded-lg text-xs font-semibold text-slate-800 hover:text-red-700 border border-slate-200/80 flex items-center justify-between">
                            <span>Alberta</span>
                            <span class="material-symbols-outlined text-xs text-red-700">chevron_right</span>
                        </a>
                    </div>
                    <a href="${pathPrefix}domiciles.html" class="mt-2 w-full bg-red-700 text-white py-2.5 px-4 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm hover:opacity-95 transition-opacity">
                        Browse All ${totalCount} Global Domiciles <span class="material-symbols-outlined text-sm">arrow_forward</span>
                    </a>
                </div>
                <a href="${pathPrefix}index.html" onclick="document.getElementById('mobile-nav-menu').classList.add('hidden')"
                    class="block px-4 py-2.5 rounded-xl text-sm font-medium ${homeActive ? 'bg-red-50 text-red-700 font-semibold' : 'text-slate-700 hover:bg-slate-50 hover:text-red-700'} transition-colors">
                    Home
                </a>
                <a href="${pathPrefix}index.html#services" onclick="document.getElementById('mobile-nav-menu').classList.add('hidden')"
                    class="block px-4 py-2.5 rounded-xl text-sm font-medium ${lifecycleActive ? 'bg-red-50 text-red-700 font-semibold' : 'text-slate-700 hover:bg-slate-50 hover:text-red-700'} transition-colors">
                    Captive Lifecycle Phases
                </a>
                <a href="${pathPrefix}captive-advantages.html" onclick="document.getElementById('mobile-nav-menu').classList.add('hidden')"
                    class="block px-4 py-2.5 rounded-xl text-sm font-medium ${advantagesActive ? 'bg-red-50 text-red-700 font-semibold' : 'text-slate-700 hover:bg-slate-50 hover:text-red-700'} transition-colors">
                    Captive Advantages
                </a>
                <a href="${pathPrefix}service-providers.html" onclick="document.getElementById('mobile-nav-menu').classList.add('hidden')"
                    class="block px-4 py-2.5 rounded-xl text-sm font-medium ${serviceProvidersActive ? 'bg-red-50 text-red-700 font-semibold' : 'text-slate-700 hover:bg-slate-50 hover:text-red-700'} transition-colors">
                    Service Providers
                </a>
                <a href="${pathPrefix}index.html#news" onclick="document.getElementById('mobile-nav-menu').classList.add('hidden')"
                    class="block px-4 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-red-700 transition-colors">
                    Captive News
                </a>
                <div class="pt-2 border-t border-slate-100">
                    <a href="${pathPrefix}index.html#contact" onclick="document.getElementById('mobile-nav-menu').classList.add('hidden')"
                        class="w-full bg-primary text-on-primary py-3 px-6 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 hover:opacity-90 transition-all">
                        Contact Us
                    </a>
                </div>
            </div>
        </div>
    </nav>`;
}

function buildFooter(pathPrefix) {
    return `    <footer class="w-full border-t border-slate-200 bg-slate-50">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-12 max-w-7xl mx-auto px-8 py-16">
            <div class="md:col-span-1">
                <div class="text-xl font-black text-slate-900 mb-6">CanadianCaptive.com</div>
                <p class="text-slate-500 text-sm leading-relaxed">
                    Setting the standard for excellence in Canadian captive insurance consultancy. Experts in risk
                    sovereignty and financial stability.
                </p>
            </div>
            <div>
                <h4 class="font-bold text-slate-900 mb-6">Services</h4>
                <ul class="space-y-4">
                    <li><a class="text-slate-500 hover:text-red-600 transition-colors text-sm"
                            href="${pathPrefix}feasibility-studies.html">Feasibility Studies</a></li>
                    <li><a class="text-slate-500 hover:text-red-600 transition-colors text-sm"
                            href="${pathPrefix}formation-structuring.html">Formation &amp; Structuring</a></li>
                    <li><a class="text-slate-500 hover:text-red-600 transition-colors text-sm"
                            href="${pathPrefix}captive-management.html">Captive Management</a></li>
                </ul>
            </div>
            <div>
                <h4 class="font-bold text-slate-900 mb-6">Legal</h4>
                <ul class="space-y-4">
                    <li><a class="text-slate-500 hover:text-red-600 transition-colors text-sm"
                            href="${pathPrefix}privacy-policy.html">Privacy Policy</a></li>
                    <li><a class="text-slate-500 hover:text-red-600 transition-colors text-sm"
                            href="${pathPrefix}terms-of-service.html">Terms of Service</a></li>
                </ul>
            </div>
        </div>
        <div class="max-w-7xl mx-auto px-8 py-8 border-t border-slate-200 flex flex-col sm:flex-row justify-between items-center gap-4">
            <p class="text-slate-500 text-xs opacity-80">&copy; 2026 CanadianCaptive.com. All rights
                reserved. Powered by <a href="https://kevinday.ai" target="_blank" rel="noopener noreferrer" class="text-red-700 hover:underline">kevinday.ai</a></p>
            <div class="flex items-center gap-4">
                <a href="https://x.com/canadiancaptive" target="_blank" rel="noopener noreferrer" class="text-slate-400 hover:text-slate-700 transition-colors" aria-label="X (Twitter)">
                    <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>
                </a>
                <a href="https://www.facebook.com/canadiancaptive" target="_blank" rel="noopener noreferrer" class="text-slate-400 hover:text-slate-700 transition-colors" aria-label="Facebook">
                    <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
                </a>
                <a href="https://www.linkedin.com/company/canadian-captive" target="_blank" rel="noopener noreferrer" class="text-slate-400 hover:text-slate-700 transition-colors" aria-label="LinkedIn">
                    <svg class="w-5 h-5" fill="currentColor" viewBox="0 0 24 24"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
                </a>
            </div>
        </div>
    </footer>`;
}

// ── Individual Domicile Page Template ────────────────────────────────────────

function generateDomicilePage(domicile, allDomiciles) {
    const slug = getSlug(domicile);
    const badge = jurisdictionBadgeColor(domicile.jurisdiction);
    const capitalRows = buildCapitalRows(domicile.min_capital);
    const pathPrefix = '../';
    const totalCount = allDomiciles.length;

    // Find prev/next domiciles for navigation
    const idx = allDomiciles.findIndex(d => d.name === domicile.name);
    const prev = idx > 0 ? allDomiciles[idx - 1] : null;
    const next = idx < allDomiciles.length - 1 ? allDomiciles[idx + 1] : null;

    const hasDistinctApplicableLegislation = Boolean(
        domicile.applicable_legislation &&
        domicile.applicable_legislation.trim() !== '' &&
        domicile.applicable_legislation.trim() !== (domicile.legislation || '').trim()
    );

    const hasSourceUrls = Array.isArray(domicile.source_urls) && domicile.source_urls.length > 0;

    const rawTitle = buildDomicileTitle(domicile);
    const rawDescription = buildDomicileDescription(domicile);
    const pageTitle = escapeAttr(rawTitle);
    const pageDescription = escapeAttr(rawDescription);
    const pageUrl = `${DOMAIN}/domiciles/${slug}.html`;
    const jsonLd = buildDomicileJsonLd(domicile, slug, rawTitle, rawDescription, pageUrl);
    const relatedComparisons = getComparisonsForDomicile(slug);
    const relatedComparisonsSection = relatedComparisons.length > 0 ? `
        <!-- Head-to-Head Comparisons -->
        <section class="py-12 bg-surface border-t border-outline-variant/10">
            <div class="max-w-7xl mx-auto px-6">
                <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6">
                    <div>
                        <span class="text-primary font-label text-xs tracking-widest uppercase block mb-1">Side-by-Side Analysis</span>
                        <h2 class="text-2xl font-headline font-bold text-on-surface">Compare ${escapeTemplateValue(domicile.name)} Head-to-Head</h2>
                    </div>
                    <a href="${pathPrefix}domiciles.html#popular-comparisons" class="text-sm font-semibold text-primary hover:underline inline-flex items-center gap-1">
                        All Domicile Comparisons <span class="material-symbols-outlined text-sm">arrow_forward</span>
                    </a>
                </div>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    ${relatedComparisons.map(c => `<a href="${pathPrefix}compare/${c.slug}.html" class="bg-surface-container-lowest p-6 rounded-xl border border-outline-variant/15 hover:border-primary/40 hover:shadow-sm transition-all flex items-center justify-between gap-4 group">
                        <div>
                            <div class="text-xs font-label uppercase tracking-wider text-primary font-semibold mb-1">Head-to-Head Comparison</div>
                            <div class="font-bold text-on-surface group-hover:text-primary transition-colors">${escapeTemplateValue(c.shortTitle)}</div>
                            <p class="text-xs text-secondary mt-1 line-clamp-2">${escapeTemplateValue(c.subtitle)}</p>
                        </div>
                        <span class="material-symbols-outlined text-secondary group-hover:text-primary group-hover:translate-x-1 transition-all shrink-0">arrow_forward</span>
                    </a>`).join('\n                    ')}
                </div>
            </div>
        </section>` : '';

    return `<!DOCTYPE html>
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
${buildFaviconLinks(pathPrefix)}
    <meta name="keywords" content="${escapeTemplateValue(domicile.name)} captive insurance, ${escapeTemplateValue(domicile.jurisdiction)} domicile, captive formation" />
    <link rel="canonical" href="${pageUrl}" />
${socialMetaTags({ title: pageTitle, description: pageDescription, url: pageUrl, type: 'article' })}
    <title>${pageTitle}</title>
    <meta name="description" content="${pageDescription}" />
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
${buildNav(pathPrefix, 'domiciles', totalCount)}

    <main class="pt-24">
        <!-- Hero Section -->
        <section class="relative py-20 md:py-32 overflow-hidden bg-surface">
            <div class="max-w-7xl mx-auto px-6">
                <div class="flex items-center gap-3 mb-6">
                    <a href="${pathPrefix}domiciles.html" class="text-secondary hover:text-primary transition-colors flex items-center gap-1 text-sm">
                        <span class="material-symbols-outlined text-sm">arrow_back</span> All Domiciles
                    </a>
                    <span class="text-outline-variant">/</span>
                    <span class="text-secondary text-sm">${escapeTemplateValue(domicile.name)}</span>
                </div>
                <div class="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
                    <div class="lg:col-span-8">
                        <div class="flex flex-wrap items-center gap-3 mb-6">
                            <span class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider border ${badge.bg} ${badge.text} ${badge.border}">
                                <span class="material-symbols-outlined text-sm">public</span>
                                ${escapeTemplateValue(domicile.jurisdiction)}
                            </span>
                            ${domicile.last_verified ? `<span class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider border bg-emerald-50 text-emerald-700 border-emerald-200">
                                <span class="material-symbols-outlined text-sm">verified</span>
                                Regulator / Statute Verified: ${escapeTemplateValue(domicile.last_verified)}
                            </span>` : ''}
                        </div>
                        <h1 class="text-5xl md:text-6xl font-headline font-extrabold tracking-tight text-on-surface leading-[1.1] mb-8">
                            ${escapeTemplateValue(domicile.name)}
                        </h1>
                        <div class="horizon-line mb-8"></div>
                        <p class="text-lg md:text-xl text-secondary max-w-3xl leading-relaxed mb-10">
                            ${escapeTemplateValue(domicile.summary)}
                        </p>
                    </div>
                    <div class="lg:col-span-4">
                        <div class="bg-surface-container-lowest rounded-xl shadow-sm border border-outline-variant/10 overflow-hidden">
                            <div class="bg-inverse-surface text-inverse-on-surface px-8 py-5 flex items-center justify-between">
                                <h3 class="font-bold text-lg">Quick Facts</h3>
                                ${domicile.last_verified ? `<span class="text-[0.65rem] font-semibold uppercase tracking-widest bg-emerald-500/20 text-emerald-200 px-2.5 py-1 rounded border border-emerald-400/30">Verified ${escapeTemplateValue(domicile.last_verified)}</span>` : ''}
                            </div>
                            <div class="px-8 py-6 space-y-5">
                                <div>
                                    <div class="text-xs font-label uppercase tracking-widest text-secondary mb-1">Jurisdiction</div>
                                    <div class="font-semibold text-on-surface">${escapeTemplateValue(domicile.jurisdiction)}</div>
                                </div>
                                <div class="border-t border-outline-variant/10 pt-5">
                                    <div class="text-xs font-label uppercase tracking-widest text-secondary mb-1">Legislation</div>
                                    <div class="font-semibold text-on-surface">${escapeTemplateValue(domicile.legislation)}</div>
                                </div>
                                <div class="border-t border-outline-variant/10 pt-5">
                                    <div class="text-xs font-label uppercase tracking-widest text-secondary mb-1">Tax Environment</div>
                                    <div class="font-semibold text-on-surface">${escapeTemplateValue(domicile.tax_notes)}</div>
                                </div>
                                ${domicile.contact_name ? `<div class="border-t border-outline-variant/10 pt-5">
                                    <div class="text-xs font-label uppercase tracking-widest text-secondary mb-1">Contact</div>
                                    <div class="font-semibold text-on-surface">${escapeTemplateValue(domicile.contact_name)}</div>
                                    ${domicile.contact_email ? `<a href="mailto:${escapeTemplateValue(domicile.contact_email)}" class="text-primary text-sm hover:underline">${escapeTemplateValue(domicile.contact_email)}</a>` : ''}
                                </div>` : ''}
                                ${domicile.last_verified ? `<div class="border-t border-outline-variant/10 pt-5">
                                    <div class="text-xs font-label uppercase tracking-widest text-secondary mb-1">Last Verified</div>
                                    <div class="font-semibold text-emerald-700 flex items-center gap-1.5 text-sm">
                                        <span class="material-symbols-outlined text-base">verified</span>
                                        ${escapeTemplateValue(domicile.last_verified)}
                                    </div>
                                </div>` : ''}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            <div class="absolute top-0 right-0 w-1/3 h-full bg-surface-container-low -z-10 opacity-50"></div>
        </section>

        <!-- Capital Requirements Section -->
        <section class="py-24 bg-surface-container-low">
            <div class="max-w-7xl mx-auto px-6">
                <div class="mb-12">
                    <span class="text-primary font-label text-xs tracking-widest uppercase block mb-2">Financial Requirements</span>
                    <h2 class="text-3xl md:text-4xl font-headline font-bold text-on-surface mb-4">Minimum Capital &amp; Surplus</h2>
                    <div class="horizon-line"></div>
                </div>
                <div class="grid grid-cols-1 lg:grid-cols-12 gap-12">
                    <div class="lg:col-span-7">
                        <div class="bg-surface-container-lowest rounded-xl shadow-sm overflow-hidden border border-outline-variant/10">
                            <table class="w-full text-left">
                                <thead>
                                    <tr class="border-b-2 border-primary/20">
                                        <th class="px-8 py-5 text-xs font-label uppercase tracking-widest text-primary">Structure Type</th>
                                        <th class="px-8 py-5 text-xs font-label uppercase tracking-widest text-primary">Minimum Capital</th>
                                    </tr>
                                </thead>
                                <tbody class="divide-y divide-outline-variant/10">
${capitalRows}
                                </tbody>
                            </table>
                        </div>
                    </div>
                    <div class="lg:col-span-5 space-y-6">
                        <div class="bg-surface-container-lowest p-8 rounded-xl border-l-4 border-primary">
                            <div class="flex items-start gap-4">
                                <span class="material-symbols-outlined text-primary mt-1">info</span>
                                <div>
                                    <h3 class="text-lg font-bold text-on-surface mb-2">Regulatory Framework</h3>
                                    <p class="text-secondary leading-relaxed">${escapeTemplateValue(domicile.legislation)}</p>
                                    ${hasDistinctApplicableLegislation ? `<div class="mt-4 pt-4 border-t border-outline-variant/15">
                                        <div class="text-xs font-label uppercase tracking-widest text-secondary mb-1">Applicable Statutes &amp; Regulations</div>
                                        <p class="text-secondary text-sm leading-relaxed">${escapeTemplateValue(domicile.applicable_legislation)}</p>
                                    </div>` : ''}
                                </div>
                            </div>
                        </div>
                        <div class="bg-surface-container-lowest p-8 rounded-xl">
                            <div class="flex items-start gap-4">
                                <span class="material-symbols-outlined text-primary mt-1">account_balance_wallet</span>
                                <div>
                                    <h3 class="text-lg font-bold text-on-surface mb-2">Tax Environment</h3>
                                    <p class="text-secondary leading-relaxed">${escapeTemplateValue(domicile.tax_notes)}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>

        <!-- Detailed Regulatory & Statistical Profile -->
        <section class="py-24 bg-surface border-t border-outline-variant/10">
            <div class="max-w-7xl mx-auto px-6">
                <div class="mb-12">
                    <span class="text-primary font-label text-xs tracking-widest uppercase block mb-2">Detailed Profile</span>
                    <h2 class="text-3xl md:text-4xl font-headline font-bold text-on-surface mb-4">Regulatory &amp; Statistical Profile</h2>
                    <div class="horizon-line"></div>
                </div>

                <div class="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    <!-- Column 1: Market & Structures -->
                    <div class="lg:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-8">
                        ${renderStatsBlock(domicile.stats, domicile.slug === 'vermont' ? 'Dissolutions' : 'Surrendered Licenses', statDisplay(domicile))}
                        
                        <!-- Types Allowed Card -->
                        <div class="col-span-full bg-surface-container-lowest p-8 rounded-xl shadow-sm border border-outline-variant/10">
                            <h4 class="font-bold text-lg mb-6 text-on-surface flex items-center gap-2">
                                <span class="material-symbols-outlined text-primary text-xl">checklist</span>
                                Authorized Captive Structures
                            </h4>
                            ${domicile.types_allowed && domicile.types_allowed.length > 0 
                                ? `<div class="flex flex-wrap gap-2">
                                     ${domicile.types_allowed.map(t => `<span class="bg-surface-container-low text-on-surface px-3.5 py-1.5 rounded-lg text-sm border border-outline-variant/10 font-medium">${escapeTemplateValue(t)}</span>`).join('')}
                                   </div>`
                                : `<p class="text-secondary italic">List of authorized captive structures pending verification.</p>`
                            }
                        </div>
                    </div>

                    <!-- Column 2: Fees, Legislation, & Regulator Details -->
                    <div class="space-y-8">
                        <!-- Fees & Licensing Card -->
                        <div class="bg-surface-container-lowest p-8 rounded-xl shadow-sm border border-outline-variant/10">
                            <h4 class="font-bold text-lg mb-6 text-on-surface flex items-center gap-2">
                                <span class="material-symbols-outlined text-primary text-xl">payments</span>
                                Fees &amp; Solvency Compliance
                            </h4>
                            <div class="space-y-4">
                                <div>
                                    <div class="text-xs font-label uppercase tracking-widest text-secondary mb-1">Year Legislation Passed</div>
                                    <div class="font-semibold text-on-surface text-sm">${renderMetric(domicile.legislation_year)}</div>
                                </div>
                                <div class="border-t border-outline-variant/10 pt-4">
                                    <div class="text-xs font-label uppercase tracking-widest text-secondary mb-1">Licensing Speed</div>
                                    <div class="font-semibold text-on-surface text-sm">${renderMetric(domicile.licensing_speed)}</div>
                                </div>
                                <div class="border-t border-outline-variant/10 pt-4">
                                    <div class="text-xs font-label uppercase tracking-widest text-secondary mb-1">Premium Tax Rate</div>
                                    <div class="font-semibold text-on-surface text-sm">${renderMetric(domicile.fees?.premium_tax_rate)}</div>
                                </div>
                                <div class="border-t border-outline-variant/10 pt-4">
                                    <div class="text-xs font-label uppercase tracking-widest text-secondary mb-1">Incorporation / Initial Fee</div>
                                    <div class="font-semibold text-secondary text-sm">${renderMetric(domicile.fees?.licensing_incorporation)}</div>
                                </div>
                                <div class="border-t border-outline-variant/10 pt-4">
                                    <div class="text-xs font-label uppercase tracking-widest text-secondary mb-1">Annual Maintenance Fee</div>
                                    <div class="font-semibold text-secondary text-sm">${renderMetric(domicile.fees?.annual_fees)}</div>
                                </div>
                                <div class="border-t border-outline-variant/10 pt-4">
                                    <div class="text-xs font-label uppercase tracking-widest text-secondary mb-1">Annual Filing Requirements</div>
                                    <div class="font-semibold text-secondary text-sm">${renderMetric(domicile.annual_filing_requirements)}</div>
                                </div>
                            </div>
                        </div>

                        <!-- Regulatory Office Contacts -->
                        <div class="bg-surface-container-lowest p-8 rounded-xl shadow-sm border border-outline-variant/10">
                            <h4 class="font-bold text-lg mb-6 text-on-surface flex items-center gap-2">
                                <span class="material-symbols-outlined text-primary text-xl">gavel</span>
                                Regulatory Contact Office
                            </h4>
                            <div class="space-y-4">
                                <div>
                                    <div class="text-xs font-label uppercase tracking-widest text-secondary mb-1">Supervisory Authority</div>
                                    <div class="font-semibold text-on-surface text-sm">${renderMetric(domicile.regulator?.name)}</div>
                                    ${domicile.regulator?.website ? `<a href="${escapeTemplateValue(domicile.regulator.website)}" target="_blank" rel="noopener noreferrer" class="text-primary text-xs hover:underline flex items-center gap-1 mt-1">${escapeTemplateValue(domicile.regulator.website)} <span class="material-symbols-outlined text-[10px]">open_in_new</span></a>` : ''}
                                </div>
                                <div class="border-t border-outline-variant/10 pt-4">
                                    <div class="text-xs font-label uppercase tracking-widest text-secondary mb-1">Office Address</div>
                                    <div class="font-semibold text-secondary text-sm">${renderMetric(domicile.regulator?.address)}</div>
                                </div>
                                <div class="border-t border-outline-variant/10 pt-4">
                                    <div class="text-xs font-label uppercase tracking-widest text-secondary mb-1">Regulatory Department Staff</div>
                                    <div class="font-semibold text-on-surface text-sm">${renderStaffCount(domicile.regulator_staff_count)}</div>
                                </div>
                                <div class="border-t border-outline-variant/10 pt-4">
                                    <div class="text-xs font-label uppercase tracking-widest text-secondary mb-1">Captive Administrator</div>
                                    <div class="font-semibold text-on-surface text-sm">${renderMetric(domicile.captive_administrator?.name)}</div>
                                    ${domicile.captive_administrator?.email ? `<a href="mailto:${escapeTemplateValue(domicile.captive_administrator.email)}" class="text-primary text-xs block hover:underline mt-1">${escapeTemplateValue(domicile.captive_administrator.email)}</a>` : ''}
                                    ${domicile.captive_administrator?.phone ? `<div class="text-xs text-secondary mt-1">Phone: ${escapeTemplateValue(domicile.captive_administrator.phone)}</div>` : ''}
                                    ${domicile.captive_administrator?.fax ? `<div class="text-xs text-secondary mt-0.5">Fax: ${escapeTemplateValue(domicile.captive_administrator.fax)}</div>` : ''}
                                </div>
                                ${hasSourceUrls ? `<div class="border-t border-outline-variant/10 pt-4">
                                    <div class="text-xs font-label uppercase tracking-widest text-secondary mb-2">Official Regulatory Sources</div>
                                    <ul class="space-y-1.5">
                                        ${domicile.source_urls.map(url => `<li>
                                            <a href="${escapeTemplateValue(url)}" target="_blank" rel="noopener noreferrer" class="text-primary text-xs hover:underline inline-flex items-center gap-1 break-all">
                                                <span class="material-symbols-outlined text-[12px] shrink-0">link</span>
                                                <span>${escapeTemplateValue(formatSourceLabel(url))}</span>
                                                <span class="material-symbols-outlined text-[10px] shrink-0">open_in_new</span>
                                            </a>
                                        </li>`).join('\n                                        ')}
                                    </ul>
                                </div>` : ''}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>

        <!-- Action Button Section -->
        <section class="py-12 bg-surface-container-low border-t border-outline-variant/10 text-center">
            <div class="max-w-7xl mx-auto px-6">
                <a href="${pathPrefix}index.html#project-brief" class="bg-primary text-on-primary px-8 py-4 rounded-xl font-semibold inline-flex items-center gap-2 hover:shadow-lg transition-all">
                    Request ${escapeTemplateValue(domicile.name)} Feasibility Study
                    <span class="material-symbols-outlined">arrow_forward</span>
                </a>
            </div>
        </section>
${relatedComparisonsSection}

        <!-- Prev/Next Navigation -->
        <section class="py-12 bg-surface border-t border-outline-variant/10">
            <div class="max-w-7xl mx-auto px-6">
                <div class="flex justify-between items-center">
                    ${prev ? `<a href="${getSlug(prev)}.html" class="flex items-center gap-2 text-secondary hover:text-primary transition-colors group">
                        <span class="material-symbols-outlined group-hover:-translate-x-1 transition-transform">arrow_back</span>
                        <div>
                            <div class="text-xs uppercase tracking-wider opacity-60">Previous</div>
                            <div class="font-semibold">${escapeTemplateValue(prev.name)}</div>
                        </div>
                    </a>` : '<div></div>'}
                    ${next ? `<a href="${getSlug(next)}.html" class="flex items-center gap-2 text-secondary hover:text-primary transition-colors text-right group">
                        <div>
                            <div class="text-xs uppercase tracking-wider opacity-60">Next</div>
                            <div class="font-semibold">${escapeTemplateValue(next.name)}</div>
                        </div>
                        <span class="material-symbols-outlined group-hover:translate-x-1 transition-transform">arrow_forward</span>
                    </a>` : '<div></div>'}
                </div>
            </div>
        </section>

        <!-- CTA Section -->
        <section class="py-24">
            <div class="max-w-7xl mx-auto px-6">
                <div class="bg-on-surface text-surface rounded-2xl overflow-hidden relative">
                    <div class="p-12 md:p-20 text-center max-w-3xl mx-auto">
                        <h2 class="text-4xl font-headline font-extrabold mb-6 tracking-tight">Considering ${escapeTemplateValue(domicile.name)} for Your Captive?</h2>
                        <p class="text-secondary-fixed-dim text-lg mb-10">Our consultants provide end-to-end guidance on domicile selection, feasibility, and formation. Let us help you determine if ${escapeTemplateValue(domicile.name)} is the right fit.</p>
                        <div class="flex flex-col sm:flex-row justify-center gap-4">
                            <a href="${pathPrefix}index.html#contact" class="bg-white text-on-surface px-10 py-4 rounded-xl font-bold hover:bg-surface-container-low transition-all inline-flex items-center justify-center">
                                Schedule a Consultation
                            </a>
                            <a href="${pathPrefix}domiciles.html" class="border border-white/30 text-white px-10 py-4 rounded-xl font-bold hover:bg-white/10 transition-all inline-flex items-center justify-center">
                                Compare Other Domiciles
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    </main>

${buildFooter(pathPrefix)}
</body>
</html>`;
}

// ── Directory Page Template ──────────────────────────────────────────────────

function generateDirectoryPage(domiciles) {
    const totalCount = domiciles.length;
    const verifiedCount = domiciles.filter(d => Boolean(d.last_verified)).length;

    // Group by category
    const groups = {};
    domiciles.forEach(d => {
        const cat = jurisdictionCategory(d.jurisdiction);
        if (!groups[cat]) groups[cat] = [];
        groups[cat].push(d);
    });

    // Order: Canadian first, then USA, US Territories, European, Offshore, Other
    const categoryOrder = ['Canadian', 'United States', 'US Territories', 'European', 'Offshore / International', 'Other Onshore'];
    const categoryIcons = {
        'Canadian': 'flag',
        'United States': 'account_balance',
        'US Territories': 'map',
        'European': 'euro',
        'Offshore / International': 'public',
        'Other Onshore': 'location_on',
    };

    let sectionsHTML = '';
    for (const cat of categoryOrder) {
        const items = groups[cat];
        if (!items || items.length === 0) continue;
        const icon = categoryIcons[cat] || 'public';
        const cardsHTML = items.map(d => {
            const slug = getSlug(d);
            const badge = jurisdictionBadgeColor(d.jurisdiction);
            const firstCapitalKey = Object.keys(d.min_capital)[0];
            const firstCapitalVal = d.min_capital[firstCapitalKey];
            const verifiedBadge = d.last_verified
                ? `<span class="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[0.65rem] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                <span class="material-symbols-outlined text-[12px]">verified</span> Verified ${escapeTemplateValue(d.last_verified)}
                            </span>`
                : '';

            return `
                    <a href="domiciles/${slug}.html"
                        class="bg-surface-container-lowest p-8 rounded-xl hover:shadow-md transition-all group border border-outline-variant/10 flex flex-col justify-between">
                        <div>
                            <div class="flex items-center justify-between mb-4">
                                <h3 class="text-lg font-bold text-on-surface group-hover:text-primary transition-colors">${escapeTemplateValue(d.name)}</h3>
                                <span class="material-symbols-outlined text-secondary group-hover:text-primary group-hover:translate-x-1 transition-all text-sm">arrow_forward</span>
                            </div>
                            <div class="flex flex-wrap items-center gap-2 mb-3">
                                <span class="inline-block px-2 py-0.5 rounded text-[0.65rem] font-semibold uppercase tracking-wider ${badge.bg} ${badge.text} ${badge.border} border">${escapeTemplateValue(d.jurisdiction)}</span>
                                ${verifiedBadge}
                            </div>
                            <p class="text-secondary text-sm leading-relaxed mb-4 line-clamp-2">${escapeTemplateValue(d.summary.substring(0, 140))}...</p>
                        </div>
                        <div class="text-xs text-on-surface-variant pt-3 border-t border-outline-variant/10">
                            <span class="font-semibold">${escapeTemplateValue(firstCapitalKey)}:</span> ${escapeTemplateValue(firstCapitalVal)}
                        </div>
                    </a>`;
        }).join('\n');

        sectionsHTML += `
            <div class="mb-16" id="${cat.toLowerCase().replace(/[^a-z]+/g, '-')}">
                <div class="flex items-center gap-3 mb-8">
                    <div class="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center">
                        <span class="material-symbols-outlined text-primary">${icon}</span>
                    </div>
                    <h2 class="text-2xl font-headline font-bold text-on-surface">${cat}</h2>
                    <span class="text-sm text-secondary">(${items.length} domicile${items.length > 1 ? 's' : ''})</span>
                </div>
                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
${cardsHTML}
                </div>
            </div>`;
    }

    // Quick-jump pills
    const jumpPills = categoryOrder
        .filter(cat => groups[cat] && groups[cat].length > 0)
        .map(cat => {
            const id = cat.toLowerCase().replace(/[^a-z]+/g, '-');
            const count = groups[cat].length;
            return `<a href="#${id}" class="px-4 py-2 rounded-full text-sm font-medium border border-outline-variant/20 text-secondary hover:text-primary hover:border-primary/30 transition-all">${cat} (${count})</a>`;
        }).join('\n                    ');

    const pageTitle = `Global Captive Domiciles (${totalCount}) | CanadianCaptive.com`;
    const pageDescription = `Explore ${totalCount} captive insurance domiciles worldwide. Compare jurisdictions, capital requirements, and tax environments to find the right home for your captive.`;
    const pageUrl = `${DOMAIN}/domiciles.html`;

    const comparisonCardsHTML = COMPARISONS.map(c => `
                    <a href="compare/${c.slug}.html"
                        class="bg-surface-container-lowest px-5 py-4 rounded-xl border border-outline-variant/15 hover:border-primary/40 hover:shadow-sm transition-all flex items-center justify-between gap-3 group">
                        <div class="min-w-0">
                            <div class="text-[0.65rem] font-label uppercase tracking-widest text-primary font-semibold mb-0.5">Head-to-Head</div>
                            <div class="font-bold text-sm text-on-surface group-hover:text-primary transition-colors truncate">${escapeTemplateValue(c.shortTitle)}</div>
                        </div>
                        <span class="material-symbols-outlined text-sm text-secondary group-hover:text-primary group-hover:translate-x-0.5 transition-all shrink-0">arrow_forward</span>
                    </a>`).join('');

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
${buildFaviconLinks('')}
    <link rel="canonical" href="${pageUrl}" />
${socialMetaTags({ title: pageTitle, description: pageDescription, url: pageUrl, type: 'website' })}
    <title>${pageTitle}</title>
    <meta name="description" content="${pageDescription}" />
    <script src="https://cdn.tailwindcss.com?plugins=forms,container-queries"></script>
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800;900&amp;display=swap" rel="stylesheet" />
    <link href="https://fonts.googleapis.com/css2?family=Material+Symbols+Outlined:wght,FILL@100..700,0..1&amp;display=swap" rel="stylesheet" />
    <script id="tailwind-config">${TAILWIND_CONFIG}</script>
    <style>
        .material-symbols-outlined { font-variation-settings: 'FILL' 0, 'wght' 400, 'GRAD' 0, 'opsz' 24; display: inline-block; vertical-align: middle; }
        .horizon-line { height: 2px; background: linear-gradient(90deg, #b41d25 0%, transparent 100%); width: 40%; }
        .glass-nav { background-color: rgba(255, 255, 255, 0.8); backdrop-filter: blur(24px); }
        .line-clamp-2 { display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
    </style>
</head>
<body class="bg-surface font-body text-on-surface antialiased">
${buildNav('', 'domiciles', totalCount)}

    <main class="pt-24">
        <!-- Hero -->
        <section class="py-20 md:py-28 bg-surface">
            <div class="max-w-7xl mx-auto px-6">
                <div class="mb-6 flex flex-wrap items-center gap-4">
                    <div class="h-px w-12 bg-primary"></div>
                    <span class="text-secondary font-label text-xs tracking-widest uppercase">Global Directory &bull; ${totalCount} Jurisdictions (${verifiedCount} Verified Profiles)</span>
                </div>
                <h1 class="text-5xl md:text-6xl font-headline font-extrabold tracking-tight text-on-surface leading-[1.1] mb-6">
                    Captive Insurance <span class="text-primary">Domiciles</span>
                </h1>
                <div class="horizon-line mb-8"></div>
                <p class="text-lg md:text-xl text-secondary max-w-3xl leading-relaxed mb-10">
                    Explore ${totalCount} domiciles worldwide. Each jurisdiction offers unique regulatory frameworks, capital requirements, and tax environments &mdash; our consultants help you find the optimal fit for your organization.
                </p>
                <div class="flex flex-wrap gap-3">
                    ${jumpPills}
                </div>
            </div>
        </section>

        <!-- Popular Domicile Comparisons -->
        <section id="popular-comparisons" class="py-12 bg-surface border-t border-outline-variant/10">
            <div class="max-w-7xl mx-auto px-6">
                <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-2 mb-6">
                    <div>
                        <span class="text-primary font-label text-xs tracking-widest uppercase block mb-1">Side-by-Side Guides</span>
                        <h2 class="text-2xl font-headline font-bold text-on-surface">Popular Domicile Comparisons</h2>
                    </div>
                    <p class="text-xs text-secondary">Built directly from regulator-verified domicile records</p>
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">${comparisonCardsHTML}
                </div>
            </div>
        </section>

        <!-- Domicile Grid -->
        <section class="py-16 bg-surface-container-low">
            <div class="max-w-7xl mx-auto px-6">
${sectionsHTML}
            </div>
        </section>

        <!-- CTA -->
        <section class="py-24 bg-surface">
            <div class="max-w-7xl mx-auto px-6">
                <div class="bg-on-surface text-surface rounded-2xl overflow-hidden relative">
                    <div class="p-12 md:p-20 text-center max-w-3xl mx-auto">
                        <h2 class="text-4xl font-headline font-extrabold mb-6 tracking-tight">Not Sure Which Domicile Is Right?</h2>
                        <p class="text-secondary-fixed-dim text-lg mb-10">Our domicile selection analysis compares jurisdictions head-to-head based on your unique corporate profile, risk appetite, and strategic objectives.</p>
                        <a href="index.html#contact" class="bg-white text-on-surface px-10 py-4 rounded-xl font-bold hover:bg-surface-container-low transition-all inline-block">
                            Schedule a Domicile Consultation
                        </a>
                    </div>
                </div>
            </div>
        </section>
    </main>

${buildFooter('')}
</body>
</html>`;
}

// ── Sitemap & Cross-Page Count Sync ──────────────────────────────────────────

function generateSitemap(domiciles) {
    // Use the latest verification date in domiciles.json for deterministic output
    const verifiedDates = domiciles
        .map(d => d.last_verified)
        .filter(Boolean)
        .sort();
    const latestVerified = verifiedDates.length > 0 ? verifiedDates[verifiedDates.length - 1] : '2026-10-28';
    const defaultDomicileDate = '2026-03-28';

    const staticEntries = [
        { loc: `${DOMAIN}/`, lastmod: latestVerified, changefreq: 'weekly', priority: '1.0' },
        { loc: `${DOMAIN}/domiciles.html`, lastmod: latestVerified, changefreq: 'weekly', priority: '0.9' },
        { loc: `${DOMAIN}/captive-management.html`, lastmod: latestVerified, changefreq: 'monthly', priority: '0.8' },
        { loc: `${DOMAIN}/feasibility-studies.html`, lastmod: latestVerified, changefreq: 'monthly', priority: '0.8' },
        { loc: `${DOMAIN}/formation-structuring.html`, lastmod: latestVerified, changefreq: 'monthly', priority: '0.8' },
        { loc: `${DOMAIN}/captive-advantages.html`, lastmod: latestVerified, changefreq: 'monthly', priority: '0.75' },
        { loc: `${DOMAIN}/service-providers.html`, lastmod: latestVerified, changefreq: 'monthly', priority: '0.75' },
    ];

    const canadianDomicileEntries = [];
    const otherDomicileEntries = [];

    domiciles.forEach(d => {
        const slug = getSlug(d);
        const lastmod = d.last_verified || defaultDomicileDate;
        const isCanadian = (d.jurisdiction || '').toLowerCase().includes('canada');
        const entry = {
            loc: `${DOMAIN}/domiciles/${slug}.html`,
            lastmod,
            changefreq: 'monthly',
            priority: isCanadian ? '0.85' : '0.7'
        };
        if (isCanadian) canadianDomicileEntries.push(entry);
        else otherDomicileEntries.push(entry);
    });

    const bySlug = new Map(domiciles.map(d => [getSlug(d), d]));
    const compareEntries = COMPARISONS.map(pair => {
        const left = bySlug.get(pair.leftSlug);
        const right = bySlug.get(pair.rightSlug);
        const lastmod = (left && right && getLatestVerifiedDate(left, right)) || latestVerified;
        return {
            loc: `${DOMAIN}/compare/${pair.slug}.html`,
            lastmod,
            changefreq: 'monthly',
            priority: '0.85'
        };
    });

    const legalEntries = [
        { loc: `${DOMAIN}/privacy-policy.html`, lastmod: defaultDomicileDate, changefreq: 'monthly', priority: '0.3' },
        { loc: `${DOMAIN}/terms-of-service.html`, lastmod: defaultDomicileDate, changefreq: 'monthly', priority: '0.3' },
    ];

    const allEntries = [
        ...staticEntries.slice(0, 2),
        ...canadianDomicileEntries,
        ...compareEntries,
        ...staticEntries.slice(2),
        ...otherDomicileEntries,
        ...legalEntries
    ];

    const xml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n` +
        allEntries.map(e => `  <url>\n    <loc>${e.loc}</loc>\n    <lastmod>${e.lastmod}</lastmod>\n    <changefreq>${e.changefreq}</changefreq>\n    <priority>${e.priority}</priority>\n  </url>`).join('\n') +
        `\n</urlset>\n`;

    fs.writeFileSync(SITEMAP_FILE, xml, 'utf-8');
    console.log(`  ✓ sitemap.xml (${allEntries.length} URLs)`);
}

function updateDynamicCountsAcrossSite(totalCount) {
    const rootPages = [
        { file: 'index.html', active: 'home' },
        { file: 'captive-advantages.html', active: 'advantages' },
        { file: 'captive-management.html', active: 'lifecycle' },
        { file: 'feasibility-studies.html', active: 'lifecycle' },
        { file: 'formation-structuring.html', active: 'lifecycle' },
        { file: 'privacy-policy.html', active: '' },
        { file: 'service-providers.html', active: 'service-providers' },
        { file: 'terms-of-service.html', active: '' },
    ];

    rootPages.forEach(({ file, active }) => {
        const filePath = path.join(ROOT, file);
        if (!fs.existsSync(filePath)) return;
        const original = fs.readFileSync(filePath, 'utf-8');
        const newNav = buildNav('', active, totalCount);
        let updated = original
            .replace(/<nav class="fixed top-0 w-full z-50 glass-nav shadow-sm">[\s\S]*?<\/nav>/, newNav.trimStart())
            .replace(/Browse All \d+\+? Domiciles/g, `Browse All ${totalCount} Domiciles`)
            .replace(/across \d+\+? global domiciles/g, `across ${totalCount} global domiciles`)
            .replace(/Explore \d+\+? captive insurance domiciles/g, `Explore ${totalCount} captive insurance domiciles`);
        if (!updated.includes('rel="icon"')) {
            updated = updated.replace(
                /<meta content="width=device-width, initial-scale=1\.0" name="viewport"\s*\/>/,
                `<meta content="width=device-width, initial-scale=1.0" name="viewport" />\n${buildFaviconLinks('')}`
            );
        }
        if (updated !== original) {
            fs.writeFileSync(filePath, updated, 'utf-8');
            console.log(`  ✓ Synced responsive nav, favicon & dynamic count (${totalCount}) in ${file}`);
        }
    });

    const scriptFiles = [
        path.join(ROOT, 'scripts', 'generate-service-providers.js'),
        path.join(ROOT, 'scripts', 'seo-optimize.js'),
    ];

    scriptFiles.forEach(filePath => {
        if (!fs.existsSync(filePath)) return;
        const original = fs.readFileSync(filePath, 'utf-8');
        let updated = original
            .replace(/Browse All \d+\+? Domiciles/g, `Browse All ${totalCount} Domiciles`)
            .replace(/across \d+\+? global domiciles/g, `across ${totalCount} global domiciles`)
            .replace(/Explore \d+\+? captive insurance domiciles/g, `Explore ${totalCount} captive insurance domiciles`);
        if (path.basename(filePath) === 'generate-service-providers.js') {
            const spNav = buildNav('', 'service-providers', totalCount);
            updated = updated.replace(
                /function buildNav\(\) \{[\s\S]*?\n\}/,
                `function buildNav() {\n    return \`${spNav}\`;\n}`
            );
        }
        if (updated !== original) {
            fs.writeFileSync(filePath, updated, 'utf-8');
            console.log(`  ✓ Synced dynamic count (${totalCount}) in ${path.relative(ROOT, filePath)}`);
        }
    });
}

// ── Main Execution ───────────────────────────────────────────────────────────

const SHARED_HELPERS = {
    TAILWIND_CONFIG,
    buildFaviconLinks,
    buildNav,
    buildFooter,
    socialMetaTags,
    escapeTemplateValue,
    jurisdictionBadgeColor,
    getSlug,
    DOMAIN
};

if (require.main === module) {
    console.log('Reading domicile data...');
    const domiciles = JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
    console.log(`Found ${domiciles.length} domiciles.`);

    // Ensure output directory
    if (!fs.existsSync(DOMICILES_DIR)) {
        fs.mkdirSync(DOMICILES_DIR, { recursive: true });
    }

    // Generate individual pages
    domiciles.forEach((domicile) => {
        const slug = getSlug(domicile);
        const filename = `${slug}.html`;
        const filepath = path.join(DOMICILES_DIR, filename);
        const html = generateDomicilePage(domicile, domiciles);
        fs.writeFileSync(filepath, html, 'utf-8');
        console.log(`  ✓ ${filename}`);
    });

    // Generate comparison pages
    const generatedComparisons = generateComparisons(domiciles, SHARED_HELPERS);

    // Generate directory page
    const directoryPath = path.join(ROOT, 'domiciles.html');
    const directoryHtml = generateDirectoryPage(domiciles);
    fs.writeFileSync(directoryPath, directoryHtml, 'utf-8');
    console.log(`  ✓ domiciles.html (directory)`);

    // Generate sitemap.xml and sync dynamic counts across static pages
    generateSitemap(domiciles);
    updateDynamicCountsAcrossSite(domiciles.length);

    console.log(`\nDone! Generated ${domiciles.length} domicile pages, ${generatedComparisons.length} comparison pages, 1 directory page, and sitemap.xml.`);
}

module.exports = SHARED_HELPERS;
