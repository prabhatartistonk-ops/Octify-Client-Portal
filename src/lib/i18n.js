/*
  Portal translations (PR-410, PRD 62.2 and 62.4). Text is looked up by its English wording, so anything not
  translated yet falls back to English, the approved fallback language. Legal, consent and privacy text is
  never put through here: it is shown only in approved translations.

  PROPOSAL: Hindi covers the menu, page titles, page tabs and portal-wide messages first. The other planned
  languages show English until their translations are approved. Every translation is reviewed by a native
  speaker before release.
*/

export const PORTAL_LANGUAGES = [
  { value: "en", label: "English", native: "English", ready: true },
  { value: "hi", label: "Hindi", native: "हिन्दी", ready: true },
  { value: "sw", label: "Swahili", native: "Kiswahili", ready: false },
  { value: "es", label: "Spanish", native: "Español", ready: false },
  { value: "fr", label: "French", native: "Français", ready: false },
  { value: "ht", label: "Haitian Creole", native: "Kreyòl ayisyen", ready: false },
];

const HI = {
  // Menu groups and items
  Overview: "अवलोकन",
  Verify: "सत्यापन",
  Build: "निर्माण",
  "Money & insights": "पैसा और जानकारी",
  Organisation: "संगठन",
  Account: "खाता",
  Dashboard: "डैशबोर्ड",
  Verifications: "सत्यापन",
  "User verifications": "व्यक्ति सत्यापन",
  "Business verifications": "व्यवसाय सत्यापन",
  "Manual Review & KYB": "मैन्युअल समीक्षा और KYB",
  "Workflows & Video KYC": "वर्कफ़्लो और वीडियो KYC",
  "Fraud & Risk": "धोखाधड़ी और जोखिम",
  "Fraud rules": "धोखाधड़ी नियम",
  Blocklist: "ब्लॉक सूची",
  Allowlist: "अनुमति सूची",
  "Risk levels": "जोखिम स्तर",
  Activity: "गतिविधि",
  "Developer Tools": "डेवलपर टूल्स",
  "API keys": "API कुंजियाँ",
  Webhooks: "वेबहुक",
  "Request logs": "अनुरोध लॉग",
  "API & SDKs": "API और SDK",
  Sandbox: "सैंडबॉक्स",
  Production: "प्रोडक्शन",
  Storage: "स्टोरेज",
  Connection: "कनेक्शन",
  Health: "स्थिति",
  Migration: "माइग्रेशन",
  "Access logs": "एक्सेस लॉग",
  Retention: "डेटा अवधि",
  "Data requests": "डेटा अनुरोध",
  Reports: "रिपोर्ट",
  Verification: "सत्यापन",
  "Customer journey": "ग्राहक यात्रा",
  "Countries and documents": "देश और दस्तावेज़",
  "Fraud and risk": "धोखाधड़ी और जोखिम",
  Financial: "वित्तीय",
  "Wallet & Billing": "वॉलेट और बिलिंग",
  Wallet: "वॉलेट",
  Payments: "भुगतान",
  Transactions: "लेन-देन",
  "Billing events": "बिलिंग घटनाएँ",
  Invoices: "इनवॉइस",
  "Plan and pricing": "प्लान और कीमतें",
  "Team Management": "टीम प्रबंधन",
  Members: "सदस्य",
  Invitations: "आमंत्रण",
  "Roles & permissions": "भूमिकाएँ और अनुमतियाँ",
  Approvals: "स्वीकृतियाँ",
  Workspaces: "वर्कस्पेस",
  Branding: "ब्रांडिंग",
  "Security & Compliance": "सुरक्षा और अनुपालन",
  "Privacy & compliance": "गोपनीयता और अनुपालन",
  "Audit log": "ऑडिट लॉग",
  "Account & data": "खाता और डेटा",
  Notifications: "सूचनाएँ",
  Support: "सहायता",

  // Page tabs
  Endpoints: "एंडपॉइंट",
  Deliveries: "डिलीवरी",
  Sessions: "सत्र",
  "Verification links": "सत्यापन लिंक",
  Checks: "जाँचें",
  "Documents & biometrics": "दस्तावेज़ और बायोमेट्रिक",
  "Review history": "समीक्षा इतिहास",
  Billing: "बिलिंग",
  Summary: "सारांश",
  Registration: "पंजीकरण",
  Documents: "दस्तावेज़",
  Ownership: "स्वामित्व",
  Representatives: "प्रतिनिधि",
  Discrepancies: "विसंगतियाँ",
  History: "इतिहास",
  "Combined report": "संयुक्त रिपोर्ट",
  "Review queue": "समीक्षा कतार",
  "Business reviews (KYB)": "व्यवसाय समीक्षा (KYB)",
  "Reviewer performance": "समीक्षक प्रदर्शन",
  Workflows: "वर्कफ़्लो",
  "Video KYC bookings": "वीडियो KYC बुकिंग",
  Profile: "प्रोफ़ाइल",
  Security: "सुरक्षा",
  Display: "प्रदर्शन",
  Tickets: "टिकट",
  "Help articles": "सहायता लेख",

  // Layout controls
  "Expand menu": "मेनू बड़ा करें",
  "Collapse menu": "मेनू छोटा करें",
  "Show lists as cards": "सूचियाँ कार्ड में दिखाएँ",
  "Show lists as tables": "सूचियाँ टेबल में दिखाएँ",

  // Guide panel
  Guide: "गाइड",
  "Open guide": "गाइड खोलें",
  "Close guide": "गाइड बंद करें",
  "Octify guide": "Octify गाइड",
  "What this portal does and how it fits together": "यह पोर्टल क्या करता है और सब कैसे जुड़ा है",
  "What Octify does": "Octify क्या करता है",
  "How a verification works": "सत्यापन कैसे होता है",
  "Sandbox and Production": "सैंडबॉक्स और प्रोडक्शन",
  "Where things are": "क्या कहाँ है",
  "Need more help?": "और मदद चाहिए?",
  "Contact support": "सहायता से संपर्क करें",
  Open: "खोलें",

  // Page titles and descriptions
  "New verification session": "नया सत्यापन सत्र",
  "Re-verify customer": "ग्राहक का फिर से सत्यापन",
  "Organisation & workspaces": "संगठन और वर्कस्पेस",
  "Review & submit": "जाँचें और जमा करें",
  "Company onboarding": "कंपनी ऑनबोर्डिंग",
  "Who is in your team, what each role can do, and sensitive changes waiting for a second person.":
    "आपकी टीम में कौन है, हर भूमिका क्या कर सकती है, और संवेदनशील बदलाव जो दूसरे व्यक्ति की स्वीकृति की प्रतीक्षा में हैं।",
  "Your fraud rules, blocked and allowed details, and risk levels. They apply to every workflow in addition to the platform's own checks.":
    "आपके धोखाधड़ी नियम, ब्लॉक और अनुमति वाली जानकारी, और जोखिम स्तर। ये प्लेटफ़ॉर्म की अपनी जाँचों के साथ हर वर्कफ़्लो पर लागू होते हैं।",
  "Your profile, password, two-factor sign-in, sessions, notifications and display.":
    "आपकी प्रोफ़ाइल, पासवर्ड, दो-चरणीय साइन-इन, सत्र, सूचनाएँ और प्रदर्शन।",
  "How the verification screens look to your customers: logo, colours, messages, languages, domain and where customers go at the end.":
    "आपके ग्राहकों को सत्यापन स्क्रीन कैसी दिखती हैं: लोगो, रंग, संदेश, भाषाएँ, डोमेन और अंत में ग्राहक कहाँ जाते हैं।",
  "Your prepaid wallet, payments, transactions, billing events, invoices and plan.":
    "आपका प्रीपेड वॉलेट, भुगतान, लेन-देन, बिलिंग घटनाएँ, इनवॉइस और प्लान।",
  "Where verification files are kept, how healthy that storage is, how long data stays and requests to delete, copy, fix or export it.":
    "सत्यापन फ़ाइलें कहाँ रखी जाती हैं, वह स्टोरेज कितना ठीक है, डेटा कितने समय रहता है, और उसे हटाने, कॉपी करने, सुधारने या निर्यात करने के अनुरोध।",
  "Help articles, and tickets with the Octify support team.": "सहायता लेख, और Octify सहायता टीम के साथ टिकट।",
  "Check your application, then ask Octify for production access.": "अपना आवेदन जाँचें, फिर Octify से प्रोडक्शन एक्सेस माँगें।",
  "Your path from the free Sandbox to verifying real customers in Production.":
    "मुफ़्त सैंडबॉक्स से प्रोडक्शन में असली ग्राहकों के सत्यापन तक का आपका रास्ता।",
  "Verification, journey, country, fraud and spending reports. Filters stay the same when you switch reports.":
    "सत्यापन, यात्रा, देश, धोखाधड़ी और खर्च की रिपोर्ट। रिपोर्ट बदलने पर फ़िल्टर वही रहते हैं।",
  "How your data is protected, your company's sign-in rules, privacy and compliance records, and the audit log.":
    "आपका डेटा कैसे सुरक्षित है, आपकी कंपनी के साइन-इन नियम, गोपनीयता और अनुपालन रिकॉर्ड, और ऑडिट लॉग।",
  "API keys, webhooks, request logs, SDKs and sandbox tools for connecting your systems to Octify.":
    "अपने सिस्टम को Octify से जोड़ने के लिए API कुंजियाँ, वेबहुक, अनुरोध लॉग, SDK और सैंडबॉक्स टूल्स।",
  "Links you send to customers to start a verification.": "सत्यापन शुरू करने के लिए ग्राहकों को भेजे जाने वाले लिंक।",
  "Updates about verifications, reviews, billing, integrations, storage and your account.":
    "सत्यापन, समीक्षा, बिलिंग, इंटीग्रेशन, स्टोरेज और आपके खाते से जुड़ी जानकारी।",
  "Your company account, its workspaces, and reporting across all of them.":
    "आपका कंपनी खाता, उसके वर्कस्पेस, और सभी की मिली-जुली रिपोर्ट।",
  "The workspaces you've been given access to.": "वे वर्कस्पेस जिनकी आपको पहुँच दी गई है।",

  // Portal-wide messages
  "Skip to content": "सामग्री पर जाएँ",
  "You're offline. What you've typed stays on this page, and saving is tried again when the connection is back.":
    "आप ऑफ़लाइन हैं। आपने जो लिखा है वह इसी पेज पर रहेगा, और कनेक्शन लौटने पर सेव फिर से किया जाएगा।",
  "You're back online.": "आप फिर से ऑनलाइन हैं।",
  "Try again": "फिर से कोशिश करें",
  "Sign out": "साइन आउट",
  "My profile": "मेरी प्रोफ़ाइल",
  "Dark mode": "डार्क मोड",
  "Light mode": "लाइट मोड",
  Settings: "सेटिंग्स",
};

const DICTIONARIES = { hi: HI };

export function translate(text, language) {
  if (!text || typeof text !== "string" || language === "en") return text;
  return DICTIONARIES[language]?.[text] ?? text;
}

export const languageReady = (language) => PORTAL_LANGUAGES.find((item) => item.value === language)?.ready ?? false;
