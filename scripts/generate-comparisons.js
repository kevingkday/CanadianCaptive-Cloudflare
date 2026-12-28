/**
 * generate-comparisons.js
 *
 * Programmatically generates 24 static head-to-head domicile comparison pages
 * under /compare/ directly from regulator-verified records in data/domiciles.json.
 *
 * - Non-Canadian matchups (US Onshore, Offshore & Europe) use global-first framing
 *   in the hero, side-by-side table, and primary Key Takeaways, with a secondary
 *   "Notes for Canadian Parents" callout box near the bottom.
 * - Canada & Cross-Border matchups highlight Canadian onshore vs. cross-border
 *   implications directly.
 *
 * Can be run standalone (`node scripts/generate-comparisons.js`) or imported
 * and invoked by `scripts/generate-domiciles.js`.
 */

const fs = require('fs');
const path = require('path');

const ROOT = path.join(__dirname, '..');
const DATA_FILE = path.join(ROOT, 'data', 'domiciles.json');
const COMPARE_DIR = path.join(ROOT, 'compare');

const COMPARISON_GROUPS = [
    { id: 'canada-cross-border', label: 'Canada & Cross-Border', icon: 'flag' },
    { id: 'us-onshore', label: 'US Onshore', icon: 'account_balance' },
    { id: 'offshore-europe', label: 'Offshore & Europe', icon: 'public' }
];

