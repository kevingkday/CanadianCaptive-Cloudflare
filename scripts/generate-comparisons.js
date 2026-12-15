/**
 * generate-comparisons.js
 *
 * Programmatically generates static head-to-head domicile comparison pages
 * under /compare/ directly from regulator-verified records in data/domiciles.json.
 *
 * Can be run standalone (`node scripts/generate-comparisons.js`) or imported
 * and invoked by `scripts/generate-domiciles.js`.
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const DATA_FILE = path.join(ROOT, 'data', 'domiciles.json');
const COMPARE_DIR = path.join(ROOT, 'compare');

// High-intent head-to-head pairings
const COMPARISONS = [
    {
        slug: 'bc-vs-alberta',
        leftSlug: 'british-columbia',
        rightSlug: 'alberta',
        shortTitle: 'British Columbia vs. Alberta',
        seoTitle: 'BC vs. Alberta Captive Domicile (2026) | CanadianCaptive.com',
        subtitle: 'Comparing Canada\'s two onshore provincial captive insurance domiciles on capital, fees, tax rates, and licensing speed.',
        takeaways: [
            {
                title: 'Both Are Onshore Canadian Domiciles',
                body: 'Forming in either British Columbia or Alberta keeps the captive inside Canada, avoiding cross-border offshore structuring and federal non-resident insurer excise tax friction on Canadian-situs risks.'
            },
            {
                title: 'Corporate Tax & Fee Structure',
                body: 'Alberta applies an 8% provincial corporate income tax rate with modest class-based licence fees (CAD 600 per major class), while British Columbia applies a 12% provincial corporate tax rate, a CAD 10,000 initial application fee, and asset/premium-based annual fees starting at CAD 5,000 + 0.019% of written premiums.'
            },
            {
                title: 'Capital Floor & Licensing Timeline',
                body: 'Alberta\'s pure captive minimum base capital is CAD 250,000 (subject to revenue/claims formulas) with a published 6-week target for 90% of complete applications. British Columbia requires a CAD 300,000 combined minimum (CAD 200,000 equity + CAD 100,000 reserves) under a published 120-day target guideline.'
            }
        ]
    },
    {
        slug: 'alberta-vs-barbados',
        leftSlug: 'alberta',
        rightSlug: 'barbados',
        shortTitle: 'Alberta vs. Barbados',
        seoTitle: 'Alberta vs. Barbados Captive Domicile (2026) | CanadianCaptive.com',
        subtitle: 'Evaluating Canada\'s fastest-growing onshore domicile against one of the most established offshore destinations for Canadian parents.',
        takeaways: [
            {
                title: 'Onshore Domestic vs. Offshore Treaty Jurisdiction',
                body: 'Alberta operates entirely inside the Canadian regulatory and tax framework (8% provincial corporate tax; 3%–4% Alberta premium tax on Alberta risks). Barbados is a mature offshore domicile (0% corporate income tax for Class 1; 2% for Class 2/3) long used by Canadian multinationals.'
            },
            {
                title: 'Canadian Risk Placement & Excise Tax',
                body: 'Direct coverage of Canadian risks through an offshore insurer can trigger federal and provincial unlicensed insurance excise taxes and require fronting arrangements. Canadian parents must also evaluate Foreign Accrual Property Income (FAPI) and foreign affiliate rules when structuring in Barbados.'
            },
            {
                title: 'Market Scale & Fee Transparency',
                body: 'Barbados reports 176 active captives (2025) with a BDS $250,000 paid-up cash capital minimum for external-risk Class 1/2 insurers, though the FSC does not publish a standard licensing timeline. Alberta reports 37 active captives (2025) with a CAD 250,000 pure captive base floor and a 6-week target licensing timeline.'
            }
        ]
    },
    {
        slug: 'bc-vs-barbados',
        leftSlug: 'british-columbia',
        rightSlug: 'barbados',
        shortTitle: 'British Columbia vs. Barbados',
        seoTitle: 'BC vs. Barbados Captive Domicile (2026) | CanadianCaptive.com',
        subtitle: 'Side-by-side comparison of Canada\'s original onshore captive province and a leading Caribbean offshore domicile.',
        takeaways: [
            {
                title: 'Onshore Simplicity vs. Offshore Tax Neutrality',
                body: 'British Columbia (statute enacted 1987) is subject to Canadian federal (15%) and BC provincial (12%) corporate income taxes plus BC premium tax (2%–4.4% on BC risks). Barbados levies 0% corporate income tax on Class 1 and 2% on Class 2/3 insurers with no separate published premium tax.'
            },
            {
                title: 'Cross-Border Considerations for Canadian Parents',
                body: 'BC avoids non-resident insurer excise tax issues for Canadian-domiciled risks. Barbados is typically considered when a Canadian parent has significant international or reinsured exposures and can manage fronting, economic substance, and Canadian FAPI/treaty compliance.'
            },
            {
                title: 'Capital & Published Timelines',
                body: 'BC requires CAD 300,000 combined minimum capital (CAD 200,000 equity + CAD 100,000 reserves) with a published 120-day target timeframe. Barbados requires BDS $250,000 paid-up cash capital for Class 1/2 insurers writing risks outside Barbados, with no published standard licensing timeline.'
            }
        ]
    },
    {
        slug: 'bermuda-vs-cayman',
        leftSlug: 'bermuda',
        rightSlug: 'cayman-islands',
        shortTitle: 'Bermuda vs. Cayman Islands',
        seoTitle: 'Bermuda vs. Cayman Captive Domicile (2026) | CanadianCaptive.com',
        subtitle: 'Comparing the world\'s two premier offshore captive insurance domiciles across capital, fees, tax, and market depth.',
        takeaways: [
            {
                title: 'Market Scale & Structure Strengths',
                body: 'Bermuda (608 active captives in 2025) is anchored by institutional single-parent captives and global reinsurance capacity. Cayman Islands (486 active captives plus 634 individual cells in 2026) is a leading hub for pure captives, group captives, and segregated portfolio companies (SPCs).'
            },
            {
                title: 'Tax & OECD Pillar II Divergence',
                body: 'Neither domicile imposes a captive premium tax. Cayman remains a tax-free jurisdiction with no corporate income tax. Bermuda\'s Corporate Income Tax Act 2023 (effective 2025) implements the OECD Pillar II 15% minimum tax for constituent entities of multinational groups with EUR 750M+ annual revenue; smaller groups remain outside that tax.'
            },
            {
                title: 'Upfront Capital, Annual Fees & Canadian Compliance',
                body: 'Bermuda\'s Class 1 general captive carries a $120,000 capital floor and $2,250 annual BMA fee (2026), whereas Cayman\'s Class B(i) general captive has a US$100,000 capital floor and CI$10,450 (US$12,743.90) annual CIMA fee with a 6-to-8-week licensing target. Canadian parents placing Canadian risks offshore must still plan for Canadian non-resident insurance excise tax and FAPI rules.'
            }
        ]
    },
    {
        slug: 'vermont-vs-utah',
        leftSlug: 'vermont',
        rightSlug: 'utah',
        shortTitle: 'Vermont vs. Utah',
        seoTitle: 'Vermont vs. Utah Captive Domicile (2026) | CanadianCaptive.com',
        subtitle: 'Comparing two of the largest U.S. onshore captive domiciles on premium tax vs. flat fee models, capital, and market scale.',
        takeaways: [
            {
                title: 'Graduated Premium Tax vs. Flat Annual Fee',
                body: 'Vermont imposes a graduated direct premium tax (starting at 0.38% on the first $20M, $7,500 minimum, $200,000 cap, with a $5,000 credit in years 1 and 2) plus a $500 annual renewal fee. Utah charges no state premium tax, collecting a flat USD $7,500 annual fee ($7,250 renewal + $250 e-commerce fee; $1,000 per cell).'
            },
            {
                title: 'Licensing Timeline & Market Depth',
                body: 'Both jurisdictions set a USD $250,000 default pure captive capital floor and host over 600 active risk-bearing entities (Vermont: 707 in 2025; Utah: 605 in 2025). Vermont publishes a 30-day licensing turnaround, whereas Utah does not publish a standard licensing timeline.'
            },
            {
                title: 'Relevance for Canadian Parents with U.S. Operations',
                body: 'Canadian corporate groups with substantial U.S. operating subsidiaries or U.S.-situs risks often evaluate U.S. onshore domiciles like Vermont or Utah to streamline U.S. regulatory compliance and U.S. federal excise tax exposure, while coordinating cross-border Canada–U.S. tax treatment.'
            }
        ]
    },
    {
        slug: 'guernsey-vs-cayman',
        leftSlug: 'guernsey',
        rightSlug: 'cayman-islands',
        shortTitle: 'Guernsey vs. Cayman Islands',
        seoTitle: 'Guernsey vs. Cayman Captive Domicile (2026) | CanadianCaptive.com',
        subtitle: 'Comparing Europe\'s leading offshore captive and PCC hub against the Americas\' premier segregated portfolio and captive domicile.',
        takeaways: [
            {
                title: 'Regional Alignment & Cell Ecosystems',
                body: 'Guernsey (196 non-cellular captives plus 126 captive cells in 2025) pioneered Protected Cell Companies (PCCs) and Incorporated Cell Companies (ICCs) and aligns closely with UK/European markets. Cayman Islands (486 captives plus 634 individual cells in 2026) offers deep North American service-provider and SPC infrastructure.'
            },
            {
                title: 'Capital Floors, Annual Fees & Timelines',
                body: 'Guernsey\'s Category 5 general-business captive has a £100,000 capital floor and £7,850 application/annual fee (£2,520 per cell) with no published standard timeline. Cayman\'s Class B(i) general captive requires US$100,000 minimum capital, CI$1,000 application fee plus CI$10,450 (US$12,743.90) annual fee (CI$1,000 per cell), and a 6-to-8-week licensing timeline.'
            },
            {
                title: 'Tax Neutrality & Canadian Parent Considerations',
                body: 'Both domiciles apply 0% corporate income tax to non-domestic/international captive insurance income with no separate premium tax. Canadian parents with UK or European risks often weigh Guernsey\'s European alignment against Cayman\'s North American time zone, while factoring in Canadian excise tax and FAPI rules for any Canadian risks.'
            }
        ]
    }
];

// Map each domicile slug to the exact key in its min_capital object that represents pure / single-parent general captives
const PURE_CAPITAL_KEY_MAP = {
    'british-columbia': 'Pure, Association, & Sophisticated Insured',
    'alberta': 'Pure Captive',
    'barbados': 'Class 1 or Class 2, risks and premiums outside Barbados',
    'bermuda': 'Class 1',
    'cayman-islands': 'Class B(i) General',
    'vermont': 'Pure',
    'utah': 'Pure captive',
    'guernsey': 'Category 5 captive, general business'
};

function getComparisonsForDomicile(domicileSlug) {
    return COMPARISONS.filter(c => c.leftSlug === domicileSlug || c.rightSlug === domicileSlug);
}

function getLatestVerifiedDate(left, right) {
    const dates = [left.last_verified, right.last_verified].filter(Boolean).sort();
    return dates.length > 0 ? dates[dates.length - 1] : null;
}

function formatActiveCaptives(domicile, escapeTemplateValue) {
    const s = domicile.stats;
    if (!s || s.total_captives === null || s.total_captives === undefined) {
        return `<span class="text-slate-400 italic">Not published</span>`;
    }
    const yearSuffix = s.reporting_year ? ` (${s.reporting_year})` : '';
    let mainLabel = `${Number(s.total_captives).toLocaleString('en-US')}${yearSuffix}`;
    const details = [];

    if (domicile.slug === 'guernsey') {
        mainLabel = `${Number(s.total_captives).toLocaleString('en-US')} non-cellular captives${yearSuffix}`;
    } else if (domicile.slug === 'utah') {
        mainLabel = `${Number(s.total_captives).toLocaleString('en-US')} total RBEs${yearSuffix}`;
    }

    if (s.pure_captives !== null && s.pure_captives !== undefined) {
        details.push(`${Number(s.pure_captives).toLocaleString('en-US')} pure`);
    }
    if (s.individual_cells_count !== null && s.individual_cells_count !== undefined && s.individual_cells_count > 0) {
        details.push(`${Number(s.individual_cells_count).toLocaleString('en-US')} individual cells`);
    }

    return `<div class="font-semibold text-on-surface">${escapeTemplateValue(mainLabel)}</div>` +
        (details.length > 0 ? `<div class="text-xs text-secondary mt-1">${escapeTemplateValue(details.join(' · '))}</div>` : '');
}

function formatPureCapital(domicile, escapeTemplateValue) {
    if (!domicile.min_capital || typeof domicile.min_capital !== 'object') {
        return `<span class="text-slate-400 italic">Not published</span>`;
    }
    const preferredKey = PURE_CAPITAL_KEY_MAP[domicile.slug];
    let key = preferredKey && domicile.min_capital[preferredKey] ? preferredKey : null;
    if (!key) {
        key = Object.keys(domicile.min_capital).find(k => /pure|class 1|class b\(i\)|category 5/i.test(k))
            || Object.keys(domicile.min_capital)[0];
    }
    if (!key || !domicile.min_capital[key]) {
        return `<span class="text-slate-400 italic">Not published</span>`;
    }
    return `<div class="text-xs font-label uppercase tracking-wider text-primary font-semibold mb-1">${escapeTemplateValue(key)}</div>` +
        `<div class="text-sm text-on-surface leading-relaxed">${escapeTemplateValue(domicile.min_capital[key])}</div>`;
}

function formatTaxTreatment(domicile, escapeTemplateValue) {
    const taxNotes = domicile.tax_notes;
    const premiumTax = domicile.fees?.premium_tax_rate;
    if (!taxNotes && !premiumTax) {
        return `<span class="text-slate-400 italic">Not published</span>`;
    }
    const primaryText = taxNotes || premiumTax;
    const isOffshore = (domicile.jurisdiction || '').toLowerCase().includes('offshore');
    const isCanada = (domicile.jurisdiction || '').toLowerCase().includes('canada');
    const exciseNote = isOffshore
        ? 'Offshore domicile: Canadian parents covering Canadian-situs risks directly should evaluate federal/provincial unlicensed insurance excise tax and fronting requirements.'
        : isCanada
            ? 'Onshore Canadian domicile: Licensed domestically in Canada; avoids non-resident insurer excise tax on qualifying risks.'
            : 'U.S. onshore domicile: Subject to applicable U.S. state/federal rules; cross-border coordination required for Canadian parent groups.';
    return `<div class="text-sm text-on-surface leading-relaxed">${escapeTemplateValue(primaryText)}</div>` +
        `<div class="text-xs text-secondary mt-2 pt-2 border-t border-outline-variant/15">${escapeTemplateValue(exciseNote)}</div>`;
}

function formatFeesCell(domicile, escapeTemplateValue) {
    const initFee = domicile.fees?.licensing_incorporation;
    const annualFee = domicile.fees?.annual_fees;
    if (!initFee && !annualFee) {
        return `<span class="text-slate-400 italic">Not published</span>`;
    }
    const parts = [];
    parts.push(
        `<div><span class="text-xs font-label uppercase tracking-wider text-secondary block mb-0.5">Application / Initial</span>` +
        `<span class="text-sm text-on-surface leading-relaxed">${initFee ? escapeTemplateValue(initFee) : '<span class="text-slate-400 italic">Not published</span>'}</span></div>`
    );
    parts.push(
        `<div class="mt-3 pt-3 border-t border-outline-variant/15"><span class="text-xs font-label uppercase tracking-wider text-secondary block mb-0.5">Annual Maintenance</span>` +
        `<span class="text-sm text-on-surface leading-relaxed">${annualFee ? escapeTemplateValue(annualFee) : '<span class="text-slate-400 italic">Not published</span>'}</span></div>`
    );
    return parts.join('');
}

function formatLicensingTimeline(domicile, escapeTemplateValue) {
    if (!domicile.licensing_speed || String(domicile.licensing_speed).trim() === '') {
        return `<span class="text-slate-400 italic">Not published</span>`;
    }
    return `<div class="text-sm text-on-surface leading-relaxed">${escapeTemplateValue(domicile.licensing_speed)}</div>`;
}

function formatRegulatorCell(domicile, escapeTemplateValue) {
    const reg = domicile.regulator;
    if (!reg || !reg.name) {
        return `<span class="text-slate-400 italic">Not published</span>`;
    }
    return `<div class="font-semibold text-sm text-on-surface">${escapeTemplateValue(reg.name)}</div>` +
        (reg.website
            ? `<a href="${escapeTemplateValue(reg.website)}" target="_blank" rel="noopener noreferrer" class="text-primary text-xs hover:underline inline-flex items-center gap-1 mt-1 break-all">${escapeTemplateValue(reg.website)} <span class="material-symbols-outlined text-[11px]">open_in_new</span></a>`
            : '');
}

function formatVerifiedCell(domicile, escapeTemplateValue) {
    if (!domicile.last_verified) {
        return `<span class="text-slate-400 italic">Unverified</span>`;
    }
    return `<span class="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">` +
        `<span class="material-symbols-outlined text-sm">verified</span> ${escapeTemplateValue(domicile.last_verified)}</span>`;
}

function buildComparisonJsonLd({ pair, left, right, pageUrl, pageTitle, pageDescription, latestVerified, DOMAIN }) {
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
        about: [
            {
                '@type': 'Place',
                name: left.name,
                sameAs: `${DOMAIN}/domiciles/${left.slug}.html`
            },
            {
                '@type': 'Place',
                name: right.name,
                sameAs: `${DOMAIN}/domiciles/${right.slug}.html`
            }
        ],
        breadcrumb: {
            '@id': `${pageUrl}#breadcrumb`
        }
    };
    if (latestVerified) {
        webPage.dateModified = latestVerified;
    }

    const breadcrumb = {
        '@type': 'BreadcrumbList',
        '@id': `${pageUrl}#breadcrumb`,
        itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${DOMAIN}/` },
            { '@type': 'ListItem', position: 2, name: 'Domiciles', item: `${DOMAIN}/domiciles.html` },
            { '@type': 'ListItem', position: 3, name: pair.shortTitle, item: pageUrl }
        ]
    };

    const json = JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': [webPage, breadcrumb]
    }, null, 2).replace(/</g, '\\u003c');

    return `    <script type="application/ld+json">\n${json}\n    </script>`;
}

function generateComparisonPage(pair, left, right, allDomiciles, helpers) {
    const {
        TAILWIND_CONFIG,
        buildFaviconLinks,
        buildNav,
        buildFooter,
        socialMetaTags,
        escapeTemplateValue,
        jurisdictionBadgeColor,
        DOMAIN
    } = helpers;

    const pathPrefix = '../';
    const totalCount = allDomiciles.length;
    const leftBadge = jurisdictionBadgeColor(left.jurisdiction);
    const rightBadge = jurisdictionBadgeColor(right.jurisdiction);
    const latestVerified = getLatestVerifiedDate(left, right);

    const pageTitle = pair.seoTitle;
    const pageDescription = `Side-by-side comparison of ${left.name} vs. ${right.name} as captive insurance domiciles (2026): verified capital, fees, tax treatment, active captives, and licensing timelines for Canadian parents.`;
    const pageUrl = `${DOMAIN}/compare/${pair.slug}.html`;
    const jsonLd = buildComparisonJsonLd({ pair, left, right, pageUrl, pageTitle, pageDescription, latestVerified, DOMAIN });

    const rows = [
        {
            label: 'Jurisdiction & Statute',
            leftHtml: `<div class="font-semibold text-sm text-on-surface mb-1">${escapeTemplateValue(left.jurisdiction)}</div><div class="text-xs text-secondary leading-relaxed">${escapeTemplateValue(left.legislation)}${left.legislation_year ? ` (enacted ${escapeTemplateValue(left.legislation_year)})` : ''}</div>`,
            rightHtml: `<div class="font-semibold text-sm text-on-surface mb-1">${escapeTemplateValue(right.jurisdiction)}</div><div class="text-xs text-secondary leading-relaxed">${escapeTemplateValue(right.legislation)}${right.legislation_year ? ` (enacted ${escapeTemplateValue(right.legislation_year)})` : ''}</div>`
        },
        {
            label: 'Active Captives',
            leftHtml: formatActiveCaptives(left, escapeTemplateValue),
            rightHtml: formatActiveCaptives(right, escapeTemplateValue)
        },
        {
            label: 'Minimum Pure Captive Capital',
            leftHtml: formatPureCapital(left, escapeTemplateValue),
            rightHtml: formatPureCapital(right, escapeTemplateValue)
        },
        {
            label: 'Tax Treatment & Excise Tax Notes',
            leftHtml: formatTaxTreatment(left, escapeTemplateValue),
            rightHtml: formatTaxTreatment(right, escapeTemplateValue)
        },
        {
            label: 'Application & Annual Fees',
            leftHtml: formatFeesCell(left, escapeTemplateValue),
            rightHtml: formatFeesCell(right, escapeTemplateValue)
        },
        {
            label: 'Typical Licensing Timeline',
            leftHtml: formatLicensingTimeline(left, escapeTemplateValue),
            rightHtml: formatLicensingTimeline(right, escapeTemplateValue)
        },
        {
            label: 'Regulator',
            leftHtml: formatRegulatorCell(left, escapeTemplateValue),
            rightHtml: formatRegulatorCell(right, escapeTemplateValue)
        },
        {
            label: 'Last Verified Date',
            leftHtml: formatVerifiedCell(left, escapeTemplateValue),
            rightHtml: formatVerifiedCell(right, escapeTemplateValue)
        }
    ];

    const tableRowsHtml = rows.map(row => `
                            <tr class="border-b border-outline-variant/15 last:border-0 align-top">
                                <th scope="row" class="px-6 py-5 text-xs font-label uppercase tracking-wider text-primary bg-surface-container-low/60 w-full md:w-1/4 font-bold">
                                    ${escapeTemplateValue(row.label)}
                                </th>
                                <td class="px-6 py-5 w-full md:w-[37.5%] border-l border-outline-variant/10">
                                    ${row.leftHtml}
                                </td>
                                <td class="px-6 py-5 w-full md:w-[37.5%] border-l border-outline-variant/10">
                                    ${row.rightHtml}
                                </td>
                            </tr>`).join('');

    const takeawaysHtml = pair.takeaways.map(item => `
                    <div class="bg-surface-container-lowest p-7 rounded-xl border border-outline-variant/15 border-l-4 border-l-primary shadow-sm">
                        <h3 class="text-lg font-bold text-on-surface mb-2">${escapeTemplateValue(item.title)}</h3>
                        <p class="text-secondary text-sm leading-relaxed">${escapeTemplateValue(item.body)}</p>
                    </div>`).join('');

    const otherComparisons = COMPARISONS.filter(c => c.slug !== pair.slug);
    const otherComparisonsHtml = otherComparisons.map(c => `
                    <a href="${c.slug}.html" class="bg-surface-container-lowest px-5 py-4 rounded-xl border border-outline-variant/15 hover:border-primary/40 hover:shadow-sm transition-all flex items-center justify-between group">
                        <span class="font-semibold text-sm text-on-surface group-hover:text-primary transition-colors">${escapeTemplateValue(c.shortTitle)}</span>
                        <span class="material-symbols-outlined text-sm text-secondary group-hover:text-primary group-hover:translate-x-0.5 transition-all">arrow_forward</span>
                    </a>`).join('');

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
    <meta name="keywords" content="${escapeTemplateValue(left.name)} vs ${escapeTemplateValue(right.name)} captive insurance, captive domicile comparison, ${escapeTemplateValue(left.name)} captive, ${escapeTemplateValue(right.name)} captive" />
    <link rel="canonical" href="${pageUrl}" />
${socialMetaTags({ title: escapeTemplateValue(pageTitle), description: escapeTemplateValue(pageDescription), url: pageUrl, type: 'article' })}
    <title>${escapeTemplateValue(pageTitle)}</title>
    <meta name="description" content="${escapeTemplateValue(pageDescription)}" />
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
        <section class="relative py-16 md:py-24 overflow-hidden bg-surface">
            <div class="max-w-7xl mx-auto px-6">
                <div class="flex flex-wrap items-center gap-2.5 mb-6 text-sm">
                    <a href="${pathPrefix}domiciles.html" class="text-secondary hover:text-primary transition-colors flex items-center gap-1">
                        <span class="material-symbols-outlined text-sm">arrow_back</span> All Domiciles
                    </a>
                    <span class="text-outline-variant">/</span>
                    <span class="text-secondary">Compare</span>
                    <span class="text-outline-variant">/</span>
                    <span class="text-on-surface font-medium">${escapeTemplateValue(pair.shortTitle)}</span>
                </div>

                <div class="flex flex-wrap items-center gap-3 mb-6">
                    <span class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider border ${leftBadge.bg} ${leftBadge.text} ${leftBadge.border}">
                        ${escapeTemplateValue(left.name)}: ${escapeTemplateValue(left.jurisdiction)}
                    </span>
                    <span class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider border ${rightBadge.bg} ${rightBadge.text} ${rightBadge.border}">
                        ${escapeTemplateValue(right.name)}: ${escapeTemplateValue(right.jurisdiction)}
                    </span>
                    ${latestVerified ? `<span class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider border bg-emerald-50 text-emerald-700 border-emerald-200">
                        <span class="material-symbols-outlined text-sm">verified</span>
                        Regulator / Statute Verified: ${escapeTemplateValue(latestVerified)}
                    </span>` : ''}
                </div>

                <h1 class="text-4xl md:text-5xl lg:text-6xl font-headline font-extrabold tracking-tight text-on-surface leading-[1.1] mb-6">
                    ${escapeTemplateValue(left.name)} <span class="text-primary">vs.</span> ${escapeTemplateValue(right.name)}
                </h1>
                <div class="horizon-line mb-8"></div>
                <p class="text-lg md:text-xl text-secondary max-w-3xl leading-relaxed mb-8">
                    ${escapeTemplateValue(pair.subtitle)}
                </p>

                <div class="flex flex-wrap gap-3">
                    <a href="${pathPrefix}domiciles/${left.slug}.html" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-surface-container-lowest border border-outline-variant/20 text-sm font-semibold text-on-surface hover:border-primary/40 hover:text-primary transition-all">
                        Full ${escapeTemplateValue(left.name)} Profile
                        <span class="material-symbols-outlined text-sm">arrow_forward</span>
                    </a>
                    <a href="${pathPrefix}domiciles/${right.slug}.html" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-surface-container-lowest border border-outline-variant/20 text-sm font-semibold text-on-surface hover:border-primary/40 hover:text-primary transition-all">
                        Full ${escapeTemplateValue(right.name)} Profile
                        <span class="material-symbols-outlined text-sm">arrow_forward</span>
                    </a>
                </div>
            </div>
            <div class="absolute top-0 right-0 w-1/3 h-full bg-surface-container-low -z-10 opacity-50"></div>
        </section>

        <!-- Side-by-Side Comparison Table -->
        <section class="py-16 md:py-20 bg-surface-container-low border-t border-outline-variant/10">
            <div class="max-w-7xl mx-auto px-6">
                <div class="mb-10">
                    <span class="text-primary font-label text-xs tracking-widest uppercase block mb-2">Regulator-Verified Data</span>
                    <h2 class="text-3xl md:text-4xl font-headline font-bold text-on-surface mb-4">Side-by-Side Comparison</h2>
                    <div class="horizon-line"></div>
                </div>

                <div class="bg-surface-container-lowest rounded-2xl shadow-sm border border-outline-variant/15 overflow-hidden">
                    <div class="overflow-x-auto">
                        <table class="w-full text-left border-collapse min-w-[680px]">
                            <thead>
                                <tr class="bg-inverse-surface text-inverse-on-surface">
                                    <th scope="col" class="px-6 py-5 text-xs font-label uppercase tracking-widest text-secondary-fixed-dim w-1/4">Criteria</th>
                                    <th scope="col" class="px-6 py-5 text-lg font-headline font-bold w-[37.5%] border-l border-white/10">
                                        <a href="${pathPrefix}domiciles/${left.slug}.html" class="hover:underline inline-flex items-center gap-1.5">
                                            ${escapeTemplateValue(left.name)}
                                            <span class="material-symbols-outlined text-sm opacity-75">open_in_new</span>
                                        </a>
                                    </th>
                                    <th scope="col" class="px-6 py-5 text-lg font-headline font-bold w-[37.5%] border-l border-white/10">
                                        <a href="${pathPrefix}domiciles/${right.slug}.html" class="hover:underline inline-flex items-center gap-1.5">
                                            ${escapeTemplateValue(right.name)}
                                            <span class="material-symbols-outlined text-sm opacity-75">open_in_new</span>
                                        </a>
                                    </th>
                                </tr>
                            </thead>
                            <tbody>${tableRowsHtml}
                            </tbody>
                        </table>
                    </div>
                </div>
                <p class="text-xs text-secondary mt-4">
                    All figures are sourced directly from published regulatory statutes, fee schedules, and regulator correspondence verified in our domicile dataset. Fields marked &ldquo;Not published&rdquo; or &ldquo;Unverified&rdquo; reflect data not published in primary regulator sources.
                </p>
            </div>
        </section>

        <!-- Key Takeaways for Canadian Parents -->
        <section class="py-16 md:py-20 bg-surface border-t border-outline-variant/10">
            <div class="max-w-7xl mx-auto px-6">
                <div class="mb-10">
                    <span class="text-primary font-label text-xs tracking-widest uppercase block mb-2">Strategic Context</span>
                    <h2 class="text-3xl md:text-4xl font-headline font-bold text-on-surface mb-4">Key Takeaways for Canadian Parents</h2>
                    <div class="horizon-line"></div>
                </div>
                <div class="grid grid-cols-1 md:grid-cols-3 gap-6">${takeawaysHtml}
                </div>
            </div>
        </section>

        <!-- Contextual CTA Section -->
        <section class="py-20 bg-surface-container-low border-t border-outline-variant/10">
            <div class="max-w-7xl mx-auto px-6">
                <div class="bg-on-surface text-surface rounded-2xl overflow-hidden relative">
                    <div class="p-10 md:p-16 text-center max-w-3xl mx-auto">
                        <span class="inline-block text-xs font-label uppercase tracking-widest text-primary-fixed-dim mb-3">Feasibility &amp; Domicile Selection</span>
                        <h2 class="text-3xl md:text-4xl font-headline font-extrabold mb-5 tracking-tight">
                            Deciding Between ${escapeTemplateValue(left.name)} and ${escapeTemplateValue(right.name)}?
                        </h2>
                        <p class="text-secondary-fixed-dim text-base md:text-lg mb-8 leading-relaxed">
                            Share your organization&rsquo;s risk profile, premium volume, and geographic footprint. We prepare an independent feasibility assessment comparing capital efficiency, tax impact, and regulatory execution.
                        </p>
                        <div class="flex flex-col sm:flex-row justify-center gap-4">
                            <a href="${pathPrefix}index.html#project-brief" class="bg-primary text-on-primary px-8 py-4 rounded-xl font-bold hover:opacity-90 transition-all inline-flex items-center justify-center gap-2">
                                Start a Feasibility Assessment
                                <span class="material-symbols-outlined text-base">arrow_forward</span>
                            </a>
                            <a href="${pathPrefix}domiciles.html" class="border border-white/30 text-white px-8 py-4 rounded-xl font-bold hover:bg-white/10 transition-all inline-flex items-center justify-center">
                                Explore All ${totalCount} Domiciles
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        </section>

        <!-- More Domicile Comparisons -->
        <section class="py-16 bg-surface border-t border-outline-variant/10">
            <div class="max-w-7xl mx-auto px-6">
                <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                    <div>
                        <span class="text-primary font-label text-xs tracking-widest uppercase block mb-1">Keep Comparing</span>
                        <h2 class="text-2xl font-headline font-bold text-on-surface">Other Popular Domicile Comparisons</h2>
                    </div>
                    <a href="${pathPrefix}domiciles.html" class="text-sm font-semibold text-primary hover:underline inline-flex items-center gap-1">
                        View All ${totalCount} Domiciles <span class="material-symbols-outlined text-sm">arrow_forward</span>
                    </a>
                </div>
                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">${otherComparisonsHtml}
                </div>
            </div>
        </section>
    </main>

${buildFooter(pathPrefix)}
</body>
</html>`;
}

function generateComparisons(domiciles, helpers) {
    if (!fs.existsSync(COMPARE_DIR)) {
        fs.mkdirSync(COMPARE_DIR, { recursive: true });
    }

    const bySlug = new Map(domiciles.map(d => [helpers.getSlug(d), d]));
    const generated = [];

    for (const pair of COMPARISONS) {
        const left = bySlug.get(pair.leftSlug);
        const right = bySlug.get(pair.rightSlug);
        if (!left || !right) {
            throw new Error(`Missing domicile record for comparison ${pair.slug}: left=${pair.leftSlug} (${Boolean(left)}), right=${pair.rightSlug} (${Boolean(right)})`);
        }

        const html = generateComparisonPage(pair, left, right, domiciles, helpers);
        const filename = `${pair.slug}.html`;
        const filepath = path.join(COMPARE_DIR, filename);
        fs.writeFileSync(filepath, html, 'utf-8');
        const lastmod = getLatestVerifiedDate(left, right);
        generated.push({ slug: pair.slug, filename, lastmod, shortTitle: pair.shortTitle });
        console.log(`  ✓ compare/${filename}`);
    }

    return generated;
}

module.exports = {
    COMPARISONS,
    generateComparisons,
    getComparisonsForDomicile,
    getLatestVerifiedDate
};

if (require.main === module) {
    const helpers = require('./generate-domiciles');
    const domiciles = JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
    console.log(`Generating ${COMPARISONS.length} comparison pages...`);
    generateComparisons(domiciles, helpers);
    console.log('Done!');
}
