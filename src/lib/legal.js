/**
 * Legal & Policies content. Each document is rendered on its own route
 * (/legal/<slug>) by src/components/legal/LegalDocument.jsx.
 */
const EFFECTIVE = "December 6, 2026";

export const LEGAL_GROUPS = [
  {
    label: "D'Ah Glow",
    links: [
      { label: "Terms of Service", to: "/legal/terms-of-service" },
      { label: "Privacy Policy", to: "/legal/privacy-policy" },
    ],
  },
  {
    label: "Ambassador Program",
    links: [
      { label: "Terms & Conditions", to: "/legal/terms-conditions" },
      { label: "Arbitration Agreement", to: "/legal/arbitration-agreement" },
      { label: "Privacy Notice & Notice at Collection", to: "/legal/privacy-notice" },
    ],
  },
  {
    label: "Creators",
    links: [
      { label: "Creator Program Terms", to: "/legal/creator-program-terms" },
      { label: "Notice at Collection", to: "/legal/creator-notice-at-collection" },
    ],
  },
];

export const LEGAL_DOCS = {
  "terms-of-service": {
    title: "Terms of Service",
    effective: EFFECTIVE,
    summary:
      "These Terms govern your use of the D'Ah Glow website, store and Creator portal. By browsing the store, creating an account or joining the Ambassador Program you agree to them.",
    sections: [
      {
        heading: "Who we are",
        paragraphs: [
          "D'Ah Glow (\"D'Ah Glow\", \"we\", \"us\" or \"our\") operates the D'Ah Glow online store and the D'Ah Glow Creator portal. These Terms of Service apply to every visitor, customer, creator and ambassador who uses our websites, applications, checkout and related services.",
          "If you do not agree with these Terms, do not use the services. If you use the services on behalf of a business, you confirm that you are authorized to accept these Terms for that business.",
        ],
      },
      {
        heading: "Eligibility and your account",
        paragraphs: [
          "You must be at least 18 years old, or the age of majority in your jurisdiction, to create an account or participate in the Ambassador Program. You agree to provide accurate, current information and to keep it up to date.",
          "You are responsible for everything that happens through your account and for keeping your sign-in method secure. Tell us immediately if you believe someone else has accessed your account.",
        ],
      },
      {
        heading: "Orders, pricing and payment",
        paragraphs: [
          "Product availability, prices, promotions and shipping options are shown at checkout and may change without notice. We may limit or cancel an order where we suspect fraud, pricing error, resale abuse or a breach of these Terms.",
          "Payments are processed by our payment providers. By placing an order you authorize the charge for the order total, including taxes and shipping. Refunds, exchanges and returns follow the return policy shown in the store at the time of purchase.",
        ],
      },
      {
        heading: "Creator and ambassador links",
        paragraphs: [
          "Creators and ambassadors may receive personalized referral links. Commissions are earned only on qualifying purchases made through an active link, are calculated on the net sale value and are subject to the Ambassador Program Terms & Conditions and the Creator Program Terms.",
          "You may not modify, cloak, redirect, shorten for deceptive purposes, or share a referral link in any way that misrepresents its destination. Self-referral, cookie stuffing and paid search bidding on D'Ah Glow brand terms are not permitted.",
        ],
      },
      {
        heading: "Acceptable use",
        bullets: [
          "Do not use the services for anything unlawful, fraudulent or misleading.",
          "Do not scrape, reverse engineer, overload or attempt to gain unauthorized access to our systems.",
          "Do not upload malware, infringing material or content that harasses another person.",
          "Do not impersonate D'Ah Glow, its employees or another creator.",
        ],
      },
      {
        heading: "Content you submit",
        paragraphs: [
          "You keep ownership of photos, videos, captions and other content you submit. You grant D'Ah Glow a non-exclusive, worldwide, royalty-free license to host, reproduce, display and share that content for the purpose of operating the store and the Creator portal, including featuring your posts in our marketing.",
          "You confirm that you have the rights needed to grant this license, including rights to any music, footage or images in your content.",
        ],
      },
      {
        heading: "Our intellectual property",
        paragraphs: [
          "The D'Ah Glow name, logo, product photography, site design, copy and software are owned by D'Ah Glow or its licensors and are protected by intellectual property laws. You may not use them without our prior written permission, except to promote D'Ah Glow products as permitted by the Creator Program Terms.",
        ],
      },
      {
        heading: "Third-party services",
        paragraphs: [
          "The services may link to or rely on third-party platforms, including social networks, payment processors and shipping carriers. Those providers operate under their own terms and privacy policies, and we are not responsible for their content or practices.",
        ],
      },
      {
        heading: "Disclaimers and limitation of liability",
        paragraphs: [
          "The services are provided on an \"as is\" and \"as available\" basis. To the fullest extent permitted by law, we disclaim implied warranties of merchantability, fitness for a particular purpose and non-infringement, and we do not warrant uninterrupted or error-free operation.",
          "To the fullest extent permitted by law, D'Ah Glow is not liable for indirect, incidental, special, consequential or punitive damages, or for lost profits, revenue, data or goodwill. Our total liability for any claim relating to the services will not exceed the greater of the amount you paid us in the twelve months before the claim or one hundred US dollars.",
        ],
      },
      {
        heading: "Suspension and termination",
        paragraphs: [
          "We may suspend or terminate access to the Creator portal, remove content, or cancel program participation if we reasonably believe you have breached these Terms, the program terms or applicable law, or if your activity creates risk for D'Ah Glow, its customers or other creators.",
        ],
      },
      {
        heading: "Governing law and disputes",
        paragraphs: [
          "These Terms are governed by the laws of the State of Florida, without regard to conflict-of-law rules. Disputes are resolved as described in the Arbitration Agreement, which forms part of these Terms.",
        ],
      },
      {
        heading: "Changes and contact",
        paragraphs: [
          "We may update these Terms from time to time. The effective date above shows the current version, and material changes will be announced in the Creator portal or by email. Continuing to use the services after a change means you accept the updated Terms.",
          "Questions about these Terms can be sent through the Support page in the D'Ah Glow Creator portal.",
        ],
      },
    ],
  },

  "privacy-policy": {
    title: "Privacy Policy",
    effective: EFFECTIVE,
    summary:
      "This policy explains what personal information D'Ah Glow collects when you shop, apply to the Ambassador Program or use the Creator portal, how we use it, and the choices you have.",
    sections: [
      {
        heading: "Information we collect",
        bullets: [
          "Account details such as name, email address, phone number, country and password or one-time sign-in code.",
          "Order details such as products purchased, shipping address, order value and payment status. Full card numbers are handled by our payment processor and never stored by us.",
          "Creator details such as social handles, audience information, tax residency, payout method and the referral links you create.",
          "Usage information such as pages viewed, clicks on referral links, device type, browser and approximate location derived from IP address.",
        ],
      },
      {
        heading: "How we use your information",
        bullets: [
          "To process orders, payments, deliveries, returns and customer service requests.",
          "To operate the Creator portal, attribute sales to referral links, calculate commissions and pay ambassadors.",
          "To verify eligibility for the Ambassador Program and review applications.",
          "To detect fraud, secure our systems and enforce our terms.",
          "To send transactional messages and, where permitted, marketing messages you can opt out of.",
        ],
      },
      {
        heading: "Cookies and tracking",
        paragraphs: [
          "We use cookies and similar technologies to keep you signed in, remember preferences, measure site performance and attribute referral clicks to the creator who earned them. Referral cookies are set when someone visits a creator link and are used only to credit qualifying purchases.",
          "You can control cookies through your browser settings. Blocking essential cookies may prevent sign-in and checkout from working.",
        ],
      },
      {
        heading: "How we share information",
        paragraphs: [
          "We share personal information with service providers that help us run the store and the program, including payment processors, shipping carriers, email providers, analytics providers, fraud-prevention services and our cloud hosting platform. They may use the information only to provide services to us.",
          "We may also disclose information when required by law, to protect our rights or safety, or as part of a merger, acquisition or sale of assets. We do not sell personal information for money.",
        ],
      },
      {
        heading: "Retention",
        paragraphs: [
          "We keep personal information for as long as your account is active and for the period needed to meet legal, tax, accounting and fraud-prevention obligations. Referral and commission records are kept for the life of the Ambassador Program plus any period required by tax law.",
        ],
      },
      {
        heading: "Security",
        paragraphs: [
          "We use technical and organizational measures designed to protect personal information, including encryption in transit, hashed session tokens and restricted access to ambassador credentials. No method of transmission or storage is completely secure, so we cannot guarantee absolute security.",
        ],
      },
      {
        heading: "Your rights and choices",
        paragraphs: [
          "Depending on where you live, you may have the right to access, correct, delete or receive a copy of your personal information, to opt out of certain sharing, and to appeal a decision we make about your request. California residents have the additional rights described in the Privacy Notice & Notice at Collection.",
          "You can update most account details in the Creator portal, unsubscribe from marketing email using the link in any message, and send other requests through the Support page.",
        ],
      },
      {
        heading: "Children",
        paragraphs: [
          "The services are not directed to children under 13, and we do not knowingly collect personal information from them. If you believe a child has provided information to us, contact us and we will delete it.",
        ],
      },
      {
        heading: "Changes and contact",
        paragraphs: [
          "We may update this policy to reflect changes in our practices or the law. The effective date above shows the current version. Questions or requests can be sent through the Support page in the D'Ah Glow Creator portal.",
        ],
      },
    ],
  },

  "terms-conditions": {
    title: "Ambassador Program Terms & Conditions",
    effective: EFFECTIVE,
    summary:
      "These terms apply to everyone enrolled in the D'Ah Glow Ambassador Program. They explain how commissions are earned, when they are paid, and what is expected of you as an ambassador.",
    sections: [
      {
        heading: "Enrollment and eligibility",
        paragraphs: [
          "Participation is by application and approval. You must be at least 18 years old, have an active social media presence you are authorized to represent, and provide accurate information about yourself and your audience.",
          "D'Ah Glow may approve, decline or revoke participation at its discretion, including where an application contains inaccurate information or where your audience or content does not fit the brand.",
        ],
      },
      {
        heading: "Your referral link and commission rate",
        paragraphs: [
          "Once approved, you receive access to the Creator portal and a personal ambassador token that generates referral links. Your commission rate is shown in the portal and may be changed with notice for future sales.",
          "Commission is calculated as a percentage of the net merchandise value of a qualifying order, excluding shipping, taxes, discounts funded by D'Ah Glow, returns and chargebacks.",
        ],
      },
      {
        heading: "Tracking and attribution",
        paragraphs: [
          "Sales are attributed using the referral link click recorded in the customer's browser and the code attached to your link. Attribution lasts for the window stated in the portal, typically thirty days from the click unless another order intervenes.",
          "Clicks that cannot be attributed because of browser restrictions, ad blockers, cleared cookies or a customer using a different device may not be credited. D'Ah Glow's tracking records are the authoritative source for commission calculations.",
        ],
      },
      {
        heading: "Approved and pending earnings",
        paragraphs: [
          "New commissions appear as pending while the order is within its return window. Once the return window closes and the order is confirmed as paid and not refunded, the commission moves to available.",
          "Cancelled, refunded, partially refunded, fraudulent or reshipped orders do not earn commission. If a commission was already paid on an order that is later reversed, the amount may be deducted from future earnings.",
        ],
      },
      {
        heading: "Payouts",
        paragraphs: [
          "You can request a payout from the Creator portal once your available balance reaches the minimum shown in your account. Payouts are reviewed and processed through the method on file, normally within ten business days of approval.",
          "You are responsible for keeping your payout details current and for any taxes on your earnings. D'Ah Glow may request tax documentation before releasing a payout where required by law.",
        ],
      },
      {
        heading: "Content and disclosure rules",
        bullets: [
          "Clearly disclose your participation with #ad, #sponsored or \"paid ambassador\" in the caption or on screen.",
          "Only make claims about products that you can support from your own experience or from D'Ah Glow product information.",
          "Do not edit product photos or videos in a way that misrepresents colour, fit, quality or results.",
          "Do not use D'Ah Glow trademarks, logos or photography outside the materials and permissions we provide.",
        ],
      },
      {
        heading: "Prohibited conduct",
        bullets: [
          "Self-referral, creating orders through your own link, or coordinating purchases to generate commission.",
          "Cookie stuffing, click fraud, automated clicking, pop-ups, toolbars or hidden links.",
          "Bidding on D'Ah Glow brand keywords in paid search, or running ads that impersonate the brand.",
          "Coupon, cashback or deal-site distribution without written approval.",
          "Spam, unsolicited direct messages, misleading incentives or any claim that D'Ah Glow does not support.",
        ],
      },
      {
        heading: "Termination",
        paragraphs: [
          "You may leave the program at any time by contacting support. We may suspend or terminate your participation immediately for a breach of these terms, fraud, brand-damaging conduct or inactivity.",
          "On termination, links stop tracking. Commissions that were already available are paid on the normal schedule, provided the balance meets the minimum and there is no investigation open. Pending commissions may be cancelled where the related order is reversed or the termination resulted from fraud.",
        ],
      },
      {
        heading: "Independent relationship",
        paragraphs: [
          "Ambassadors are independent contractors. Nothing in these terms creates an employment, agency, partnership or joint venture relationship, and you are not authorized to make commitments on behalf of D'Ah Glow.",
        ],
      },
      {
        heading: "Changes and governing law",
        paragraphs: [
          "We may update these terms, commission rates and program rules with notice in the Creator portal or by email. Changes apply to sales made after the effective date of the change.",
          "These terms are governed by the laws of the State of Florida, and disputes are resolved under the Arbitration Agreement.",
        ],
      },
    ],
  },

  "arbitration-agreement": {
    title: "Arbitration Agreement",
    effective: EFFECTIVE,
    summary:
      "This agreement explains how disputes between you and D'Ah Glow are resolved. It requires most disputes to be settled by individual arbitration rather than in court, and includes a class action waiver.",
    sections: [
      {
        heading: "Agreement to arbitrate",
        paragraphs: [
          "You and D'Ah Glow agree that any dispute, claim or controversy arising out of or relating to these terms, the Ambassador Program, the Creator portal or your participation in either will be resolved by binding individual arbitration, except for the matters listed below.",
          "Arbitration is conducted by a neutral arbitrator instead of a judge or jury, and court review of an arbitration award is limited. The arbitrator must follow these terms and may award the same relief a court could award on an individual basis.",
        ],
      },
      {
        heading: "What this covers",
        paragraphs: [
          "This agreement covers claims based in contract, tort, statute, fraud, misrepresentation or any other legal theory, including claims that arose before you accepted these terms and claims that arise after your participation ends.",
        ],
      },
      {
        heading: "Informal resolution first",
        paragraphs: [
          "Before starting arbitration, send a written description of the dispute and the relief you are seeking through the Support page in the Creator portal. We will try to resolve the issue informally within thirty days. If the dispute is not resolved in that period, either party may begin arbitration.",
        ],
      },
      {
        heading: "Arbitration process",
        paragraphs: [
          "Arbitration will be administered by a recognized arbitration provider under its consumer or commercial rules, as applicable, and will take place in the county where you live or another location agreed by both parties. The arbitrator will apply Florida law and the terms of this agreement.",
          "The arbitrator's decision is final and binding, and judgment may be entered in any court with jurisdiction. Each party generally bears its own attorneys' fees unless the arbitrator finds a claim or defence to be frivolous or brought for an improper purpose.",
        ],
      },
      {
        heading: "Class action waiver",
        paragraphs: [
          "You and D'Ah Glow agree that each may bring claims against the other only in an individual capacity, and not as a plaintiff or class member in a class action, collective action, private attorney general action or consolidated proceeding.",
          "If this waiver is found unenforceable, then the class action or consolidated proceeding must be litigated in court and this arbitration agreement will not apply to that proceeding.",
        ],
      },
      {
        heading: "Exceptions",
        paragraphs: [
          "Either party may bring an individual action in small claims court for disputes that qualify. Either party may also seek injunctive or other equitable relief in court to prevent the actual or threatened infringement or misuse of intellectual property rights, or to address unauthorized access to the services.",
        ],
      },
      {
        heading: "Your right to opt out",
        paragraphs: [
          "You may opt out of this arbitration agreement by sending written notice through the Support page within thirty days of first accepting these terms. The notice must include your name, the email address on your account and a clear statement that you are opting out of arbitration.",
          "Opting out does not affect any other part of your agreement with D'Ah Glow, and it will not be held against you.",
        ],
      },
      {
        heading: "Changes and survival",
        paragraphs: [
          "If we change this agreement, the change applies to disputes that arise after the effective date of the change. This agreement survives termination of your account, your participation in the Ambassador Program and your use of the Creator portal.",
        ],
      },
    ],
  },

  "privacy-notice": {
    title: "Privacy Notice & Notice at Collection",
    effective: EFFECTIVE,
    summary:
      "This notice describes the categories of personal information D'Ah Glow collects from ambassadors and creators, the purposes for collecting it, and the rights available to California residents and others.",
    sections: [
      {
        heading: "Notice at collection",
        paragraphs: [
          "At or before the point of collection, D'Ah Glow collects the categories of personal information listed below. We collect this information to evaluate applications, operate the Ambassador Program, calculate and pay commissions, comply with tax and legal obligations, and protect the program from fraud.",
        ],
      },
      {
        heading: "Categories of personal information we collect",
        bullets: [
          "Identifiers: name, email address, phone number, account identifiers, IP address.",
          "Commercial information: referral links, clicks, orders attributed to you, commission and payout records.",
          "Internet or network activity: pages and features used in the Creator portal, device and browser information.",
          "Professional or employment-related information: social handles, audience size and content categories you share with us.",
          "Sensitive personal information limited to account sign-in credentials and, where required for payouts, tax identification details.",
        ],
      },
      {
        heading: "Purposes of use",
        bullets: [
          "Reviewing applications and verifying eligibility.",
          "Creating and tracking referral links and attributing qualifying sales.",
          "Calculating, approving and paying commissions, including tax reporting.",
          "Providing support, sending service messages and responding to requests.",
          "Detecting fraud, securing accounts and enforcing program terms.",
          "Improving the Creator portal and understanding program performance.",
        ],
      },
      {
        heading: "Sources of information",
        paragraphs: [
          "We collect information directly from you when you apply, sign in, update your profile, create links or request a payout. We also collect information automatically through your use of the portal and from the store's order records when a purchase is attributed to your link.",
        ],
      },
      {
        heading: "Disclosure to service providers",
        paragraphs: [
          "We disclose personal information to service providers that perform services on our behalf, including hosting, payment processing, payout delivery, email delivery, analytics and fraud prevention. These providers are contractually limited to using the information for the services they provide to us.",
          "We may also disclose information where required by law, in response to valid legal process, or as part of a corporate transaction. We do not sell personal information and we do not share it for cross-context behavioural advertising.",
        ],
      },
      {
        heading: "Retention",
        paragraphs: [
          "Application information is kept for two years after a decision. Program, commission and payout records are kept for the life of the program and for at least seven years after your last payout, as required for tax and accounting purposes. Account information is kept while your account is active.",
        ],
      },
      {
        heading: "Your privacy rights",
        paragraphs: [
          "California residents may request to know the categories and specific pieces of personal information collected, request deletion, request correction, and request a portable copy. You may also designate an authorized agent to submit a request on your behalf.",
          "We will verify your identity before acting on a request, using information already associated with your account. Requests can be made through the Support page in the Creator portal. You have the right not to be discriminated against for exercising these rights.",
        ],
      },
      {
        heading: "Do Not Sell or Share",
        paragraphs: [
          "D'Ah Glow does not sell personal information and does not share personal information for cross-context behavioural advertising. Because referral cookies are used only to attribute qualifying purchases, they are not treated as advertising sharing.",
        ],
      },
      {
        heading: "Contact",
        paragraphs: [
          "Questions about this notice or about your personal information can be sent through the Support page in the D'Ah Glow Creator portal.",
        ],
      },
    ],
  },

  "creator-program-terms": {
    title: "Creator Program Terms",
    effective: EFFECTIVE,
    summary:
      "These terms cover creator participation in D'Ah Glow campaigns: the content you make, how it may be used, how you are paid, and the standards your content must meet.",
    sections: [
      {
        heading: "Participation",
        paragraphs: [
          "Creator participation is offered through the D'Ah Glow Creator portal after approval of your ambassador application. Participation is personal to you and may not be transferred, sublicensed or assigned.",
          "Campaign briefs, deliverables, deadlines and rates are shown in the portal or agreed in writing with your D'Ah Glow contact. A campaign begins when you accept the brief.",
        ],
      },
      {
        heading: "Deliverables and deadlines",
        paragraphs: [
          "You agree to deliver the content described in the brief, on the platform and by the date stated, in the format requested. If you cannot meet a deadline, tell your contact before the deadline so the campaign can be adjusted.",
          "Content must be original, created by you, and free of watermarks or third-party branding other than D'Ah Glow and the platform it is posted on.",
        ],
      },
      {
        heading: "License to your content",
        paragraphs: [
          "You keep ownership of your content. You grant D'Ah Glow a non-exclusive, worldwide, royalty-free license to use, reproduce, edit for format, and display the content on D'Ah Glow channels and in paid or organic promotion, for the period stated in the brief or, if none is stated, for twenty-four months from publication.",
          "Where a brief includes paid usage rights, the fee and usage period are stated with the brief. D'Ah Glow will not use your content in a way that suggests an endorsement you did not give.",
        ],
      },
      {
        heading: "Disclosure requirements",
        paragraphs: [
          "Every post that promotes D'Ah Glow must clearly and conspicuously disclose the paid relationship, using #ad, #sponsored or equivalent wording in the caption or on screen. Disclosure must appear even where platform tools provide a paid partnership label.",
          "You are responsible for following the advertising rules that apply where your audience lives, including FTC guidance in the United States.",
        ],
      },
      {
        heading: "Content standards",
        bullets: [
          "No claims about medical, health or guaranteed results.",
          "No comparisons that disparage other brands or people.",
          "No discriminatory, violent, sexually explicit or unlawful content.",
          "No use of music, footage or images you do not have rights to use.",
          "No discount codes other than those D'Ah Glow issues to you.",
        ],
      },
      {
        heading: "Commission and payment",
        paragraphs: [
          "Creator campaigns may be compensated by a flat fee, commission on attributed sales, or both, as stated in the brief. Commission follows the Ambassador Program Terms & Conditions, including the return window and payout minimum.",
          "Flat fees are paid after the deliverables are published and verified, normally within thirty days of the invoice date, using the payout method on file. You are responsible for your own taxes and for providing tax documentation when requested.",
        ],
      },
      {
        heading: "No exclusivity",
        paragraphs: [
          "Unless a brief states otherwise in writing, participation is non-exclusive and you may work with other brands. You may not, however, promote a competing product in the same piece of content or use D'Ah Glow materials to promote another brand.",
        ],
      },
      {
        heading: "Confidentiality",
        paragraphs: [
          "Unreleased products, launch dates, campaign performance and non-public business information shared with you are confidential. Do not disclose them until D'Ah Glow makes them public, and do not use them for any purpose other than the campaign.",
        ],
      },
      {
        heading: "Removal and termination",
        paragraphs: [
          "We may ask you to edit or remove content that breaches these terms, the brief or applicable law. If content is not corrected, we may end the campaign, withhold unpaid fees for undelivered or non-compliant work, and remove you from future campaigns.",
          "You may end a campaign by written notice. Fees for deliverables already published and compliant remain payable.",
        ],
      },
      {
        heading: "Independent relationship",
        paragraphs: [
          "Creators are independent contractors. Nothing in these terms creates employment, and you are not entitled to employee benefits. You are not authorized to speak for D'Ah Glow beyond the approved campaign messaging.",
        ],
      },
    ],
  },

  "creator-notice-at-collection": {
    title: "Notice at Collection",
    effective: EFFECTIVE,
    summary:
      "This notice is provided at the point where D'Ah Glow collects personal information from creators. It lists what we collect, why, how long we keep it, and the rights you can exercise.",
    sections: [
      {
        heading: "What we collect at this point",
        bullets: [
          "Your name, email address, phone number and country.",
          "Your social media handles, content categories and audience information.",
          "Your tax residency and, where required for payouts, tax identification details.",
          "Your payout method and payout history.",
          "Your content, referral links and campaign deliverables.",
          "Technical information such as IP address, device type and portal activity.",
        ],
      },
      {
        heading: "Why we collect it",
        paragraphs: [
          "We use this information to review creator applications, set up your account, run campaigns, attribute sales, calculate and pay commissions, issue tax documents, prevent fraud, provide support and improve the Creator portal.",
          "We do not use creator information for cross-context behavioural advertising and we do not sell it.",
        ],
      },
      {
        heading: "Who receives it",
        paragraphs: [
          "Our service providers receive only the information needed for their function: hosting, payment and payout processing, email delivery, analytics and fraud prevention. We may also disclose information where required by law or as part of a corporate transaction.",
        ],
      },
      {
        heading: "How long we keep it",
        paragraphs: [
          "Application records are kept for two years after a decision. Campaign, commission and payout records are kept for at least seven years after your last payout for tax and accounting purposes. Portal activity data is kept for up to twenty-four months.",
        ],
      },
      {
        heading: "Your rights",
        paragraphs: [
          "You may request access to the personal information we hold about you, request a copy, ask us to correct inaccurate information, or ask us to delete information that we are not required to keep. You may also designate an authorized agent to act for you.",
          "Submit requests through the Support page in the D'Ah Glow Creator portal. We will verify your identity before acting, and we will not discriminate against you for making a request.",
        ],
      },
      {
        heading: "Contact",
        paragraphs: [
          "For questions about this notice, contact D'Ah Glow through the Support page in the Creator portal.",
        ],
      },
    ],
  },
};