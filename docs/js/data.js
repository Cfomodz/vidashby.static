// Owner content for vidashbyOS.
// The block between the JSON markers is strict JSON so the optional route
// generator (tools/build_routes.py) can read the same data. Keep it valid JSON.
export const DATA = /*JSON-START*/{
  "profile": {
    "name": "David Ashby",
    "givenName": "David",
    "familyName": "Ashby",
    "githubHandle": "Cfomodz",
    "title": "Quality, Security & Automation Engineer",
    "tagline": "hacker by nature, programmer by trade",
    "lede": "Quality engineer, ISO 27001 & 27701 lead auditor, and open-source developer. I build automation that drives defects out of systems.",
    "location": "Salt Lake City, UT",
    "timezone": "MT (UTC-7)",
    "email": "d@vidashby.com",
    "phoneDisplay": "801.857.9474",
    "phoneLink": "tel:8018579474",
    "github": "https://github.com/Cfomodz",
    "linkedin": "https://www.linkedin.com/in/david-ashby/",
    "linkedinUser": "david-ashby",
    "n8n": "https://n8n.io/creators/",
    "siteUrl": "https://vidashby.com",
    "sourceUrl": "https://github.com/Cfomodz/vidashby.static",
    "updated": "November 2026"
  },
  "os": {
    "name": "vidashbyOS",
    "monogram": "DA",
    "version": "1.0.0",
    "kernel": "poka-yoke v9001",
    "host": "vidashby"
  },
  "stats": [
    { "value": "58", "label": "public source repositories" },
    { "value": "128", "label": "GitHub followers" },
    { "value": "#1", "label": "Verified n8n creator in 2025" },
    { "value": "10", "label": "active certifications" }
  ],
  "projects": [
    {
      "slug": "n8n-workflows",
      "title": "n8n Workflow Generator",
      "repo": "Cfomodz/community-use",
      "meta": "★ 27 | 24 forks",
      "description": "In 2025 I was the #1 Verified Creator on n8n.io, with 204 workflow templates. I wrote Python that generates n8n workflows from API specs, then reverse-engineered the creator dashboard API so uploads ran automatically too. The paid workflows are free here for community use.",
      "image": "/assets/projects/n8n.png",
      "thumb": "",
      "highlight": "164 sold | $5,389",
      "tags": ["Python", "n8n", "API reverse engineering"],
      "links": [
        { "label": "Repository", "url": "https://github.com/Cfomodz/community-use" },
        { "label": "n8n profile", "url": "https://n8n.io/creators/" }
      ]
    },
    {
      "slug": "browser-use",
      "title": "Browser Use",
      "repo": "browser-use/browser-use",
      "meta": "contributor",
      "description": "Contributor to an open-source AI browser agent with 119.1k stars. I closed 50 issues in 48 hours and worked with the founders on security hardening, bot-detection bypass and keeping credentials out of LLM contexts.",
      "image": "/assets/projects/browser.gif",
      "thumb": "",
      "highlight": "119.1k ★",
      "tags": ["Python", "Playwright", "Security"],
      "links": [
        { "label": "Repository", "url": "https://github.com/browser-use/browser-use" },
        { "label": "Website", "url": "https://browser-use.com/" }
      ]
    },
    {
      "slug": "obs-websocket-proxy",
      "title": "Chrome WebSocket Proxy for OBS",
      "repo": "Patch-Code-Prosperity/Chrome-WebSocket-Proxy-for-OBS",
      "meta": "★ 3",
      "description": "A Chrome extension that watches a page's WebSocket traffic and forwards it to OBS. Paired with generative voice, it runs a fully automated livestream that reacts to browser events such as scores, votes and purchases.",
      "image": "/assets/projects/OBS-WS.png",
      "thumb": "",
      "highlight": "",
      "tags": ["JavaScript", "WebSocket", "Chrome extension"],
      "links": [
        { "label": "Repository", "url": "https://github.com/Patch-Code-Prosperity/Chrome-WebSocket-Proxy-for-OBS" }
      ]
    },
    {
      "slug": "pythonic-schwab-api",
      "title": "Pythonic Schwab API",
      "repo": "Patch-Code-Prosperity/Pythonic-Schwab-API",
      "meta": "★ 10 | 2 forks",
      "description": "A Python wrapper for the Charles Schwab trading API. I released it publicly to help developers move over during the TD Ameritrade to Schwab migration.",
      "image": "/assets/projects/schwabpy.png",
      "thumb": "",
      "highlight": "",
      "tags": ["Python", "REST APIs", "Trading"],
      "links": [
        { "label": "Repository", "url": "https://github.com/Patch-Code-Prosperity/Pythonic-Schwab-API" }
      ]
    },
    {
      "slug": "label-printing",
      "title": "Event-Driven Label Printing",
      "repo": "Cfomodz/Brother-QL-710W_Incrementing-Label-Creator",
      "meta": "",
      "description": "Conditional printing for Brother QL label printers: when X happens, print a label carrying X's details. I've used it for incrementing inventory stickers, buyer tags and event badges.",
      "image": "/assets/projects/labels.png",
      "thumb": "",
      "highlight": "",
      "tags": ["Python", "Hardware", "Automation"],
      "links": [
        { "label": "Repository", "url": "https://github.com/Cfomodz/Brother-QL-710W_Incrementing-Label-Creator" }
      ]
    },
    {
      "slug": "streamdrop",
      "title": "StreamDrop",
      "repo": "Cfomodz/StreamDrop",
      "meta": "★ 7 | 5 forks",
      "description": "Streams any website, PyGame app or local HTML file to YouTube around the clock from a cheap Ubuntu droplet.",
      "image": "",
      "thumb": "StreamDrop",
      "highlight": "",
      "tags": ["Python", "YouTube Live", "Linux"],
      "links": [
        { "label": "Repository", "url": "https://github.com/Cfomodz/StreamDrop" }
      ]
    }
  ],
  "repoCategories": [
    { "id": "all", "label": "All" },
    { "id": "security", "label": "Security & OSINT" },
    { "id": "finance", "label": "Finance & trading" },
    { "id": "automation", "label": "Automation & streaming" },
    { "id": "hardware", "label": "Hardware & operations" },
    { "id": "tools", "label": "Tools & utilities" }
  ],
  "repos": [
    { "name": "Schwab-API-Sandbox", "url": "https://github.com/Patch-Code-Prosperity/Schwab-API-Sandbox", "description": "A mock server for the official Schwab API, for testing without a live account.", "meta": "★ 13 | Patch-Code-Prosperity", "category": "finance" },
    { "name": "spam-baiter", "url": "https://github.com/Cfomodz/spam-baiter", "description": "A bot that fights back against spammers and scammers, sometimes using AI.", "meta": "Python | ★ 6", "category": "security" },
    { "name": "dmarket_bot", "url": "https://github.com/Cfomodz/dmarket_bot", "description": "An English translation of a DMarket trading bot, updated for the 2024 API.", "meta": "Python | ★ 3", "category": "finance" },
    { "name": "audible-to-yoto", "url": "https://github.com/Cfomodz/audible-to-yoto", "description": "Converts Audible audiobooks to Yoto format, split by chapter.", "meta": "Python | ★ 3", "category": "tools" },
    { "name": "Interactive-Livestream-Chaos-League", "url": "https://github.com/Cfomodz/Interactive-Livestream-Chaos-League", "description": "A fork of an open-source interactive Twitch livestream game.", "meta": "C# | ★ 2 | fork", "category": "automation" },
    { "name": "browser-osint", "url": "https://github.com/Cfomodz/browser-osint", "description": "Browser-driven open-source intelligence gathering.", "meta": "Python | ★ 1", "category": "security" },
    { "name": "passcode-pattern-recognition", "url": "https://github.com/Cfomodz/passcode-pattern-recognition", "description": "Educational proof of concept that infers 4-digit PINs from pin-pad movement patterns.", "meta": "TypeScript | ★ 1", "category": "security" },
    { "name": "object-scanning-frontend", "url": "https://github.com/Cfomodz/object-scanning-frontend", "description": "A Flask and WebSocket app for semi-automated image and barcode capture.", "meta": "JavaScript | ★ 1", "category": "hardware" },
    { "name": "DTMF-tone-cleaner", "url": "https://github.com/Cfomodz/Dual-Tone-Multi-Frequency-DTMF-tone-cleaner", "description": "Strips DTMF keypad tones out of call recordings.", "meta": "Audio | ★ 1", "category": "security" },
    { "name": "Sales-Goal-Thermometer", "url": "https://github.com/Cfomodz/Sales-Goal-Thermometer", "description": "A live sales-goal thermometer that deploys as a serverless function.", "meta": "TypeScript | ★ 1", "category": "automation" },
    { "name": "Plane-Eisenhower-Matrix-Wallpaper", "url": "https://github.com/Cfomodz/Plane-Eisenhower-Matrix-Desktop-Wallpaper-for-KDE-Plasma", "description": "Draws Plane issues as an Eisenhower matrix on your KDE Plasma wallpaper.", "meta": "Python | ★ 1", "category": "tools" },
    { "name": "Impossible-Invoice", "url": "https://github.com/Cfomodz/Impossible-Invoice", "description": "Self-erasing, Mission: Impossible-style invoices that support rescheduling.", "meta": "JavaScript | ★ 1", "category": "tools" },
    { "name": "Walgreen-Photo-Library-Downloader", "url": "https://github.com/Cfomodz/Walgreen-Photo-Library-Downloader", "description": "Bulk-downloads a Walgreens photo library.", "meta": "JavaScript | ★ 1", "category": "tools" },
    { "name": "Tornado-Invest-API", "url": "https://github.com/Patch-Code-Prosperity/Tornado-Invest-API", "description": "An unofficial, reverse-engineered tornado.com Invest API in Python Requests.", "meta": "Python | Patch-Code-Prosperity", "category": "finance" },
    { "name": "Stock-Corporate-Action-Data", "url": "https://github.com/Patch-Code-Prosperity/Stock-Corporate-Action-Data", "description": "Corporate-action data (splits, delistings, ticker changes) collected from Robinhood announcements.", "meta": "Python | Patch-Code-Prosperity", "category": "finance" },
    { "name": "privacy-please", "url": "https://github.com/Cfomodz/privacy-please", "description": "A two-sided, hotel-style door shim, with print files and vector artwork.", "meta": "3D print", "category": "security" },
    { "name": "if-a-user-account-is-found", "url": "https://github.com/Cfomodz/if-a-user-account-is-found", "description": "Checks whether an email has an account by reading password-reset responses.", "meta": "Python", "category": "security" },
    { "name": "Open-Demand-Letter", "url": "https://github.com/Cfomodz/Open-Demand-Letter", "description": "Demand-letter templates for do-not-call and TCPA violations.", "meta": "Templates", "category": "security" },
    { "name": "accessibility-board", "url": "https://github.com/Cfomodz/accessibility-board", "description": "A DIY, 3D-printable three-key macro keyboard.", "meta": "HTML", "category": "hardware" },
    { "name": "unity-livechat", "url": "https://github.com/Cfomodz/unity-livechat", "description": "Twitch chat integration for Unity games.", "meta": "C#", "category": "automation" },
    { "name": "auto-browse-screen-recording", "url": "https://github.com/Cfomodz/auto-browse-screen-recording-video-for-voiceover", "description": "Scripted browsing that records screen video, ready for a voiceover.", "meta": "TypeScript", "category": "automation" },
    { "name": "Zoom-Video-Auto-Editor", "url": "https://github.com/Cfomodz/Zoom-Video-Auto-Editor-for-vertical-video-participants", "description": "Automatically edits Zoom recordings into vertical, participant-focused video.", "meta": "Python", "category": "automation" },
    { "name": "github-use", "url": "https://github.com/Cfomodz/github-use", "description": "Keeps watch on other GitHub repositories.", "meta": "Python", "category": "automation" },
    { "name": "Open-edX-Accessibility-Reader", "url": "https://github.com/Cfomodz/Open-edX-Accessibility-Reader", "description": "A client-side reader and navigation aid for Open edX courses.", "meta": "JavaScript", "category": "tools" },
    { "name": "FDG-ZUI", "url": "https://github.com/Cfomodz/FDG-ZUI", "description": "A force-directed graph inside a zoomable interface.", "meta": "HTML", "category": "tools" }
  ],
  "allReposUrl": "https://github.com/Cfomodz?tab=repositories",
  "certGroups": [
    {
      "slug": "audit-compliance",
      "label": "Audit & compliance",
      "items": [
        { "name": "ISO/IEC 27001:2022 Lead Auditor", "issuer": "Mastermind", "dates": "Sep 2026 - Sep 2029" },
        { "name": "ISO/IEC 27701:2025 Lead Auditor", "issuer": "Mastermind", "dates": "Sep 2026 - Sep 2029" },
        { "name": "Certified ISO 9001:2015 Lead Auditor Trained", "issuer": "Perry Johnson Registrars", "dates": "Sep 2026 - Sep 2031" }
      ]
    },
    {
      "slug": "security-it",
      "label": "Security & IT",
      "items": [
        { "name": "CompTIA Security+", "issuer": "CompTIA", "dates": "Nov 2024 - Nov 2027" },
        { "name": "Computer Programmer", "issuer": "Brigham Young University-Idaho", "dates": "Dec 2020" },
        { "name": "Certified PC Pro", "issuer": "TestOut Corporation", "dates": "Dec 2020" },
        { "name": "Greenhouse Gas Accounting for IT", "issuer": "Cisco Networking Academy", "dates": "Sep 2026" }
      ]
    },
    {
      "slug": "quality-process",
      "label": "Quality & process",
      "items": [
        { "name": "Six Sigma Lean Green Belt Certified (LGBC)", "issuer": "Management & Strategy Institute", "dates": "Jan 2026" },
        { "name": "Six Sigma Lean Professional (SSLP)", "issuer": "Management & Strategy Institute", "dates": "Jan 2026" },
        { "name": "Certification in Error Proofing Techniques", "issuer": "Management & Strategy Institute", "dates": "Jan 2026" }
      ]
    }
  ],
  "education": [
    { "name": "Certificate, Computer Programming", "school": "Brigham Young University-Idaho", "dates": "2017 - 2020" },
    { "name": "Logistics, Materials & Supply Chain Management", "school": "BYU Marriott School of Business", "dates": "2017" }
  ],
  "experience": [
    { "when": "Mar 2026 - present", "role": "Quality Engineer", "org": "Quality Electrical Systems", "current": true, "description": "Bringing AI into the physical world and automating data intelligence to drive defects out of systems." },
    { "when": "Mar 2025 - Mar 2026", "role": "AI Automation Workflow Creator", "org": "n8n", "current": false, "description": "#1 Verified Creator on n8n.io in 2025, with the most workflow templates published on the platform." },
    { "when": "Feb 2025 - Aug 2025", "role": "Web Automation Engineer & Developer", "org": "Browser Use", "current": false, "description": "Worked with the founders on security and reliability. I triaged security reports, managed the Discord community and issue tracker, wrote Python bot-detection bypasses and contributed code that keeps credentials confidential in LLM contexts." },
    { "when": "Jan 2025 - Aug 2025", "role": "Artificial Intelligence Engineer", "org": "METR", "current": false, "description": "Built AI-assisted workflows with secure coding practices, so automated outputs added no vulnerabilities or regulatory risk." },
    { "when": "Jan 2021 - Apr 2024", "role": "Software Developer, previously IT Support Specialist", "org": "Hughes Real Estate Group", "current": false, "description": "Automated internal processes, built tools for programmatic compliance analysis and reporting, and secured web apps and back-end systems. Also maintained Linux servers, domain controllers and Ubiquiti networks." },
    { "when": "Oct 2020 - Aug 2022", "role": "Operations & Marketing Consultant", "org": "SureSite LLC", "current": false, "description": "Automated manufacturing systems and tightened compliance in data-driven marketing." },
    { "when": "2017 - present", "role": "Open Source Developer", "org": "GitHub", "current": true, "description": "Years of public work with hundreds of forks, stars and follows. Projects span algorithmic trading, scam detection, data-in-use protection and physical bypass tooling." },
    { "when": "Aug 2017 - Sep 2020", "role": "Founder", "org": "BisTreck", "current": false, "description": "Built productivity tools for clients, with secure handling of their data." }
  ],
  "currentEmployer": { "name": "Quality Electrical Systems", "role": "Quality Engineer", "start": "2026-03" },
  "skills": [
    { "label": "Quality & compliance", "items": ["ISO 27001 / 27701 / 9001 auditing", "Lean Six Sigma", "Error proofing", "Root cause analysis", "GDPR"] },
    { "label": "Security", "items": ["Reverse engineering", "API security", "Web app security", "OSINT", "Social engineering", "NFC / RFID", "Physical security"] },
    { "label": "Development", "items": ["Python", "JavaScript / TypeScript", "SQL", "Flask", "REST APIs", "Playwright", "n8n"] },
    { "label": "Tools & infrastructure", "items": ["Burp Suite", "Wireshark", "Kali Linux", "Docker", "Linux admin", "Active Directory", "AWS / GCP"] },
    { "label": "Hardware", "items": ["Raspberry Pi", "Arduino", "3D printing", "Laser engraving", "HID devices"] }
  ],
  "highlights": [
    { "title": "4,119 orders on Whatnot", "detail": "10.1K followers and 4.9 stars from 1,321 reviews, built on AI-powered sourcing automation, which funded a first home." },
    { "title": "DEF CON, multiple years", "detail": "Hundreds of hours of training on exploits, system architectures and protocols." }
  ],
  "communities": [
    { "name": "(n8n) Nodes Automation Lab", "badge": "Free | 1,422 members", "description": "Learn automation principles, collaborate with other builders and use a shared workflow library.", "url": "https://www.skool.com/n8n-nodes-automation-lab-1570", "cta": "Join the community", "featured": true },
    { "name": "Beyond Nodes Automation Lab", "badge": "Paid | 89 members", "description": "Learn to earn with n8n and AI automation.", "url": "https://www.skool.com/beyond-nodes-automation-lab-2006", "cta": "Learn more", "featured": false }
  ],
  "headings": {
    "skills": "Skills",
    "highlights": "Highlights",
    "communities": "Communities",
    "portfolio": "Portfolio",
    "moreFromGithub": "More from GitHub",
    "education": "Education",
    "experience": "Experience"
  },
  "browser": {
    "heading": "Things I've built",
    "intro": "Selected open-source work across automation, security and hardware, with an index of more repos below.",
    "moreHeading": "More from GitHub",
    "addressBase": "https://vidashby.com/portfolio"
  },
  "seo": {
    "defaultTitle": "David Ashby | Quality, Security & Automation Engineer",
    "description": "David Ashby: quality engineer, ISO 27001/27701 lead auditor and open-source developer. GitHub portfolio, certifications and experience.",
    "routes": {
      "/about": { "title": "About", "description": "About David Ashby: projects, certifications, experience and skills." },
      "/resume": { "title": "Résumé", "description": "Résumé of David Ashby, Quality, Security & Automation Engineer." },
      "/projects": { "title": "Projects", "description": "Selected open-source work across automation, security and hardware." },
      "/certifications": { "title": "Certifications", "description": "Audit, quality and security certifications with issuers and dates." }
    },
    "manifest": { "name": "David Ashby | vidashbyOS", "shortName": "vidashbyOS", "description": "Quality, Security & Automation Engineer Portfolio" },
    "social": [
      { "platform": "GitHub", "url": "https://github.com/Cfomodz", "username": "Cfomodz" },
      { "platform": "LinkedIn", "url": "https://www.linkedin.com/in/david-ashby/", "username": "david-ashby" },
      { "platform": "n8n", "url": "https://n8n.io/creators/", "username": "n8n creator" }
    ],
    "schools": ["Brigham Young University-Idaho", "BYU Marriott School of Business"]
  },
  "folders": {
    "projects": ["n8n-workflows", "browser-use", "obs-websocket-proxy", "pythonic-schwab-api", "label-printing", "streamdrop"],
    "certifications": ["audit-compliance", "security-it", "quality-process", "education"]
  }
}/*JSON-END*/;
