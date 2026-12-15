/*
 * CreditLens — model-data.js
 * ---------------------------------------------------------------------------
 * SINGLE SOURCE OF TRUTH for the CreditLens rule-based model.
 * The simulator, the "How the Model Works" tables, the reference/evidence
 * mapping, and the automated tests all read from this file. Do not copy rule
 * values anywhere else.
 *
 * IMPORTANT: every numerical weight in this file is a HYPOTHETICAL GROUP
 * MODELING JUDGMENT on an ordinal scale (±5 / ±10 / ±15 / ±20). Literature is
 * cited for the DIRECTION of a relationship, not for its exact magnitude.
 * No weight represents a measured change in real lending outcomes.
 * ---------------------------------------------------------------------------
 */
(function (root) {
  'use strict';

  var META = {
    title: 'CreditLens: The Ethics of AI-Powered Credit Scoring',
    version: '1.0.0',
    baseline: 50,
    min: 0,
    max: 100,
    weightStatus: 'Hypothetical — pending group approval',
    sensitivityLevels: [0.8, 1.0, 1.2]
  };

  /* ------------------------------------------------------------------ */
  /* Interpretation bands (hypothetical teaching conventions)            */
  /* ------------------------------------------------------------------ */
  var BANDS = [
    { min: 80, max: 100, id: 'strong', label: 'Strong modeled outcome', symbol: '▲▲' },
    { min: 60, max: 79.999, id: 'favorable', label: 'Favorable modeled outcome with limitations', symbol: '▲' },
    { min: 40, max: 59.999, id: 'moderate', label: 'Moderate concern', symbol: '◆' },
    { min: 0, max: 39.999, id: 'significant', label: 'Significant concern', symbol: '▼' }
  ];

  /* ------------------------------------------------------------------ */
  /* Weight scale                                                        */
  /* ------------------------------------------------------------------ */
  var WEIGHT_SCALE = [
    { value: 5, label: 'Limited modeled influence', guidance: 'Secondary, indirect, or highly uncertain effect; evidence supports direction only weakly or the effect depends on implementation.' },
    { value: 10, label: 'Moderate modeled influence', guidance: 'Direct effect with credible support for its direction, but magnitude depends strongly on context.' },
    { value: 15, label: 'Substantial modeled influence', guidance: 'Direct, well-documented relationship that the group judges to be a primary driver of this indicator.' },
    { value: 20, label: 'Major modeled influence', guidance: 'Reserved for the decision the group judges to be the dominant lever for this indicator, typically where law or regulators treat the issue as central.' }
  ];

  /* ------------------------------------------------------------------ */
  /* Course concepts (IS 201 dimensions)                                 */
  /* ------------------------------------------------------------------ */
  var CONCEPTS = {
    EQ: { label: 'Equity and Social Justice', required: true },
    GOVC: { label: 'Technology Governance and Responsible Innovation', required: true },
    SUSC: { label: 'Computing and Sustainability', required: true },
    ETH: { label: 'Ethical Frameworks and Professional Responsibility', required: false },
    PRIVC: { label: 'Privacy, Data, and Digital Rights', required: false },
    CYB: { label: 'Cybersecurity', required: false },
    AI: { label: 'Artificial Intelligence and Algorithmic Accountability', required: false },
    SWD: { label: 'Responsible Software Development', required: false }
  };

  /* ------------------------------------------------------------------ */
  /* Ethical frameworks                                                  */
  /* ------------------------------------------------------------------ */
  var FRAMEWORKS = {
    UTIL: { label: 'Utilitarianism', question: 'Which configuration produces the greatest balance of benefits over harms across everyone affected — borrowers, the institution, and the environment?', focus: 'Aggregate access to credit, lending losses, operating costs, and environmental consequences.' },
    DEON: { label: 'Deontological ethics', question: 'Which duties does the institution owe applicants regardless of outcomes — honesty, explanation, confidentiality, care?', focus: 'Institutional and professional duties, honest explanations, privacy obligations, respect for applicants as persons.' },
    RIGHTS: { label: 'Rights-based ethics', question: 'Which configuration respects applicants’ autonomy, privacy, fair treatment, correction, and procedural protections?', focus: 'Data-subject rights, right to be informed, right to contest and correct, protection from unjustified surveillance.' },
    JUST: { label: 'Justice and fairness', question: 'How are opportunities, benefits, burdens, and risks distributed — especially for underserved and thin-file applicants?', focus: 'Distribution of access, discrimination risk, treatment of disadvantaged groups, who bears model errors.' },
    VIRTUE: { label: 'Virtue ethics', question: 'What would a prudent, honest, responsible lender and a conscientious AI professional do?', focus: 'Prudence, integrity, transparency, responsibility, and institutional character.' }
  };

  /* ------------------------------------------------------------------ */
  /* Indicators                                                          */
  /* ------------------------------------------------------------------ */
  var INDICATORS = [
    { id: 'INC', code: 'I1', name: 'Financial Inclusion', concept: 'EQ', short: 'Inclusion',
      definition: 'Modeled potential for qualified underserved applicants — including thin-file and first-time borrowers — to access credit.',
      high: 'Policy design gives qualified underserved applicants more ways to demonstrate creditworthiness.',
      low: 'Policy design is likely to exclude financially capable applicants who lack documented histories.',
      caveat: 'Inclusion is not the same as approval volume; inclusion without affordability assessment can harm borrowers (see Credit Risk Management).' },
    { id: 'FAIR', code: 'I2', name: 'Algorithmic Fairness', concept: 'EQ', short: 'Fairness',
      definition: 'Modeled safeguards against unjustified discrimination, proxy bias, and unequal treatment of groups.',
      high: 'Strong safeguards make proxy discrimination more detectable and correctable.',
      low: 'Configuration makes proxy bias or unequal error rates more likely and harder to detect.',
      caveat: 'No single fairness metric is satisfied by all configurations; formal fairness criteria can conflict (Kleinberg et al., 2017).' },
    { id: 'GOV', code: 'I3', name: 'Governance and Accountability', concept: 'GOVC', short: 'Governance',
      definition: 'Modeled oversight, transparency, auditability, contestability, and institutional responsibility.',
      high: 'Decisions can be explained, reviewed, contested, and attributed to responsible people.',
      low: 'Decisions are hard to explain or contest and responsibility is diffuse.',
      caveat: 'A high score is not a legal compliance assessment.' },
    { id: 'SUS', code: 'I4', name: 'Computing Sustainability', concept: 'SUSC', short: 'Sustainability',
      definition: 'Modeled efficiency of computational resources, energy use, and model lifecycle practices.',
      high: 'Computing demand is proportionate and lifecycle practices limit unnecessary energy use.',
      low: 'Configuration implies heavy, frequent, or redundant computation and storage.',
      caveat: 'No configuration has zero environmental impact, including renewable-powered computing.' },
    { id: 'PRIV', code: 'I5', name: 'Privacy and Digital Rights', concept: 'PRIVC', short: 'Privacy',
      definition: 'Modeled respect for data minimization, purpose limitation, autonomy, correction, and appropriate retention.',
      high: 'Data processing is proportionate, purpose-bound, and applicants can understand and correct it.',
      low: 'Configuration implies intrusive, excessive, or long-retained processing of personal data.',
      caveat: 'Scores do not establish compliance with the Data Privacy Act of 2012 or any NPC issuance.' },
    { id: 'RISK', code: 'I6', name: 'Credit Risk Management', concept: 'GOVC', short: 'Credit risk',
      definition: 'Modeled capacity to manage repayment uncertainty, responsible lending, affordability, and over-indebtedness.',
      high: 'Configuration supports prudent, affordability-aware lending decisions.',
      low: 'Configuration increases exposure to default and to borrower over-indebtedness.',
      caveat: 'This is NOT a probability of default and not a prudential risk metric.' },
    { id: 'SEC', code: 'I7', name: 'Cybersecurity Resilience', concept: 'CYB', short: 'Security',
      definition: 'Modeled protection against unauthorized access, data breaches, manipulation, and model-related security risks.',
      high: 'Smaller attack surface and stronger controls reduce breach and manipulation risks.',
      low: 'Large data holdings or weak controls increase breach impact and manipulation risk.',
      caveat: 'Not a security assessment; real resilience depends on implementation and testing.' },
    { id: 'OPS', code: 'I8', name: 'Operational Efficiency', concept: 'GOVC', short: 'Efficiency',
      definition: 'Modeled processing efficiency, implementation burden, review workload, and institutional resource requirements.',
      high: 'Low implementation burden and fast processing.',
      low: 'High staffing, review, integration, or infrastructure burden.',
      caveat: 'Efficiency is an institutional value; it can conflict with applicant protections and is not an ethical goal by itself.' }
  ];

  /* ------------------------------------------------------------------ */
  /* Stakeholders                                                        */
  /* ------------------------------------------------------------------ */
  var STAKEHOLDERS = [
    { id: 'THIN', name: 'Thin-file and first-time borrowers', rights: ['Fair and equitable treatment', 'Access to financial services', 'Right to be informed and to contest decisions'], interest: 'A fair chance to demonstrate creditworthiness without surrendering excessive personal data.' },
    { id: 'EST', name: 'Existing borrowers with established credit histories', rights: ['Data privacy', 'Accurate and fair assessment'], interest: 'Continued fair access; protection of the extensive records already held about them.' },
    { id: 'INF', name: 'Informal workers and microentrepreneurs', rights: ['Access to financial services', 'Non-discrimination', 'Data privacy'], interest: 'Recognition of irregular or informal income without surveillance or proxy discrimination.' },
    { id: 'FI', name: 'Financial institutions', rights: ['Duty of care and fair dealing (obligation)', 'Legitimate interest in managing credit risk'], interest: 'Sustainable growth, manageable losses, regulatory standing, and reputational trust.' },
    { id: 'LO', name: 'Loan officers and risk management personnel', rights: ['Meaningful authority and information to review decisions', 'Manageable workload'], interest: 'Tools that support, rather than replace or overload, professional judgment.' },
    { id: 'DPO', name: 'Data protection officers', rights: ['Authority to enforce privacy principles (obligation)'], interest: 'Proportionate data collection, defined retention, and defensible processing.' },
    { id: 'DEV', name: 'Software developers and AI professionals', rights: ['Professional obligations under codes of ethics'], interest: 'Maintainable, testable, explainable systems they can be professionally accountable for.' },
    { id: 'REG', name: 'Government regulators', rights: ['Supervisory authority (obligation)', 'Public interest in fair and stable finance'], interest: 'Auditable, explainable, consumer-protective credit decisions.' },
    { id: 'ENV', name: 'Communities and the environment', rights: ['Intergenerational and environmental interests'], interest: 'Lower energy and resource demand from digital infrastructure.' }
  ];

  /* ------------------------------------------------------------------ */
  /* Source registry (see references.html for APA 7 entries)            */
  /* verification:                                                      */
  /*   'checked'  — existence/URL confirmed online during development by */
  /*                the AI assistant; group must still read and confirm  */
  /*                the specific section relied on.                      */
  /*   'pending'  — details from AI recall; PENDING VERIFICATION by group*/
  /* type: law | regulation | guideline | standard | empirical | scholarly */
  /* ------------------------------------------------------------------ */
  var SOURCES = [
    { id: 'S01', type: 'law', jurisdiction: 'Philippines', verification: 'pending',
      apa: 'Republic Act No. 10173. (2012). Data Privacy Act of 2012. Official Gazette of the Republic of the Philippines.',
      url: 'https://www.officialgazette.gov.ph/2012/08/15/republic-act-no-10173/',
      section: 'Sec. 11 (general data privacy principles: transparency, legitimate purpose, proportionality); Sec. 16 (rights of the data subject); Sec. 20 (security of personal information).',
      supports: 'Legal basis for proportionality, purpose limitation, data-subject rights (including information and correction), and security obligations. Supports the direction of privacy and security rules; does not supply magnitudes.' },
    { id: 'S02', type: 'law', jurisdiction: 'Philippines', verification: 'pending',
      apa: 'Republic Act No. 9510. (2008). Credit Information System Act. Official Gazette of the Republic of the Philippines.',
      url: 'https://www.officialgazette.gov.ph/2008/10/31/republic-act-no-9510/',
      section: 'Declaration of policy; creation of the Credit Information Corporation.',
      supports: 'Context: the Philippine state policy of improving access to credit by establishing a comprehensive credit information system, recognizing that lack of credit information limits access.' },
    { id: 'S03', type: 'law', jurisdiction: 'Philippines', verification: 'checked',
      apa: 'Republic Act No. 11765. (2022). Financial Products and Services Consumer Protection Act. Senate of the Philippines.',
      url: 'https://lawphil.net/statutes/repacts/ra2022/ra_11765_2022.html',
      section: 'Rights of financial consumers (equitable and fair treatment; disclosure and transparency; protection of consumer assets and data; redress/complaints handling).',
      supports: 'Supports rules on explanations, fair treatment, consumer data protection, and complaint/appeal mechanisms.' },
    { id: 'S04', type: 'regulation', jurisdiction: 'Philippines', verification: 'checked',
      apa: 'National Privacy Commission. (2020). NPC Circular No. 20-01: Guidelines on the processing of personal data for loan-related transactions.',
      url: 'https://privacy.gov.ph/wp-content/uploads/2022/02/NPC-Circular-No.-20-01.pdf',
      section: 'Limits on unnecessary processing and app permissions (e.g., contact lists); retention limits for denied applicants and fully paid borrowers.',
      supports: 'Directly supports the direction of rules that penalize extensive/behavioral data collection and long retention in lending.' },
    { id: 'S05', type: 'regulation', jurisdiction: 'Philippines', verification: 'checked',
      apa: 'National Privacy Commission. (2022). NPC Circular No. 2022-02: Amending NPC Circular No. 20-01 on the guidelines on the processing of personal data for loan-related transactions.',
      url: 'https://privacy.gov.ph/wp-content/uploads/2023/05/NPC-Circular-No.-2022-%E2%80%93-02-Amending-20-01-Loan-Related-Transactions.pdf',
      section: 'Provisions on guarantors and character references; just-in-time notices before consent.',
      supports: 'Supports transparency and consent-related rules for lending data processing.' },
    { id: 'S06', type: 'regulation', jurisdiction: 'Philippines', verification: 'pending',
      apa: 'Bangko Sentral ng Pilipinas. (2022). Circular No. 1160, Series of 2022: Amended regulations and guidelines on financial consumer protection framework.',
      url: 'https://www.bsp.gov.ph/Regulations/Issuances/2022/1160.pdf',
      section: 'Financial consumer protection standards; financial consumer protection assistance mechanism (complaints handling).',
      supports: 'Supports fair treatment, disclosure, and complaints/redress rules for BSP-supervised institutions. (Existence and date confirmed via secondary coverage; URL pattern pending verification.)' },
    { id: 'S07', type: 'regulation', jurisdiction: 'Philippines', verification: 'checked',
      apa: 'Bangko Sentral ng Pilipinas. (2017). Circular No. 982, Series of 2017: Enhanced guidelines on information security management.',
      url: 'https://lpr.adb.org/sites/default/files/2024-05/philippines-c982.pdf',
      section: 'Information security risk management framework; board and senior management responsibility.',
      supports: 'Supports cybersecurity resilience and governance rules for supervised financial institutions.' },
    { id: 'S08', type: 'guideline', jurisdiction: 'Philippines', verification: 'checked',
      apa: 'Bangko Sentral ng Pilipinas. (2022). National strategy for financial inclusion 2022–2028.',
      url: 'https://www.bsp.gov.ph/SitePages/InclusiveFinance/InclusiveFinance.aspx',
      section: 'Strategy outcomes: reduced disparities in inclusion, financial health, empowered consumers, MSME access to finance.',
      supports: 'Policy context for treating inclusion of underserved and MSME borrowers as a public objective.' },
    { id: 'S09', type: 'empirical', jurisdiction: 'Philippines', verification: 'checked',
      apa: 'Bangko Sentral ng Pilipinas. (2022). 2021 financial inclusion survey.',
      url: 'https://psa.gov.ph/system/files/ss_ssd/Press%2520Release%2520-%25202021%2520Financial%2520Inclusion%2520Survey.pdf',
      section: 'Headline account-ownership results (reported as 56% of adults in 2021 vs. 29% in 2019; figures taken from PSA/press coverage, primary BSP report pending verification).',
      supports: 'Context: large shares of Filipino adults remain outside formal finance, so many applicants are likely to be thin-file.' },
    { id: 'S10', type: 'empirical', jurisdiction: 'International', verification: 'pending',
      apa: 'Demirgüç-Kunt, A., Klapper, L., Singer, D., & Ansar, S. (2022). The Global Findex Database 2021: Financial inclusion, digital payments, and resilience in the age of COVID-19. World Bank.',
      url: 'https://openknowledge.worldbank.org/entities/publication/b74e1909-3ecf-5009-b51c-8527fc4eefeb',
      section: 'Account ownership and borrowing patterns in developing economies.',
      supports: 'Context: global evidence on unbanked populations and reliance on informal borrowing.' },
    { id: 'S11', type: 'standard', jurisdiction: 'International (U.S. voluntary framework)', verification: 'pending',
      apa: 'National Institute of Standards and Technology. (2023). Artificial intelligence risk management framework (AI RMF 1.0) (NIST AI 100-1). U.S. Department of Commerce.',
      url: 'https://doi.org/10.6028/NIST.AI.100-1',
      section: 'Trustworthy AI characteristics (valid and reliable; safe; secure and resilient; accountable and transparent; explainable and interpretable; privacy-enhanced; fair with harmful bias managed); GOVERN and MEASURE functions.',
      supports: 'Voluntary guidance supporting continuous measurement, documentation, explainability, and human oversight. Not a Philippine legal requirement.' },
    { id: 'S12', type: 'standard', jurisdiction: 'International (U.S. voluntary framework)', verification: 'pending',
      apa: 'National Institute of Standards and Technology. (2024). The NIST cybersecurity framework (CSF) 2.0 (NIST CSWP 29). U.S. Department of Commerce.',
      url: 'https://doi.org/10.6028/NIST.CSWP.29',
      section: 'Functions: Govern, Identify, Protect, Detect, Respond, Recover.',
      supports: 'Voluntary guidance supporting access control, data security, and continuous monitoring rules. Not a Philippine legal requirement.' },
    { id: 'S13', type: 'guideline', jurisdiction: 'International', verification: 'pending',
      apa: 'Organisation for Economic Co-operation and Development. (2019, amended 2024). Recommendation of the Council on artificial intelligence (OECD/LEGAL/0449).',
      url: 'https://legalinstruments.oecd.org/en/instruments/OECD-LEGAL-0449',
      section: 'Principles on fairness, transparency and explainability, robustness and security, and accountability.',
      supports: 'International principles supporting transparency, contestability, and accountability rules.' },
    { id: 'S14', type: 'guideline', jurisdiction: 'International', verification: 'pending',
      apa: 'UNESCO. (2021). Recommendation on the ethics of artificial intelligence. United Nations Educational, Scientific and Cultural Organization.',
      url: 'https://unesdoc.unesco.org/ark:/48223/pf0000381137',
      section: 'Values and principles including proportionality, human oversight and determination, transparency and explainability, fairness, and environment and ecosystem flourishing.',
      supports: 'Supports human oversight, proportionality of data use, and environmental sustainability of AI.' },
    { id: 'S15', type: 'guideline', jurisdiction: 'International (professional)', verification: 'pending',
      apa: 'Association for Computing Machinery. (2018). ACM code of ethics and professional conduct.',
      url: 'https://www.acm.org/code-of-ethics',
      section: 'Principles 1.2 (avoid harm), 1.4 (be fair and take action not to discriminate), 1.6 (respect privacy), 2.5 (comprehensive evaluations of computing systems and risks), 3.7 (recognize systems that become integrated into society).',
      supports: 'Professional responsibility basis for auditing, privacy, and developer accountability rules.' },
    { id: 'S16', type: 'empirical', jurisdiction: 'International (Germany)', verification: 'pending',
      apa: 'Berg, T., Burg, V., Gombović, A., & Puri, M. (2020). On the rise of FinTechs: Credit scoring using digital footprints. The Review of Financial Studies, 33(7), 2845–2897.',
      url: 'https://doi.org/10.1093/rfs/hhz099',
      section: 'Findings on predictive power of simple digital footprint variables, including for unscored customers.',
      supports: 'Supports the direction that extensive digital/behavioral data can add predictive information for unscored applicants; context differs from the Philippines.' },
    { id: 'S17', type: 'empirical', jurisdiction: 'International', verification: 'pending',
      apa: 'Óskarsdóttir, M., Bravo, C., Sarraute, C., Vanthienen, J., & Baesens, B. (2019). The value of big data for credit scoring: Enhancing financial inclusion using mobile phone data and social network analytics. Applied Soft Computing, 74, 26–39.',
      url: 'https://doi.org/10.1016/j.asoc.2018.10.004',
      section: 'Mobile phone and social network data in credit scoring.',
      supports: 'Supports the direction that alternative data can improve inclusion; also illustrates how intrusive data sources (call networks) raise privacy concerns.' },
    { id: 'S18', type: 'empirical', jurisdiction: 'International (U.S.)', verification: 'pending',
      apa: 'Fuster, A., Goldsmith-Pinkham, P., Ramadorai, T., & Walther, A. (2022). Predictably unequal? The effects of machine learning on credit markets. The Journal of Finance, 77(1), 5–47.',
      url: 'https://doi.org/10.1111/jofi.13090',
      section: 'Distributional effects of moving from simpler to more flexible models.',
      supports: 'Supports that more flexible ML can change predictive accuracy while distributing gains and losses unequally across groups.' },
    { id: 'S19', type: 'empirical', jurisdiction: 'International (U.S.)', verification: 'pending',
      apa: 'Bartlett, R., Morse, A., Stanton, R., & Wallace, N. (2022). Consumer-lending discrimination in the FinTech era. Journal of Financial Economics, 143(1), 30–56.',
      url: 'https://doi.org/10.1016/j.jfineco.2021.05.047',
      section: 'Pricing disparities in algorithmic and face-to-face lending.',
      supports: 'Supports that algorithmic lending can reduce some forms of discrimination but does not eliminate disparities; auditing remains necessary.' },
    { id: 'S20', type: 'scholarly', jurisdiction: 'International (U.S.)', verification: 'pending',
      apa: 'Hurley, M., & Adebayo, J. (2016). Credit scoring in the era of big data. Yale Journal of Law and Technology, 18(1), 148–216.',
      url: 'https://openyls.law.yale.edu/server/api/core/bitstreams/a8c7f4e3-ae53-4c43-b6cd-1223a5703c32/content',
      section: 'Risks of big-data scoring: opacity, inaccuracy, proxy discrimination, limited contestability.',
      supports: 'Supports rules penalizing extensive behavioral data and opaque models on fairness, governance, and privacy.' },
    { id: 'S21', type: 'empirical', jurisdiction: 'International (U.S.)', verification: 'checked',
      apa: 'Blattner, L., & Nelson, S. (2021). How costly is noise? Data and disparities in consumer credit (arXiv:2105.07554). arXiv.',
      url: 'https://arxiv.org/abs/2105.07554',
      section: 'Credit scores are noisier for historically underserved groups, driven mainly by thin credit-report data rather than model fit.',
      supports: 'Supports that relying only on traditional credit data disadvantages thin-file groups, and that better data (not just a different model) matters.' },
    { id: 'S22', type: 'empirical', jurisdiction: 'International (U.S.)', verification: 'checked',
      apa: 'Di Maggio, M., Ratnadiwakara, D., & Carmichael, D. (2022). Invisible primes: Fintech lending with alternative data (NBER Working Paper No. 29840). National Bureau of Economic Research.',
      url: 'https://www.nber.org/papers/w29840.pdf',
      section: 'Borrowers with low scores/thin files who are low risk (“invisible primes”); gains driven primarily by alternative data, model sophistication adding gains where traditional information is extensive.',
      supports: 'Supports positive inclusion effects of alternative data and the claim that model complexity is not the main driver of thin-file inclusion.' },
    { id: 'S23', type: 'scholarly', jurisdiction: 'International', verification: 'pending',
      apa: 'Rudin, C. (2019). Stop explaining black box machine learning models for high stakes decisions and use interpretable models instead. Nature Machine Intelligence, 1(5), 206–215.',
      url: 'https://doi.org/10.1038/s42256-019-0048-x',
      section: 'Argument that interpretable models often perform comparably on structured data; risks of post-hoc explanations.',
      supports: 'Supports not assuming complex models are more accurate and the governance value of interpretable models.' },
    { id: 'S24', type: 'scholarly', jurisdiction: 'International', verification: 'pending',
      apa: 'Barocas, S., Hardt, M., & Narayanan, A. (2023). Fairness and machine learning: Limitations and opportunities. MIT Press.',
      url: 'https://fairmlbook.org/pdf/fairmlbook.pdf',
      section: 'Classification thresholds and error trade-offs; proxies and redundant encodings of protected attributes.',
      supports: 'Supports threshold trade-off rules and proxy-discrimination rules.' },
    { id: 'S25', type: 'scholarly', jurisdiction: 'International', verification: 'pending',
      apa: 'Raji, I. D., Smart, A., White, R. N., Mitchell, M., Gebru, T., Hutchinson, B., Smith-Loud, J., Theron, D., & Barnes, P. (2020). Closing the AI accountability gap: Defining an end-to-end framework for internal algorithmic auditing. In Proceedings of the 2020 Conference on Fairness, Accountability, and Transparency (pp. 33–44). ACM.',
      url: 'https://doi.org/10.1145/3351095.3372873',
      section: 'Internal audit framework across the AI lifecycle.',
      supports: 'Supports governance and fairness benefits of structured, recurring auditing.' },
    { id: 'S26', type: 'empirical', jurisdiction: 'International', verification: 'pending',
      apa: 'Parasuraman, R., & Manzey, D. H. (2010). Complacency and bias in human use of automation: An attentional integration. Human Factors, 52(3), 381–410.',
      url: 'https://doi.org/10.1177/0018720810376055',
      section: 'Automation bias and complacency.',
      supports: 'Supports that human review without meaningful information can degrade into rubber-stamping.' },
    { id: 'S27', type: 'empirical', jurisdiction: 'International', verification: 'pending',
      apa: 'Green, B., & Chen, Y. (2019). The principles and limits of algorithm-in-the-loop decision making. Proceedings of the ACM on Human-Computer Interaction, 3(CSCW), Article 50.',
      url: 'https://doi.org/10.1145/3359152',
      section: 'Experimental evidence on how people use (and misuse) algorithmic risk assessments.',
      supports: 'Supports that human oversight improves accountability but does not automatically improve fairness or consistency.' },
    { id: 'S28', type: 'scholarly', jurisdiction: 'International', verification: 'pending',
      apa: 'Wachter, S., Mittelstadt, B., & Russell, C. (2018). Counterfactual explanations without opening the black box: Automated decisions and the GDPR. Harvard Journal of Law & Technology, 31(2), 841–887.',
      url: 'https://jolt.law.harvard.edu/assets/articlePDFs/v31/Counterfactual-Explanations-without-Opening-the-Black-Box-Sandra-Wachter-et-al.pdf',
      section: 'Counterfactual explanations as a means for applicants to understand, contest, and alter decisions.',
      supports: 'Supports rules on individualized reasons and correction. (Discusses EU GDPR — foreign law, used for ethical reasoning only.)' },
    { id: 'S29', type: 'empirical', jurisdiction: 'International', verification: 'pending',
      apa: 'Strubell, E., Ganesh, A., & McCallum, A. (2019). Energy and policy considerations for deep learning in NLP. In Proceedings of the 57th Annual Meeting of the Association for Computational Linguistics (pp. 3645–3650). ACL.',
      url: 'https://doi.org/10.18653/v1/P19-1355',
      section: 'Energy and carbon costs of training and tuning models.',
      supports: 'Supports the direction that resource-intensive training and frequent retraining increase energy use. (Concerns large NLP models; magnitude does not transfer to credit models.)' },
    { id: 'S30', type: 'scholarly', jurisdiction: 'International', verification: 'pending',
      apa: 'Schwartz, R., Dodge, J., Smith, N. A., & Etzioni, O. (2020). Green AI. Communications of the ACM, 63(12), 54–63.',
      url: 'https://doi.org/10.1145/3381831',
      section: 'Efficiency as an evaluation criterion for AI research and practice.',
      supports: 'Supports treating computational efficiency as an ethical design criterion.' },
    { id: 'S31', type: 'empirical', jurisdiction: 'International', verification: 'pending',
      apa: 'Patterson, D., Gonzalez, J., Le, Q., Liang, C., Munguia, L.-M., Rothchild, D., So, D., Texier, M., & Dean, J. (2021). Carbon emissions and large neural network training (arXiv:2104.10350). arXiv.',
      url: 'https://arxiv.org/abs/2104.10350',
      section: 'Effects of model choice, hardware, and data-center location/energy mix on emissions.',
      supports: 'Supports that efficient models and lower-carbon computing arrangements can reduce (not eliminate) emissions.' },
    { id: 'S32', type: 'empirical', jurisdiction: 'International', verification: 'pending',
      apa: 'Henderson, P., Hu, J., Romoff, J., Brunskill, E., Jurafsky, D., & Pineau, J. (2020). Towards the systematic reporting of the energy and carbon footprints of machine learning. Journal of Machine Learning Research, 21(248), 1–43.',
      url: 'https://jmlr.org/papers/v21/20-312.html',
      section: 'Measurement and reporting of ML energy and carbon.',
      supports: 'Supports that computing impacts must be measured rather than assumed to be zero.' },
    { id: 'S33', type: 'scholarly', jurisdiction: 'International', verification: 'pending',
      apa: 'Gama, J., Žliobaitė, I., Bifet, A., Pechenizkiy, M., & Bouchachia, A. (2014). A survey on concept drift adaptation. ACM Computing Surveys, 46(4), Article 44.',
      url: 'https://doi.org/10.1145/2523813',
      section: 'Concept drift detection and model adaptation strategies.',
      supports: 'Supports monitoring and retraining rules (drift degrades performance if undetected; triggered retraining depends on detection).' },
    { id: 'S34', type: 'scholarly', jurisdiction: 'International', verification: 'pending',
      apa: 'Sculley, D., Holt, G., Golovin, D., Davydov, E., Phillips, T., Ebner, D., Chaudhary, V., Young, M., Crespo, J.-F., & Dennison, D. (2015). Hidden technical debt in machine learning systems. In Advances in Neural Information Processing Systems 28 (pp. 2503–2511).',
      url: 'https://papers.nips.cc/paper/2015/hash/86df7dcfd896fcaf2674f757a2463eba-Abstract.html',
      section: 'Maintenance costs of complex ML systems.',
      supports: 'Supports operational-burden rules for complex models and data pipelines.' },
    { id: 'S35', type: 'empirical', jurisdiction: 'International', verification: 'pending',
      apa: 'Shokri, R., Stronati, M., Song, C., & Shmatikov, V. (2017). Membership inference attacks against machine learning models. In 2017 IEEE Symposium on Security and Privacy (pp. 3–18). IEEE.',
      url: 'https://doi.org/10.1109/SP.2017.41',
      section: 'Privacy leakage from trained models.',
      supports: 'Supports model-related security/privacy risk rules.' },
    { id: 'S36', type: 'empirical', jurisdiction: 'International', verification: 'pending',
      apa: 'Milli, S., Schmidt, L., Dragan, A. D., & Hardt, M. (2019). Model reconstruction from model explanations. In Proceedings of the Conference on Fairness, Accountability, and Transparency (pp. 1–9). ACM.',
      url: 'https://doi.org/10.1145/3287560.3287562',
      section: 'Explanations can leak model information.',
      supports: 'Supports the modest security cost of very detailed public explanations.' },
    { id: 'S37', type: 'scholarly', jurisdiction: 'International', verification: 'pending',
      apa: 'Hardt, M., Megiddo, N., Papadimitriou, C., & Wootters, M. (2016). Strategic classification. In Proceedings of the 2016 ACM Conference on Innovations in Theoretical Computer Science (pp. 111–122). ACM.',
      url: 'https://doi.org/10.1145/2840728.2840730',
      section: 'Applicants adapting behavior to a known classifier (gaming).',
      supports: 'Supports the modest gaming-risk cost of fully transparent criteria.' },
    { id: 'S38', type: 'scholarly', jurisdiction: 'International', verification: 'pending',
      apa: 'Kleinberg, J., Mullainathan, S., & Raghavan, M. (2017). Inherent trade-offs in the fair determination of risk scores. In 8th Innovations in Theoretical Computer Science Conference (ITCS 2017) (Article 43). Schloss Dagstuhl–Leibniz-Zentrum für Informatik.',
      url: 'https://doi.org/10.4230/LIPIcs.ITCS.2017.43',
      section: 'Impossibility of simultaneously satisfying several fairness criteria.',
      supports: 'Model-wide limitation: no single fairness score captures all fairness definitions.' },
    { id: 'S39', type: 'law', jurisdiction: 'European Union (foreign — not Philippine law)', verification: 'pending',
      apa: 'Regulation (EU) 2024/1689 of the European Parliament and of the Council of 13 June 2024 laying down harmonised rules on artificial intelligence (Artificial Intelligence Act). (2024). Official Journal of the European Union.',
      url: 'https://eur-lex.europa.eu/eli/reg/2024/1689/oj',
      section: 'Annex III (creditworthiness evaluation listed as high-risk); Art. 14 (human oversight).',
      supports: 'Comparative illustration of how another jurisdiction treats AI credit scoring as high-risk. NOT a Philippine legal obligation.' }
  ];

  /* ------------------------------------------------------------------ */
  /* Decision variables, options and DIRECT RULES                       */
  /* Rule tuple helper: r(indicator, effect, rationale, sources,         */
  /*   stakeholders, frameworks, magnitudeNote?)                         */
  /* ------------------------------------------------------------------ */
  function r(ind, eff, why, src, stk, fw, mag) {
    return { indicator: ind, effect: eff, rationale: why, sources: src, stakeholders: stk, frameworks: fw, magnitude: mag || null };
  }

  var VARIABLES = [
    {
      id: 'V1', key: 'data', name: 'Credit Assessment Data', concepts: ['EQ', 'PRIVC', 'CYB'],
      question: 'What information may the model use to assess applicants?',
      options: [
        { id: 'A', label: 'Traditional credit and documented income records', short: 'Traditional records',
          description: 'Credit bureau records, payslips, ITRs, and bank statements only.',
          tooltip: 'Well-understood and proportionate, but thin-file applicants often have no such records (Blattner & Nelson, 2021).',
          assumption: 'Assumes many applicants lack bureau history or documented income, consistent with Philippine inclusion data (S09).',
          limitation: 'Ignores that some traditional records also contain errors and historical bias.',
          rules: [
            r('INC', -15, 'Applicants without bureau files or payslips have little evidence to present, so financially capable thin-file applicants are likely excluded.', ['S21', 'S09', 'S10'], ['THIN', 'INF'], ['JUST', 'UTIL'], 'Substantial: exclusion of thin-file applicants is the central problem in this scenario.'),
            r('FAIR', -5, 'Scores built on thin data are noisier for historically underserved groups, so errors fall disproportionately on them.', ['S21'], ['THIN', 'INF'], ['JUST']),
            r('PRIV', 10, 'Only standard, purpose-related financial records are processed, consistent with proportionality.', ['S01', 'S04'], ['THIN', 'EST', 'DPO'], ['RIGHTS', 'DEON']),
            r('SEC', 5, 'A smaller and better-understood data footprint reduces breach exposure.', ['S12', 'S01'], ['FI', 'DPO']),
            r('SUS', 5, 'Fewer data pipelines and less storage imply lower computing demand.', ['S30'], ['ENV'], ['UTIL']),
            r('OPS', 5, 'Uses established data processes with lower integration burden.', ['S34'], ['FI', 'LO'], ['UTIL'])
          ] },
        { id: 'B', label: 'Cash-flow records, verified utility payments, and proportionate alternative financial data', short: 'Proportionate alternative data',
          description: 'Consent-based bank/e-wallet cash-flow records and verified bill payments that are directly related to repayment capacity.',
          tooltip: 'Evidence suggests alternative financial data drives most thin-file inclusion gains (Di Maggio et al., 2022).',
          assumption: 'Assumes data are financial in nature, consent-based, verified, and limited to what is relevant to repayment capacity.',
          limitation: 'Applicants without e-wallet or bank use (e.g., some rural residents) may still be left out.',
          rules: [
            r('INC', 10, 'Cash-flow and bill-payment records let thin-file applicants demonstrate repayment capacity without a bureau file.', ['S22', 'S21'], ['THIN', 'INF'], ['JUST', 'UTIL']),
            r('FAIR', 5, 'More informative financial data can reduce the noise that disadvantages thin-file groups.', ['S21', 'S22'], ['THIN', 'INF'], ['JUST']),
            r('RISK', 10, 'Cash-flow data directly informs affordability, supporting responsible lending.', ['S22', 'S03'], ['FI', 'LO', 'THIN'], ['VIRTUE', 'UTIL']),
            r('PRIV', -5, 'More personal financial data is processed than in traditional assessment, even when proportionate.', ['S01', 'S04'], ['THIN', 'INF', 'DPO'], ['RIGHTS']),
            r('SEC', -5, 'Additional data sources and integrations enlarge the attack surface.', ['S12'], ['FI', 'DPO']),
            r('OPS', -5, 'Integrating and verifying new data sources adds implementation effort.', ['S34'], ['FI', 'DEV'])
          ] },
        { id: 'C', label: 'Extensive behavioral, transaction, device, and alternative data', short: 'Extensive behavioral data',
          description: 'Device metadata, app usage, contact networks, browsing and broad transaction histories.',
          tooltip: 'Digital footprints can predict default (Berg et al., 2020), but NPC Circular 20-01 restricts unnecessary data collection by lenders.',
          assumption: 'Assumes behavioral signals add some predictive information but may act as proxies for protected characteristics.',
          limitation: 'Some data types modeled here may be legally impermissible for lenders; a modeled score never excuses unlawful processing.',
          rules: [
            r('INC', 15, 'Behavioral and device data can produce a score for applicants with no financial records at all.', ['S16', 'S17'], ['THIN', 'INF'], ['UTIL', 'JUST'], 'Substantial: produces a score for the widest population, but see fairness and privacy costs.'),
            r('FAIR', -15, 'Behavioral and device variables can act as proxies for income class, location, gender, or age, creating hard-to-detect discrimination.', ['S20', 'S24', 'S39'], ['THIN', 'INF', 'REG'], ['JUST', 'RIGHTS'], 'Substantial: proxy discrimination is a primary documented risk of big-data scoring.'),
            r('PRIV', -20, 'Collecting behavioral, device, and network data far exceeds what is necessary for credit assessment, conflicting with proportionality.', ['S04', 'S01', 'S20'], ['THIN', 'EST', 'INF', 'DPO'], ['RIGHTS', 'DEON'], 'Major: the NPC specifically addressed excessive data harvesting by lenders.'),
            r('SEC', -15, 'Large, sensitive datasets raise the impact of any breach and attract attackers.', ['S12', 'S35'], ['FI', 'DPO', 'THIN', 'EST'], ['DEON'], 'Substantial: breach impact scales with the volume and sensitivity of held data.'),
            r('SUS', -5, 'Collecting, storing, and processing high-volume behavioral data increases computing demand.', ['S30', 'S32'], ['ENV'], ['UTIL']),
            r('GOV', -5, 'It becomes harder to explain which of many data points drove a decision.', ['S11', 'S20'], ['REG', 'DEV', 'THIN'], ['DEON']),
            r('RISK', 5, 'Additional signals may add predictive information, though their stability over time is uncertain.', ['S16'], ['FI'], ['UTIL'])
          ] }
      ]
    },
    {
      id: 'V2', key: 'algo', name: 'Algorithm Design', concepts: ['AI', 'GOVC', 'SUSC'],
      question: 'What kind of model produces the credit assessment?',
      options: [
        { id: 'A', label: 'Transparent statistical scoring model', short: 'Transparent statistical',
          description: 'Scorecard or logistic regression with a small number of documented variables.',
          tooltip: 'Interpretable models often perform comparably on structured data (Rudin, 2019).',
          assumption: 'Assumes the scorecard is well-specified and validated.',
          limitation: 'Transparency does not guarantee fairness; a transparent model can still use biased inputs.',
          rules: [
            r('GOV', 10, 'Every factor and its weight can be inspected, explained, and audited.', ['S23', 'S11'], ['REG', 'THIN', 'LO'], ['DEON', 'VIRTUE']),
            r('FAIR', 5, 'Simple models make proxy variables easier to identify and remove.', ['S23', 'S24'], ['THIN', 'REG'], ['JUST']),
            r('SUS', 10, 'Training and scoring require minimal computation.', ['S30'], ['ENV'], ['UTIL']),
            r('SEC', 5, 'A simpler model offers a smaller model-specific attack surface.', ['S35'], ['FI'], ['VIRTUE']),
            r('INC', -5, 'A simple model may under-use non-linear patterns in alternative data for thin-file applicants.', ['S22'], ['THIN'], ['JUST']),
            r('OPS', 5, 'Low cost to build, run, and maintain.', ['S34'], ['FI', 'DEV'], ['UTIL'])
          ] },
        { id: 'B', label: 'Explainable machine-learning model', short: 'Explainable ML',
          description: 'Constrained ML (e.g., monotonic gradient boosting) with validated per-decision explanations.',
          tooltip: 'Combines some flexibility with explanations, though post-hoc explanations are approximations (Rudin, 2019).',
          assumption: 'Assumes explanations are validated for fidelity, not just generated.',
          limitation: 'Explanation tools can be misleading if not tested.',
          rules: [
            r('GOV', 5, 'Per-decision explanations support review and contestation, although they are approximations.', ['S28', 'S11'], ['REG', 'LO'], ['DEON']),
            r('INC', 5, 'Some model flexibility can better recognize creditworthy thin-file applicants.', ['S22'], ['THIN', 'INF'], ['JUST']),
            r('RISK', 5, 'Validated ML can differentiate risk somewhat better on suitable data.', ['S18', 'S22'], ['FI'], ['UTIL']),
            r('OPS', -5, 'Explanation tooling and validation add development effort.', ['S34'], ['DEV', 'FI']),
            r('SUS', -5, 'Training and explanation generation require more computation than a scorecard.', ['S30'], ['ENV'], ['UTIL'])
          ] },
        { id: 'C', label: 'Complex machine-learning ensemble with limited interpretability', short: 'Complex ensemble',
          description: 'Large ensembles or deep models whose individual decisions cannot be meaningfully explained.',
          tooltip: 'Complexity is not automatically accuracy (Rudin, 2019); ML gains can be unequally distributed (Fuster et al., 2022).',
          assumption: 'Assumes any accuracy advantage is uncertain and depends on very large, high-quality data.',
          limitation: 'The model treats potential accuracy as a modest benefit, not a guaranteed one.',
          rules: [
            r('GOV', -10, 'Without meaningful explanations, decisions are hard to justify, audit, or contest.', ['S23', 'S11', 'S13'], ['REG', 'THIN', 'LO'], ['DEON', 'RIGHTS'], 'Moderate: accountability depends on being able to give reasons; compounding with extensive data is captured separately by INT-01b.'),
            r('FAIR', -10, 'Flexible models can redistribute errors across groups in ways that are hard to detect.', ['S18', 'S24'], ['THIN', 'INF'], ['JUST']),
            r('RISK', 10, 'May capture complex risk patterns on large datasets, but gains are not guaranteed and may not generalize.', ['S18', 'S23'], ['FI'], ['UTIL']),
            r('INC', 5, 'May recognize some additional creditworthy applicants, though evidence suggests data, not complexity, drives most thin-file gains.', ['S22', 'S18'], ['THIN'], ['JUST']),
            r('SUS', -10, 'Large ensembles require substantially more training and inference computation.', ['S29', 'S30'], ['ENV'], ['UTIL']),
            r('SEC', -5, 'Complex models introduce model-specific risks such as information leakage and adversarial manipulation.', ['S35', 'S11'], ['FI', 'DPO']),
            r('OPS', -5, 'Complex systems carry higher maintenance cost and technical debt.', ['S34'], ['DEV', 'FI'])
          ] }
      ]
    },
    {
      id: 'V3', key: 'threshold', name: 'Lending Decision Threshold', concepts: ['EQ', 'ETH'],
      question: 'How cautious is the approval cut-off?',
      options: [
        { id: 'A', label: 'Conservative lending threshold', short: 'Conservative',
          description: 'Approve only applicants with strong evidence of low risk.',
          tooltip: 'Fewer defaults, but more qualified applicants are rejected (Barocas et al., 2023).',
          assumption: 'Assumes thin-file applicants are disproportionately near the cut-off because evidence about them is limited.',
          limitation: 'Does not model pricing (interest rates), which also affects affordability.',
          rules: [
            r('INC', -15, 'A strict cut-off rejects many qualified applicants whose evidence is limited rather than negative.', ['S22', 'S21'], ['THIN', 'INF'], ['JUST', 'UTIL'], 'Substantial: thresholds are a primary lever on who is approved.'),
            r('RISK', 10, 'Lower approval of uncertain applicants reduces default exposure.', ['S24'], ['FI'], ['VIRTUE', 'UTIL']),
            r('FAIR', -5, 'Uncertainty penalties fall more heavily on groups with thinner records.', ['S21', 'S24'], ['THIN'], ['JUST']),
            r('OPS', 5, 'Fewer borderline cases and fewer accounts to service and collect.', ['S24'], ['FI', 'LO'])
          ] },
        { id: 'B', label: 'Balanced lending threshold', short: 'Balanced',
          description: 'A cut-off chosen to balance rejected-but-qualified and approved-but-defaulting errors.',
          tooltip: 'Explicitly weighs both error types.',
          assumption: 'Assumes the institution documents how it values each error type.',
          limitation: '“Balanced” reflects a value judgment about error costs, not a neutral technical setting.',
          rules: [
            r('RISK', 5, 'Explicit balancing of error types supports prudent but not exclusionary lending.', ['S24'], ['FI', 'THIN'], ['VIRTUE'])
          ] },
        { id: 'C', label: 'Inclusion-oriented lending threshold', short: 'Inclusion-oriented',
          description: 'A lower cut-off for applicants who pass an affordability check, typically with smaller starter loans.',
          tooltip: 'Inclusive does not mean approval without affordability assessment.',
          assumption: 'Assumes an affordability assessment still applies; the threshold change alone does not ensure it.',
          limitation: 'Over-indebtedness harms depend on loan size and pricing, which are not modeled.',
          rules: [
            r('INC', 15, 'More qualified underserved applicants are approved, often through smaller starter loans.', ['S22', 'S08'], ['THIN', 'INF'], ['JUST', 'UTIL'], 'Substantial: mirror image of the conservative threshold.'),
            r('RISK', -15, 'Approving applicants with greater uncertainty raises default exposure and over-indebtedness risk.', ['S03', 'S24'], ['FI', 'THIN', 'INF'], ['UTIL', 'VIRTUE'], 'Substantial: mirror image of the conservative threshold; can be partly offset by human review (INT-05).'),
            r('FAIR', 5, 'Reduces the uncertainty penalty borne by thin-file groups.', ['S21', 'S22'], ['THIN'], ['JUST']),
            r('OPS', -5, 'More accounts to monitor and support.', ['S24'], ['LO', 'FI'])
          ] }
      ]
    },
    {
      id: 'V4', key: 'audit', name: 'Fairness and Bias Auditing', concepts: ['AI', 'GOVC', 'SWD', 'SUSC'],
      question: 'How is the model checked for bias and performance over time?',
      options: [
        { id: 'A', label: 'Basic pre-deployment validation', short: 'Pre-deployment only',
          description: 'Tested once before launch; no structured follow-up.',
          tooltip: 'Bias and performance problems can emerge after deployment (Gama et al., 2014).',
          assumption: 'Assumes applicant populations and economic conditions change over time.',
          limitation: 'Does not model the quality of the initial validation.',
          rules: [
            r('FAIR', -5, 'Disparities that emerge after deployment go undetected.', ['S25', 'S11', 'S33'], ['THIN', 'INF', 'REG'], ['JUST', 'VIRTUE']),
            r('GOV', -10, 'No recurring evidence is available to hold the institution accountable.', ['S25', 'S11', 'S13'], ['REG'], ['DEON', 'VIRTUE']),
            r('RISK', -5, 'Performance drift is less likely to be noticed.', ['S33'], ['FI'], ['VIRTUE']),
            r('SUS', 5, 'Minimal ongoing monitoring computation.', ['S30'], ['ENV']),
            r('OPS', 5, 'Low ongoing cost.', ['S34'], ['FI'])
          ] },
        { id: 'B', label: 'Periodic fairness and performance auditing', short: 'Periodic audits',
          description: 'Scheduled (e.g., quarterly) audits of group outcomes and model performance.',
          tooltip: 'Structured internal audits support accountability (Raji et al., 2020).',
          assumption: 'Assumes audit findings lead to action.',
          limitation: 'Problems between audit cycles may persist for months.',
          rules: [
            r('FAIR', 5, 'Regular audits detect and correct emerging disparities.', ['S25', 'S15'], ['THIN', 'INF'], ['JUST', 'VIRTUE']),
            r('GOV', 5, 'Audit records create an accountability trail.', ['S25', 'S11'], ['REG'], ['DEON']),
            r('RISK', 5, 'Performance reviews help identify drift.', ['S33'], ['FI']),
            r('OPS', -5, 'Audits require staff time and tools.', ['S34'], ['FI', 'DEV'])
          ] },
        { id: 'C', label: 'Continuous fairness monitoring with corrective review', short: 'Continuous monitoring',
          description: 'Automated dashboards track group outcomes and drift, with a corrective review process.',
          tooltip: 'Aligned with NIST AI RMF “Measure” and “Manage” functions; adds computing load.',
          assumption: 'Assumes monitoring alerts are reviewed by accountable staff.',
          limitation: 'Monitoring only detects what it is designed to measure.',
          rules: [
            r('FAIR', 15, 'Continuous group-level monitoring with corrective review is the strongest modeled safeguard against emerging bias.', ['S11', 'S25', 'S15'], ['THIN', 'INF', 'REG'], ['JUST', 'VIRTUE'], 'Substantial: monitoring is the primary operational fairness safeguard.'),
            r('GOV', 10, 'Continuous evidence and defined corrective procedures strengthen accountability.', ['S11', 'S13'], ['REG', 'DEV'], ['DEON', 'VIRTUE']),
            r('RISK', 5, 'Drift is detected sooner.', ['S33'], ['FI']),
            r('SEC', 5, 'Monitoring can surface anomalies such as data manipulation.', ['S12'], ['FI', 'DPO']),
            r('SUS', -5, 'Always-on monitoring and recomputation add computing demand.', ['S32', 'S30'], ['ENV'], ['UTIL']),
            r('OPS', -10, 'Requires dedicated staff, tools, and review procedures.', ['S34'], ['FI', 'DEV'])
          ] }
      ]
    },
    {
      id: 'V5', key: 'oversight', name: 'Human Oversight and Appeals', concepts: ['GOVC', 'ETH', 'AI'],
      question: 'What role do people play in decisions?',
      options: [
        { id: 'A', label: 'Fully automated decisions with minimal review', short: 'Fully automated',
          description: 'The system approves and declines without human involvement.',
          tooltip: 'The EU AI Act (foreign law) requires human oversight of high-risk credit AI; the Philippine DPA grants data-subject rights.',
          assumption: 'Assumes no meaningful appeal channel exists.',
          limitation: 'Automation can also reduce some human biases; this is not modeled as a fairness gain.',
          rules: [
            r('GOV', -15, 'Applicants cannot reach a responsible person to contest a decision.', ['S01', 'S11', 'S14', 'S39'], ['THIN', 'REG'], ['RIGHTS', 'DEON'], 'Substantial: contestability is a core accountability mechanism.'),
            r('FAIR', -5, 'Model errors affecting individuals go uncorrected.', ['S24'], ['THIN', 'INF'], ['JUST']),
            r('RISK', -5, 'Contextual affordability signals outside the model are missed.', ['S27'], ['LO', 'FI'], ['VIRTUE']),
            r('OPS', 15, 'Very fast, low-cost processing at scale.', ['S34'], ['FI'], ['UTIL'], 'Substantial: removing review is the largest efficiency lever in the model.')
          ] },
        { id: 'B', label: 'Human review of borderline cases and applicant appeals', short: 'Borderline review + appeals',
          description: 'Officers review near-threshold cases and any appeal.',
          tooltip: 'Targets human effort where uncertainty is highest.',
          assumption: 'Assumes reviewers are trained and have authority to overturn the model.',
          limitation: 'Reviewers may defer to the model (automation bias), see INT-03.',
          rules: [
            r('GOV', 5, 'Appeals and borderline review create a path to a responsible human decision, though only for a subset of cases.', ['S11', 'S14', 'S15', 'S03'], ['THIN', 'REG', 'LO'], ['RIGHTS', 'DEON']),
            r('FAIR', 5, 'Appeals allow individual errors to be corrected.', ['S28'], ['THIN', 'INF'], ['RIGHTS', 'JUST']),
            r('INC', 5, 'Borderline thin-file applicants receive a second look.', ['S27'], ['THIN', 'INF'], ['JUST']),
            r('RISK', 5, 'Officers can identify affordability concerns in borderline cases.', ['S27'], ['LO', 'FI'], ['VIRTUE']),
            r('OPS', -5, 'Review and appeals add workload.', ['S34'], ['LO', 'FI'])
          ] },
        { id: 'C', label: 'Mandatory human review before adverse decisions', short: 'Mandatory review',
          description: 'No application is declined without a human decision.',
          tooltip: 'Strongest accountability, but review quality may fall under heavy workload (Green & Chen, 2019).',
          assumption: 'Assumes sufficient trained staff.',
          limitation: 'Not modeled as a fairness gain because review consistency and automation bias are uncertain.',
          rules: [
            r('GOV', 10, 'Every adverse decision is owned by an accountable person.', ['S11', 'S14', 'S39'], ['THIN', 'REG', 'LO'], ['DEON', 'RIGHTS', 'VIRTUE'], 'Moderate (not substantial): strongest accountability option, but reduced from ±15 during calibration because review quality under heavy workload is uncertain (Green & Chen, 2019).'),
            r('INC', 10, 'Every declined applicant receives a human look, so qualified applicants the model undervalues are more likely to be recognized.', ['S27'], ['THIN', 'INF'], ['JUST']),
            r('RISK', 5, 'Human judgment can catch affordability concerns.', ['S27'], ['LO', 'FI'], ['VIRTUE']),
            r('PRIV', -5, 'More staff access applicants’ personal and financial details.', ['S01'], ['THIN', 'EST', 'DPO'], ['RIGHTS']),
            r('OPS', -15, 'Reviewing every adverse decision creates a heavy workload and slower decisions.', ['S27', 'S34'], ['LO', 'FI'], ['UTIL'], 'Substantial: mirror of the efficiency gain from full automation.')
          ] }
      ]
    },
    {
      id: 'V6', key: 'transparency', name: 'Transparency and Applicant Explanations', concepts: ['ETH', 'PRIVC', 'GOVC'],
      question: 'What do applicants learn about their decision?',
      options: [
        { id: 'A', label: 'Decision notification only', short: 'Notification only',
          description: 'Applicants learn only “approved” or “declined”.',
          tooltip: 'RA 11765 emphasizes disclosure and transparency for financial consumers.',
          assumption: 'Assumes applicants cannot obtain reasons by other means.',
          limitation: 'Does not model how easily applicants can understand explanations.',
          rules: [
            r('GOV', -10, 'Applicants and reviewers cannot see why a decision was made, undermining accountability and contestation.', ['S03', 'S13', 'S11'], ['THIN', 'REG'], ['DEON', 'RIGHTS'], 'Moderate: without reasons, contestability is weakened; the further loss when review exists is captured by INT-03b.'),
            r('PRIV', -5, 'Applicants cannot learn what data was used or correct inaccuracies.', ['S01'], ['THIN', 'EST', 'INF'], ['RIGHTS']),
            r('FAIR', -5, 'Errors in data or model logic remain invisible to those affected.', ['S28'], ['THIN', 'INF'], ['JUST']),
            r('OPS', 5, 'Minimal communication workload.', ['S34'], ['FI'])
          ] },
        { id: 'B', label: 'Individualized reasons for credit decisions', short: 'Individual reasons',
          description: 'Each applicant receives the principal reasons for the decision.',
          tooltip: 'Supports understanding and informed reapplication (Wachter et al., 2018).',
          assumption: 'Assumes reasons are accurate and understandable.',
          limitation: 'Reasons without a correction channel offer limited remedy.',
          rules: [
            r('GOV', 5, 'Reasons enable scrutiny and more meaningful complaints.', ['S03', 'S13', 'S28'], ['THIN', 'REG'], ['DEON']),
            r('PRIV', 5, 'Applicants learn which information influenced the decision.', ['S01'], ['THIN', 'INF'], ['RIGHTS']),
            r('FAIR', 5, 'Applicants can identify apparent errors or unfair factors.', ['S28'], ['THIN', 'INF'], ['JUST']),
            r('OPS', -5, 'Generating and communicating reasons adds effort.', ['S34'], ['FI', 'DEV'])
          ] },
        { id: 'C', label: 'Individualized reasons, correction mechanisms, and transparent review procedures', short: 'Reasons + correction',
          description: 'Reasons, a way to correct data, and published review procedures.',
          tooltip: 'Strongest procedural justice; detailed criteria may enable some gaming.',
          assumption: 'Assumes correction requests are processed within a reasonable time.',
          limitation: 'The modest gaming and model-leakage costs are uncertain.',
          rules: [
            r('GOV', 10, 'Reasons, correction, and published procedures together provide full procedural accountability.', ['S03', 'S06', 'S13'], ['THIN', 'REG'], ['DEON', 'RIGHTS', 'VIRTUE'], 'Moderate: combines explanation with a remedy; reduced from ±15 during calibration to limit saturation of the Governance indicator.'),
            r('PRIV', 10, 'Applicants can correct inaccurate personal data, supporting data-subject rights.', ['S01', 'S03'], ['THIN', 'EST', 'INF'], ['RIGHTS']),
            r('FAIR', 5, 'Corrections reduce errors that disproportionately affect people with incomplete records.', ['S28'], ['THIN', 'INF'], ['JUST']),
            r('RISK', -5, 'Detailed, public decision criteria can enable some strategic gaming.', ['S37'], ['FI'], ['UTIL']),
            r('SEC', -5, 'Very detailed explanations can leak information about the model.', ['S36'], ['FI', 'DEV']),
            r('OPS', -5, 'Correction processing and procedure management require dedicated staff.', ['S34'], ['FI', 'LO'])
          ] }
      ]
    },
    {
      id: 'V7', key: 'privacy', name: 'Privacy and Cybersecurity Controls', concepts: ['PRIVC', 'CYB', 'SWD'],
      question: 'How is applicant data protected and how long is it kept?',
      legalNote: 'These are hypothetical policy options for ethical exploration. They are NOT legal compliance determinations. Philippine law (RA 10173 and NPC issuances) sets mandatory obligations that apply regardless of any score in this simulator.',
      options: [
        { id: 'A', label: 'Minimum technical controls with longer data retention', short: 'Minimum controls',
          description: 'Basic controls; data retained indefinitely “just in case”.',
          tooltip: 'NPC Circular 20-01 indicates that retaining lending data in perpetuity is not allowed. This option may not satisfy legal obligations.',
          assumption: 'Models a weak-control scenario to illustrate consequences, not a permissible option.',
          limitation: 'A favorable score on any other indicator never excuses a legal violation.',
          rules: [
            r('PRIV', -20, 'Indefinite retention and weak controls conflict with proportionality and retention limits.', ['S01', 'S04'], ['THIN', 'EST', 'INF', 'DPO'], ['RIGHTS', 'DEON'], 'Major: retention and safeguards are central legal privacy obligations.'),
            r('SEC', -15, 'Weak controls on sensitive financial data greatly increase breach risk.', ['S01', 'S07', 'S12'], ['FI', 'DPO', 'THIN', 'EST'], ['DEON', 'VIRTUE'], 'Substantial: regulators treat information security as a board-level obligation; set one step below privacy (−20) because some baseline technical controls remain.'),
            r('GOV', -5, 'Weak data governance reduces accountability for data use.', ['S11', 'S07'], ['REG', 'DPO'], ['VIRTUE']),
            r('RISK', 5, 'Longer historical data is available for back-testing models.', ['S33'], ['FI']),
            r('OPS', 10, 'Low implementation effort and cost.', ['S34'], ['FI'])
          ] },
        { id: 'B', label: 'Data minimization, encryption, role-based access, and defined retention', short: 'Minimization + encryption',
          description: 'Core privacy-by-design controls with documented retention periods.',
          tooltip: 'Reflects DPA principles of proportionality and security.',
          assumption: 'Assumes controls are implemented and tested, not just documented.',
          limitation: 'Controls reduce but do not eliminate risk.',
          rules: [
            r('PRIV', 10, 'Minimization and defined retention implement proportionality.', ['S01', 'S04'], ['THIN', 'EST', 'INF', 'DPO'], ['RIGHTS', 'DEON']),
            r('SEC', 10, 'Encryption and role-based access reduce unauthorized access risk.', ['S12', 'S07', 'S01'], ['FI', 'DPO'], ['DEON']),
            r('OPS', -5, 'Implementation and access management effort.', ['S34'], ['FI', 'DEV'])
          ] },
        { id: 'C', label: 'Enhanced privacy engineering, purpose limitation, short retention, encryption, and security monitoring', short: 'Enhanced privacy engineering',
          description: 'Privacy-enhancing techniques, strict purpose limitation, short retention, and a security operations function.',
          tooltip: 'Strongest protection, with added cost and less data for back-testing.',
          assumption: 'Assumes adequate expertise is available.',
          limitation: 'Short retention may limit later fairness re-analysis.',
          rules: [
            r('PRIV', 20, 'Strict purpose limitation and short retention strongly protect data-subject rights.', ['S01', 'S04', 'S14'], ['THIN', 'EST', 'INF', 'DPO'], ['RIGHTS', 'DEON'], 'Major: mirror of the minimum-controls option.'),
            r('SEC', 15, 'Layered controls and monitoring improve detection and response.', ['S12', 'S07'], ['FI', 'DPO'], ['DEON', 'VIRTUE'], 'Substantial: strong, but no configuration is breach-proof.'),
            r('GOV', 5, 'Documented purpose limitation strengthens data accountability.', ['S11'], ['DPO', 'REG'], ['VIRTUE']),
            r('RISK', -5, 'Short retention reduces historical data for model validation and back-testing.', ['S33'], ['FI']),
            r('SUS', -5, 'Encryption, monitoring, and privacy-enhancing computation add overhead.', ['S32'], ['ENV']),
            r('OPS', -5, 'Specialized expertise and tooling are required.', ['S34'], ['FI', 'DEV'])
          ] }
      ]
    },
    {
      id: 'V8', key: 'compute', name: 'Computing and Model Lifecycle', concepts: ['SUSC', 'SWD'],
      question: 'How is the model hosted and retrained?',
      options: [
        { id: 'A', label: 'Resource-intensive infrastructure with frequent model retraining', short: 'Resource-intensive',
          description: 'Over-provisioned infrastructure and retraining on a fixed, frequent schedule regardless of need.',
          tooltip: 'Frequent training increases energy use (Strubell et al., 2019).',
          assumption: 'Assumes retraining frequency exceeds what performance requires.',
          limitation: 'Actual energy use depends on model size, hardware, and grid mix.',
          rules: [
            r('SUS', -20, 'Frequent unnecessary retraining and over-provisioned infrastructure substantially increase energy use.', ['S29', 'S31', 'S32'], ['ENV'], ['UTIL', 'VIRTUE'], 'Major: the infrastructure decision is the dominant lever on computing impact.'),
            r('RISK', 5, 'Frequent retraining keeps the model current with economic conditions.', ['S33'], ['FI']),
            r('OPS', -5, 'High infrastructure and energy costs.', ['S31'], ['FI'])
          ] },
        { id: 'B', label: 'Optimized infrastructure with scheduled retraining', short: 'Optimized + scheduled',
          description: 'Right-sized infrastructure; retraining on a planned schedule.',
          tooltip: 'Right-sizing reduces energy use and cost.',
          assumption: 'Assumes the schedule is reasonable relative to drift.',
          limitation: 'Scheduled retraining may lag sudden shifts.',
          rules: [
            r('SUS', 5, 'Right-sized infrastructure reduces unnecessary energy use.', ['S30', 'S31'], ['ENV'], ['UTIL']),
            r('OPS', 5, 'Lower infrastructure cost.', ['S31'], ['FI'])
          ] },
        { id: 'C', label: 'Efficient models, performance-triggered retraining, and lower-carbon computing arrangements', short: 'Efficient + triggered + lower-carbon',
          description: 'Efficient model design, retraining only when monitoring shows degradation, and lower-carbon hosting.',
          tooltip: 'Lower-carbon computing reduces but does not eliminate impact (Patterson et al., 2021).',
          assumption: 'Assumes reliable performance triggers exist (see INT-06).',
          limitation: 'Renewable or lower-carbon computing still has hardware, water, and embodied-carbon impacts.',
          rules: [
            r('SUS', 15, 'Efficient models, need-based retraining, and lower-carbon hosting reduce — but do not eliminate — environmental impact.', ['S31', 'S30', 'S32'], ['ENV'], ['UTIL', 'VIRTUE'], 'Substantial (not major): impact is reduced, never zero.'),
            r('RISK', -5, 'If triggers are poorly designed, retraining can lag behind drift.', ['S33'], ['FI']),
            r('OPS', -5, 'Setting up triggers and lower-carbon procurement adds effort.', ['S34'], ['DEV', 'FI'])
          ] }
      ]
    }
  ];

  /* ------------------------------------------------------------------ */
  /* VARIABLE INTERACTIONS                                              */
  /* Each interaction has mutually exclusive branches. At most ONE       */
  /* branch per interaction can be active, and each branch is applied    */
  /* at most once (duplicate prevention is enforced by the engine).      */
  /* ------------------------------------------------------------------ */
  var INTERACTIONS = [
    {
      id: 'INT-01', name: 'Credit Data × Algorithm Design', variables: ['V1', 'V2'], concepts: ['EQ', 'AI'],
      why: 'The value and risk of data depend on what the model does with it. Alternative financial data helps thin-file applicants only if the model can use it AND people can check that it is not a proxy; extensive data combined with opacity makes proxy discrimination both more likely and harder to detect than either choice alone.',
      branches: [
        { id: 'INT-01a', label: 'Proportionate alternative data with an interpretable or explainable model',
          when: { V1: ['B'], V2: ['A', 'B'] },
          effects: [
            { indicator: 'INC', effect: 5, rationale: 'Cash-flow evidence is used in a model whose reasons can be checked, so thin-file applicants are recognized in a reviewable way.' },
            { indicator: 'FAIR', effect: 5, rationale: 'Reviewers can verify that alternative financial features are not acting as proxies.' }
          ],
          sources: ['S22', 'S23', 'S21'], stakeholders: ['THIN', 'INF', 'REG'], frameworks: ['JUST', 'UTIL'],
          assumption: 'Assumes alternative features are documented and reviewed.',
          limitation: 'Evidence is mainly from the U.S. and may not transfer directly.' },
        { id: 'INT-01b', label: 'Extensive behavioral data inside a complex, low-interpretability model',
          when: { V1: ['C'], V2: ['C'] },
          effects: [
            { indicator: 'FAIR', effect: -10, rationale: 'Many potential proxies inside an opaque model compound the risk of hidden discrimination.' },
            { indicator: 'GOV', effect: -5, rationale: 'Neither data nor model logic can be meaningfully explained, compounding the accountability gap.' }
          ],
          sources: ['S20', 'S24', 'S18'], stakeholders: ['THIN', 'INF', 'REG'], frameworks: ['JUST', 'RIGHTS', 'DEON'],
          assumption: 'Assumes risks compound rather than simply add.',
          limitation: 'The compounding magnitude is a group judgment.' }
      ]
    },
    {
      id: 'INT-02', name: 'Algorithm Design × Fairness Auditing', variables: ['V2', 'V4'], concepts: ['AI', 'GOVC', 'SUSC'],
      why: 'Auditing matters most where the model cannot be inspected directly. Continuous monitoring partly compensates for an opaque model (at extra computing cost), while an opaque model with only pre-deployment validation leaves no way to detect emerging bias.',
      branches: [
        { id: 'INT-02a', label: 'Complex model with continuous fairness monitoring',
          when: { V2: ['C'], V4: ['C'] },
          effects: [
            { indicator: 'GOV', effect: 5, rationale: 'Outcome monitoring provides partial accountability for a model that cannot explain itself.' },
            { indicator: 'FAIR', effect: 5, rationale: 'Group-level monitoring can catch disparities that individual explanations cannot reveal.' },
            { indicator: 'SUS', effect: -5, rationale: 'Monitoring a large ensemble (including explanation approximations at scale) adds further computation.' }
          ],
          sources: ['S11', 'S25', 'S30'], stakeholders: ['REG', 'THIN', 'ENV', 'DEV'], frameworks: ['VIRTUE', 'JUST'],
          assumption: 'Assumes monitoring results are acted on.',
          limitation: 'Monitoring cannot fully substitute for interpretability.' },
        { id: 'INT-02b', label: 'Complex model with only pre-deployment validation',
          when: { V2: ['C'], V4: ['A'] },
          effects: [
            { indicator: 'FAIR', effect: -5, rationale: 'An opaque model with no ongoing auditing leaves emerging bias invisible.' },
            { indicator: 'GOV', effect: -5, rationale: 'There is neither explanation nor monitoring evidence for accountability.' }
          ],
          sources: ['S25', 'S11', 'S15'], stakeholders: ['REG', 'THIN', 'DEV'], frameworks: ['VIRTUE', 'DEON'],
          assumption: 'Assumes drift and bias can emerge after launch.',
          limitation: 'Magnitude is a group judgment.' }
      ]
    },
    {
      id: 'INT-03', name: 'Human Oversight × Transparency', variables: ['V5', 'V6'], concepts: ['GOVC', 'ETH'],
      why: 'Human review is only as good as the information reviewers and applicants have. With reasons, reviewers can check decisions and applicants can make specific appeals; without them, review tends toward rubber-stamping the model (automation bias).',
      branches: [
        { id: 'INT-03a', label: 'Human review supported by individualized explanations',
          when: { V5: ['B', 'C'], V6: ['B', 'C'] },
          effects: [
            { indicator: 'GOV', effect: 5, rationale: 'Reviewers can test the stated reasons, and applicants can make specific, informed appeals.' },
            { indicator: 'FAIR', effect: 5, rationale: 'Informed review is more likely to catch individual errors.' }
          ],
          sources: ['S28', 'S26', 'S27', 'S03'], stakeholders: ['THIN', 'LO', 'REG'], frameworks: ['RIGHTS', 'DEON', 'JUST'],
          assumption: 'Assumes reviewers have time and authority to act on explanations.',
          limitation: 'Explanations may still be misunderstood.' },
        { id: 'INT-03b', label: 'Human review without explanations',
          when: { V5: ['B', 'C'], V6: ['A'] },
          effects: [
            { indicator: 'GOV', effect: -5, rationale: 'Reviewers without reasons are prone to deferring to the model, weakening oversight.' },
            { indicator: 'FAIR', effect: -5, rationale: 'Applicants cannot point to specific errors, so appeals rarely correct them.' }
          ],
          sources: ['S26', 'S27'], stakeholders: ['THIN', 'LO'], frameworks: ['RIGHTS', 'VIRTUE'],
          assumption: 'Assumes automation bias is present in uninformed review.',
          limitation: 'Effect size varies by reviewer training.' }
      ]
    },
    {
      id: 'INT-04', name: 'Credit Data × Privacy and Cybersecurity', variables: ['V1', 'V7'], concepts: ['PRIVC', 'CYB'],
      why: 'Extensive data multiplies the harm of weak controls because more sensitive information is exposed. Strong controls reduce breach risk but cannot undo the privacy harm of unnecessary collection — so the mitigation affects security only.',
      branches: [
        { id: 'INT-04a', label: 'Extensive behavioral data with minimum controls',
          when: { V1: ['C'], V7: ['A'] },
          effects: [
            { indicator: 'PRIV', effect: -5, rationale: 'Indefinitely retained behavioral data creates long-term surveillance exposure.' },
            { indicator: 'SEC', effect: -10, rationale: 'A large, sensitive, weakly protected dataset is a high-value breach target.' }
          ],
          sources: ['S04', 'S01', 'S12', 'S07'], stakeholders: ['THIN', 'EST', 'INF', 'DPO', 'FI'], frameworks: ['RIGHTS', 'DEON'],
          assumption: 'Assumes harms compound with data volume and retention.',
          limitation: 'This combination may be unlawful; modeling it is for illustration only.' },
        { id: 'INT-04b', label: 'Extensive behavioral data with enhanced privacy engineering',
          when: { V1: ['C'], V7: ['C'] },
          effects: [
            { indicator: 'SEC', effect: 5, rationale: 'Layered controls partly mitigate the breach exposure of extensive data.' }
          ],
          sources: ['S12', 'S01'], stakeholders: ['FI', 'DPO'], frameworks: ['DEON'],
          assumption: 'Deliberately gives NO privacy offset: controls do not legitimize unnecessary collection.',
          limitation: 'Mitigation is partial.' }
      ]
    },
    {
      id: 'INT-05', name: 'Lending Threshold × Human Oversight', variables: ['V3', 'V5'], concepts: ['EQ', 'ETH'],
      why: 'An inclusive threshold is responsible only with an affordability safeguard. Human review lets officers recognize qualified applicants and identify those who cannot afford the loan; full automation applies the lower cut-off with no such check.',
      branches: [
        { id: 'INT-05a', label: 'Inclusion-oriented threshold with human review',
          when: { V3: ['C'], V5: ['B', 'C'] },
          effects: [
            { indicator: 'RISK', effect: 10, rationale: 'Reviewers can identify affordability concerns among newly eligible applicants, partly offsetting the higher default exposure.' },
            { indicator: 'INC', effect: 5, rationale: 'Reviewers can confirm the eligibility of qualified underserved applicants.' }
          ],
          sources: ['S03', 'S27', 'S08'], stakeholders: ['THIN', 'INF', 'LO', 'FI'], frameworks: ['VIRTUE', 'JUST', 'UTIL'],
          assumption: 'Assumes officers apply an affordability assessment.',
          limitation: 'Review quality depends on workload and training.' },
        { id: 'INT-05b', label: 'Inclusion-oriented threshold with full automation',
          when: { V3: ['C'], V5: ['A'] },
          effects: [
            { indicator: 'RISK', effect: -10, rationale: 'Without review, a lower cut-off increases the risk of over-indebtedness among newly approved borrowers.' }
          ],
          sources: ['S03', 'S24'], stakeholders: ['THIN', 'INF', 'FI'], frameworks: ['VIRTUE', 'DEON'],
          assumption: 'Assumes no separate automated affordability check.',
          limitation: 'An automated affordability rule could reduce this risk; not modeled.' }
      ]
    },
    {
      id: 'INT-06', name: 'Fairness Auditing × Computing Lifecycle', variables: ['V4', 'V8'], concepts: ['SUSC', 'SWD'],
      why: 'Monitoring and retraining draw on the same infrastructure. Continuous monitoring plus frequent retraining compounds energy use; continuous monitoring is also what makes performance-triggered retraining reliable, while triggers without monitoring can miss drift.',
      branches: [
        { id: 'INT-06a', label: 'Continuous monitoring with resource-intensive retraining',
          when: { V4: ['C'], V8: ['A'] },
          effects: [
            { indicator: 'SUS', effect: -5, rationale: 'Always-on monitoring combined with frequent full retraining compounds energy demand.' }
          ],
          sources: ['S29', 'S32'], stakeholders: ['ENV', 'FI'], frameworks: ['UTIL', 'VIRTUE'],
          assumption: 'Assumes monitoring outputs feed frequent retraining jobs.',
          limitation: 'Actual energy depends on scale and hardware.' },
        { id: 'INT-06b', label: 'Continuous monitoring with efficient, performance-triggered retraining',
          when: { V4: ['C'], V8: ['C'] },
          effects: [
            { indicator: 'SUS', effect: 5, rationale: 'Monitoring lets retraining happen only when needed, offsetting part of the monitoring overhead.' },
            { indicator: 'RISK', effect: 5, rationale: 'Reliable triggers retrain the model when drift actually occurs.' }
          ],
          sources: ['S33', 'S31'], stakeholders: ['ENV', 'FI', 'DEV'], frameworks: ['UTIL', 'VIRTUE'],
          assumption: 'Assumes monitoring metrics are good drift indicators.',
          limitation: 'Subject to performance and reliability constraints.' },
        { id: 'INT-06c', label: 'Performance-triggered retraining with only pre-deployment validation',
          when: { V4: ['A'], V8: ['C'] },
          effects: [
            { indicator: 'RISK', effect: -5, rationale: 'Without monitoring, performance triggers may never fire, so drift goes unaddressed.' }
          ],
          sources: ['S33'], stakeholders: ['FI', 'THIN'], frameworks: ['VIRTUE'],
          assumption: 'Assumes triggers depend on monitoring data.',
          limitation: 'Magnitude is a group judgment.' }
      ]
    }
  ];

  /* ------------------------------------------------------------------ */
  /* PRESETS — combinations of decisions only. NO fixed scores.         */
  /* ------------------------------------------------------------------ */
  var PRESETS = [
    { id: 'traditional', name: 'Traditional Conservative Lending', config: { V1: 'A', V2: 'A', V3: 'A', V4: 'A', V5: 'C', V6: 'A', V7: 'B', V8: 'B' },
      intent: 'Mirrors conventional manual underwriting: documented records, a scorecard, a strict cut-off, and officer sign-off.' },
    { id: 'dataintensive', name: 'Data-Intensive Automated Lending', config: { V1: 'C', V2: 'C', V3: 'B', V4: 'A', V5: 'A', V6: 'A', V7: 'A', V8: 'A' },
      intent: 'A “move fast” digital-lending model that maximizes data and automation.' },
    { id: 'inclusion', name: 'Financial Inclusion First', config: { V1: 'B', V2: 'B', V3: 'C', V4: 'B', V5: 'B', V6: 'B', V7: 'B', V8: 'B' },
      intent: 'Prioritizes reaching thin-file applicants with proportionate data and human review.' },
    { id: 'privacy', name: 'Privacy-First Credit Evaluation', config: { V1: 'A', V2: 'A', V3: 'B', V4: 'B', V5: 'B', V6: 'C', V7: 'C', V8: 'B' },
      intent: 'Minimizes data and maximizes applicant control.' },
    { id: 'responsible', name: 'Responsible Innovation', config: { V1: 'B', V2: 'B', V3: 'B', V4: 'C', V5: 'B', V6: 'C', V7: 'B', V8: 'C' },
      intent: 'Uses new data and ML with strong monitoring, explanations, and efficient computing.' },
    { id: 'sustainable', name: 'Sustainability-Focused Lending', config: { V1: 'B', V2: 'A', V3: 'B', V4: 'B', V5: 'B', V6: 'B', V7: 'B', V8: 'C' },
      intent: 'Keeps computing demand low through simple models and lower-carbon infrastructure.' }
  ];

  /* ------------------------------------------------------------------ */
  /* BORROWER PERSONAS (fictional, educational)                         */
  /* Persona illustration rules (PR-xx) describe direction only — never */
  /* a score, approval probability, or lending decision. Each cites the */
  /* direct/interaction rule IDs it is derived from.                    */
  /* ------------------------------------------------------------------ */
  var PERSONAS = [
    { id: 'maria', name: 'Maria', role: 'Microentrepreneur', initials: 'M',
      profile: 'Runs a small sari-sari store with regular daily cash flow recorded in an e-wallet, but has never had a formal loan.',
      groups: ['THIN', 'INF'] },
    { id: 'carlo', name: 'Carlo', role: 'Freelancer', initials: 'C',
      profile: 'Works on online platforms with irregular monthly income and verifiable digital payment transactions.',
      groups: ['THIN', 'INF'] },
    { id: 'ana', name: 'Ana', role: 'Salaried employee', initials: 'A',
      profile: 'Has stable documented income, payslips, and an established credit history.',
      groups: ['EST'] },
    { id: 'ben', name: 'Ben', role: 'Rural applicant', initials: 'B',
      profile: 'Lives in a rural municipality with limited banking access and incomplete digital financial records.',
      groups: ['THIN'] }
  ];

  // [id, persona, variable, option(s) or interaction id, direction, text, basedOn]
  var PERSONA_RULES = [
    ['PR-01', 'maria', 'V1', ['A'], 'hinders', 'Her store’s cash flow is invisible to traditional records, so she has little evidence to show.', ['R-V1A-INC']],
    ['PR-02', 'carlo', 'V1', ['A'], 'hinders', 'Irregular platform income without payslips is hard to document traditionally.', ['R-V1A-INC']],
    ['PR-03', 'ana', 'V1', ['A'], 'helps', 'Her documented records fit traditional assessment, and little extra data about her is collected.', ['R-V1A-PRIV']],
    ['PR-04', 'ben', 'V1', ['A'], 'hinders', 'He has neither bureau history nor payslips to present.', ['R-V1A-INC', 'R-V1A-FAIR']],
    ['PR-05', 'maria', 'V1', ['B'], 'helps', 'Her e-wallet cash flow can show repayment capacity with proportionate data.', ['R-V1B-INC', 'R-V1B-RISK']],
    ['PR-06', 'carlo', 'V1', ['B'], 'mixed', 'His digital payments become usable evidence, but income volatility is also visible, which affects affordability checks.', ['R-V1B-INC', 'R-V1B-RISK']],
    ['PR-07', 'ben', 'V1', ['B'], 'mixed', 'Verified utility payments may help, but incomplete digital records limit what he can show.', ['R-V1B-INC']],
    ['PR-08', 'maria', 'V1', ['C'], 'mixed', 'She may receive a score, but her phone and app behavior are collected, raising privacy and proxy-bias concerns.', ['R-V1C-INC', 'R-V1C-PRIV', 'R-V1C-FAIR']],
    ['PR-09', 'carlo', 'V1', ['C'], 'mixed', 'His large digital footprint makes him scorable, at a substantial privacy cost.', ['R-V1C-INC', 'R-V1C-PRIV']],
    ['PR-10', 'ana', 'V1', ['C'], 'hinders', 'She gains little in access but her behavioral data is still collected and exposed to breach risk.', ['R-V1C-PRIV', 'R-V1C-SEC']],
    ['PR-11', 'ben', 'V1', ['C'], 'hinders', 'A thin digital footprint means behavioral data says little about him and may act as a proxy for rural location — the digital divide becomes a scoring disadvantage.', ['R-V1C-FAIR']],
    ['PR-12', 'all', 'V2', ['C'], 'hinders', 'No one can be told meaningfully why the model reached its result.', ['R-V2C-GOV']],
    ['PR-13', 'maria', 'V3', ['A'], 'hinders', 'Limited evidence places her below a strict cut-off even if she can repay.', ['R-V3A-INC']],
    ['PR-14', 'carlo', 'V3', ['A'], 'hinders', 'Income volatility pushes him below a strict cut-off.', ['R-V3A-INC']],
    ['PR-15', 'ben', 'V3', ['A'], 'hinders', 'With the least evidence of all four personas, he is most exposed to a strict cut-off.', ['R-V3A-INC', 'R-V3A-FAIR']],
    ['PR-16', 'maria', 'V3', ['C'], 'helps', 'A lower cut-off with a starter loan could recognize her repayment capacity.', ['R-V3C-INC']],
    ['PR-17', 'carlo', 'V3', ['C'], 'mixed', 'He may qualify, but irregular income makes affordability assessment essential to avoid over-indebtedness.', ['R-V3C-INC', 'R-V3C-RISK']],
    ['PR-18', 'ben', 'V3', ['C'], 'mixed', 'He may qualify, but without affordability review he faces over-indebtedness risk.', ['R-V3C-INC', 'R-V3C-RISK']],
    ['PR-19', 'ben', 'V5', ['A'], 'hinders', 'No person can notice that his records are incomplete rather than negative.', ['R-V5A-GOV', 'R-V5A-FAIR']],
    ['PR-20', 'carlo', 'V5', ['A'], 'hinders', 'An automated decline cannot consider an explanation of seasonal income.', ['R-V5A-GOV']],
    ['PR-21', 'ben', 'V5', ['B', 'C'], 'helps', 'A loan officer can review context the data does not capture.', ['R-V5B-INC', 'R-V5C-INC']],
    ['PR-22', 'maria', 'V5', ['B', 'C'], 'helps', 'A borderline decision can be reviewed or appealed.', ['R-V5B-GOV', 'R-V5C-GOV']],
    ['PR-23', 'all', 'V6', ['A'], 'hinders', 'Applicants cannot learn why they were declined or correct errors.', ['R-V6A-GOV', 'R-V6A-PRIV']],
    ['PR-24', 'ben', 'V6', ['C'], 'helps', 'He can correct incomplete or wrong records.', ['R-V6C-PRIV', 'R-V6C-FAIR']],
    ['PR-25', 'carlo', 'V6', ['B', 'C'], 'helps', 'Reasons tell him what evidence of income would strengthen a future application.', ['R-V6B-GOV', 'R-V6C-GOV']],
    ['PR-26', 'all', 'V7', ['A'], 'hinders', 'Personal financial data is kept indefinitely with weak protection — a risk for every applicant, including established borrowers.', ['R-V7A-PRIV', 'R-V7A-SEC']],
    ['PR-27', 'all', 'V7', ['C'], 'helps', 'Data is used only for the stated purpose and deleted sooner.', ['R-V7C-PRIV']],
    ['PR-28', 'maria', 'V4', ['A'], 'hinders', 'If the model begins to disadvantage microentrepreneurs, no one is checking.', ['R-V4A-FAIR']],
    ['PR-29', 'maria', 'INT-05a', null, 'helps', 'Inclusive cut-off plus human review: a starter loan with an affordability check.', ['INT-05a']],
    ['PR-30', 'ben', 'INT-05b', null, 'hinders', 'Inclusive cut-off with full automation: approval without anyone checking affordability.', ['INT-05b']],
    ['PR-31', 'ana', 'INT-04a', null, 'hinders', 'Even established borrowers’ extensive data is exposed under weak controls.', ['INT-04a']],
    ['PR-32', 'all', 'V8', ['A', 'B', 'C'], 'neutral', 'Computing choices do not change an individual’s assessment directly, but they shape environmental costs borne by communities.', ['R-V8A-SUS', 'R-V8B-SUS', 'R-V8C-SUS']]
  ].map(function (t) {
    return { id: t[0], persona: t[1], trigger: t[2], options: t[3], direction: t[4], text: t[5], basedOn: t[6] };
  });

  /* ------------------------------------------------------------------ */
  /* OUTCOME-LEVEL TRADE-OFF TEMPLATES                                  */
  /* Triggered deterministically when indicator X >= 60 and Y < 50.     */
  /* ------------------------------------------------------------------ */
  var TRADEOFFS = [
    { id: 'TO-01', a: 'INC', b: 'RISK', frameworks: ['UTIL', 'JUST', 'VIRTUE'], text: 'Expanding access raises repayment uncertainty. Justice favors giving thin-file applicants a chance; prudence (virtue ethics) and the duty to avoid over-indebtedness ask whether affordability is protected.' },
    { id: 'TO-02', a: 'RISK', b: 'INC', frameworks: ['JUST', 'UTIL'], text: 'Managing credit risk tightly excludes qualified underserved applicants. A utilitarian may accept fewer losses; a justice perspective asks who bears the cost of exclusion.' },
    { id: 'TO-03', a: 'INC', b: 'PRIV', frameworks: ['RIGHTS', 'UTIL'], text: 'Inclusion is being bought with personal data. Rights-based ethics questions whether applicants should have to trade privacy for access to credit.' },
    { id: 'TO-04', a: 'GOV', b: 'OPS', frameworks: ['DEON', 'UTIL'], text: 'Accountability mechanisms (review, explanations, audits) carry real costs. Deontology treats them as duties; utilitarian reasoning weighs them against slower, costlier service.' },
    { id: 'TO-05', a: 'OPS', b: 'GOV', frameworks: ['DEON', 'RIGHTS'], text: 'Efficiency is achieved by removing oversight or explanation, leaving applicants unable to contest decisions.' },
    { id: 'TO-06', a: 'FAIR', b: 'SUS', frameworks: ['JUST', 'UTIL'], text: 'Stronger fairness safeguards rely on computation-heavy monitoring. Both are justice concerns — one for applicants today, one for communities and future generations.' },
    { id: 'TO-07', a: 'RISK', b: 'SUS', frameworks: ['UTIL', 'VIRTUE'], text: 'Model freshness is being maintained through energy-intensive retraining.' },
    { id: 'TO-08', a: 'PRIV', b: 'RISK', frameworks: ['RIGHTS', 'UTIL'], text: 'Short retention and minimal data protect applicants but reduce the data available to manage and validate credit risk.' },
    { id: 'TO-09', a: 'INC', b: 'FAIR', frameworks: ['JUST'], text: 'More people are scorable, but the means of scoring them carries proxy-discrimination risk — inclusion and fairness are not the same thing.' },
    { id: 'TO-10', a: 'GOV', b: 'SEC', frameworks: ['DEON', 'VIRTUE'], text: 'Openness about decision logic can create security and gaming exposure.' },
    { id: 'TO-11', a: 'OPS', b: 'PRIV', frameworks: ['RIGHTS', 'DEON'], text: 'Low implementation effort is achieved by weaker privacy protection.' },
    { id: 'TO-12', a: 'OPS', b: 'SEC', frameworks: ['DEON', 'VIRTUE'], text: 'Cost savings come from weaker security controls, shifting breach risk onto applicants.' }
  ];

  /* ------------------------------------------------------------------ */
  /* CONDITIONAL ASSUMPTION WARNINGS                                    */
  /* ------------------------------------------------------------------ */
  var WARNINGS = [
    { id: 'W-01', when: { V7: ['A'] }, level: 'legal', text: 'Minimum controls with long retention may not satisfy the Data Privacy Act of 2012 or NPC Circular 20-01 (which addresses retention of lending data). No score in this simulator excuses a legal violation.' },
    { id: 'W-02', when: { V1: ['C'] }, level: 'legal', text: 'NPC Circular 20-01 restricts unnecessary data processing by lenders (e.g., harvesting contact lists). Modeled “inclusion” from extensive behavioral data does not make such collection permissible.' },
    { id: 'W-03', when: { V3: ['C'] }, level: 'assumption', text: 'The inclusion-oriented threshold assumes an affordability assessment still applies. It is not approval without assessment.' },
    { id: 'W-04', when: { V2: ['C'] }, level: 'assumption', text: 'The model assigns the complex ensemble only a modest, uncertain risk-management benefit. Complexity is not assumed to be more accurate.' },
    { id: 'W-05', when: { V8: ['C'] }, level: 'assumption', text: 'Lower-carbon computing reduces, but never eliminates, environmental impact.' },
    { id: 'W-06', when: { V5: ['C'] }, level: 'assumption', text: 'Mandatory review is modeled as an accountability gain but not a fairness gain, because review consistency and automation bias are uncertain.' },
    { id: 'W-07', when: { V1: ['C'], V7: ['C'] }, level: 'assumption', text: 'Strong controls partly mitigate security risk from extensive data, but the model deliberately gives no privacy offset: controls do not legitimize unnecessary collection.' }
  ];

  /* ------------------------------------------------------------------ */
  /* MODEL-WIDE ASSUMPTIONS AND LIMITATIONS                             */
  /* ------------------------------------------------------------------ */
  var LIMITATIONS = [
    { id: 'L-01', title: 'Hypothetical weights', text: 'All numerical effects are ordinal group judgments. Evidence supports directions, not magnitudes.' },
    { id: 'L-02', title: 'Additive model', text: 'Effects are summed (plus six specified interactions). Real systems contain many more interactions and non-linear effects.' },
    { id: 'L-03', title: 'Baseline is a reference, not a measurement', text: 'The baseline of 50 means “no modeled advantage or disadvantage”; it is not an empirical score of any institution.' },
    { id: 'L-04', title: 'No pricing, loan size, or collections', text: 'Interest rates, loan amounts, collection practices, and debt-collection harassment — major sources of harm in Philippine digital lending — are outside the model.' },
    { id: 'L-05', title: 'Fairness is multidimensional', text: 'One fairness indicator cannot capture all fairness definitions, some of which are mathematically incompatible (Kleinberg et al., 2017).' },
    { id: 'L-06', title: 'Evidence transferability', text: 'Much empirical evidence comes from the U.S. and Europe; Philippine conditions (informality, e-wallet growth, regional connectivity gaps) may differ.' },
    { id: 'L-07', title: 'Perspectives possibly missed', text: 'Borrowers’ own voices, Indigenous and Muslim-majority communities’ financing norms (e.g., Islamic finance), collection agents, and small rural banks and cooperatives are not explicitly modeled.' },
    { id: 'L-08', title: 'Not legal advice or compliance assessment', text: 'Legal sources inform rule directions; the simulator does not determine compliance with any law or regulation.' },
    { id: 'L-09', title: 'No aggregate ethics score', text: 'The model deliberately avoids combining indicators into one score, because doing so would hide value conflicts.' },
    { id: 'L-10', title: 'Implementation quality', text: 'Each option assumes competent implementation. Poorly implemented controls, audits, or reviews would produce worse outcomes than modeled.' }
  ];

  /* ------------------------------------------------------------------ */
  /* WEIGHT CALIBRATION LOG — changes made after exhaustive testing of  */
  /* all 6,561 configurations (see tests/rule-engine.test.js).          */
  /* Calibration changed magnitudes only, never directions.             */
  /* ------------------------------------------------------------------ */
  var CALIBRATION = [
    { change: 'Governance: V5-C +15→+10, V6-C +15→+10, V6-A −15→−10, V2-C −15→−10, INT-03a +10→+5, INT-01b −10→−5', reason: 'Initial draft let Governance reach the 0/100 bounds in about 11% of configurations, hiding differences between strong policies.' },
    { change: 'Security: V7-A −20→−15, INT-04a −15→−10', reason: 'Security hit 0 in about 7% of configurations; weak controls remain the dominant negative lever.' },
    { change: 'Sustainability: V4-C −10→−5, V1-C −10→−5, INT-06a −10→−5', reason: 'Sustainability hit 0 in about 5% of configurations; infrastructure (V8) is kept as the dominant lever.' },
    { change: 'Privacy: V6-A −10→−5, INT-04a −10→−5; Fairness: V4-A −10→−5', reason: 'Reduced floor saturation while keeping V1 and V7 as the dominant privacy levers.' },
    { change: 'Efficiency: V6-C, V7-C, V8-A −10→−5', reason: 'Nearly every safeguard carried a cost, pushing the mean Efficiency score to 35; the group judged several costs to be limited rather than moderate.' },
    { change: 'Oversight: V5-B Governance +10→+5; V5-C Inclusion +5→+10', reason: 'After the above changes, borderline review (V5-B) dominated mandatory review (V5-C) on every indicator. Mandatory review gives every declined applicant a human look and more complete accountability, so the distinction was made explicit.' }
  ];

  var MODEL = {
    META: META, BANDS: BANDS, WEIGHT_SCALE: WEIGHT_SCALE, CONCEPTS: CONCEPTS, FRAMEWORKS: FRAMEWORKS,
    INDICATORS: INDICATORS, STAKEHOLDERS: STAKEHOLDERS, SOURCES: SOURCES, VARIABLES: VARIABLES,
    INTERACTIONS: INTERACTIONS, PRESETS: PRESETS, PERSONAS: PERSONAS, PERSONA_RULES: PERSONA_RULES,
    TRADEOFFS: TRADEOFFS, WARNINGS: WARNINGS, LIMITATIONS: LIMITATIONS, CALIBRATION: CALIBRATION
  };

  if (typeof module !== 'undefined' && module.exports) { module.exports = MODEL; }
  else { root.CREDITLENS_MODEL = MODEL; }
})(typeof window !== 'undefined' ? window : this);