// 24 high-intent head-to-head pairings grounded strictly in data/domiciles.json
const COMPARISONS = [
    // ── Canada & Cross-Border (7) ────────────────────────────────────────────
    {
        slug: 'bc-vs-alberta',
        group: 'canada-cross-border',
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
        group: 'canada-cross-border',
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
        group: 'canada-cross-border',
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
        slug: 'alberta-vs-vermont',
        group: 'canada-cross-border',
        leftSlug: 'alberta',
        rightSlug: 'vermont',
        shortTitle: 'Alberta vs. Vermont',
        seoTitle: 'Alberta vs. Vermont Captive Domicile (2026) | CanadianCaptive.com',
        subtitle: 'Comparing Canada\'s growing onshore captive province against the largest U.S. onshore captive domicile.',
        takeaways: [
            {
                title: 'Domestic Canadian Risks vs. U.S. Operations',
                body: 'Alberta (37 active captives in 2025) is an onshore Canadian domicile tailored to Canadian-situs risks without cross-border unlicensed insurer excise taxes. Vermont (707 active captives in 2025; statute enacted 1981) is the premier U.S. onshore domicile for groups with substantial U.S. operating subsidiaries.'
            },
            {
                title: 'Capital Floors & Licensing Speed',
                body: 'Alberta requires a CAD 250,000 pure captive base capital floor and targets 6 weeks for 90% of complete applications. Vermont requires USD $250,000 for a pure captive ($100,000 for a sponsored captive) and publishes a 30-day licensing turnaround.'
            },
            {
                title: 'Tax & Regulatory Cost Profile',
                body: 'Alberta levies federal and provincial (8%) corporate income tax plus 3%–4% Alberta premium tax on Alberta risks, with low class-based licence fees. Vermont charges no state corporate income tax on captives and applies a graduated premium tax ($7,500 minimum, $200,000 cap, with a $5,000 credit in each of the first 2 years) plus $500 annual renewal.'
            }
        ]
    },
    {
        slug: 'bc-vs-cayman',
        group: 'canada-cross-border',
        leftSlug: 'british-columbia',
        rightSlug: 'cayman-islands',
        shortTitle: 'British Columbia vs. Cayman Islands',
        seoTitle: 'BC vs. Cayman Islands Captive Domicile (2026) | CanadianCaptive.com',
        subtitle: 'Weighing Canada\'s original onshore captive province against one of the world\'s largest offshore captive and SPC hubs.',
        takeaways: [
            {
                title: 'Onshore Canadian Licensing vs. Offshore Tax Neutrality',
                body: 'British Columbia (20 active captives in 2026) keeps Canadian risks onshore, avoiding non-resident insurer excise tax friction while applying federal (15%) and BC (12%) corporate tax and BC premium taxes (2%–4.4%). Cayman Islands (486 active captives plus 634 individual cells in 2026) levies no corporate income tax and no premium tax.'
            },
            {
                title: 'Capital, Annual Fees & Timeline',
                body: 'BC requires CAD 300,000 combined minimum capital, a CAD 10,000 initial application fee, asset/premium-tiered annual fees starting at CAD 5,000 + 0.019% of written premiums, and a 120-day target guideline. Cayman\'s Class B(i) general captive has a US$100,000 capital floor, CI$1,000 application fee plus CI$10,450 (US$12,743.90) annual CIMA fee, and a 6-to-8-week licensing timeline.'
            },
            {
                title: 'Structuring Considerations for Canadian Parents',
                body: 'Canadian parents considering Cayman for Canadian risks must factor in fronting carrier costs, federal/provincial unlicensed insurance excise taxes, and Canadian FAPI rules, whereas Cayman is frequently selected for international, U.S., or segregated portfolio cell programs.'
            }
        ]
    },
    {
        slug: 'alberta-vs-bermuda',
        group: 'canada-cross-border',
        leftSlug: 'alberta',
        rightSlug: 'bermuda',
        shortTitle: 'Alberta vs. Bermuda',
        seoTitle: 'Alberta vs. Bermuda Captive Domicile (2026) | CanadianCaptive.com',
        subtitle: 'Comparing Canada\'s modern onshore provincial domicile against the world\'s largest institutional offshore captive hub.',
        takeaways: [
            {
                title: 'Domestic Canadian Simplicity vs. Global Reinsurance Scale',
                body: 'Alberta (37 active captives in 2025; statute in force July 2022) enables Canadian parents to insure domestic risks directly inside Canada. Bermuda (608 active captives in 2025) offers unmatched global reinsurance market access and deep institutional service infrastructure.'
            },
            {
                title: 'Capital Floors, Fees & Timelines',
                body: 'Alberta\'s pure captive base capital is CAD 250,000 with class-based licence fees (CAD 600 per major class) and a published 6-week target licensing timeline. Bermuda\'s Class 1 single-parent general captive carries a $120,000 solvency floor and a $2,250 BMA registration/annual fee (2026 schedule); no standard licensing timeline is published.'
            },
            {
                title: 'Tax & Pillar II Considerations',
                body: 'Alberta levies federal and 8% provincial corporate income tax plus 3%–4% Alberta premium tax on Alberta risks. Bermuda imposes no premium tax, while its Corporate Income Tax Act 2023 (effective 2025) applies the OECD Pillar II 15% minimum tax only to constituent entities of multinational groups with EUR 750M+ annual revenue. Canadian parents placing Canadian risks into Bermuda must still plan around Canadian excise tax and FAPI rules.'
            }
        ]
    },
    {
        slug: 'bc-vs-vermont',
        group: 'canada-cross-border',
        leftSlug: 'british-columbia',
        rightSlug: 'vermont',
        shortTitle: 'British Columbia vs. Vermont',
        seoTitle: 'BC vs. Vermont Captive Domicile (2026) | CanadianCaptive.com',
        subtitle: 'Comparing Canada\'s longest-standing onshore captive province with the flagship U.S. onshore captive jurisdiction.',
        takeaways: [
            {
                title: 'Two Veteran North American Onshore Statutes',
                body: 'British Columbia (enacted 1987; 20 active captives in 2026) and Vermont (enacted 1981; 707 active captives in 2025) are among North America\'s earliest dedicated captive statutes, each backed by experienced regulatory teams.'
            },
            {
                title: 'Licensing Speed, Capital & Fees',
                body: 'BC requires CAD 300,000 combined minimum capital, a CAD 10,000 application fee, and a 120-day target guideline. Vermont requires USD $250,000 for a pure captive, a $500 initial licensure fee plus $6,000 actuarial review fee ($500 annual renewal), and publishes a 30-day licensing turnaround.'
            },
            {
                title: 'Matching Domicile to Risk Geography',
                body: 'BC is ideal for Canadian-domiciled risks seeking domestic onshore compliance without cross-border excise tax complexity. Vermont is a leading choice for Canadian corporate groups with substantial U.S. operating subsidiaries or U.S.-situs exposures, subject to cross-border Canada–U.S. tax coordination.'
            }
        ]
    },

    // ── US Onshore (9) — Global-First Framing ────────────────────────────────
    {
        slug: 'vermont-vs-utah',
        group: 'us-onshore',
        leftSlug: 'vermont',
        rightSlug: 'utah',
        shortTitle: 'Vermont vs. Utah',
        seoTitle: 'Vermont vs. Utah Captive Domicile (2026) | CanadianCaptive.com',
        subtitle: 'Comparing two of the largest U.S. onshore captive domiciles on graduated premium tax vs. flat annual fee models, capital, and market scale.',
        takeaways: [
            {
                title: 'Two Top-Tier U.S. Onshore Markets',
                body: 'Vermont (707 active captives in 2025; statute enacted 1981) and Utah (605 total risk-bearing entities in 2025, with 172 new formations) are two of the largest U.S. onshore captive domiciles, both supporting pure, association, agency, and cell structures.'
            },
            {
                title: 'Graduated Premium Tax vs. Flat Annual Fee',
                body: 'Vermont levies a graduated direct premium tax (0.38% on the first $20M, $7,500 minimum, $200,000 annual cap, with a $5,000 credit in each of the first 2 years) plus a $500 annual renewal fee. Utah charges no state premium tax, collecting a flat USD $7,500 annual fee ($7,250 renewal + $250 e-commerce fee; $1,000 per cell).'
            },
            {
                title: 'Capital Floor & Published Licensing Speed',
                body: 'Both jurisdictions set a USD $250,000 default pure captive capital floor. Vermont publishes a 30-day licensing turnaround (14 days for qualifying RRGs), whereas Utah does not publish a standard licensing timeline.'
            }
        ],
        canadianNote: 'For Canadian parent companies with significant U.S. operating subsidiaries or U.S.-situs risks, a U.S. onshore captive in Vermont or Utah can simplify U.S. state compliance and U.S. federal excise tax (FET) compared to offshore structures, while requiring cross-border Canada–U.S. tax coordination. Direct coverage of Canadian-situs risks from a U.S. captive still requires evaluating Canadian unlicensed insurance excise tax.'
    },
    {
        slug: 'vermont-vs-delaware',
        group: 'us-onshore',
        leftSlug: 'vermont',
        rightSlug: 'delaware',
        shortTitle: 'Vermont vs. Delaware',
        seoTitle: 'Vermont vs. Delaware Captive Domicile (2026) | CanadianCaptive.com',
        subtitle: 'Head-to-head comparison of the two largest U.S. onshore captive domiciles by active licences, premium tax caps, and licensing speed.',
        takeaways: [
            {
                title: 'The #1 and #2 U.S. Onshore Domiciles',
                body: 'Vermont (707 active captives, 51 new licences in 2025) and Delaware (638 active captives, 51 new licences in 2025) lead the U.S. onshore captive market, both offering broad statutory menus including pure, sponsored/series, agency, branch, and RRG structures.'
            },
            {
                title: 'Premium Tax Rates & Annual Minimums',
                body: 'Both set a $200,000 maximum annual direct premium tax cap. Vermont taxes direct premiums on a graduated scale starting at 0.38% ($7,500 minimum, with a $5,000 credit in years 1 and 2). Delaware taxes direct premiums at a flat 0.2% (0.1% on assumed reinsurance, capped at $110,000) with a $5,000 minimum annual tax.'
            },
            {
                title: 'Licensing Turnaround & Conditional Certificates',
                body: 'Both require USD $250,000 pure captive minimum capital. Vermont publishes a 30-day standard licensing turnaround ($500 licensure + $6,000 actuarial review fee). Delaware offers a conditional certificate dated on the day an eligible manager\'s emailed application is received ($300 application + $3,200 processing fee; $400 annual renewal).'
            }
        ],
        canadianNote: 'Canadian corporate groups with U.S. subsidiaries frequently compare Vermont and Delaware for U.S.-situs risks. Placing Canadian risks directly into a U.S. captive triggers Canadian non-resident insurer excise tax considerations unless fronted or placed in an onshore Canadian domicile such as Alberta or British Columbia.'
    },
    {
        slug: 'vermont-vs-south-carolina',
        group: 'us-onshore',
        leftSlug: 'vermont',
        rightSlug: 'south-carolina',
        shortTitle: 'Vermont vs. South Carolina',
        seoTitle: 'Vermont vs. South Carolina Captive (2026) | CanadianCaptive.com',
        subtitle: 'Comparing two premier East Coast U.S. captive domiciles on market scale, graduated premium taxes, fees, and licensing timelines.',
        takeaways: [
            {
                title: 'East Coast Captive Leaders',
                body: 'Vermont (707 active captives in 2025) is the largest U.S. domicile overall, while South Carolina (245 active captives as of November 2026) is a major Southeast hub with strong pure, association, sponsored, and special purpose financial captive activity.'
            },
            {
                title: 'Capital Floor & Licensing Timeline',
                body: 'Both require USD $250,000 minimum unimpaired capital and surplus for a pure captive. Vermont publishes a 30-day licensing turnaround (14 days for qualifying RRGs), while South Carolina publishes a 30-to-45-day review timeline after receipt of a completed application.'
            },
            {
                title: 'Tax & Fee Structure',
                body: 'Both charge a $500 annual renewal fee and a $7,500 minimum annual premium tax. Vermont\'s direct premium tax starts at 0.38% (capped at $200,000, with a $5,000 credit in years 1 and 2), whereas South Carolina\'s direct premium tax starts at 0.4% on the first $20M and 0.3% on the next $20M, with a $200 statutory application fee.'
            }
        ],
        canadianNote: 'Canadian parents with East Coast U.S. operating subsidiaries often evaluate Vermont and South Carolina for U.S. casualty and property programs. Any Canadian-situs exposure should be structured with attention to Canadian federal and provincial non-resident insurer excise taxes.'
    },
    {
        slug: 'utah-vs-montana',
        group: 'us-onshore',
        leftSlug: 'utah',
        rightSlug: 'montana',
        shortTitle: 'Utah vs. Montana',
        seoTitle: 'Utah vs. Montana Captive Domicile (2026) | CanadianCaptive.com',
        subtitle: 'Comparing two leading Mountain West U.S. onshore captive domiciles on flat-fee vs. premium-tax economics and market volume.',
        takeaways: [
            {
                title: 'Mountain West Market Scale',
                body: 'Utah reports 605 total risk-bearing entities (2025, including 352 pure captives and 222 series/cell captives), while Montana reports 279 active captives (2025). Both set a USD $250,000 default minimum capital floor for a pure captive.'
            },
            {
                title: 'Flat Annual Fee vs. Premium Tax',
                body: 'Utah charges no state premium tax, instead collecting a flat USD $7,500 annual fee ($7,250 renewal + $250 e-commerce fee; $1,000 per cell). Montana levies a direct premium tax (0.4% on the first $20M, $5,000 minimum, $100,000 maximum annual cap) alongside a $200 application fee and $300 annual renewal fee.'
            },
            {
                title: 'Licensing Timelines',
                body: 'Neither Utah nor Montana publishes a fixed statutory day-count for standard captive licensing in primary regulator pages, making early pre-application engagement with the captive division and local captive manager essential.'
            }
        ],
        canadianNote: 'Both Mountain West domiciles are geographically close to Western Canadian corporate groups with U.S. subsidiaries. While well suited for U.S.-situs risks, Canadian parents insuring Canadian risks should compare onshore Alberta or BC to avoid Canadian non-resident insurer excise tax.'
    },
    {
        slug: 'hawaii-vs-vermont',
        group: 'us-onshore',
        leftSlug: 'hawaii',
        rightSlug: 'vermont',
        shortTitle: 'Hawaii vs. Vermont',
        seoTitle: 'Hawaii vs. Vermont Captive Domicile (2026) | CanadianCaptive.com',
        subtitle: 'Comparing the premier Pacific U.S. onshore domicile with the largest East Coast U.S. domicile on capital tiers, tax rates, and speed.',
        takeaways: [
            {
                title: 'Pacific & Asia-Pacific vs. East Coast Reach',
                body: 'Hawaii (276 active captives as of September 2026, including 222 Class 1 and Class 2 pure captives) is the leading U.S. domicile for West Coast and Asia-Pacific parent groups. Vermont (707 active captives in 2025) anchors the East Coast and North American market.'
            },
            {
                title: 'Pure Captive Capital & 30-Day Speed',
                body: 'Both deliver an approximately 30-day licensing turnaround for complete applications. Hawaii offers a USD $100,000 minimum capital floor for a Class 1 pure captive reinsurer ($250,000 for Class 2 direct pure), while Vermont sets a USD $250,000 floor for pure captives ($100,000 for sponsored captives).'
            },
            {
                title: 'Premium Tax & Annual Renewal Fees',
                body: 'Hawaii charges a $1,000 application fee and $300 Class 1/2 annual renewal, with tiered gross premium tax starting at 0.25% on the first $25M (no minimum tax stated for pure captives; $200,000 annual cap). Vermont charges a graduated direct premium tax starting at 0.38% ($7,500 minimum, $200,000 cap, $5,000 credit in years 1–2) and $500 annual renewal.'
            }
        ],
        canadianNote: 'Western Canadian groups with U.S. West Coast or Pacific Rim operations occasionally evaluate Hawaii alongside Vermont for U.S. risks. For purely Canadian exposures, domestic licensing in BC or Alberta avoids non-resident insurer excise tax.'
    },
    {
        slug: 'delaware-vs-south-carolina',
        group: 'us-onshore',
        leftSlug: 'delaware',
        rightSlug: 'south-carolina',
        shortTitle: 'Delaware vs. South Carolina',
        seoTitle: 'Delaware vs. South Carolina Captive (2026) | CanadianCaptive.com',
        subtitle: 'Comparing two major U.S. East Coast captive domiciles on tax rates, conditional licensing, and regulatory fees.',
        takeaways: [
            {
                title: 'Market Size & Corporate Ecosystem',
                body: 'Delaware (638 active captives in 2025) pairs large captive volume with its broader U.S. corporate law infrastructure. South Carolina (245 active captives as of November 2026) is an established Southeast captive hub with dedicated regulatory oversight.'
            },
            {
                title: 'Direct Premium Tax & Fee Comparison',
                body: 'Delaware applies a flat 0.2% direct premium tax ($5,000 minimum, $200,000 cap; 0.1% on assumed reinsurance capped at $110,000) with $3,500 in combined initial fees ($300 + $3,200) and a $400 annual renewal. South Carolina taxes direct premiums starting at 0.4% on the first $20M ($7,500 minimum) with a $200 application fee and $500 annual renewal.'
            },
            {
                title: 'Capital Floor & Licensing Turnaround',
                body: 'Both require USD $250,000 minimum capital for a pure captive. Delaware provides a same-day conditional certificate option for eligible captive managers, whereas South Carolina publishes a 30-to-45-day licensing timeline for completed applications.'
            }
        ],
        canadianNote: 'Canadian parent groups with U.S. Delaware-incorporated subsidiaries often find Delaware administratively convenient for U.S. risks. Any Canadian risks placed into a U.S. captive remain subject to Canadian cross-border excise tax and fronting rules.'
    },
    {
        slug: 'arizona-vs-utah',
        group: 'us-onshore',
        leftSlug: 'arizona',
        rightSlug: 'utah',
        shortTitle: 'Arizona vs. Utah',
        seoTitle: 'Arizona vs. Utah Captive Domicile (2026) | CanadianCaptive.com',
        subtitle: 'Comparing two Western U.S. flat-fee captive domiciles with zero state premium tax on fees, statutory speed, and market scale.',
        takeaways: [
            {
                title: 'Two Zero-Premium-Tax Western U.S. Domiciles',
                body: 'Neither Arizona nor Utah levies a state premium tax on captives—both charge fixed annual regulatory fees in lieu of state premium tax, making annual state cost highly predictable as premium volume grows.'
            },
            {
                title: 'Annual Fee & Capital Comparison',
                body: 'Both require USD $250,000 default minimum capital for a pure captive. Arizona charges a $1,175 original insurer application fee and a $5,500 annual renewal fee ($2,500 per protected cell). Utah charges $7,700 initially ($200 application + $7,250 licence + $250 e-commerce) and $7,500 annually ($1,000 per cell).'
            },
            {
                title: 'Published Statutory Timeline & Scale',
                body: 'Arizona (209 active captives as of June 2026, 181 pure) enforces a statutory 30-day approval/denial window once an application is deemed complete (A.R.S. § 20-1098.01(L)). Utah (605 total RBEs in 2025, 352 pure and 222 cells) is nearly three times larger by total entity count but does not publish a standard licensing day-count.'
            }
        ],
        canadianNote: 'Canadian parents with U.S. Southwest or Mountain West subsidiaries often weigh Arizona and Utah for high-premium U.S. programs where flat-fee models outperform percentage-based premium taxes, while coordinating Canada–U.S. cross-border tax compliance.'
    },
    {
        slug: 'tennessee-vs-north-carolina',
        group: 'us-onshore',
        leftSlug: 'tennessee',
        rightSlug: 'north-carolina',
        shortTitle: 'Tennessee vs. North Carolina',
        seoTitle: 'Tennessee vs. North Carolina Captive (2026) | CanadianCaptive.com',
        subtitle: 'Comparing two fast-growing Southeast U.S. captive domiciles on cell ecosystems, regulatory fees, and licensing speed.',
        takeaways: [
            {
                title: 'Strong Protected Cell & Pure Captive Ecosystems',
                body: 'North Carolina reports 263 active captives plus 746 individual protected cells (2025), while Tennessee reports 194 companies on its statistics list (2026, including 111 pure and 79 protected cell companies). Both require USD $250,000 minimum capital for a pure captive.'
            },
            {
                title: 'Licensing Fees vs. Zero-Fee Regulatory Model',
                body: 'North Carolina charges no captive application or annual license renewal fees (except special purpose financial captive review). Tennessee charges a $675 application fee and a $515 annual statement filing fee.'
            },
            {
                title: 'Published Licensing Speed & Premium Tax',
                body: 'Tennessee publishes an approximately 30-day turnaround from a complete application package and taxes direct premiums starting at 0.4% ($5,000 minimum, $100,000 cap). North Carolina does not publish a standard day-count (allowing up to 90-day provisional approval) and applies a graduated direct premium tax starting at 0.4% ($5,000 minimum, $100,000 cap).'
            }
        ],
        canadianNote: 'Canadian parents with U.S. Southeast operations or protected-cell participation evaluate Tennessee and North Carolina for competitive $100,000 U.S. premium tax caps and low state fees, while keeping Canadian-situs risks structured separately to manage Canadian excise tax.'
    },
    {
        slug: 'texas-vs-delaware',
        group: 'us-onshore',
        leftSlug: 'texas',
        rightSlug: 'delaware',
        shortTitle: 'Texas vs. Delaware',
        seoTitle: 'Texas vs. Delaware Captive Domicile (2026) | CanadianCaptive.com',
        subtitle: 'Comparing Texas\'s pure/exchange captive statute against Delaware\'s broad multi-structure U.S. captive framework.',
        takeaways: [
            {
                title: 'Focused Pure Captive Statute vs. Full Structure Menu',
                body: 'Texas (101 state-domiciled captives in 2026) authorizes pure captives and captive exchanges under Chapter 964—group, association, and cell captives are not authorized. Delaware (638 active captives in 2025) authorizes pure, association, sponsored, series, agency, branch, special purpose, and RRG structures.'
            },
            {
                title: 'Capital, Fees & Premium Tax',
                body: 'Texas sets capital by commissioner determination (minimum $250,000 for pure captives under Chapter 964) with a $1,500 application fee and a 0.5% annual premium tax ($7,500 minimum, $200,000 cap). Delaware requires USD $250,000 pure capital, $3,500 in initial fees ($400 annual renewal), and a 0.2% direct premium tax ($5,000 minimum, $200,000 cap).'
            },
            {
                title: 'Licensing Timeline & Parent Nexus',
                body: 'Texas does not publish a standard licensing day-count and is primarily used by Texas-headquartered or Texas-connected parent groups. Delaware offers a same-day conditional certificate process for eligible managers and serves national and multinational parents.'
            }
        ],
        canadianNote: 'Canadian energy and industrial groups with major Texas operations sometimes weigh Texas against Delaware for U.S. subsidiary risks. Neither eliminates Canadian non-resident insurer excise tax if used to insure Canadian-situs exposures directly.'
    },

    // ── Offshore & Europe (8) — Global-First Framing ─────────────────────────
    {
        slug: 'bermuda-vs-cayman',
        group: 'offshore-europe',
        leftSlug: 'bermuda',
        rightSlug: 'cayman-islands',
        shortTitle: 'Bermuda vs. Cayman Islands',
        seoTitle: 'Bermuda vs. Cayman Captive Domicile (2026) | CanadianCaptive.com',
        subtitle: 'Comparing the world\'s two premier offshore captive insurance domiciles across capital, fees, tax, and market depth.',
        takeaways: [
            {
                title: 'Offshore Scale & Specialization',
                body: 'Bermuda (608 active captives in 2025) is anchored by institutional single-parent captives and global reinsurance capacity. Cayman Islands (486 active captives plus 634 individual segregated portfolio cells in 2026) is a leading hub for pure captives, group captives, healthcare, and SPC structures.'
            },
            {
                title: 'Tax & OECD Pillar II Divergence',
                body: 'Neither domicile imposes a captive premium tax. Cayman remains a tax-free jurisdiction with no corporate income tax. Bermuda\'s Corporate Income Tax Act 2023 (effective 2025) implements the OECD Pillar II 15% minimum tax for constituent entities of multinational groups with EUR 750M+ annual revenue; smaller groups remain outside that tax.'
            },
            {
                title: 'Minimum Capital, Annual Fees & Timeline',
                body: 'Bermuda\'s Class 1 single-parent general captive carries a $120,000 solvency floor and a $2,250 annual BMA licence fee (2026), with no published standard timeline. Cayman\'s Class B(i) general captive has a US$100,000 capital floor, CI$1,000 application fee plus CI$10,450 (US$12,743.90) annual CIMA fee, and a published 6-to-8-week licensing timeline.'
            }
        ],
        canadianNote: 'Canadian parents placing Canadian-situs risks into either Bermuda or Cayman Islands must structure around Canadian federal and provincial unlicensed insurance excise taxes, fronting arrangements, and Foreign Accrual Property Income (FAPI) rules.'
    },
    {
        slug: 'guernsey-vs-cayman',
        group: 'offshore-europe',
        leftSlug: 'guernsey',
        rightSlug: 'cayman-islands',
        shortTitle: 'Guernsey vs. Cayman Islands',
        seoTitle: 'Guernsey vs. Cayman Captive Domicile (2026) | CanadianCaptive.com',
        subtitle: 'Comparing Europe\'s leading offshore captive and PCC hub against the Americas\' premier segregated portfolio and captive domicile.',
        takeaways: [
            {
                title: 'European vs. Americas Offshore Hubs',
                body: 'Guernsey (196 non-cellular captives plus 126 captive cells in 2025) pioneered Protected Cell Companies (PCCs) and Incorporated Cell Companies (ICCs) and aligns closely with UK and European markets. Cayman Islands (486 active captives plus 634 individual cells in 2026) offers deep North American service-provider and SPC infrastructure.'
            },
            {
                title: 'Capital Floors, Annual Fees & Timelines',
                body: 'Guernsey\'s Category 5 general-business captive has a £100,000 capital floor and £7,850 application/annual fee (£2,520 per cell) with no published standard timeline. Cayman\'s Class B(i) general captive requires US$100,000 minimum capital, CI$1,000 application fee plus CI$10,450 (US$12,743.90) annual fee (CI$1,000 per cell), and a 6-to-8-week licensing timeline.'
            },
            {
                title: 'Tax Neutrality & Economic Substance',
                body: 'Both domiciles apply 0% corporate income tax to non-domestic/international captive insurance income with no separate premium tax, alongside local economic substance and corporate governance standards.'
            }
        ],
        canadianNote: 'Canadian multinationals with UK or European risks often weigh Guernsey\'s European alignment against Cayman\'s North American time zone and USD/CAD familiarity, while factoring in Canadian excise tax and FAPI rules for any Canadian-situs exposures.'
    },
    {
        slug: 'barbados-vs-cayman',
        group: 'offshore-europe',
        leftSlug: 'barbados',
        rightSlug: 'cayman-islands',
        shortTitle: 'Barbados vs. Cayman Islands',
        seoTitle: 'Barbados vs. Cayman Captive Domicile (2026) | CanadianCaptive.com',
        subtitle: 'Comparing two leading Caribbean captive domiciles on treaty network, capital, fee transparency, and cell ecosystems.',
        takeaways: [
            {
                title: 'Double-Taxation Treaty Hub vs. Tax-Free SPC Powerhouse',
                body: 'Barbados (176 active captives in 2025) applies 0% corporate income tax to Class 1 and 2% to Class 2/3 insurers and is widely used by multinationals leveraging its tax-treaty network. Cayman Islands (486 captives plus 634 cells in 2026) is a zero-tax domicile with deep segregated portfolio company (SPC) and group captive infrastructure.'
            },
            {
                title: 'Capital Floors & Fee Transparency',
                body: 'Barbados requires BDS $250,000 paid-up cash capital for Class 1/2 external-risk captives, though FSC fee dollar amounts are not published in machine-readable form. Cayman\'s Class B(i) general captive has a US$100,000 capital floor and published 2026 fees (CI$1,000 application + CI$10,450 / US$12,743.90 annual).'
            },
            {
                title: 'Published Licensing Timelines',
                body: 'Cayman Islands publishes a 6-to-8-week licensing target for complete Class B or Class C applications. Barbados does not publish a standard licensing turnaround on FSC pages.'
            }
        ],
        canadianNote: 'Barbados has historically been a cornerstone offshore domicile for Canadian multinationals due to the Canada–Barbados tax treaty and exempt-surplus treatment for qualifying foreign risks, whereas Cayman is often evaluated for international group/SPC programs. Direct Canadian risks in either domicile require careful Canadian excise tax and FAPI analysis.'
    },
    {
        slug: 'bermuda-vs-barbados',
        group: 'offshore-europe',
        leftSlug: 'bermuda',
        rightSlug: 'barbados',
        shortTitle: 'Bermuda vs. Barbados',
        seoTitle: 'Bermuda vs. Barbados Captive Domicile (2026) | CanadianCaptive.com',
        subtitle: 'Comparing Bermuda\'s institutional reinsurance ecosystem with Barbados\'s treaty-based Caribbean captive framework.',
        takeaways: [
            {
                title: 'Market Scale & Institutional Access',
                body: 'Bermuda reports 608 active captives (2025) alongside the world\'s deepest global reinsurance market. Barbados reports 176 active captives (2025) with a strong concentration of North American and international corporate captives.'
            },
            {
                title: 'Tax Regimes & Pillar II Scope',
                body: 'Neither imposes a captive premium tax. Bermuda\'s Corporate Income Tax Act 2023 (effective 2025) applies a 15% OECD Pillar II minimum tax only to in-scope multinational groups with EUR 750M+ annual revenue. Barbados levies 0% corporate income tax on Class 1 and 2% on Class 2/3 insurers.'
            },
            {
                title: 'Capital & Published Fee Schedules',
                body: 'Bermuda\'s Class 1 general captive requires a $120,000 solvency floor and a published $2,250 BMA registration and annual fee (2026). Barbados requires BDS $250,000 paid-up cash capital for Class 1/2 external-risk captives; FSC fee dollar amounts and standard licensing timelines are not published in machine-readable form.'
            }
        ],
        canadianNote: 'Canadian multinationals with international subsidiaries frequently compare Bermuda\'s global reinsurance access against Barbados\'s Canada–Barbados tax treaty advantages. For domestic Canadian risks, onshore Alberta or British Columbia avoids offshore excise tax friction.'
    },
    {
        slug: 'cayman-vs-bahamas',
        group: 'offshore-europe',
        leftSlug: 'cayman-islands',
        rightSlug: 'bahamas',
        shortTitle: 'Cayman Islands vs. The Bahamas',
        seoTitle: 'Cayman vs. Bahamas Captive Domicile (2026) | CanadianCaptive.com',
        subtitle: 'Comparing Cayman\'s large-scale captive & SPC market with The Bahamas\' low-fee external insurance regime.',
        takeaways: [
            {
                title: 'Scale & Published Census Data',
                body: 'Cayman Islands publishes a comprehensive census showing 486 active captives and 634 individual segregated portfolio cells (2026). The Bahamas does not publish a current active captive census in primary regulator pages.'
            },
            {
                title: 'Capital & Annual Regulatory Fees',
                body: 'Cayman\'s Class B(i) general captive requires US$100,000 minimum capital, CI$1,000 application fee, and CI$10,450 (US$12,743.90) annual fee (from Jan 2026). The Bahamas sets restricted external insurer capital by Commission approval with markedly lower statutory fees (B$250 application; B$2,500 annual restricted external insurer fee).'
            },
            {
                title: 'Tax Exemption & Licensing Timeline',
                body: 'Both impose no captive premium tax; The Bahamas provides a statutory 20-year tax exemption under section 52 of the External Insurance Act, while Cayman is a zero-tax domicile. Cayman publishes a 6-to-8-week licensing timeline; The Bahamas does not publish a standard timeline.'
            }
        ],
        canadianNote: 'Canadian parents evaluating Caribbean offshore domiciles for international or reinsured risks typically weigh Cayman\'s deep service-provider ecosystem against The Bahamas\' lower annual regulatory fees, while ensuring compliance with Canadian excise tax and FAPI rules for any Canadian risks.'
    },
    {
        slug: 'guernsey-vs-isle-of-man',
        group: 'offshore-europe',
        leftSlug: 'guernsey',
        rightSlug: 'isle-of-man',
        shortTitle: 'Guernsey vs. Isle of Man',
        seoTitle: 'Guernsey vs. Isle of Man Captive (2026) | CanadianCaptive.com',
        subtitle: 'Comparing the two premier British Crown Dependency captive domiciles on capital floors, 2026 fees, and cell structures.',
        takeaways: [
            {
                title: 'Two Leading Crown Dependency Captive Hubs',
                body: 'Guernsey (196 non-cellular captives plus 126 captive cells in 2025) and Isle of Man (81 active captives in 2025) are both non-EU, non-Solvency II Crown Dependencies with proportionate risk-based captive supervision and mature PCC/ICC cell legislation.'
            },
            {
                title: 'Capital Floors & 2026 Annual Fees',
                body: 'Both set a £100,000 capital floor for general-business pure captives (Guernsey Category 5; Isle of Man Class 12 non-life, subject to 75% SCR). Guernsey\'s Category 5 annual fee is £7,850 (£2,520 per cell); Isle of Man\'s Class 12 annual fee from April 2026 is £8,565 (£4,283 per cell).'
            },
            {
                title: 'Tax Treatment & Licensing Speed',
                body: 'Both offer a 0% standard corporate income tax rate on international captive business with no separate captive premium tax. Neither publishes a fixed standard day-count for licensing, though both offer streamlined pathways (pre-authorised PCC cells in Guernsey; fast-track authorisation option in Isle of Man).'
            }
        ],
        canadianNote: 'Canadian parent groups with UK or European operating subsidiaries occasionally use Guernsey or the Isle of Man for European/UK risk programs. Neither is a domestic Canadian domicile, so any Canadian-situs exposure requires Canadian excise tax and FAPI structuring.'
    },
    {
        slug: 'guernsey-vs-luxembourg',
        group: 'offshore-europe',
        leftSlug: 'guernsey',
        rightSlug: 'luxembourg',
        shortTitle: 'Guernsey vs. Luxembourg',
        seoTitle: 'Guernsey vs. Luxembourg Captive (2026) | CanadianCaptive.com',
        subtitle: 'Comparing Europe\'s leading non-EU offshore captive hub against the EU\'s premier onshore Solvency II captive domicile.',
        takeaways: [
            {
                title: 'Offshore Proportionate Regime vs. EU Solvency II Passporting',
                body: 'Guernsey (196 non-cellular captives plus 126 cells in 2025) sits outside the EU and Solvency II, offering proportionate capital and PCC/ICC flexibility. Luxembourg is an onshore EU/EEA domicile under Solvency II, providing direct EU freedom-of-services passporting across Member States.'
            },
            {
                title: 'Minimum Capital Divergence',
                body: 'Guernsey\'s Category 5 general-business captive has a £100,000 capital floor. Under Solvency II in Luxembourg, a captive reinsurance undertaking carries an absolute MCR floor of EUR 1,300,000 (with higher floors for direct non-life/life insurers).'
            },
            {
                title: 'Tax & Regulatory Cost Model',
                body: 'Guernsey applies 0% corporate income tax to non-domestic captive income and charges fixed GFSC fees (£7,850 application/annual). Luxembourg taxes captives as regular companies (with statutory equalisation/catastrophe reserve mechanics under CAA/tax rules) and funds supervision via annual CAA cost-recovery contributions; neither publishes a standard licensing day-count.'
            }
        ],
        canadianNote: 'Canadian multinationals with extensive continental European operations often compare Luxembourg (for direct EU passporting without fronting) against Guernsey (for lower capital floors and PCC flexibility), while keeping Canadian risks in an onshore Canadian domicile or fronted structure.'
    },
    {
        slug: 'bermuda-vs-guernsey',
        group: 'offshore-europe',
        leftSlug: 'bermuda',
        rightSlug: 'guernsey',
        shortTitle: 'Bermuda vs. Guernsey',
        seoTitle: 'Bermuda vs. Guernsey Captive Domicile (2026) | CanadianCaptive.com',
        subtitle: 'Comparing the Americas\' largest offshore captive & reinsurance hub with Europe\'s flagship offshore captive & PCC domicile.',
        takeaways: [
            {
                title: 'Global Market Scale & Time-Zone Alignment',
                body: 'Bermuda (608 active captives in 2025) is the world\'s largest offshore captive and institutional reinsurance hub, aligned with North American markets. Guernsey (196 non-cellular captives plus 126 captive cells in 2025) is Europe\'s leading offshore captive and PCC/ICC domicile.'
            },
            {
                title: 'Capital Floors & 2026 Regulatory Fees',
                body: 'Bermuda\'s Class 1 general captive has a $120,000 solvency floor and a $2,250 annual BMA licence fee (2026). Guernsey\'s Category 5 general captive has a £100,000 capital floor and a £7,850 application and annual GFSC fee (£2,520 per PCC/ICC cell). Neither publishes a standard licensing day-count.'
            },
            {
                title: 'Corporate Tax & Pillar II Landscape',
                body: 'Neither imposes a captive premium tax. Guernsey applies 0% corporate income tax to non-domestic captive income (with economic substance rules). Bermuda\'s Corporate Income Tax Act 2023 (effective 2025) applies a 15% OECD Pillar II minimum tax to constituent entities of multinational groups with EUR 750M+ annual revenue; smaller groups remain outside that tax.'
            }
        ],
        canadianNote: 'Canadian multinationals with both North American and European exposures often weigh Bermuda\'s institutional reinsurance depth against Guernsey\'s UK/European alignment and PCC ecosystem, while factoring in Canadian excise tax and FAPI compliance for any Canadian risks.'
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
    'guernsey': 'Category 5 captive, general business',
    'delaware': 'Pure captive',
    'south-carolina': 'Pure',
    'montana': 'Pure captive',
    'hawaii': 'Class 1',
    'arizona': 'Pure',
    'tennessee': 'Pure',
    'north-carolina': 'Pure',
    'texas': 'Captive insurance company',
    'bahamas': 'Restricted external insurer (captive)',
    'isle-of-man': 'Class 12, non-life, other than a PCC cell',
    'luxembourg': 'Captive reinsurance undertaking'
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

function formatTaxTreatment(domicile, isCanadaCrossBorder, escapeTemplateValue) {
    const taxNotes = domicile.tax_notes;
    const premiumTax = domicile.fees?.premium_tax_rate;
    if (!taxNotes && !premiumTax) {
        return `<span class="text-slate-400 italic">Not published</span>`;
    }
    const primaryText = taxNotes || premiumTax;
    if (!isCanadaCrossBorder) {
        return `<div class="text-sm text-on-surface leading-relaxed">${escapeTemplateValue(primaryText)}</div>`;
    }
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

function selectRelatedComparisons(pair) {
    const others = COMPARISONS.filter(c => c.slug !== pair.slug);
    const sharedDomicile = others.filter(c =>
        c.leftSlug === pair.leftSlug ||
        c.rightSlug === pair.leftSlug ||
        c.leftSlug === pair.rightSlug ||
        c.rightSlug === pair.rightSlug
    );
    const sameGroup = others.filter(c => c.group === pair.group && !sharedDomicile.includes(c));
    const rest = others.filter(c => !sharedDomicile.includes(c) && !sameGroup.includes(c));
    return [...sharedDomicile, ...sameGroup, ...rest].slice(0, 6);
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
    const isCanadaCrossBorder = pair.group === 'canada-cross-border';

    const pageTitle = pair.seoTitle;
    const pageDescription = isCanadaCrossBorder
        ? `Side-by-side comparison of ${left.name} vs. ${right.name} as captive insurance domiciles (2026): verified capital, fees, tax treatment, active captives, and licensing timelines for Canadian parents.`
        : `Side-by-side comparison of ${left.name} vs. ${right.name} as captive insurance domiciles (2026): regulator-verified capital floors, fees, tax treatment, active captives, and licensing timelines.`;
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
            label: isCanadaCrossBorder ? 'Tax Treatment & Excise Tax Notes' : 'Tax Treatment & Premium Tax',
            leftHtml: formatTaxTreatment(left, isCanadaCrossBorder, escapeTemplateValue),
            rightHtml: formatTaxTreatment(right, isCanadaCrossBorder, escapeTemplateValue)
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

    const takeawaysHeading = isCanadaCrossBorder
        ? 'Key Takeaways for Canadian Parents'
        : 'Key Takeaways';

    const takeawaysHtml = pair.takeaways.map(item => `
                    <div class="bg-surface-container-lowest p-7 rounded-xl border border-outline-variant/15 border-l-4 border-l-primary shadow-sm">
                        <h3 class="text-lg font-bold text-on-surface mb-2">${escapeTemplateValue(item.title)}</h3>
                        <p class="text-secondary text-sm leading-relaxed">${escapeTemplateValue(item.body)}</p>
                    </div>`).join('');

    const canadianCalloutHtml = !isCanadaCrossBorder && pair.canadianNote ? `
                <div class="mt-8 bg-surface-container-low rounded-2xl border border-outline-variant/20 p-6 md:p-7 flex items-start gap-4">
                    <span class="inline-flex items-center justify-center w-9 h-9 rounded-xl bg-red-50 text-red-700 border border-red-200 shrink-0 mt-0.5">
                        <span class="material-symbols-outlined text-lg">flag</span>
                    </span>
                    <div>
                        <h3 class="text-sm font-label uppercase tracking-wider font-bold text-on-surface mb-1.5">Notes for Canadian Parents</h3>
                        <p class="text-sm text-secondary leading-relaxed">${escapeTemplateValue(pair.canadianNote)}</p>
                    </div>
                </div>` : '';

    const relatedComparisons = selectRelatedComparisons(pair);
    const otherComparisonsHtml = relatedComparisons.map(c => `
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
                    <a href="${pathPrefix}domiciles.html#popular-comparisons" class="text-secondary hover:text-primary transition-colors">Compare</a>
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

        <!-- Key Takeaways -->
        <section class="py-16 md:py-20 bg-surface border-t border-outline-variant/10">
            <div class="max-w-7xl mx-auto px-6">
                <div class="mb-10">
                    <span class="text-primary font-label text-xs tracking-widest uppercase block mb-2">Strategic Context</span>
                    <h2 class="text-3xl md:text-4xl font-headline font-bold text-on-surface mb-4">${takeawaysHeading}</h2>
                    <div class="horizon-line"></div>
                </div>
                <div class="grid grid-cols-1 md:grid-cols-3 gap-6">${takeawaysHtml}
                </div>${canadianCalloutHtml}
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

        <!-- Tools & Calculators Callout -->
        <section class="py-10 bg-surface-container-low border-t border-outline-variant/10">
            <div class="max-w-7xl mx-auto px-6">
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <a href="${pathPrefix}calculators/capital-estimator.html?d=${encodeURIComponent(left.slug + ',' + right.slug)}"
                        class="bg-surface-container-lowest p-5 rounded-xl border border-outline-variant/15 hover:border-primary/40 hover:shadow-sm transition-all flex items-center justify-between gap-3 group">
                        <div class="flex items-center gap-3">
                            <span class="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-inverse-surface text-emerald-300 shrink-0">
                                <span class="material-symbols-outlined text-lg">compare</span>
                            </span>
                            <div>
                                <div class="text-[10px] font-label uppercase tracking-widest text-primary font-bold">Interactive Estimator</div>
                                <div class="font-bold text-sm text-on-surface group-hover:text-primary transition-colors">Add a 3rd Domicile to ${escapeTemplateValue(left.name)} vs. ${escapeTemplateValue(right.name)}</div>
                            </div>
                        </div>
                        <span class="material-symbols-outlined text-sm text-secondary group-hover:text-primary shrink-0">arrow_forward</span>
                    </a>
                    <a href="${pathPrefix}calculators/excise-tax-calculator.html"
                        class="bg-surface-container-lowest p-5 rounded-xl border border-outline-variant/15 hover:border-primary/40 hover:shadow-sm transition-all flex items-center justify-between gap-3 group">
                        <div class="flex items-center gap-3">
                            <span class="inline-flex items-center justify-center w-9 h-9 rounded-lg bg-red-50 text-red-700 border border-red-200 shrink-0">
                                <span class="material-symbols-outlined text-lg">calculate</span>
                            </span>
                            <div>
                                <div class="text-[10px] font-label uppercase tracking-widest text-primary font-bold">Tax Friction Tool</div>
                                <div class="font-bold text-sm text-on-surface group-hover:text-primary transition-colors">Canadian 10% Federal Excise Tax Calculator</div>
                            </div>
                        </div>
                        <span class="material-symbols-outlined text-sm text-secondary group-hover:text-primary shrink-0">arrow_forward</span>
                    </a>
                </div>
            </div>
        </section>

        <!-- More Domicile Comparisons -->
        <section class="py-16 bg-surface border-t border-outline-variant/10">
            <div class="max-w-7xl mx-auto px-6">
                <div class="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
                    <div>
                        <span class="text-primary font-label text-xs tracking-widest uppercase block mb-1">Keep Comparing</span>
                        <h2 class="text-2xl font-headline font-bold text-on-surface">Related Domicile Comparisons</h2>
                    </div>
                    <a href="${pathPrefix}domiciles.html#popular-comparisons" class="text-sm font-semibold text-primary hover:underline inline-flex items-center gap-1">
                        View All ${COMPARISONS.length} Comparisons <span class="material-symbols-outlined text-sm">arrow_forward</span>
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
    COMPARISON_GROUPS,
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
