export interface ServiceFeeRow {
  item: string;
  indicativeAed: string;
  notes: string;
}

export interface ServiceTimelineStage {
  phase: string;
  duration: string;
  summary: string;
}

export interface ServiceFaqItem {
  question: string;
  answer: string;
}

export interface ServiceGuideContent {
  turnaround: string;
  startingCostLabel: string;
  idealFor: readonly string[];
  regulatoryOverview: readonly string[];
  feeBreakdown: readonly ServiceFeeRow[];
  timeline: readonly ServiceTimelineStage[];
  faqs: readonly ServiceFaqItem[];
  relatedPostSlugs: readonly string[];
}

export const SERVICE_GUIDES: Record<string, ServiceGuideContent> = {
  'mainland-company-setup': {
    turnaround: '3 to 5 Working Days (License)',
    startingCostLabel: 'From AED 18,500 (excluding visa & physical office)',
    idealFor: [
      'Retail, hospitality, F&B, and service businesses selling directly inside the UAE local market',
      'B2B contractors and consultants bidding on UAE federal or emirate-level government tenders',
      'Companies planning physical showrooms, clinics, warehouses, or multi-branch mainland footprints',
      'International founders eligible for 100% foreign ownership across commercial and professional LLCs',
    ],
    regulatoryOverview: [
      'A Dubai Mainland entity is licensed by the Dubai Department of Economy and Tourism (DET, formerly DED) under Federal Decree-Law No. 32 of 2021 on Commercial Companies. Following the 2021 ownership reforms, foreign nationals can retain 100% equity across the overwhelming majority of commercial, industrial, and professional business activities without appointing a UAE national majority partner.',
      'Unlike Free Zone entities that face restrictions when selling physical goods or executing local contracts onshore without a distributor or mainland branch, a Mainland LLC can invoice UAE clients directly, lease commercial premises anywhere in the emirate, sponsor unlimited staff visas tied to office square footage, and register for corporate banking with all tier-1 UAE institutions.',
      'Strategic activities — including banking, insurance, telecommunications, defence, and selected regulated professions — still require external ministry pre-approvals before trade licence issuance. Confirming the exact DET activity code up front avoids costly Memorandum of Association (MOA) amendments later.',
    ],
    feeBreakdown: [
      {
        item: 'Initial Approval & Trade Name Reservation',
        indicativeAed: 'AED 800 – 1,500',
        notes: 'DET statutory reservation and activity pre-clearance',
      },
      {
        item: 'MOA Drafting & Digital Notarisation',
        indicativeAed: 'AED 1,500 – 3,500',
        notes: 'Dubai Courts / DET electronic notary fee depending on capital & clauses',
      },
      {
        item: 'Annual Mainland Trade Licence & Tasheel Fees',
        indicativeAed: 'AED 12,000 – 18,500+',
        notes:
          'Varies by commercial/professional activity group and municipality market fee (typically 2.5%–5% of Ejari)',
      },
      {
        item: 'Ejari Office / Instant Licence Workspace',
        indicativeAed: 'From AED 12,000 / year',
        notes:
          'Virtual/Ejari sustainability options available first year for eligible activities; physical lease scales visa quota',
      },
      {
        item: 'Establishment Card & Residency Visa Allocation',
        indicativeAed: 'AED 5,500 – 7,500 / person',
        notes:
          'Includes immigration card, entry permit, medical screening, Emirates ID, and status change if in-UAE',
      },
    ],
    timeline: [
      {
        phase: '01 // Activity & Ownership Audit',
        duration: 'Day 1',
        summary:
          'Map exact DET activity codes, confirm 100% foreign ownership eligibility, and check external regulatory approvals.',
      },
      {
        phase: '02 // Name Reservation & Initial Approval',
        duration: 'Days 1–2',
        summary: 'Secure trade name certificate and initial government clearance.',
      },
      {
        phase: '03 // MOA & Ejari Execution',
        duration: 'Days 2–4',
        summary:
          'Notarise bilingual Memorandum of Association digitally and register Ejari office lease.',
      },
      {
        phase: '04 // Trade Licence & Immigration Activation',
        duration: 'Days 4–5',
        summary:
          'Pay statutory payment voucher, receive Mainland Trade Licence, and activate Establishment Card & visa quotas.',
      },
    ],
    faqs: [
      {
        question: 'Can foreigners own 100% of a Dubai Mainland LLC in 2026?',
        answer:
          'Yes. Under Federal Decree-Law No. 32 of 2021, most commercial, consulting, trading, and industrial Mainland activities permit 100% foreign equity without a UAE local sponsor. Only a defined list of strategic or externally regulated sectors requires local participation or ministry consent.',
      },
      {
        question: 'Do I need a physical office immediately for a Dubai Mainland licence?',
        answer:
          'DET requires a registered Ejari lease for most Mainland LLCs. Certain professional and commercial structures qualify for a first-year Instant Licence or business-centre workspace before upgrading to a dedicated lease as headcount grows.',
      },
      {
        question: 'How many residency visas can a Mainland company sponsor?',
        answer:
          'Mainland visa quota scales with office size (typically ~80–100 sq ft per employee under MOHRE guidelines), meaning established Mainland companies face no artificial cap once appropriate premises are leased.',
      },
      {
        question: 'What UAE Corporate Tax rules apply to Mainland companies?',
        answer:
          'Mainland entities must register with the Federal Tax Authority (FTA) for UAE Corporate Tax (0% on taxable profits up to AED 375,000 and 9% above AED 375,000, subject to Small Business Relief thresholds where applicable).',
      },
      {
        question: 'How long does corporate bank account opening take after Mainland licensing?',
        answer:
          'Once your Mainland Trade Licence, MOA, and UAE residency/Emirates ID are active, bank KYC onboarding typically takes 2 to 6 weeks depending on shareholder nationality, source-of-funds clarity, and transaction profile.',
      },
    ],
    relatedPostSlugs: [
      '100-percent-foreign-ownership-uae',
      'free-zone-vs-mainland-uae-company-setup-which-is-better',
      'uae-company-setup-cost-breakdown-2026-klay-consultants',
    ],
  },
  'free-zone-company-setup': {
    turnaround: '2 to 4 Working Days',
    startingCostLabel: 'From AED 12,500 (zero-visa flexi-desk packages)',
    idealFor: [
      'International B2B consultancies, SaaS startups, holding structures, and e-commerce exporters',
      'Founders seeking remote incorporation without leasing a physical brick-and-mortar office',
      'Businesses exporting services or goods outside the UAE or operating within designated free zones',
      'Entrepreneurs who want predictable multi-year renewal bundles and zero paid-up share capital',
    ],
    regulatoryOverview: [
      'UAE Free Zones are designated economic jurisdictions governed by independent registrars — including Meydan Free Zone, IFZA, DMCC, DIFC, ADGM, and RAKEZ. Every Free Zone guarantees 100% foreign ownership, full capital and profit repatriation, and streamlined digital company formation.',
      'Choosing the wrong Free Zone solely on headline price often triggers hidden compliance friction later: incompatible activity descriptions, restricted visa quotas, or additional bank due-diligence questions. We align the jurisdiction directly with your commercial contracts, banking corridor, and residency plans before filing.',
      'Qualifying Free Zone Persons (QFZPs) under Federal Decree-Law No. 47 of 2022 may access 0% UAE Corporate Tax on qualifying income if strict economic substance, audited financial statements, and qualifying activity conditions are satisfied; non-qualifying mainland-sourced revenue is generally taxed at 9% above the statutory threshold.',
    ],
    feeBreakdown: [
      {
        item: 'Zero-Visa Flexi-Desk Trade Licence',
        indicativeAed: 'AED 12,500 – 16,500 / year',
        notes:
          'Entry package (e.g. Meydan / IFZA / SPC / RAKEZ) suitable for remote founders not requiring UAE residency immediately',
      },
      {
        item: '1-Visa All-Inclusive Formation Bundle',
        indicativeAed: 'AED 18,500 – 24,500',
        notes:
          'Includes trade licence, Establishment Card, e-Channel, and 1 investor/partner visa allocation',
      },
      {
        item: 'Additional Visa Quota & Emirates ID',
        indicativeAed: 'AED 3,750 – 6,500 / visa',
        notes: 'Varies by Free Zone authority, medical VIP speed, and in-country status change',
      },
      {
        item: 'Premium Zones (DMCC / DIFC / ADGM)',
        indicativeAed: 'AED 35,000 – 65,000+',
        notes:
          'Higher registration, flexi-desk/office, and regulatory tier costs balanced by tier-1 institutional standing',
      },
    ],
    timeline: [
      {
        phase: '01 // Jurisdiction & Activity Matching',
        duration: 'Day 1',
        summary:
          'Select optimal Free Zone (Meydan, IFZA, DMCC, DIFC, RAKEZ) aligned with banking and customer geography.',
      },
      {
        phase: '02 // KYC Pre-Clearance & Name Approval',
        duration: 'Days 1–2',
        summary: 'Submit passport copies, utility proof, and proposed company names cleanly.',
      },
      {
        phase: '03 // E-Signature & Licence Issuance',
        duration: 'Days 2–4',
        summary:
          'Sign digital MOA/incorporation pack and receive electronic Trade Licence & Certificate of Incorporation.',
      },
      {
        phase: '04 // Visas & Corporate Banking Dossier',
        duration: 'Days 5–14',
        summary:
          'Complete medical screening, Emirates ID biometrics, FTA tax registration, and bank onboarding.',
      },
    ],
    faqs: [
      {
        question: 'Can a UAE Free Zone company sell to customers on the Dubai Mainland?',
        answer:
          'Free Zone companies can freely invoice international clients and other Free Zone entities. To trade physical goods directly onshore in the UAE Mainland, you typically work through an appointed Mainland distributor/commercial agent, obtain a DET dual-licence permit where supported, or open a Mainland branch.',
      },
      {
        question: 'Do I have to live in Dubai to open a Free Zone company?',
        answer:
          'No. Most Dubai and Northern Emirates Free Zones allow 100% remote incorporation via digital KYC and e-signatures. Physical presence is only needed if you apply for a UAE residency visa (for medical exam and Emirates ID biometrics) and for certain bank onboarding interviews.',
      },
      {
        question: 'Is Corporate Tax always 0% in a UAE Free Zone?',
        answer:
          'No — 0% Corporate Tax is not automatic. All UAE Free Zone companies must register with the FTA and file annual returns. Only Qualifying Income earned by a Qualifying Free Zone Person meeting substance, de-minimis, and audited-accounts criteria enjoys the 0% rate.',
      },
      {
        question: 'Which Free Zone is best between Meydan, IFZA, and DMCC?',
        answer:
          'Meydan excels for fast Dubai-addressed consulting and digital trade; IFZA offers highly competitive multi-activity and multi-visa scaling; DMCC provides flagship JLT prestige ideal for commodities, international trade, and crypto hubs.',
      },
      {
        question: 'Can I upgrade my Free Zone visa quota later?',
        answer:
          'Yes. Most Free Zones let you scale from 0-visa flexi-desk packages up to 3–6+ visas (or transition into a dedicated serviced/physical office) at renewal or mid-year via a licence amendment.',
      },
    ],
    relatedPostSlugs: [
      'free-zone-vs-mainland-uae-company-setup-which-is-better',
      'uae-corporate-tax-registration-guide',
      'set-up-uae-company-remotely',
    ],
  },
  'offshore-company-setup': {
    turnaround: '2 to 4 Working Days',
    startingCostLabel: 'From AED 24,000 (JAFZA / RAK ICC)',
    idealFor: [
      'International holding companies owning shares in operating subsidiaries globally or in the UAE',
      'Intellectual property ownership, royalty licensing, and international estate succession planning',
      'Approved UAE freehold real estate holding (subject to JAFZA / RAK ICC NOC eligibility with Dubai Land Department)',
      'Cross-border international trading between non-UAE buyers and suppliers without requiring UAE residency visas',
    ],
    regulatoryOverview: [
      'A UAE Offshore company (International Business Company) incorporated under JAFZA Offshore or RAK ICC operates strictly as a non-resident holding and international trade vehicle. It carries no physical office lease requirement and cannot sponsor UAE residency visas or conduct commercial business onshore within the UAE.',
      'When structured correctly through a registered corporate agent like Klay Consultants, offshore companies provide clean asset segregation, shareholder privacy on public indexes, zero minimum paid-up share capital, and streamlined corporate governance aligned with common-law commercial rules.',
      'Because UAE offshore entities cannot apply for UAE tax residency certificates or residency visas, founders seeking UAE personal tax residency, local invoicing rights, or simpler tier-1 retail banking often compare Offshore against a low-footprint Free Zone holding entity or a DIFC/ADGM Prescribed Company.',
    ],
    feeBreakdown: [
      {
        item: 'RAK ICC / JAFZA Offshore Registration & Registered Agent',
        indicativeAed: 'AED 13,000 – 24,000',
        notes:
          'Government registration, Certificate of Incorporation, and mandatory UAE registered agent address',
      },
      {
        item: 'Annual Renewal & Registered Office',
        indicativeAed: 'AED 9,500 – 16,000 / year',
        notes: 'Annual registry renewal, compliance confirmation, and registered agent maintenance',
      },
      {
        item: 'Document Attestation & Certificate of Good Standing',
        indicativeAed: 'AED 1,500 – 3,500',
        notes:
          'MOFA / Apostille legalization if holding overseas subsidiaries or opening foreign accounts',
      },
    ],
    timeline: [
      {
        phase: '01 // Holding Purpose & Banking Pre-Check',
        duration: 'Day 1',
        summary:
          'Confirm whether RAK ICC, JAFZA Offshore, or a Free Zone holding entity best matches banking and DLD property rules.',
      },
      {
        phase: '02 // Registered Agent Due Diligence',
        duration: 'Days 1–2',
        summary:
          'Verify UBO passports, bank reference letters, CV, and source-of-wealth disclosures.',
      },
      {
        phase: '03 // Registry Submission & Certificate Issuance',
        duration: 'Days 3–4',
        summary:
          'Issue Certificate of Incorporation, Memorandum & Articles, and Share Certificates.',
      },
    ],
    faqs: [
      {
        question: 'Can a UAE Offshore company get a UAE residency visa?',
        answer:
          'No. Offshore companies (RAK ICC / JAFZA Offshore) are non-resident corporate vehicles and carry zero residency visa allocation. If you need a UAE investor visa, choose a Free Zone or Mainland entity.',
      },
      {
        question: 'Can an Offshore company own Dubai freehold property?',
        answer:
          'JAFZA Offshore and approved RAK ICC structures can hold eligible Dubai Land Department (DLD) freehold properties after securing a specific registrar NOC, subject to DLD rules and transfer fees.',
      },
      {
        question: 'Is opening a UAE bank account harder for an Offshore company?',
        answer:
          'Yes, UAE domestic banks apply stricter AML scrutiny and higher minimum deposit thresholds to offshore entities with zero physical UAE footprint. We assess banking feasibility before you commit.',
      },
      {
        question: 'Can an Offshore company invoice clients inside the UAE?',
        answer:
          'No. Offshore entities are prohibited from carrying on trade or rendering services inside the UAE mainland market; they may only hold shares/assets or trade strictly internationally.',
      },
      {
        question: 'What is the alternative if I want a holding company with easier UAE banking?',
        answer:
          'Many founders opt for a Free Zone holding licence (e.g., Meydan or IFZA) or a DIFC/ADGM SPV/Prescribed Company, which offers stronger domestic substance and smoother banking onboarding.',
      },
    ],
    relatedPostSlugs: [
      'uae-holding-company-setup-complete-guide',
      'free-zone-vs-mainland-uae-company-setup-which-is-better',
      'difc-and-adgm-will-registration-a-modern-estate-planning-solution-for-expats-in-the-uae',
    ],
  },
  'golden-visa': {
    turnaround: '10 to 15 Working Days',
    startingCostLabel: 'From AED 9,500 (excluding underlying asset/investment)',
    idealFor: [
      'UAE real estate owners holding AED 2,000,000+ in ready or qualifying off-plan Dubai properties',
      'Company founders & equity partners meeting AED 2M+ capital or AED 250,000+ annual tax thresholds',
      'Senior executives earning AED 30,000+ monthly basic salary on accredited UAE employment contracts',
      'Families seeking 10-year self-sponsored residency with zero 180-day stay-out cancellation risk',
    ],
    regulatoryOverview: [
      'The UAE 10-Year Golden Visa administered by ICP (Federal Authority for Identity, Citizenship, Customs and Port Security) and GDRFA Dubai grants long-term, renewable, self-sponsored residency without needing an employer or local sponsor.',
      'Key benefits include the ability to sponsor your spouse, children of any age, and domestic staff, zero loss of residency validity when spending more than six consecutive months abroad, and seamless business and property ownership stability across all Emirates.',
      'Small technical mistakes — such as unattested degree certificates, inconsistent salary breakdowns vs. bank statements, or missing DLD valuation letters — trigger avoidable ICP rejections. Klay Consultants audits your full eligibility dossier before filing. For full category comparisons and interactive eligibility checks, also explore our dedicated UAE Golden Visa portal (/golden-visa/).',
    ],
    feeBreakdown: [
      {
        item: 'ICP / GDRFA Application, Medical & 10-Year Emirates ID',
        indicativeAed: 'AED 4,500 – 6,500',
        notes:
          'Statutory federal/emirate immigration filing, status change (if inside UAE), VIP medical, and 10-year EID',
      },
      {
        item: 'Degree Attestation / Valuation / Audit Support',
        indicativeAed: 'AED 1,500 – 4,500',
        notes:
          'As required by category (MOFA degree equivalency, DLD valuation certificate, or audited financials)',
      },
      {
        item: 'Dependent Family Member Sponsorship',
        indicativeAed: 'AED 4,500 – 5,800 / dependent',
        notes: '10-year linked residency visas for spouse and children plus Emirates ID',
      },
    ],
    timeline: [
      {
        phase: '01 // Category & Document Pre-Audit',
        duration: 'Days 1–3',
        summary:
          'Verify exact ICP qualification track (AED 2M Property, Business Investor, Executive AED 30K Salary, or Talent).',
      },
      {
        phase: '02 // Pre-Approval Nomination Submission',
        duration: 'Days 4–7',
        summary:
          'Submit DLD title deed / bank statements / attested university degree to ICP or GDRFA portal.',
      },
      {
        phase: '03 // Medical VIP & Biometrics',
        duration: 'Days 8–11',
        summary:
          'Complete priority medical fitness examination and Emirates ID biometric capture in Dubai.',
      },
      {
        phase: '04 // 10-Year Residency & Emirates ID Delivery',
        duration: 'Days 12–15',
        summary: 'Digital residency issuance followed by physical 10-year Emirates ID card.',
      },
    ],
    faqs: [
      {
        question: 'Can mortgaged properties qualify for the AED 2M Property Golden Visa?',
        answer:
          'Yes, provided the property purchase value or current DLD valuation reaches at least AED 2,000,000 and you provide the relevant bank NOC / statement per current DLD rules.',
      },
      {
        question: 'Does the AED 30,000 salary threshold include housing and transport allowances?',
        answer:
          'Under current GDRFA Dubai and ICP practice, your official MOHRE employment contract and 6-month UAE bank statements must demonstrate at least AED 30,000 basic monthly salary alongside an attested bachelor’s degree (or equivalent).',
      },
      {
        question: 'Can I stay outside the UAE for over 6 months on a Golden Visa?',
        answer:
          'Yes. Golden Visa holders are exempt from the standard 180-day absence rule, keeping their 10-year residency valid even while residing primarily abroad.',
      },
      {
        question: 'Can my company ownership qualify me for the Golden Visa?',
        answer:
          'Yes — either by demonstrating AED 2,000,000+ paid-up share capital in audited financials/bank deposits or proving the company pays at least AED 250,000 per year in UAE tax to the FTA.',
      },
      {
        question: 'How long are Golden Visa dependent visas valid?',
        answer:
          'Sponsored spouses and unmarried children typically receive residency aligned up to your 10-year validity.',
      },
    ],
    relatedPostSlugs: [
      'uae-golden-visa-for-uk-citizens-eligibility-costs-how-business-owners-qualify',
      'uae-investor-visa-vs-partner-visa-guide',
      'uae-dependent-visa-sponsorship-family-visa-guide-klay-consultants',
    ],
  },
  'pro-services': {
    turnaround: '24 Hours to 5 Working Days per Filing',
    startingCostLabel: 'Per-transaction or monthly corporate retainers from AED 1,500',
    idealFor: [
      'Active UAE companies needing ongoing employee visa, labour card, and Emirates ID processing',
      'Founders seeking timely annual trade licence renewals, Ejari updates, and Establishment Card extensions',
      'Businesses executing share transfers, manager changes, or MOA activity amendments cleanly',
      'International investors requiring MOFA attestation, Arabic legal translation, and Dubai Courts notarisation',
    ],
    regulatoryOverview: [
      'Public Relations Officer (PRO) operations keep your UAE company compliant across MOHRE (Ministry of Human Resources and Emiratisation), ICP, GDRFA, DET, Free Zone portals, and the Ministry of Foreign Affairs (MOFA). Missed renewal windows in the UAE trigger automatic monthly immigration and labour fines that can block visa quotas and bank accounts.',
      'Klay Consultants operates a central compliance calendar tracking every trade licence expiry, Establishment Card renewal, visa deadline, and Emirates ID date across your corporate group — executing government filings proactively without founder queues at Amer or Tasheel centres.',
    ],
    feeBreakdown: [
      {
        item: 'New Employee Visa & Labour Contract Package',
        indicativeAed: 'AED 4,800 – 7,500',
        notes:
          'MOHRE work permit, entry permit, medical, Emirates ID, and insurance coordination (varies by skill level)',
      },
      {
        item: 'Trade Licence / Establishment Card Renewal Filing',
        indicativeAed: 'Govt fee + AED 1,000 – 2,000',
        notes:
          'Includes Ejari coordination, municipality voucher payment, and updated e-channel records',
      },
      {
        item: 'MOFA / Embassy Document Attestation',
        indicativeAed: 'AED 650 – 2,500 / document',
        notes:
          'Statutory government stamp fees plus courier & legal Arabic translation where required',
      },
      {
        item: 'Corporate Monthly PRO Retainer',
        indicativeAed: 'From AED 1,500 / month',
        notes:
          'Dedicated compliance tracking, unlimited portal inquiries, and priority queue handling',
      },
    ],
    timeline: [
      {
        phase: '01 // Scope & Expiry Audit',
        duration: 'Day 1',
        summary:
          'Review trade licence, Establishment Card, MOHRE quota, and existing employee visa expiries.',
      },
      {
        phase: '02 // Document Verification & Translation',
        duration: 'Days 1–2',
        summary:
          'Confirm attestations, certified Arabic translations, and signatory Power of Attorney if applicable.',
      },
      {
        phase: '03 // Portal Filing & Voucher Settlement',
        duration: 'Days 2–4',
        summary: 'Submit applications across DET, Free Zone, MOHRE, and ICP/GDRFA portals.',
      },
      {
        phase: '04 // Confirmation & Compliance Log Update',
        duration: 'Day 5',
        summary: 'Deliver digital approvals/IDs and update your annual renewal calendar.',
      },
    ],
    faqs: [
      {
        question: 'What happens if a UAE Establishment Card or Trade Licence expires?',
        answer:
          'Expired Establishment Cards incur monthly ICP administrative fines (typically AED 100/month upward) and freeze new visa issuance and banking KYC updates until renewed.',
      },
      {
        question: 'Can you handle employee visa cancellations and end-of-service compliance?',
        answer:
          'Yes. We prepare compliant MOHRE cancellation paperwork, statutory gratuity calculations, and immigration clearance so your company quota is released cleanly.',
      },
      {
        question: 'Do you support both Mainland and Free Zone PRO filings?',
        answer:
          'Yes — our PRO team manages DET/MOHRE/GDRFA Mainland accounts as well as Meydan, IFZA, DMCC, DIFC, ADGM, and RAKEZ portal requests.',
      },
      {
        question: 'Can documents be attested without me visiting ministries in person?',
        answer:
          'Yes. Once you supply originals (or a valid UAE Pass/POA where needed), we manage MOFA, notary, and certified legal translation end-to-end.',
      },
      {
        question: 'How does Estate & Will registration differ from PRO services?',
        answer:
          'Standard PRO services cover corporate licences, visas, and attestations. If you need UAE asset succession protection, see our dedicated Wills & Estate Registration service (/services/wills-and-estate/).',
      },
    ],
    relatedPostSlugs: [
      'pro-services-vs-diy-what-gcc-based-business-owners-should-know-before-setting-up-in-dubai',
      'end-of-service-gratuity-uae-calculation-guide-klay-consultants',
      'uae-aml-kyc-compliance-for-businesses-complete-guide-klay-consultants',
    ],
  },
  'corporate-bank-account': {
    turnaround: '2 to 6 Weeks (Bank Compliance Review)',
    startingCostLabel: 'Included in structured setups or standalone KYC dossier from AED 5,500',
    idealFor: [
      'Newly incorporated Mainland and Free Zone entities preparing for their first UAE corporate account',
      'High-growth startups weighing digital-first UAE fintechs (Wio Business) alongside tier-1 banks (ENBD, FAB, Mashreq, ADCB)',
      'International trading and consulting companies needing multi-currency AED / USD / EUR IBANs',
      'Businesses that previously experienced bank rejections due to poorly framed activity codes or missing source-of-funds evidence',
    ],
    regulatoryOverview: [
      'Opening a UAE corporate bank account is an independent risk and anti-money-laundering (AML) compliance decision made solely by each licensed financial institution — never guaranteed automatically by holding a trade licence. UAE Central Bank regulations require banks to verify your real economic substance, shareholder source of wealth, expected counterparties, and physical UAE presence.',
      'Most founders lose weeks or trigger silent rejections by applying blind with mismatched activity codes, generic business plans, or unorganized client contracts. Klay Consultants pre-underwrites your KYC pack before submission so your application aligns with the chosen bank’s appetite and minimum balance tier.',
      'For fast digital onboarding, UAE digital business banks (such as Wio Business) often activate faster once Emirates ID is issued, while traditional tier-1 banks (Emirates NBD, Mashreq, FAB, ADCB, RAKBANK) suit companies needing trade finance, multi-currency treasury, and higher monthly balance commitments.',
    ],
    feeBreakdown: [
      {
        item: 'Pre-Underwritten KYC & Banking Readiness Dossier',
        indicativeAed: 'AED 5,500 – 9,500',
        notes:
          'Bank matching, compliance narrative, UBO source-of-funds structuring, and RM scheduling (varies by complexity)',
      },
      {
        item: 'Digital Business Banking Onboarding (e.g. Wio / Neo-Banks)',
        indicativeAed: 'AED 0 – 99 / month bank fee',
        notes: 'Zero or low minimum balance tiers for qualifying UAE-resident companies',
      },
      {
        item: 'Traditional Tier-1 Corporate Account Minimum Balances',
        indicativeAed: 'AED 25,000 – 500,000 avg. balance',
        notes:
          'Set directly by each bank based on corporate package, international trade corridors, and currency lines',
      },
    ],
    timeline: [
      {
        phase: '01 // Bank Appetite & Corridor Assessment',
        duration: 'Days 1–3',
        summary:
          'Match shareholder nationalities, activity codes, and payment flows to 2–3 receptive UAE banks.',
      },
      {
        phase: '02 // Compliance Dossier Assembly',
        duration: 'Days 4–7',
        summary:
          'Organize trade licence, MOA, 6 months personal/corporate bank statements, sample contracts/invoices, and KYC profile.',
      },
      {
        phase: '03 // Relationship Manager Submission & Meeting',
        duration: 'Week 2',
        summary: 'Attend in-person or digital RM verification and submit full compliance file.',
      },
      {
        phase: '04 // Compliance Q&A & Account Activation',
        duration: 'Weeks 3–6',
        summary:
          'Respond promptly to bank AML follow-ups until IBAN issuance and cheque/online banking activation.',
      },
    ],
    faqs: [
      {
        question: 'Can any consultancy guarantee a UAE corporate bank account?',
        answer:
          'No. Under UAE Central Bank AML rules, every bank conducts its own independent compliance underwriting and makes the final approval decision. Proper pre-structuring significantly improves readiness and reduces avoidable rejections.',
      },
      {
        question: 'Do I need a UAE residency visa and Emirates ID to open a corporate account?',
        answer:
          'For almost all traditional UAE banks and digital platforms like Wio, at least one authorized signatory/shareholder must hold an active UAE Emirates ID and residency visa.',
      },
      {
        question: 'What documents do UAE banks request most frequently?',
        answer:
          'Certified trade licence & MOA, shareholder passports & Emirates IDs, 6 months of personal or home-country company bank statements, supplier/customer letters or contracts, corporate website, and Ejari/flexi-desk lease.',
      },
      {
        question: 'Why do banks reject newly incorporated Free Zone companies?',
        answer:
          'Common triggers include vague consulting activities, mismatched website copy, lack of client/supplier proof, unverified source of initial capital, or restricted trade corridors.',
      },
      {
        question: 'Can I hold USD and EUR alongside AED in a UAE business account?',
        answer:
          'Yes. Most major UAE banks and business banking platforms support multi-currency sub-accounts (AED, USD, EUR, GBP) under one corporate relationship.',
      },
    ],
    relatedPostSlugs: [
      'uae-business-bank-account-opening-why-structure-matters-before-you-apply',
      'open-business-bank-account-uae',
      'open-bank-account-uae-company-why-banking-takes-longer-than-the-license',
    ],
  },
  'trademark-registration': {
    turnaround: '4 to 6 Months (Official Examination & Publication)',
    startingCostLabel: 'Official MOEC fees + filing from AED 11,500',
    idealFor: [
      'Consumer brands, SaaS products, restaurants, and e-commerce stores selling in the UAE',
      'Companies licensing franchises or intellectual property across GCC distributors',
      'Founders protecting logos and trade names before launching paid marketing or trademark disputes',
      'Businesses protecting brand names in specific Nice Classification classes',
    ],
    regulatoryOverview: [
      'Registering a trade name with DED or a Free Zone only reserves your corporate entity name — it does NOT grant intellectual property protection across the UAE market. Exclusive legal brand ownership comes strictly from registering your trademark with the UAE Ministry of Economy (MOEC) under Federal Decree-Law No. 36 of 2021.',
      'Each trademark filing covers one specific Nice Class (for example Class 35 for business/retail or Class 42 for software/SaaS). Filing without a preliminary clearance search risks losing non-refundable official government fees if an existing conflicting mark already sits on the register.',
    ],
    feeBreakdown: [
      {
        item: 'Official UAE MOEC Clearance Search',
        indicativeAed: 'AED 350 govt fee + filing',
        notes: 'Confirms availability inside target Nice Classification prior to formal filing',
      },
      {
        item: 'MOEC Trademark Application Filing Fee',
        indicativeAed: 'AED 750 govt fee / class',
        notes: 'Official Ministry of Economy submission fee per class',
      },
      {
        item: 'Official Gazette Publication & 30-Day Opposition',
        indicativeAed: 'AED 750 govt fee',
        notes: 'Mandatory official bulletin publication allowing third-party objections',
      },
      {
        item: 'Final Registration Certificate Fee (10-Year Validity)',
        indicativeAed: 'AED 5,000 govt fee + advisory',
        notes: 'Statutory certificate issuance granting 10-year UAE-wide trademark protection',
      },
    ],
    timeline: [
      {
        phase: '01 // Nice Class Mapping & Search',
        duration: 'Days 1–5',
        summary:
          'Identify relevant Nice classes and run clearance screening against existing MOEC records.',
      },
      {
        phase: '02 // Official MOEC Filing',
        duration: 'Week 2',
        summary: 'Submit artwork, class specifications, and notarized Power of Attorney to MOEC.',
      },
      {
        phase: '03 // Substantive Examination',
        duration: 'Months 2–3',
        summary:
          'Ministry examiners review distinctiveness and absence of prior conflicting marks.',
      },
      {
        phase: '04 // Bulletin Publication & Certificate',
        duration: 'Months 4–6',
        summary:
          'Complete 30-day publication window (if unopposed) and pay final registration certificate fee.',
      },
    ],
    faqs: [
      {
        question: 'Does my Dubai Trade Licence already protect my brand name?',
        answer:
          'No. A corporate trade licence only covers company registration within that registry; exclusive national brand rights require MOEC Trademark Registration.',
      },
      {
        question: 'How long is a UAE trademark registration valid?',
        answer:
          'A registered UAE trademark is valid for 10 years from the original filing date and can be renewed indefinitely in 10-year terms.',
      },
      {
        question: 'Can a foreign individual or overseas company own a UAE trademark?',
        answer:
          'Yes. Both UAE entities and foreign companies or individuals can register trademarks in the UAE through a locally appointed representative holding a legalized Power of Attorney.',
      },
      {
        question: 'Can I put multiple product categories in one application fee?',
        answer:
          'Under UAE MOEC rules, each Nice Classification requires its own class filing and statutory certificate fees.',
      },
      {
        question: 'What happens if someone uses a similar name before my mark is registered?',
        answer:
          'Enforcement under UAE trademark law is far stronger once you hold an issued MOEC Registration Certificate; filing early establishes priority.',
      },
    ],
    relatedPostSlugs: [
      'trademark-registration-uae-complete-guide-costs-process-klay-consultants',
      'trademark-registration-uae-complete-ip-guide-klay-consultants',
      'why-dubai-business-market-is-becoming-more-selective',
    ],
  },
  'meydan-free-zone': {
    turnaround: '24 to 48 Hours (Fawri 60-Min Option)',
    startingCostLabel: 'From AED 12,500 / year (zero-visa)',
    idealFor: [
      'Management consultancies, SaaS/AI teams, marketing agencies, and digital trading founders',
      'Entrepreneurs wanting a prestigious Downtown/Nad Al Sheba Dubai business address at Free Zone pricing',
      'Founders seeking fast remote digital incorporation with optional Fawri 60-minute licensing',
      'Startups combining multiple activities (up to 3–5+ groups) under one clean corporate licence',
    ],
    regulatoryOverview: [
      'Meydan Free Zone, situated inside The Meydan Hotel just minutes from Downtown Dubai and Business Bay, has become one of Dubai’s fastest-growing digital licensing authorities. Regulated under Dubai Free Zone framework, it supports 100% foreign ownership, zero paid-up share capital, and over 1,500 approved commercial, consulting, and media activities.',
      'Unlike remote Northern Emirates licences that sometimes trigger extra scrutiny during Dubai bank interviews, Meydan issues a Dubai-emirate registered commercial address and Establishment Card (via GDRFA Dubai), making investor residency and tier-1 Dubai banking workflows smoother.',
    ],
    feeBreakdown: [
      {
        item: 'Meydan Zero-Visa Digital Licence & Flexi-Desk',
        indicativeAed: 'AED 12,500 / year',
        notes:
          'Includes up to 3 activity groups, lease agreement, and Certificate of Incorporation',
      },
      {
        item: 'Meydan 1-Visa Package (incl. Establishment Card & Visa)',
        indicativeAed: 'From AED 18,500 – 21,500',
        notes:
          'Includes licence, GDRFA Establishment Card, e-Channel/visa allocation, and residency filing',
      },
      {
        item: 'Additional Visa Slot / Employee Residency',
        indicativeAed: 'AED 3,750 – 5,800 / person',
        notes:
          'Package supports scaling up to 6 visas on flexi-desk; higher quotas via office lease',
      },
      {
        item: 'Fawri 60-Minute Express Upgrade (Optional)',
        indicativeAed: 'Authority surcharge applies',
        notes: 'Same-day priority clearance for eligible standard activities & passport profiles',
      },
    ],
    timeline: [
      {
        phase: '01 // Activity Code & KYC Check',
        duration: 'Day 1',
        summary: 'Confirm 3+ complementary Meydan activity groups and screen passports cleanly.',
      },
      {
        phase: '02 // Portal Filing & E-Signature',
        duration: 'Day 1–2',
        summary:
          'Issue digital MOA, Share Certificate, and Lease Agreement with zero physical notary visit.',
      },
      {
        phase: '03 // Licence & Establishment Card',
        duration: 'Days 2–4',
        summary:
          'Download Trade Licence and register GDRFA Establishment Card for visa applications.',
      },
      {
        phase: '04 // Residency & Bank Onboarding',
        duration: 'Days 5–14',
        summary:
          'Complete medical/Emirates ID biometrics in Dubai and submit pre-underwritten bank pack.',
      },
    ],
    faqs: [
      {
        question: 'Is Meydan Free Zone a Dubai Free Zone for banking and visas?',
        answer:
          'Yes. Meydan is located in Dubai (Nad Al Sheba / The Meydan Hotel) and issues Dubai GDRFA residency visas and a Dubai registered address.',
      },
      {
        question: 'How fast is the Meydan Fawri 60-minute licence?',
        answer:
          'For eligible nationalities and standard non-regulated activities, Meydan’s Fawri fast-track can issue an electronic trade licence in as little as 60 minutes after KYC verification and payment.',
      },
      {
        question: 'Can I combine consulting and trading activities on one Meydan licence?',
        answer:
          'Yes, Meydan allows bundling up to 3 different activity groups (subject to permitted combinations) on a single licence without separate companies.',
      },
      {
        question: 'Do I have to audit my accounts in Meydan Free Zone?',
        answer:
          'All UAE corporate entities must maintain accounting records; if your Meydan company claims the 0% Qualifying Free Zone Corporate Tax rate under UAE law, audited financial statements are required.',
      },
      {
        question: 'Can Meydan companies switch to a higher visa quota later?',
        answer:
          'Yes — licences can upgrade smoothly from 0 visas up to 6 visas or more without dissolving the legal entity.',
      },
    ],
    relatedPostSlugs: [
      'free-zone-vs-mainland-uae-company-setup-which-is-better',
      'uae-company-setup-cost-breakdown-2026-klay-consultants',
      'uae-business-bank-account-opening-why-structure-matters-before-you-apply',
    ],
  },
  'ifza-free-zone': {
    turnaround: '2 to 4 Working Days',
    startingCostLabel: 'From AED 12,900 / year (zero-visa)',
    idealFor: [
      'International agencies, e-commerce sellers, holding companies, and multi-founder startups',
      'Businesses needing predictable multi-year licence discounts and scalable 0–6+ visa quotas',
      'Founders seeking Dubai Silicon Oasis (Dubai) corporate address with minimal paperwork',
      'Companies combining professional consultancy and commercial trading on a single licence',
    ],
    regulatoryOverview: [
      'Operating from Dubai Digital Park in Dubai Silicon Oasis, the International Free Zone Authority (IFZA) is renowned for commercial flexibility, transparent multi-year renewal tiers, and clean digital governance. IFZA lets corporate and individual shareholders combine three standard business activities under one licence, reducing the cost of setting up dual entities.',
      'Klay Consultants registers IFZA entities with proper UBO compliance, FTA Corporate Tax readiness, and clean banking narratives so you avoid delays when migrating from registration to active UAE corporate accounts.',
    ],
    feeBreakdown: [
      {
        item: 'IFZA Zero-Visa Licence Package',
        indicativeAed: 'AED 12,900 / year',
        notes:
          'Includes up to 3 business activities, virtual office address, and incorporation pack',
      },
      {
        item: 'IFZA 1-Visa Package',
        indicativeAed: 'AED 14,900 / year + visa',
        notes:
          'Licence + Establishment Card + 1 residency visa quota (~AED 19,500–22,000 all-in first year)',
      },
      {
        item: 'Multi-Visa Scaling (2 to 6 Visas)',
        indicativeAed: 'AED 2,000 / quota slot + visa fee',
        notes: 'Predictable per-slot scaling with zero physical lease required up to 6 visas',
      },
      {
        item: 'Cross-Activity Upgrade Fee (Optional)',
        indicativeAed: 'From AED 1,000 – 2,000',
        notes: 'Add commercial + professional mix or extra activities to one licence',
      },
    ],
    timeline: [
      {
        phase: '01 // Activity Bundle & Quota Planning',
        duration: 'Day 1',
        summary: 'Select up to 3 aligned IFZA activities and fix initial visa quota.',
      },
      {
        phase: '02 // Passport KYC & Name Reservation',
        duration: 'Days 1–2',
        summary: 'Submit digital passport, photo, and residential proof for registrar clearance.',
      },
      {
        phase: '03 // Licence & Digital MOA Issuance',
        duration: 'Days 2–4',
        summary: 'Sign e-MOA and receive IFZA Commercial / Professional Trade Licence.',
      },
      {
        phase: '04 // Establishment Card, Visa & Banking',
        duration: 'Days 5–14',
        summary:
          'Activate immigration file, complete UAE residency biometrics, and file FTA/bank onboarding.',
      },
    ],
    faqs: [
      {
        question: 'Where is IFZA located?',
        answer:
          'IFZA operates at Dubai Digital Park in Dubai Silicon Oasis, issuing Dubai-emirate trade licences and Dubai residency visas.',
      },
      {
        question: 'Can IFZA companies have corporate shareholders (holding company ownership)?',
        answer:
          'Yes. Both individual founders and foreign corporate shareholders can own an IFZA LLC, subject to standard attested corporate documents.',
      },
      {
        question: 'Do I need to visit Dubai to incorporate an IFZA company?',
        answer:
          'No. Company incorporation and trade licence issuance are 100% digital; you only travel to Dubai for residency visa medical/Emirates ID biometrics and bank meetings if required.',
      },
      {
        question: 'Can I mix consulting and e-commerce trading on an IFZA licence?',
        answer:
          'Yes. IFZA explicitly supports combining professional and commercial activities within the same licence framework for a modest cross-activity fee.',
      },
      {
        question: 'Are multi-year IFZA licences worth it?',
        answer:
          'IFZA frequently offers multi-year licence bundles (2, 3, or 5 years) that lock in annual licence rates against future fee adjustments.',
      },
    ],
    relatedPostSlugs: [
      'uae-company-setup-cost-breakdown-2026-klay-consultants',
      'set-up-uae-company-remotely',
      'uae-corporate-tax-registration-guide',
    ],
  },
  'dmcc-free-zone': {
    turnaround: '5 to 10 Working Days',
    startingCostLabel: 'From AED 35,000 – 50,000+ (with flexi-desk)',
    idealFor: [
      'Global commodity traders, bullion/diamond dealers, energy desks, and shipping firms',
      'Web3, blockchain, gaming, and enterprise software platforms entering DMCC Crypto/Gaming Centres',
      'Established international groups prioritizing tier-1 UAE and global correspondent bank credibility',
      'Teams leasing commercial offices or freehold strata units in Jumeirah Lakes Towers (JLT)',
    ],
    regulatoryOverview: [
      'Dubai Multi Commodities Centre (DMCC) in Jumeirah Lakes Towers (JLT) has been named Global Free Zone of the Year by Financial Times fDi Intelligence nine consecutive times. For international B2B trade, regulated crypto/Web3 licensing, and institutional treasury credibility, DMCC sits at the apex of Dubai commercial Free Zones.',
      'Unlike entry-level virtual Free Zones, DMCC requires substantive onboarding: shareholder CVs, concise business plans, proof of address, mandatory annual audited financial statements, and a JLT flexi-desk or physical tenancy contract. That higher governance threshold is exactly why international banks view DMCC licences favourably.',
    ],
    feeBreakdown: [
      {
        item: 'DMCC Pre-Approval, Registration & MOA Fees',
        indicativeAed: 'AED 10,000 – 15,000 (One-time)',
        notes:
          'Initial application, name reservation, articles drafting, and incorporation processing',
      },
      {
        item: 'Annual DMCC Commercial / Crypto Licence',
        indicativeAed: 'AED 20,285 – 35,000+ / year',
        notes: 'Standard trading/consulting vs. specialized Crypto/VARA-linked activity fees',
      },
      {
        item: 'JLT Flexi-Desk or Physical Office Lease',
        indicativeAed: 'From AED 12,000 – 35,000+ / year',
        notes: 'Mandatory JLT address; physical serviced or fitted office expands visa quotas',
      },
      {
        item: 'Establishment Card & Visa Processing',
        indicativeAed: 'AED 6,500 – 8,500 / person',
        notes: 'DMCC portal visa administration, medical, and 2-year Emirates ID',
      },
    ],
    timeline: [
      {
        phase: '01 // Pre-Application & Business Plan Review',
        duration: 'Days 1–3',
        summary:
          'Prepare shareholder profiles, CVs, activity descriptions, and business summary for DMCC compliance.',
      },
      {
        phase: '02 // Provisional Approval & Document Verification',
        duration: 'Days 4–6',
        summary: 'Complete KYC verification (video/branch) and sign incorporation undertakings.',
      },
      {
        phase: '03 // JLT Office Lease & Licence Issuance',
        duration: 'Days 7–10',
        summary:
          'Execute flexi-desk or JLT tenancy contract and obtain DMCC Electronic Trade Licence.',
      },
      {
        phase: '04 // Establishment Card, Visas & Banking',
        duration: 'Weeks 2–4',
        summary: 'Issue residency visas and initiate tier-1 UAE/correspondent banking onboarding.',
      },
    ],
    faqs: [
      {
        question: 'Why does DMCC cost more than Meydan or IFZA?',
        answer:
          'DMCC is an institutional commodities and enterprise hub with JLT physical infrastructure, strict AML/audit standards, and global brand recognition that often eases tier-1 bank and international counterparty onboarding.',
      },
      {
        question: 'Does DMCC require an annual financial audit?',
        answer:
          'Yes. Every DMCC member company must submit annual audited financial statements prepared by a DMCC-approved auditor.',
      },
      {
        question: 'Can Web3 and crypto companies register in DMCC?',
        answer:
          'Yes — the DMCC Crypto Centre supports proprietary crypto trading, Web3 software, DLT technology, and advisory licences (subject to VARA clearance where regulated virtual-asset activities apply).',
      },
      {
        question: 'How many visas does a DMCC flexi-desk include?',
        answer:
          'A standard DMCC flexi-desk typically provides up to 2–3 visas, while serviced offices and physical commercial suites in JLT scale upward based on office area.',
      },
      {
        question: 'Do shareholders have to travel to Dubai during DMCC registration?',
        answer:
          'Most initial verification steps can be handled via DMCC digital video-KYC or authorized Power of Attorney; residency visas and bank KYC still require standard UAE biometrics.',
      },
    ],
    relatedPostSlugs: [
      'free-zone-vs-mainland-uae-company-setup-which-is-better',
      'uae-aml-kyc-compliance-for-businesses-complete-guide-klay-consultants',
      'uae-business-bank-account-opening-why-structure-matters-before-you-apply',
    ],
  },
  'difc-company-setup': {
    turnaround: '2 to 4 Weeks (Non-Regulated) · 3–6 Months (DFSA Regulated)',
    startingCostLabel: 'From USD 1,500/yr (Innovation Hub) to USD 20,000+ (Standard)',
    idealFor: [
      'Fintech, AI, and Web3 technology startups qualifying for the subsidised DIFC Innovation Licence',
      'Single Family Offices (SFOs), Prescribed Companies, and SPV wealth/equity holding vehicles',
      'Regional corporate headquarters requiring an English common-law court and statutory framework',
      'DFSA-regulated asset managers, wealth advisors, brokerages, and payment institutions',
    ],
    regulatoryOverview: [
      'Dubai International Financial Centre (DIFC) is the Middle East, Africa, and South Asia’s premier financial centre — governed by its own English-language common-law statutes and independent DIFC Courts rather than onshore civil courts. Global institutional investors, venture capital funds, and family offices routinely mandate DIFC or ADGM entities for shareholder agreements and asset protection.',
      'DIFC divides into two distinct tracks: Non-Regulated commercial/holding entities (including the subsidised DIFC Innovation Hub licence, Holding Companies, Prescribed Companies, and Family Offices overseen by the Registrar of Companies) and Financial Services regulated by the Dubai Financial Services Authority (DFSA). Klay Consultants structures your legal vehicle cleanly before filing with the DIFC ROC.',
    ],
    feeBreakdown: [
      {
        item: 'DIFC Innovation Licence (Subsidised Tech/AI Hub)',
        indicativeAed: 'Approx. AED 5,500 / year (USD 1,500)',
        notes:
          'Eligibility-screened 2-year subsidised tier for qualifying fintech/tech ventures + DIFC co-working desk',
      },
      {
        item: 'Prescribed Company (SPV / Holding) Registration & Renewal',
        indicativeAed: 'Approx. AED 4,000 – 5,500 / year',
        notes:
          'Requires qualifying applicant status (e.g. DIFC entity, affiliate, family office, or UAE nexus)',
      },
      {
        item: 'Standard Non-Regulated Commercial / Advisory Licence',
        indicativeAed: 'Approx. AED 44,000+ / year (USD 12,000+)',
        notes:
          'Includes ROC incorporation, commercial licence, and DIFC Data Protection registration',
      },
      {
        item: 'DIFC Office / Co-Working Lease & Establishment Card',
        indicativeAed: 'From AED 18,000 – 65,000+ / year',
        notes:
          'Innovation Hub desks for startups vs. Gate District physical offices for standard/DFSA firms',
      },
    ],
    timeline: [
      {
        phase: '01 // Regulatory Scope (ROC vs. DFSA) & Structure Design',
        duration: 'Week 1',
        summary:
          'Confirm whether your activities stay non-regulated or trigger DFSA authorization requirements.',
      },
      {
        phase: '02 // Initial Approval & ROC Portal Filing',
        duration: 'Weeks 1–2',
        summary:
          'Submit UBO disclosures, Articles of Association, and DIFC registered office confirmation.',
      },
      {
        phase: '03 // Certificate of Incorporation & Data Protection Filing',
        duration: 'Weeks 3–4',
        summary: 'Receive DIFC ROC licence, Data Protection registration, and Establishment Card.',
      },
      {
        phase: '04 // Executive Visas & Institutional Banking',
        duration: 'Weeks 4–6',
        summary: 'Process 3-year DIFC residency / Golden Visas and tier-1 bank onboarding.',
      },
    ],
    faqs: [
      {
        question: 'Do all DIFC companies require DFSA financial regulation?',
        answer:
          'No. Tech startups (Innovation Licence), holding companies, Prescribed Companies (SPVs), Single Family Offices, and non-financial consultancies are registered solely with the DIFC Registrar of Companies (ROC) without needing a DFSA licence.',
      },
      {
        question: 'Why do venture investors and family offices prefer DIFC or ADGM?',
        answer:
          'DIFC operates on English common law with independent DIFC Courts, enforceable SHA/drag-along/vesting terms, SPV ring-fencing, and global institutional familiarity.',
      },
      {
        question: 'Can a DIFC Prescribed Company hold UAE real estate or mainland shares?',
        answer:
          'Subject to qualifying applicant conditions under current DIFC Prescribed Company Regulations, Prescribed Companies are widely used for holding shares, real estate, and structured finance assets.',
      },
      {
        question: 'What is the difference between DIFC and ADGM?',
        answer:
          'Both are independent English common-law financial centres in the UAE (DIFC in Dubai, ADGM in Abu Dhabi). Choice typically depends on office/residency base, Innovation Hub subsidies, or DLT Foundation/SPV preferences.',
      },
      {
        question: 'Can a DIFC Innovation Licence sponsor UAE visas?',
        answer:
          'Yes — Innovation Hub co-working packages generally include 1 to 4+ DIFC residency visas depending on desk tier.',
      },
    ],
    relatedPostSlugs: [
      'difc-and-adgm-will-registration-a-modern-estate-planning-solution-for-expats-in-the-uae',
      'uae-holding-company-setup-complete-guide',
      'fintech-license-uae-vara-adgm-difc',
    ],
  },
  'wills-and-estate': {
    turnaround: '5 to 14 Working Days (Drafting to Registry Hearing)',
    startingCostLabel: 'From AED 7,500 (excluding government registry fees)',
    idealFor: [
      'Non-Muslim expat founders holding shares in Dubai Mainland, Free Zone, or DIFC/ADGM companies',
      'UAE property owners protecting Dubai and UAE real estate from default distribution uncertainty',
      'Parents with minor children in the UAE requiring formal legal guardianship appointments',
      'Families with assets split across the UAE and overseas requiring coordinated cross-border wills',
    ],
    regulatoryOverview: [
      'Under UAE Personal Status Law and Federal Decree-Law No. 41 of 2022 (Civil Personal Status for Non-Muslims), dying intestate (without a registered UAE will) can trigger frozen corporate bank accounts, halted share transfers, court-supervised probate delays, and uncertainty over minor guardianship while estates are settled.',
      'Klay Consultants coordinates end-to-end drafting and registration across the three authoritative UAE will registries: the DIFC Wills Service Centre (English-language common-law wills covering single or worldwide assets and business shares), the Abu Dhabi Judicial Department (ADJD) Non-Muslim Wills Registry, and Dubai Courts notary registrations — matching the exact registry to your asset mix and budget.',
    ],
    feeBreakdown: [
      {
        item: 'ADJD Non-Muslim Will Drafting & Registration',
        indicativeAed: 'AED 950 govt fee + legal drafting',
        notes:
          'Cost-effective federal-recognized bilingual registration accessible via remote video hearing across the UAE',
      },
      {
        item: 'DIFC Single Will (UAE Assets / Guardianship)',
        indicativeAed: 'AED 10,000 govt fee + drafting',
        notes:
          'English-language DIFC Court probate jurisdiction; Full, Property, Business Owners, Financial Assets, or Guardianship tiers',
      },
      {
        item: 'DIFC Mirror Wills (Husband & Wife)',
        indicativeAed: 'AED 15,000 govt fee + drafting',
        notes:
          'Joint family mirror coverage protecting both spouses, company shares, and guardianship',
      },
      {
        item: 'DIFC Foundations / ADGM Trust Structuring',
        indicativeAed: 'Custom fixed-fee quotation',
        notes:
          'For multi-generational succession avoiding probate altogether via perpetual corporate foundation governance',
      },
    ],
    timeline: [
      {
        phase: '01 // Asset, Shareholding & Guardianship Audit',
        duration: 'Days 1–3',
        summary:
          'Inventory UAE corporate shares, bank accounts, DLD title deeds, and minor guardianship priorities.',
      },
      {
        phase: '02 // Jurisdiction Selection & Legal Drafting',
        duration: 'Days 4–7',
        summary:
          'Prepare compliant DIFC English Will or ADJD bilingual Arabic/English Will without conflicting with home-country wills.',
      },
      {
        phase: '03 // Registry Compliance Check & Appointment',
        duration: 'Days 8–11',
        summary:
          'Upload supporting trade licences, passports, and title deeds and confirm remote/in-person registrar slot.',
      },
      {
        phase: '04 // Virtual Signing & Official Registry Grant',
        duration: 'Days 12–14',
        summary:
          'Complete notarized/DIFC video execution and receive officially registered digital Will certificate.',
      },
    ],
    faqs: [
      {
        question:
          'Does my UK, Indian, or European home-country will protect my Dubai company shares?',
        answer:
          'Relying solely on an overseas will often triggers lengthy cross-border legalisation, court translations, and multi-month account freezes in the UAE. Registering a dedicated UAE will (DIFC or ADJD) provides immediate local enforceability.',
      },
      {
        question: 'What is the main difference between a DIFC Will and an ADJD Will?',
        answer:
          'A DIFC Will operates purely in English under common-law probate through DIFC Courts (higher registry fee, zero Arabic translation needed). An ADJD Will is much lower cost, drafted bilingually (English/Arabic), and covers assets across the UAE.',
      },
      {
        question: 'Can my will specifically protect business shares and company bank continuity?',
        answer:
          'Yes. Both DIFC Business Owners Wills and properly structured ADJD Wills can govern your Mainland or Free Zone shareholding alongside matching MOA succession clauses.',
      },
      {
        question: 'Why do families add temporary & permanent guardianship clauses?',
        answer:
          'Without registered UAE guardianship instructions, minor children can temporarily face uncertainty if both parents are incapacitated. A guardianship clause designates immediate interim and permanent guardians.',
      },
      {
        question: 'When is a DIFC or ADGM Foundation better than a Will?',
        answer:
          'Foundations own corporate shares and properties perpetually in their own legal personality — transferring beneficial governance cleanly across generations without probate court execution.',
      },
    ],
    relatedPostSlugs: [
      'difc-wills-vs-abu-dhabi-wills-registry-which-should-you-choose-klay-consultants',
      'including-business-shares-in-your-uae-will-klay-consultants',
      'what-happens-if-you-die-without-a-will-in-the-uae',
    ],
  },
};
