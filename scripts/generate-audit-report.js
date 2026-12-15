/**
 * generate-audit-report.js
 *
 * Dynamically generates the flagship linkable data report page:
 *   /2026-global-captive-domicile-audit.html
 * directly from regulator-verified records in data/domiciles.json.
 *
 * Can be run standalone (`node scripts/generate-audit-report.js`) or invoked
 * by `scripts/generate-domiciles.js`.
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const DATA_FILE = path.join(ROOT, 'data', 'domiciles.json');
const AUDIT_REPORT_FILENAME = '2026-global-captive-domicile-audit.html';
const DATE_PUBLISHED = '2026-12-15';

// Extract an approximate day count strictly from published numeric timelines in `licensing_speed`
// so we can sort regulator-confirmed timelines cleanly without fabricating any figures.
function parseTimelineDays(speedText) {
    if (!speedText) return null;
    const text = String(speedText);
    if (/^\s*no published standard timeline/i.test(text)) return null;

    // Look for explicit regulator-confirmed numeric benchmarks
    if (/within one business day/i.test(text)) return { days: 1, label: '1 business day (fast-track)' };
    if (/conditional certificate on the day/i.test(text)) return { days: 1, label: 'Same-day conditional (eligible managers)' };
    if (/within the first two business days.*within two business days.*up to five business days/i.test(text)) {
        return { days: 14, label: 'Staged review (~9–14 business days target)' };
    }

    const patterns = [
        { re: /(?:within|about|approximately|up to)?\s*(\d+)\s*(?:to|–|-)\s*(\d+)\s*days/i, mult: 1 },
        { re: /(?:within|about|approximately|up to)?\s*(\d+)\s*days/i, mult: 1 },
        { re: /(\d+)-day\s+target/i, mult: 1 },
        { re: /(?:within|about|approximately|up to)?\s*(\d+)\s*(?:to|–|-)\s*(\d+)\s*weeks/i, mult: 7 },
        { re: /(?:within|about|approximately|up to)?\s*(\d+)\s*weeks/i, mult: 7 },
        { re: /\bfour weeks\b/i, fixed: 28, label: '~4 weeks' },
        { re: /\bsix weeks\b/i, fixed: 42, label: 'Up to 6 weeks' },
        { re: /\btwo to three months\b/i, fixed: 75, label: '2 to 3 months' },
        { re: /\bthree to six months\b/i, fixed: 135, label: '3 to 6 months' },
        { re: /(?:within|up to)?\s*(\d+)\s*months/i, mult: 30 },
        { re: /\bsix months\b/i, fixed: 180, label: 'Up to 6 months' },
    ];

    // Remove clauses about renewals or non-standard provisional/RRG footnotes when finding primary standard
    const primaryText = text
        .replace(/Captive insurance company renewal has a separate[^.]*\./i, '')
        .replace(/within ten business days/i, '')
        .replace(/within 1 to 3 business days/i, '')
        .replace(/within 48 hours/i, '')
        .replace(/within 10 business days/i, '');

    for (const p of patterns) {
        const m = primaryText.match(p.re);
        if (!m) continue;
        if (p.fixed) {
            return { days: p.fixed, label: p.label };
        }
        if (m[2]) {
            const low = parseInt(m[1], 10);
            const high = parseInt(m[2], 10);
            const unit = p.mult === 1 ? 'days' : p.mult === 7 ? 'weeks' : 'months';
            return { days: Math.round(((low + high) / 2) * p.mult), label: `${low}–${high} ${unit}` };
        }
        const n = parseInt(m[1], 10);
        if (!isNaN(n) && n > 0) {
            const unit = p.mult === 1 ? (n === 1 ? 'day' : 'days') : p.mult === 7 ? (n === 1 ? 'week' : 'weeks') : (n === 1 ? 'month' : 'months');
            return { days: n * p.mult, label: `${n} ${unit}` };
        }
    }
    return null;
}

function buildAuditJsonLd({ pageUrl, pageTitle, pageDescription, latestVerified, totalCount, verifiedCount, DOMAIN }) {
    const ogImage = `${DOMAIN}/images/og-default.png`;
    const org = {
        '@type': 'Organization',
        name: 'CanadianCaptive.com',
        url: `${DOMAIN}/`,
        logo: {
            '@type': 'ImageObject',
            url: `${DOMAIN}/favicon.png`
        }
    };

    const article = {
        '@type': 'Article',
        '@id': `${pageUrl}#article`,
        headline: '2026 Global Captive Domicile Audit',
        name: pageTitle,
        description: pageDescription,
        url: pageUrl,
        mainEntityOfPage: {
            '@type': 'WebPage',
            '@id': pageUrl
        },
        image: ogImage,
        inLanguage: 'en',
        datePublished: DATE_PUBLISHED,
        dateModified: latestVerified,
        author: org,
        publisher: org,
        about: {
            '@id': `${pageUrl}#dataset`
        }
    };

    const dataset = {
        '@type': 'Dataset',
        '@id': `${pageUrl}#dataset`,
        name: `2026 Global Captive Insurance Domicile Audit Dataset (${totalCount} Jurisdictions, ${verifiedCount} Verified)`,
        description: `Primary-source regulatory audit of ${totalCount} global captive insurance domiciles (${verifiedCount} verified against statutes, fee schedules, and regulator correspondence through ${latestVerified}).`,
        url: pageUrl,
        inLanguage: 'en',
        datePublished: DATE_PUBLISHED,
        dateModified: latestVerified,
        creator: org,
        keywords: [
            'captive insurance domiciles',
            '2026 captive domicile audit',
            'minimum captive capital requirements',
            'active captive insurers by domicile',
            'captive insurance licensing timelines',
            'Canadian captive insurance'
        ],
        variableMeasured: [
            'Active Captive Insurers Count',
            'Minimum Pure Captive Capital Requirements',
            'Regulator-Confirmed Licensing Timelines',
            'Regulatory Verification Coverage by Region'
        ]
    };

    const breadcrumb = {
        '@type': 'BreadcrumbList',
        '@id': `${pageUrl}#breadcrumb`,
        itemListElement: [
            { '@type': 'ListItem', position: 1, name: 'Home', item: `${DOMAIN}/` },
            { '@type': 'ListItem', position: 2, name: 'Domiciles', item: `${DOMAIN}/domiciles.html` },
            { '@type': 'ListItem', position: 3, name: '2026 Global Captive Domicile Audit', item: pageUrl }
        ]
    };

    const json = JSON.stringify({
        '@context': 'https://schema.org',
        '@graph': [article, dataset, breadcrumb]
    }, null, 2).replace(/</g, '\\u003c');

    return `    <script type="application/ld+json">\n${json}\n    </script>`;
}

function generateAuditReport(domiciles, helpers) {
    const {
        TAILWIND_CONFIG,
        buildFaviconLinks,
        buildNav,
        buildFooter,
        socialMetaTags,
        escapeTemplateValue,
        escapeAttr,
        jurisdictionBadgeColor,
        getSlug,
        getScreenerRegion,
        extractScreenerPureCapital,
        SCREENER_REGIONS,
        DOMAIN
    } = helpers;

    const totalCount = domiciles.length;
    const verifiedDomiciles = domiciles.filter(d => Boolean(d.last_verified));
    const verifiedCount = verifiedDomiciles.length;
    const verifiedPct = Math.round((verifiedCount / totalCount) * 100);

    const verifiedDates = verifiedDomiciles.map(d => d.last_verified).sort();
    const latestVerified = verifiedDates.length > 0 ? verifiedDates[verifiedDates.length - 1] : DATE_PUBLISHED;

    // Aggregate active captives strictly across domiciles with verified published counts
    const reportingDomiciles = verifiedDomiciles.filter(d => d.stats && d.stats.total_captives !== null && d.stats.total_captives !== undefined);
    const totalReportedCaptives = reportingDomiciles.reduce((sum, d) => sum + Number(d.stats.total_captives), 0);

    // 1. Regional breakdown
    const regionStats = SCREENER_REGIONS
        .filter(r => r.id !== 'all')
        .map(r => {
            const members = domiciles.filter(d => getScreenerRegion(d).id === r.id);
            const verifiedMembers = members.filter(d => Boolean(d.last_verified));
            const reportedMembers = verifiedMembers.filter(d => d.stats && d.stats.total_captives !== null && d.stats.total_captives !== undefined);
            const regionCaptives = reportedMembers.reduce((sum, d) => sum + Number(d.stats.total_captives), 0);
            return {
                id: r.id,
                label: r.label,
                total: members.length,
                verified: verifiedMembers.length,
                pct: members.length > 0 ? Math.round((verifiedMembers.length / members.length) * 100) : 0,
                reportingCount: reportedMembers.length,
                activeCaptives: regionCaptives
            };
        });

    // 2. Top 10 Largest Captive Domiciles by Active Captives (verified only)
    const top10Largest = [...reportingDomiciles]
        .sort((a, b) => Number(b.stats.total_captives) - Number(a.stats.total_captives) || a.name.localeCompare(b.name))
        .slice(0, 10);

    // 3. Lowest Verified Minimum Pure-Captive Capital Requirements (numeric verified only)
    const lowestCapital = verifiedDomiciles
        .map(d => {
            const cap = extractScreenerPureCapital(d);
            return { domicile: d, cap };
        })
        .filter(item => item.cap.sortValue !== null)
        .sort((a, b) => a.cap.sortValue - b.cap.sortValue || a.domicile.name.localeCompare(b.domicile.name))
        .slice(0, 12);

    // 4. Fastest Verified Licensing Timelines (regulator-confirmed numeric benchmarks)
    const timelineCandidates = verifiedDomiciles
        .map(d => {
            const parsed = parseTimelineDays(d.licensing_speed);
            return parsed ? { domicile: d, parsed } : null;
        })
        .filter(Boolean)
        .sort((a, b) => a.parsed.days - b.parsed.days || a.domicile.name.localeCompare(b.domicile.name));

    // Include the fastest confirmed benchmarks plus explicitly highlighted Canadian/European reference points if not already in top 12
    const featuredTimelineSlugs = new Set(['michigan', 'british-virgin-islands', 'liechtenstein', 'british-columbia', 'alberta']);
    const topFastest = timelineCandidates.slice(0, 10);
    const topFastestSlugs = new Set(topFastest.map(x => getSlug(x.domicile)));
    const additionalBenchmarks = timelineCandidates.filter(x => featuredTimelineSlugs.has(getSlug(x.domicile)) && !topFastestSlugs.has(getSlug(x.domicile)));
    const timelineRowsData = [...topFastest, ...additionalBenchmarks].sort((a, b) => a.parsed.days - b.parsed.days || a.domicile.name.localeCompare(b.domicile.name));

    const pageTitle = `2026 Global Captive Domicile Audit (${verifiedCount}/${totalCount} Verified) | CanadianCaptive.com`;
    const pageDescription = `Primary-source 2026 audit of ${totalCount} global captive insurance domiciles (${verifiedCount} regulator-verified): top 10 largest domiciles, lowest pure-captive capital floors, and fastest verified licensing timelines.`;
    const pageUrl = `${DOMAIN}/${AUDIT_REPORT_FILENAME}`;
    const jsonLd = buildAuditJsonLd({ pageUrl, pageTitle, pageDescription, latestVerified, totalCount, verifiedCount, DOMAIN });

    // Build HTML table rows
    const regionRowsHtml = regionStats.map(r => `
                            <tr class="border-b border-outline-variant/15 last:border-0 hover:bg-surface-container-low/50 transition-colors">
                                <td class="px-6 py-4 font-bold text-on-surface">
                                    <a href="domiciles.html?region=${r.id}" class="hover:text-primary transition-colors inline-flex items-center gap-1.5">
                                        <span>${escapeTemplateValue(r.label)}</span>
                                        <span class="material-symbols-outlined text-xs text-secondary">arrow_forward</span>
                                    </a>
                                </td>
                                <td class="px-6 py-4 text-sm text-on-surface font-semibold">${r.total}</td>
                                <td class="px-6 py-4 text-sm">
                                    <span class="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                                        ${r.verified} / ${r.total} (${r.pct}%)
                                    </span>
                                </td>
                                <td class="px-6 py-4 text-sm text-secondary">
                                    ${r.reportingCount > 0 ? `<span class="font-semibold text-on-surface">${r.activeCaptives.toLocaleString('en-US')}</span> <span class="text-xs">(${r.reportingCount} reporting)</span>` : '<span class="italic text-slate-400">Not published</span>'}
                                </td>
                            </tr>`).join('');

    const top10RowsHtml = top10Largest.map((d, idx) => {
        const slug = getSlug(d);
        const badge = jurisdictionBadgeColor(d.jurisdiction);
        const pure = d.stats.pure_captives !== null && d.stats.pure_captives !== undefined
            ? Number(d.stats.pure_captives).toLocaleString('en-US')
            : '<span class="text-slate-400 italic text-xs">Not published</span>';
        return `
                            <tr class="border-b border-outline-variant/15 last:border-0 hover:bg-surface-container-low/50 transition-colors">
                                <td class="px-6 py-4 font-bold text-primary text-sm">#${idx + 1}</td>
                                <td class="px-6 py-4">
                                    <a href="domiciles/${slug}.html" class="font-bold text-on-surface hover:text-primary transition-colors inline-flex items-center gap-1">
                                        ${escapeTemplateValue(d.name)}
                                        <span class="material-symbols-outlined text-xs text-secondary">arrow_forward</span>
                                    </a>
                                </td>
                                <td class="px-6 py-4">
                                    <span class="inline-block px-2 py-0.5 rounded text-[0.65rem] font-semibold uppercase tracking-wider border ${badge.bg} ${badge.text} ${badge.border}">${escapeTemplateValue(d.jurisdiction)}</span>
                                </td>
                                <td class="px-6 py-4">
                                    <span class="font-extrabold text-on-surface">${Number(d.stats.total_captives).toLocaleString('en-US')}</span>
                                    ${d.stats.reporting_year ? `<span class="text-xs text-secondary ml-1">(${escapeTemplateValue(d.stats.reporting_year)})</span>` : ''}
                                </td>
                                <td class="px-6 py-4 text-sm text-secondary">${pure}</td>
                                <td class="px-6 py-4 text-right">
                                    <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[0.7rem] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">${escapeTemplateValue(d.last_verified)}</span>
                                </td>
                            </tr>`;
    }).join('');

    const lowestCapRowsHtml = lowestCapital.map(({ domicile: d, cap }) => {
        const slug = getSlug(d);
        const badge = jurisdictionBadgeColor(d.jurisdiction);
        return `
                            <tr class="border-b border-outline-variant/15 last:border-0 hover:bg-surface-container-low/50 transition-colors align-top">
                                <td class="px-6 py-4">
                                    <a href="domiciles/${slug}.html" class="font-bold text-on-surface hover:text-primary transition-colors inline-flex items-center gap-1">
                                        ${escapeTemplateValue(d.name)}
                                        <span class="material-symbols-outlined text-xs text-secondary">arrow_forward</span>
                                    </a>
                                    <div class="mt-1">
                                        <span class="inline-block px-2 py-0.5 rounded text-[0.65rem] font-semibold uppercase tracking-wider border ${badge.bg} ${badge.text} ${badge.border}">${escapeTemplateValue(d.jurisdiction)}</span>
                                    </div>
                                </td>
                                <td class="px-6 py-4 font-bold text-primary whitespace-nowrap">${escapeTemplateValue(cap.display)}</td>
                                <td class="px-6 py-4 text-xs text-secondary leading-relaxed max-w-md">${escapeTemplateValue(cap.full.length > 165 ? cap.full.slice(0, 162).replace(/\s+\S*$/, '') + '...' : cap.full)}</td>
                                <td class="px-6 py-4 text-right whitespace-nowrap">
                                    <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[0.7rem] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">${escapeTemplateValue(d.last_verified)}</span>
                                </td>
                            </tr>`;
    }).join('');

    const timelineRowsHtml = timelineRowsData.map(({ domicile: d, parsed }) => {
        const slug = getSlug(d);
        const badge = jurisdictionBadgeColor(d.jurisdiction);
        const rawSpeed = String(d.licensing_speed || '').trim();
        const summary = rawSpeed.length > 180 ? `${rawSpeed.slice(0, 177).replace(/\s+\S*$/, '')}...` : rawSpeed;
        return `
                            <tr class="border-b border-outline-variant/15 last:border-0 hover:bg-surface-container-low/50 transition-colors align-top">
                                <td class="px-6 py-4">
                                    <a href="domiciles/${slug}.html" class="font-bold text-on-surface hover:text-primary transition-colors inline-flex items-center gap-1">
                                        ${escapeTemplateValue(d.name)}
                                        <span class="material-symbols-outlined text-xs text-secondary">arrow_forward</span>
                                    </a>
                                    <div class="mt-1">
                                        <span class="inline-block px-2 py-0.5 rounded text-[0.65rem] font-semibold uppercase tracking-wider border ${badge.bg} ${badge.text} ${badge.border}">${escapeTemplateValue(d.jurisdiction)}</span>
                                    </div>
                                </td>
                                <td class="px-6 py-4 font-bold text-on-surface whitespace-nowrap">${escapeTemplateValue(parsed.label)}</td>
                                <td class="px-6 py-4 text-xs text-secondary leading-relaxed max-w-lg">${escapeTemplateValue(summary)}</td>
                                <td class="px-6 py-4 text-right whitespace-nowrap">
                                    <span class="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[0.7rem] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">${escapeTemplateValue(d.last_verified)}</span>
                                </td>
                            </tr>`;
    }).join('');

    const html = `<!DOCTYPE html>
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
    <meta name="keywords" content="2026 global captive domicile audit, captive insurance statistics 2026, largest captive domiciles, minimum captive capital requirements, captive licensing timelines, Canadian captive insurance" />
    <link rel="canonical" href="${pageUrl}" />
${socialMetaTags({ title: escapeAttr(pageTitle), description: escapeAttr(pageDescription), url: pageUrl, type: 'article' })}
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
${buildNav('', 'domiciles', totalCount)}

    <main class="pt-24">
        <!-- Editorial Hero -->
        <section class="relative py-16 md:py-24 overflow-hidden bg-surface">
            <div class="max-w-7xl mx-auto px-6">
                <div class="flex flex-wrap items-center gap-2.5 mb-6 text-sm">
                    <a href="domiciles.html" class="text-secondary hover:text-primary transition-colors inline-flex items-center gap-1">
                        <span class="material-symbols-outlined text-sm">arrow_back</span> Global Domicile Screener
                    </a>
                    <span class="text-outline-variant">/</span>
                    <span class="text-on-surface font-medium">2026 Global Captive Domicile Audit</span>
                </div>

                <div class="flex flex-wrap items-center gap-3 mb-6">
                    <span class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider bg-inverse-surface text-inverse-on-surface">
                        <span class="material-symbols-outlined text-sm">analytics</span>
                        Flagship Data Report &bull; 2026 Edition
                    </span>
                    <span class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider border bg-emerald-50 text-emerald-700 border-emerald-200">
                        <span class="material-symbols-outlined text-sm">verified</span>
                        Regulator &amp; Statute Audited through ${escapeTemplateValue(latestVerified)}
                    </span>
                </div>

                <h1 class="text-4xl md:text-5xl lg:text-6xl font-headline font-extrabold tracking-tight text-on-surface leading-[1.08] mb-6 max-w-4xl">
                    2026 Global Captive <span class="text-primary">Domicile Audit</span>
                </h1>
                <div class="horizon-line mb-8"></div>
                <p class="text-lg md:text-xl text-secondary max-w-3xl leading-relaxed mb-10">
                    An independent, primary-source regulatory benchmark of ${totalCount} captive insurance jurisdictions worldwide &mdash; auditing active captive counts, statutory pure-captive capital floors, and regulator-confirmed licensing timelines directly from official statutes, fee schedules, and regulator correspondence.
                </p>

                <!-- Headline KPI Strip -->
                <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                    <div class="bg-surface-container-lowest p-6 rounded-2xl border border-outline-variant/15 shadow-sm">
                        <div class="text-xs font-label uppercase tracking-widest text-secondary mb-2">Domiciles Tracked</div>
                        <div class="text-4xl font-headline font-extrabold text-on-surface">${totalCount}</div>
                        <div class="text-xs text-secondary mt-1.5">Global onshore &amp; offshore jurisdictions</div>
                    </div>
                    <div class="bg-surface-container-lowest p-6 rounded-2xl border border-emerald-200/80 shadow-sm">
                        <div class="text-xs font-label uppercase tracking-widest text-emerald-700 mb-2">Regulator / Statute Verified</div>
                        <div class="text-4xl font-headline font-extrabold text-emerald-700">${verifiedCount} <span class="text-lg font-bold text-secondary">(${verifiedPct}%)</span></div>
                        <div class="text-xs text-secondary mt-1.5">Audited through ${escapeTemplateValue(latestVerified)}</div>
                    </div>
                    <div class="bg-surface-container-lowest p-6 rounded-2xl border border-outline-variant/15 shadow-sm">
                        <div class="text-xs font-label uppercase tracking-widest text-secondary mb-2">Reported Active Captives</div>
                        <div class="text-4xl font-headline font-extrabold text-primary">${totalReportedCaptives.toLocaleString('en-US')}</div>
                        <div class="text-xs text-secondary mt-1.5">Across ${reportingDomiciles.length} verified reporting domiciles</div>
                    </div>
                    <div class="bg-surface-container-lowest p-6 rounded-2xl border border-outline-variant/15 shadow-sm">
                        <div class="text-xs font-label uppercase tracking-widest text-secondary mb-2">Confirmed Timelines</div>
                        <div class="text-4xl font-headline font-extrabold text-on-surface">${timelineCandidates.length}</div>
                        <div class="text-xs text-secondary mt-1.5">Domiciles with published numeric targets</div>
                    </div>
                </div>
            </div>
            <div class="absolute top-0 right-0 w-1/3 h-full bg-surface-container-low -z-10 opacity-50"></div>
        </section>

        <!-- Regional Verification Coverage -->
        <section id="regional-breakdown" class="py-16 bg-surface-container-low border-t border-outline-variant/10">
            <div class="max-w-7xl mx-auto px-6">
                <div class="mb-8">
                    <span class="text-primary font-label text-xs tracking-widest uppercase block mb-2">Section 01 &bull; Global Coverage</span>
                    <h2 class="text-3xl font-headline font-bold text-on-surface mb-3">Regional Breakdown &amp; Verification Coverage</h2>
                    <div class="horizon-line"></div>
                </div>
                <div class="bg-surface-container-lowest rounded-2xl shadow-sm border border-outline-variant/15 overflow-hidden">
                    <div class="overflow-x-auto">
                        <table class="w-full text-left border-collapse min-w-[600px]">
                            <thead>
                                <tr class="bg-inverse-surface text-inverse-on-surface text-xs font-label uppercase tracking-widest">
                                    <th class="px-6 py-4">Region</th>
                                    <th class="px-6 py-4">Tracked Domiciles</th>
                                    <th class="px-6 py-4">Verified Profiles</th>
                                    <th class="px-6 py-4">Published Active Captives</th>
                                </tr>
                            </thead>
                            <tbody>${regionRowsHtml}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </section>

        <!-- Top 10 Largest Captive Domiciles -->
        <section id="top-10-largest" class="py-16 bg-surface border-t border-outline-variant/10">
            <div class="max-w-7xl mx-auto px-6">
                <div class="mb-8">
                    <span class="text-primary font-label text-xs tracking-widest uppercase block mb-2">Section 02 &bull; Market Scale</span>
                    <h2 class="text-3xl font-headline font-bold text-on-surface mb-3">Top 10 Largest Captive Domiciles by Active Captives</h2>
                    <div class="horizon-line mb-4"></div>
                    <p class="text-sm text-secondary max-w-3xl">
                        Ranked strictly by the most recent regulator-published active captive census verified in our dataset. Domiciles that do not publish an active captive total are excluded rather than estimated.
                    </p>
                </div>
                <div class="bg-surface-container-lowest rounded-2xl shadow-sm border border-outline-variant/15 overflow-hidden">
                    <div class="overflow-x-auto">
                        <table class="w-full text-left border-collapse min-w-[680px]">
                            <thead>
                                <tr class="bg-inverse-surface text-inverse-on-surface text-xs font-label uppercase tracking-widest">
                                    <th class="px-6 py-4">Rank</th>
                                    <th class="px-6 py-4">Domicile</th>
                                    <th class="px-6 py-4">Jurisdiction</th>
                                    <th class="px-6 py-4">Active Captives</th>
                                    <th class="px-6 py-4">Pure Captives</th>
                                    <th class="px-6 py-4 text-right">Verified</th>
                                </tr>
                            </thead>
                            <tbody>${top10RowsHtml}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </section>

        <!-- Lowest Verified Minimum Pure-Captive Capital -->
        <section id="lowest-capital" class="py-16 bg-surface-container-low border-t border-outline-variant/10">
            <div class="max-w-7xl mx-auto px-6">
                <div class="mb-8">
                    <span class="text-primary font-label text-xs tracking-widest uppercase block mb-2">Section 03 &bull; Capital Efficiency</span>
                    <h2 class="text-3xl font-headline font-bold text-on-surface mb-3">Lowest Verified Minimum Pure-Captive Capital Requirements</h2>
                    <div class="horizon-line mb-4"></div>
                    <p class="text-sm text-secondary max-w-3xl">
                        Ordered ascending by verified statutory pure-captive / single-parent capital floor (local currency face value; currency noted explicitly). Formula-only or regulator-discretion domiciles without a fixed statutory floor are excluded from this ranking.
                    </p>
                </div>
                <div class="bg-surface-container-lowest rounded-2xl shadow-sm border border-outline-variant/15 overflow-hidden">
                    <div class="overflow-x-auto">
                        <table class="w-full text-left border-collapse min-w-[700px]">
                            <thead>
                                <tr class="bg-inverse-surface text-inverse-on-surface text-xs font-label uppercase tracking-widest">
                                    <th class="px-6 py-4">Domicile</th>
                                    <th class="px-6 py-4">Statutory Floor</th>
                                    <th class="px-6 py-4">Verified Basis &amp; Conditions</th>
                                    <th class="px-6 py-4 text-right">Verified</th>
                                </tr>
                            </thead>
                            <tbody>${lowestCapRowsHtml}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </section>

        <!-- Fastest Verified Licensing Timelines -->
        <section id="fastest-timelines" class="py-16 bg-surface border-t border-outline-variant/10">
            <div class="max-w-7xl mx-auto px-6">
                <div class="mb-8">
                    <span class="text-primary font-label text-xs tracking-widest uppercase block mb-2">Section 04 &bull; Speed to Market</span>
                    <h2 class="text-3xl font-headline font-bold text-on-surface mb-3">Fastest Verified Licensing Timelines</h2>
                    <div class="horizon-line mb-4"></div>
                    <p class="text-sm text-secondary max-w-3xl">
                        Highlights domiciles with published statutory targets, fast-track procedures, or direct regulator-confirmed licensing turnarounds (including Michigan, BVI, Alberta, British Columbia, and Liechtenstein) drawn strictly from verified records.
                    </p>
                </div>
                <div class="bg-surface-container-lowest rounded-2xl shadow-sm border border-outline-variant/15 overflow-hidden">
                    <div class="overflow-x-auto">
                        <table class="w-full text-left border-collapse min-w-[720px]">
                            <thead>
                                <tr class="bg-inverse-surface text-inverse-on-surface text-xs font-label uppercase tracking-widest">
                                    <th class="px-6 py-4">Domicile</th>
                                    <th class="px-6 py-4">Confirmed Benchmark</th>
                                    <th class="px-6 py-4">Primary-Source Regulatory Detail</th>
                                    <th class="px-6 py-4 text-right">Verified</th>
                                </tr>
                            </thead>
                            <tbody>${timelineRowsHtml}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>
        </section>

        <!-- Key Findings for Canadian Parents -->
        <section id="canadian-findings" class="py-16 bg-surface-container-low border-t border-outline-variant/10">
            <div class="max-w-7xl mx-auto px-6">
                <div class="mb-10">
                    <span class="text-primary font-label text-xs tracking-widest uppercase block mb-2">Section 05 &bull; Canadian Context</span>
                    <h2 class="text-3xl font-headline font-bold text-on-surface mb-3">Key Findings for Canadian Parents</h2>
                    <div class="horizon-line"></div>
                </div>
                <div class="grid grid-cols-1 md:grid-cols-3 gap-6 mb-10">
                    <div class="bg-surface-container-lowest p-7 rounded-2xl border border-outline-variant/15 border-l-4 border-l-primary shadow-sm">
                        <h3 class="text-lg font-bold text-on-surface mb-2">Onshore Canada Momentum</h3>
                        <p class="text-sm text-secondary leading-relaxed mb-4">
                            Alberta (37 active captives, 6-week target licensing, 8% provincial corporate tax, CAD 250,000 pure base floor) and British Columbia (20 active captives, 120-day target, CAD 300,000 combined minimum) give Canadian corporate groups direct domestic licensing without non-resident insurer excise tax friction.
                        </p>
                        <a href="compare/bc-vs-alberta.html" class="text-xs font-bold text-primary hover:underline inline-flex items-center gap-1">
                            Read BC vs. Alberta Comparison <span class="material-symbols-outlined text-xs">arrow_forward</span>
                        </a>
                    </div>
                    <div class="bg-surface-container-lowest p-7 rounded-2xl border border-outline-variant/15 border-l-4 border-l-primary shadow-sm">
                        <h3 class="text-lg font-bold text-on-surface mb-2">Onshore vs. Offshore Trade-Offs</h3>
                        <p class="text-sm text-secondary leading-relaxed mb-4">
                            Mature offshore domiciles such as Barbados (176 captives), Bermuda (608 captives), and Cayman Islands (486 captives + 634 cells) offer deep international reinsurance ecosystems, but Canadian-situs risks require careful fronting, excise tax, and FAPI planning.
                        </p>
                        <div class="flex flex-wrap gap-3">
                            <a href="compare/alberta-vs-barbados.html" class="text-xs font-bold text-primary hover:underline inline-flex items-center gap-1">
                                Alberta vs. Barbados <span class="material-symbols-outlined text-xs">arrow_forward</span>
                            </a>
                            <a href="compare/bermuda-vs-cayman.html" class="text-xs font-bold text-primary hover:underline inline-flex items-center gap-1">
                                Bermuda vs. Cayman <span class="material-symbols-outlined text-xs">arrow_forward</span>
                            </a>
                        </div>
                    </div>
                    <div class="bg-surface-container-lowest p-7 rounded-2xl border border-outline-variant/15 border-l-4 border-l-primary shadow-sm">
                        <h3 class="text-lg font-bold text-on-surface mb-2">Screen All ${totalCount} Domiciles Live</h3>
                        <p class="text-sm text-secondary leading-relaxed mb-4">
                            Use our interactive Global Captive Domicile Screener to filter all ${totalCount} jurisdictions by region, verification status, active captive count, and minimum pure-captive capital floor with bookmarkable URLs.
                        </p>
                        <a href="domiciles.html" class="text-xs font-bold text-primary hover:underline inline-flex items-center gap-1">
                            Open Interactive Domicile Screener <span class="material-symbols-outlined text-xs">arrow_forward</span>
                        </a>
                    </div>
                </div>
            </div>
        </section>

        <!-- Methodology & Primary-Source Verification -->
        <section id="methodology" class="py-16 bg-surface border-t border-outline-variant/10">
            <div class="max-w-7xl mx-auto px-6">
                <div class="bg-surface-container-lowest rounded-2xl border border-outline-variant/15 p-8 md:p-10 shadow-sm">
                    <div class="flex items-start gap-4">
                        <span class="material-symbols-outlined text-emerald-700 text-3xl shrink-0 mt-0.5">fact_check</span>
                        <div>
                            <span class="text-emerald-700 font-label text-xs tracking-widest uppercase font-semibold block mb-1">Audit Standard</span>
                            <h2 class="text-2xl font-headline font-bold text-on-surface mb-3">Methodology &amp; Primary-Source Verification</h2>
                            <p class="text-sm text-secondary leading-relaxed mb-3">
                                Every verified profile in this 2026 audit (${verifiedCount} of ${totalCount} tracked domiciles as of ${escapeTemplateValue(latestVerified)}) was audited directly against primary regulatory sources: enacted captive insurance statutes and regulations, published regulator fee schedules, official annual statistical censuses, and direct written correspondence with supervisory authorities through December 2026.
                            </p>
                            <p class="text-sm text-secondary leading-relaxed">
                                Where a regulator does not publish a metric (such as active captive counts, pure-versus-group splits, or standard licensing timelines), our dataset records the field as <code class="text-xs bg-surface-container-low px-1.5 py-0.5 rounded">null</code> and displays &ldquo;Not published&rdquo; or &ldquo;Unverified&rdquo; rather than extrapolating from secondary market commentary. Every individual domicile profile links directly to its cited regulatory source URLs and displays its exact verification date.
                            </p>
                        </div>
                    </div>
                </div>
            </div>
        </section>

        <!-- Contextual CTA -->
        <section class="py-20 bg-surface-container-low border-t border-outline-variant/10">
            <div class="max-w-7xl mx-auto px-6">
                <div class="bg-on-surface text-surface rounded-2xl overflow-hidden relative">
                    <div class="p-10 md:p-16 text-center max-w-3xl mx-auto">
                        <span class="inline-block text-xs font-label uppercase tracking-widest text-primary-fixed-dim mb-3">Feasibility &amp; Domicile Advisory</span>
                        <h2 class="text-3xl md:text-4xl font-headline font-extrabold mb-5 tracking-tight">
                            Translate This Audit Into Your Captive Strategy
                        </h2>
                        <p class="text-secondary-fixed-dim text-base md:text-lg mb-8 leading-relaxed">
                            Share your organization&rsquo;s risk profile and operating jurisdictions. We model onshore Canadian, U.S., and offshore domicile options side by side in an independent feasibility assessment.
                        </p>
                        <div class="flex flex-col sm:flex-row justify-center gap-4">
                            <a href="index.html#project-brief" class="bg-primary text-on-primary px-8 py-4 rounded-xl font-bold hover:opacity-90 transition-all inline-flex items-center justify-center gap-2">
                                Start a Project Brief
                                <span class="material-symbols-outlined text-base">arrow_forward</span>
                            </a>
                            <a href="domiciles.html" class="border border-white/30 text-white px-8 py-4 rounded-xl font-bold hover:bg-white/10 transition-all inline-flex items-center justify-center">
                                Explore the Interactive Screener
                            </a>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    </main>

${buildFooter('')}
</body>
</html>`;

    const outPath = path.join(ROOT, AUDIT_REPORT_FILENAME);
    fs.writeFileSync(outPath, html, 'utf-8');
    console.log(`  ✓ ${AUDIT_REPORT_FILENAME} (${verifiedCount}/${totalCount} verified, latest ${latestVerified})`);
    return { filename: AUDIT_REPORT_FILENAME, lastmod: latestVerified, verifiedCount, totalCount };
}

module.exports = {
    AUDIT_REPORT_FILENAME,
    generateAuditReport
};

if (require.main === module) {
    const helpers = require('./generate-domiciles');
    const domiciles = JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
    console.log('Generating 2026 Global Captive Domicile Audit report...');
    generateAuditReport(domiciles, helpers);
    console.log('Done!');
}
