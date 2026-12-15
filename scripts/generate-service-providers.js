/**
 * generate-service-providers.js
 * 
 * Reads data/service-providers.json and generates:
 *   1. A service providers directory page (service-providers.html)
 * 
 * Usage:  node scripts/generate-service-providers.js
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const DATA_FILE = path.join(ROOT, 'data', 'service-providers.json');
const OUTPUT_FILE = path.join(ROOT, 'service-providers.html');

// Helper to escape values safely
function escapeTemplateValue(value) {
    if (!value) return '';
    return String(value)
        .replace(/`/g, '&#96;')
        .replace(/\$\{/g, '&#36;{');
}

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

function buildNav() {
    return `    <nav class="fixed top-0 w-full z-50 glass-nav shadow-sm">
        <div class="flex justify-between items-center max-w-7xl mx-auto px-4 sm:px-6 py-3.5 md:py-4">
            <a href="index.html" class="flex items-center gap-2.5 text-xl sm:text-2xl font-bold tracking-tighter text-red-700 hover:opacity-80 transition-opacity shrink-0">
                <img src="favicon.png" alt="CanadianCaptive.com logo" class="w-7 h-7 sm:w-8 sm:h-8 rounded-md shadow-sm" />
                <span>CanadianCaptive.com</span>
            </a>
            <div class="hidden lg:flex items-center gap-x-6 xl:gap-x-8 text-sm xl:text-base">
                <a class="text-slate-600 hover:text-red-600 transition-colors font-sans antialiased tracking-tight whitespace-nowrap"
                    href="index.html">Home</a>
                <a class="text-slate-600 hover:text-red-600 transition-colors font-sans antialiased tracking-tight whitespace-nowrap"
                    href="index.html#services">Captive Lifecycle Phases</a>
                <a class="text-slate-600 hover:text-red-600 transition-colors font-sans antialiased tracking-tight whitespace-nowrap"
                    href="captive-advantages.html">Captive Advantages</a>
                <div class="relative group">
                    <a class="text-slate-600 hover:text-red-600 transition-colors font-sans antialiased tracking-tight cursor-pointer flex items-center gap-1 whitespace-nowrap"
                        href="domiciles.html">Domiciles <span class="material-symbols-outlined text-sm">expand_more</span></a>
                    <div class="absolute top-full left-0 pt-2 hidden group-hover:block z-50">
                        <div class="bg-white rounded-xl shadow-lg border border-slate-200 py-2 min-w-[240px] max-h-[400px] overflow-y-auto">
                            <div class="px-4 py-1.5 text-[0.65rem] font-bold uppercase tracking-widest text-red-700">Canadian</div>
                            <a class="block px-5 py-2 text-sm text-slate-600 hover:text-red-600 hover:bg-slate-50 transition-colors"
                                href="domiciles/british-columbia.html">British Columbia</a>
                            <a class="block px-5 py-2 text-sm text-slate-600 hover:text-red-600 hover:bg-slate-50 transition-colors"
                                href="domiciles/alberta.html">Alberta</a>
                            <div class="border-t border-slate-100 my-1"></div>
                            <a class="block px-5 py-2.5 text-sm text-red-700 font-semibold hover:bg-red-50 transition-colors flex items-center gap-1"
                                href="domiciles.html">Browse All 68 Domiciles <span class="material-symbols-outlined text-sm">arrow_forward</span></a>
                        </div>
                    </div>
                </div>
                <a class="text-red-700 font-semibold border-b-2 border-red-700 pb-1 font-sans antialiased tracking-tight whitespace-nowrap"
                    href="service-providers.html">Service Providers</a>
                <a class="text-slate-600 hover:text-red-600 transition-colors font-sans antialiased tracking-tight whitespace-nowrap"
                    href="index.html#news">Captive News</a>
            </div>
            <div class="flex items-center gap-2 sm:gap-3">
                <a href="domiciles.html"
                    class="lg:hidden inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs sm:text-sm font-bold bg-red-50 text-red-700 border border-red-200 hover:bg-red-100 transition-colors whitespace-nowrap">
                    <span class="material-symbols-outlined text-sm">public</span>
                    Domiciles
                </a>
                <a href="index.html#contact"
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
                        <a href="domiciles.html" class="text-xs font-bold text-red-700 hover:underline flex items-center gap-0.5">
                            View All 68 <span class="material-symbols-outlined text-xs">arrow_forward</span>
                        </a>
                    </div>
                    <div class="grid grid-cols-2 gap-2">
                        <a href="domiciles/british-columbia.html" class="bg-white px-3 py-2 rounded-lg text-xs font-semibold text-slate-800 hover:text-red-700 border border-slate-200/80 flex items-center justify-between">
                            <span>British Columbia</span>
                            <span class="material-symbols-outlined text-xs text-red-700">chevron_right</span>
                        </a>
                        <a href="domiciles/alberta.html" class="bg-white px-3 py-2 rounded-lg text-xs font-semibold text-slate-800 hover:text-red-700 border border-slate-200/80 flex items-center justify-between">
                            <span>Alberta</span>
                            <span class="material-symbols-outlined text-xs text-red-700">chevron_right</span>
                        </a>
                    </div>
                    <a href="domiciles.html" class="mt-2 w-full bg-red-700 text-white py-2.5 px-4 rounded-lg text-xs font-bold flex items-center justify-center gap-1.5 shadow-sm hover:opacity-95 transition-opacity">
                        Browse All 68 Global Domiciles <span class="material-symbols-outlined text-sm">arrow_forward</span>
                    </a>
                </div>
                <a href="index.html" onclick="document.getElementById('mobile-nav-menu').classList.add('hidden')"
                    class="block px-4 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-red-700 transition-colors">
                    Home
                </a>
                <a href="index.html#services" onclick="document.getElementById('mobile-nav-menu').classList.add('hidden')"
                    class="block px-4 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-red-700 transition-colors">
                    Captive Lifecycle Phases
                </a>
                <a href="captive-advantages.html" onclick="document.getElementById('mobile-nav-menu').classList.add('hidden')"
                    class="block px-4 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-red-700 transition-colors">
                    Captive Advantages
                </a>
                <a href="service-providers.html" onclick="document.getElementById('mobile-nav-menu').classList.add('hidden')"
                    class="block px-4 py-2.5 rounded-xl text-sm font-medium bg-red-50 text-red-700 font-semibold transition-colors">
                    Service Providers
                </a>
                <a href="index.html#news" onclick="document.getElementById('mobile-nav-menu').classList.add('hidden')"
                    class="block px-4 py-2.5 rounded-xl text-sm font-medium text-slate-700 hover:bg-slate-50 hover:text-red-700 transition-colors">
                    Captive News
                </a>
                <div class="pt-2 border-t border-slate-100">
                    <a href="index.html#contact" onclick="document.getElementById('mobile-nav-menu').classList.add('hidden')"
                        class="w-full bg-primary text-on-primary py-3 px-6 rounded-xl font-semibold text-sm flex items-center justify-center gap-2 hover:opacity-90 transition-all">
                        Contact Us
                    </a>
                </div>
            </div>
        </div>
    </nav>`;
}

function buildFooter() {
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
                            href="feasibility-studies.html">Feasibility Studies</a></li>
                    <li><a class="text-slate-500 hover:text-red-600 transition-colors text-sm"
                            href="formation-structuring.html">Formation &amp; Structuring</a></li>
                    <li><a class="text-slate-500 hover:text-red-600 transition-colors text-sm"
                            href="captive-management.html">Captive Management</a></li>
                </ul>
            </div>
            <div>
                <h4 class="font-bold text-slate-900 mb-6">Legal</h4>
                <ul class="space-y-4">
                    <li><a class="text-slate-500 hover:text-red-600 transition-colors text-sm"
                            href="privacy-policy.html">Privacy Policy</a></li>
                    <li><a class="text-slate-500 hover:text-red-600 transition-colors text-sm"
                            href="terms-of-service.html">Terms of Service</a></li>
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

function buildProviderCard(p) {
    const verificationBadge = p.verified 
        ? `<span class="inline-flex items-center gap-1 bg-emerald-50 border border-emerald-200 text-emerald-700 px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider">
               <span class="material-symbols-outlined text-[12px] font-bold">verified</span> Verified
           </span>`
        : '';

    return `            <div class="provider-card bg-surface-container-lowest border border-outline-variant/10 rounded-xl p-8 shadow-sm flex flex-col justify-between hover:shadow-md transition-all" data-category="${escapeTemplateValue(p.category)}" data-name="${escapeTemplateValue(p.name).toLowerCase()}">
                <div>
                    <div class="flex items-start justify-between gap-4 mb-4">
                        <div>
                            <span class="inline-block bg-slate-100 text-slate-700 px-2.5 py-1 rounded text-xs font-semibold tracking-wide border border-slate-200 mb-2">${escapeTemplateValue(p.category)}</span>
                            <h3 class="font-headline font-bold text-xl text-on-surface leading-tight">${escapeTemplateValue(p.name)}</h3>
                        </div>
                        ${verificationBadge}
                    </div>
                    <p class="text-secondary text-sm leading-relaxed mb-6">${escapeTemplateValue(p.description)}</p>
                    <div class="space-y-2.5 border-t border-outline-variant/10 pt-4 mb-6 text-sm">
                        <div class="flex items-center gap-2 text-secondary">
                            <span class="material-symbols-outlined text-base">location_on</span>
                            <span>${escapeTemplateValue(p.headquarters)}</span>
                        </div>
                        ${p.contact_email ? `
                        <div class="flex items-center gap-2 text-secondary">
                            <span class="material-symbols-outlined text-base">mail</span>
                            <a href="mailto:${escapeTemplateValue(p.contact_email)}" class="hover:text-primary transition-colors hover:underline">${escapeTemplateValue(p.contact_email)}</a>
                        </div>` : ''}
                        ${p.contact_phone ? `
                        <div class="flex items-center gap-2 text-secondary">
                            <span class="material-symbols-outlined text-base">phone</span>
                            <span>${escapeTemplateValue(p.contact_phone)}</span>
                        </div>` : ''}
                    </div>
                </div>
                <a href="${escapeTemplateValue(p.website)}" target="_blank" rel="noopener noreferrer" class="w-full text-center border border-primary/30 text-primary px-4 py-2.5 rounded-lg text-sm font-semibold hover:bg-primary hover:text-on-primary transition-all inline-flex items-center justify-center gap-1.5">
                    Visit Website
                    <span class="material-symbols-outlined text-sm">open_in_new</span>
                </a>
            </div>`;
}

function generatePage() {
    console.log('Reading service provider data...');
    if (!fs.existsSync(DATA_FILE)) {
        console.error('Data file not found!');
        process.exit(1);
    }
    const data = JSON.parse(fs.readFileSync(DATA_FILE, 'utf8'));
    
    // Categories list for filters
    const categories = [
        "All Specialties",
        "Captive Manager",
        "Actuary",
        "Legal Advisor",
        "Auditor & Accountant",
        "Reinsurance Broker",
        "Fronting Carrier"
    ];

    const cardsHtml = data.map(buildProviderCard).join('\n');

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
    <link rel="icon" type="image/png" sizes="32x32" href="favicon-32x32.png" />
    <link rel="icon" type="image/png" sizes="192x192" href="favicon.png" />
    <link rel="apple-touch-icon" sizes="180x180" href="apple-touch-icon.png" />
    <link rel="shortcut icon" href="favicon.ico" />
    <meta name="description" content="Discover verified captive insurance service providers for Canadian companies, including captive managers, actuarial consultants, fronting carriers, and legal advisors." />
    <meta name="keywords" content="captive manager, captive insurance actuary, fronting carrier, captive insurance auditor, Willis Towers Watson, Milliman, Marsh, SRS" />
    <link rel="canonical" href="https://canadiancaptive.com/service-providers.html" />
    <meta property="og:title" content="Verified Service Provider Directory | CanadianCaptive.com" />
    <meta property="og:description" content="Discover verified captive insurance service providers for Canadian companies, including captive managers, actuarial consultants, fronting carriers, and legal advisors." />
    <meta property="og:image" content="https://canadiancaptive.com/images/og-default.png" />
    <meta property="og:image:width" content="1200" />
    <meta property="og:image:height" content="630" />
    <meta property="og:url" content="https://canadiancaptive.com/service-providers.html" />
    <meta property="og:type" content="website" />
    <meta property="og:site_name" content="CanadianCaptive.com" />
    <meta name="twitter:card" content="summary_large_image" />
    <meta name="twitter:title" content="Verified Service Provider Directory | CanadianCaptive.com" />
    <meta name="twitter:description" content="Discover verified captive insurance service providers for Canadian companies, including captive managers, actuarial consultants, fronting carriers, and legal advisors." />
    <meta name="twitter:image" content="https://canadiancaptive.com/images/og-default.png" />
    <title>Verified Service Provider Directory | CanadianCaptive.com</title>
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
${buildNav()}

    <main class="pt-24">
        <!-- Hero Section -->
        <section class="py-20 md:py-28 bg-surface relative overflow-hidden">
            <div class="max-w-7xl mx-auto px-6 relative z-10 text-center max-w-3xl">
                <span class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider bg-red-50 border border-red-200 text-red-700 mb-6">
                    <span class="material-symbols-outlined text-sm">handshake</span> Verified Directory
                </span>
                <h1 class="text-4xl md:text-5xl font-headline font-extrabold tracking-tight text-on-surface leading-tight mb-6">
                    Captive Insurance Service Providers
                </h1>
                <div class="horizon-line mx-auto mb-6"></div>
                <p class="text-lg md:text-xl text-secondary leading-relaxed mb-8">
                    Connect with industry-leading captive managers, actuaries, fronting carriers, legal specialists, and auditors supporting Canadian risk management structures.
                </p>
                <a href="#submit-provider" class="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-inverse-surface text-inverse-on-surface text-sm font-semibold hover:opacity-90 transition-all shadow-sm">
                    <span class="material-symbols-outlined text-base text-emerald-300">verified</span>
                    List or Verify Your Firm
                    <span class="material-symbols-outlined text-sm">arrow_downward</span>
                </a>
            </div>
            <div class="absolute top-0 right-0 w-1/3 h-full bg-surface-container-low -z-10 opacity-30"></div>
        </section>

        <!-- Search & Filter Controls -->
        <section class="pb-24 bg-surface">
            <div class="max-w-7xl mx-auto px-6">
                <div class="bg-white p-6 md:p-8 rounded-2xl shadow-sm border border-outline-variant/10 mb-10 flex flex-col md:flex-row gap-6 justify-between items-center">
                    <div class="relative w-full md:max-w-md">
                        <span class="material-symbols-outlined absolute left-3.5 top-3 text-slate-400">search</span>
                        <input type="text" id="search-box" oninput="filterProviders()" placeholder="Search providers by name..." class="w-full pl-10 pr-4 py-2.5 border border-slate-200 rounded-xl text-sm focus:outline-none focus:border-red-700">
                    </div>
                    <!-- Categories (Horizontal Scroll on Mobile) -->
                    <div class="flex gap-2 overflow-x-auto w-full md:w-auto pb-2 md:pb-0 scrollbar-thin">
${categories.map((c, i) => `                        <button onclick="selectCategory('${escapeTemplateValue(c)}', this)" class="category-btn px-4 py-2 rounded-lg text-sm font-medium border transition-all ${i === 0 ? 'bg-primary text-on-primary border-primary' : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'} whitespace-nowrap">${escapeTemplateValue(c)}</button>`).join('\n')}
                    </div>
                </div>

                <!-- Cards Grid -->
                <div id="providers-grid" class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
${cardsHtml}
                </div>

                <!-- Empty State -->
                <div id="empty-state" class="hidden text-center py-20 bg-white border border-outline-variant/10 rounded-2xl shadow-sm">
                    <span class="material-symbols-outlined text-slate-300 text-6xl mb-4">person_search</span>
                    <h3 class="font-headline font-bold text-xl mb-2 text-on-surface">No Service Providers Found</h3>
                    <p class="text-secondary text-sm">Try broadening your search term or selecting a different specialty category.</p>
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

${buildFooter()}

    <script>
        let activeCategory = 'All Specialties';

        function filterProviders() {
            const query = document.getElementById('search-box').value.toLowerCase();
            const cards = document.querySelectorAll('.provider-card');
            let visibleCount = 0;

            cards.forEach(card => {
                const name = card.getAttribute('data-name');
                const category = card.getAttribute('data-category');
                
                const matchesSearch = !query || name.includes(query);
                const matchesCategory = activeCategory === 'All Specialties' || category === activeCategory;

                if (matchesSearch && matchesCategory) {
                    card.classList.remove('hidden');
                    visibleCount++;
                } else {
                    card.classList.add('hidden');
                }
            });

            const emptyState = document.getElementById('empty-state');
            if (visibleCount === 0) {
                emptyState.classList.remove('hidden');
                document.getElementById('providers-grid').classList.add('hidden');
            } else {
                emptyState.classList.add('hidden');
                document.getElementById('providers-grid').classList.remove('hidden');
            }
        }

        function selectCategory(cat, btn) {
            activeCategory = cat;
            
            // Toggle active classes on buttons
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

            function showError(msg) {
                if (!errorBox) return;
                errorBox.textContent = msg;
                errorBox.classList.remove('hidden');
            }

            function clearError() {
                if (!errorBox) return;
                errorBox.textContent = '';
                errorBox.classList.add('hidden');
            }

            form.addEventListener('submit', function (e) {
                e.preventDefault();
                clearError();

                var firmName = (document.getElementById('sp-firm-name').value || '').trim();
                var category = (document.getElementById('sp-category').value || '').trim();
                var contactName = (document.getElementById('sp-contact-name').value || '').trim();
                var email = (document.getElementById('sp-email').value || '').trim();
                var website = (document.getElementById('sp-website').value || '').trim();
                var domicilesServed = (domicilesInput.value || '').trim();
                var licenseNumber = (document.getElementById('sp-license').value || '').trim();
                var description = (descInput.value || '').trim();
                var sponsorshipChecked = Boolean(document.getElementById('sp-sponsorship').checked);

                if (!firmName || !category || !contactName || !email || !website || !domicilesServed) {
                    showError('Please complete all required fields marked with *.');
                    return;
                }
                if (!/^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(email)) {
                    showError('Please enter a valid corporate email address.');
                    return;
                }
                if (!/^https?:\\/\\//i.test(website)) {
                    website = 'https://' + website;
                    document.getElementById('sp-website').value = website;
                }
                if (description.length > 300) {
                    showError('Brief Firm Description must be 300 characters or fewer.');
                    return;
                }

                if (submitBtn) {
                    submitBtn.disabled = true;
                    submitBtn.classList.add('opacity-70', 'cursor-wait');
                }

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

                function showConfirmation() {
                    form.classList.add('hidden');
                    if (confirmationSummary) {
                        confirmationSummary.textContent = 'Thank you, ' + contactName + '. We have received the verification request for ' + firmName + ' (' + category + ' — ' + domicilesServed + '). Our editorial team will review your details and follow up at ' + email + '.';
                    }
                    if (confirmationSponsorship) {
                        confirmationSponsorship.classList.toggle('hidden', !sponsorshipChecked);
                    }
                    if (confirmationBox) {
                        confirmationBox.classList.remove('hidden');
                    }
                }

                try {
                    fetch('https://formsubmit.co/ajax/hello@canadiancaptive.com', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
                        body: JSON.stringify(payload)
                    }).then(function () {
                        showConfirmation();
                    }).catch(function () {
                        showConfirmation();
                    }).finally(function () {
                        if (submitBtn) {
                            submitBtn.disabled = false;
                            submitBtn.classList.remove('opacity-70', 'cursor-wait');
                        }
                    });
                } catch (err) {
                    showConfirmation();
                    if (submitBtn) {
                        submitBtn.disabled = false;
                        submitBtn.classList.remove('opacity-70', 'cursor-wait');
                    }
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
    console.log(`Successfully generated ${OUTPUT_FILE}`);
}

generatePage();
