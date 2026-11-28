/* ============================================================
   build-pages.js  —  Static page generator for Mango's Photo Booth
   Generates the service + location pages (hub stays in index.html).
   No build step at runtime: this just writes plain .html files.
   Run:  node build-pages.js
   ============================================================ */
const fs = require("fs");
const path = require("path");

const SITE = "https://mangosphotobooth.com";
const PHONE = "+12398887688";
const PHONE_DISP = "239&middot;888&middot;7688";
const EMAIL = "info@mangosphotobooth.com";
const OG_IMG = SITE + "/assets/hero-cover-updated.jpg";
const LOGO_IMG = SITE + "/assets/mango-logo-final.png";
const MAP_URL = "https://www.google.com/maps/place/Mango's+Photo+Booth/@26.4180175,-81.719206,9z/data=!4m8!3m7!1s0x51c86c0f3a122a7:0x553b99ef38386f72!8m2!3d26.4180175!4d-81.719206!9m1!1b1!16s%2Fg%2F11zd1tzd2v";
const FACEBOOK_URL = "https://www.facebook.com/people/Mangos-Photo-Booth-and-Entertainment/61591107657844/";
const INSTAGRAM_URL = "https://www.instagram.com/mangosphotobooth/";
const TIKTOK_URL = "https://www.tiktok.com/@mangosphotobooth";
const SERVICE_AREAS = ["Fort Myers", "Cape Coral", "Naples", "Marco Island", "Estero", "Bonita Springs"];

// Business node reused as schema "provider"
const BUSINESS = {
  "@type": ["LocalBusiness", "EntertainmentBusiness"],
  "@id": SITE + "/#business",
  "name": "Mango's Photo Booth & Entertainment",
  "alternateName": "Mango's Photo Booth",
  "description": "Luxury open-air photo booth rentals and live memory favor stations for weddings, corporate brand activations, quinceañeras, birthdays, and private events across Southwest Florida.",
  "category": "Photo booth rental service",
  "serviceType": "Photo booth rental",
  "telephone": PHONE,
  "email": EMAIL,
  "url": SITE + "/",
  "logo": LOGO_IMG,
  "image": OG_IMG,
  "priceRange": "$550-$1,400",
  "currenciesAccepted": "USD",
  "paymentAccepted": "Cash, Credit Card, Debit Card, Online Payment",
  "areaServed": SERVICE_AREAS,
  "hasMap": MAP_URL,
  "sameAs": [INSTAGRAM_URL, FACEBOOK_URL, TIKTOK_URL]
};

const SERVICE_PAGES = ["weddings","corporate","birthdays","quinceaneras","holiday-parties"];
const LOCATION_PAGES = ["photo-booth-fort-myers","photo-booth-cape-coral","photo-booth-naples","photo-booth-marco-island"];

const LABELS = {
  "weddings": "Weddings",
  "corporate": "Corporate & Brands",
  "birthdays": "Birthdays",
  "quinceaneras": "Quinceañeras",
  "holiday-parties": "Holiday Parties",
  "photo-booth-fort-myers": "Fort Myers",
  "photo-booth-cape-coral": "Cape Coral",
  "photo-booth-naples": "Naples",
  "photo-booth-marco-island": "Marco Island"
};

// ---------- shared markup ----------
function head(p, prefix = "../") {
  const url = SITE + "/" + p.slug + "/";
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta http-equiv="Content-Security-Policy" content="base-uri 'self'; object-src 'none'; form-action 'self' https://checkcherry.com https://*.checkcherry.com" />
<meta name="referrer" content="strict-origin-when-cross-origin" />
<!-- Google tag (gtag.js) -->
<script async src="https://www.googletagmanager.com/gtag/js?id=G-9EWLK0CQBD"></script>
<script>
  window.dataLayer = window.dataLayer || [];
  function gtag(){dataLayer.push(arguments);}
  gtag('js', new Date());
  gtag('config', 'G-9EWLK0CQBD');
</script>

<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />

<title>${p.title}</title>
<meta name="description" content="${p.description}" />
${p.keywords ? `<meta name="keywords" content="${p.keywords}" />\n` : ""}<meta name="author" content="Mango's Photo Booth & Entertainment" />
<meta name="robots" content="index, follow" />
<meta name="theme-color" content="#080A0D" />
<link rel="canonical" href="${url}" />

<link rel="icon" type="image/png" sizes="32x32" href="${prefix}assets/favicon-32x32.png" />
<link rel="icon" type="image/png" sizes="16x16" href="${prefix}assets/favicon-16x16.png" />
<link rel="apple-touch-icon" sizes="180x180" href="${prefix}assets/apple-touch-icon.png" />
<link rel="manifest" href="${prefix}site.webmanifest" />

<meta property="og:type" content="${p.article ? "article" : "website"}" />
<meta property="og:site_name" content="Mango's Photo Booth & Entertainment" />
<meta property="og:title" content="${p.ogTitle || p.title}" />
<meta property="og:description" content="${p.description}" />
<meta property="og:locale" content="en_US" />
<meta property="og:url" content="${url}" />
<meta property="og:image" content="${p.socialImage || OG_IMG}" />
<meta property="og:image:secure_url" content="${p.socialImage || OG_IMG}" />
<meta property="og:image:type" content="${p.socialType || "image/jpeg"}" />
<meta property="og:image:width" content="${p.socialWidth || (p.socialImage ? 1200 : 1536)}" />
<meta property="og:image:height" content="${p.socialHeight || (p.socialImage ? 630 : 1024)}" />
<meta property="og:image:alt" content="${p.socialAlt || "Mango's Photo Booth & Entertainment — luxury photo booth rental in Southwest Florida"}" />
<meta name="twitter:card" content="summary_large_image" />
<meta name="twitter:title" content="${p.ogTitle || p.title}" />
<meta name="twitter:description" content="${p.description}" />
<meta name="twitter:image" content="${p.socialImage || OG_IMG}" />
<meta name="twitter:image:alt" content="${p.socialAlt || "Mango's Photo Booth & Entertainment at a Southwest Florida celebration"}" />

<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Sora:wght@400;500;600;700&display=swap" />

<link rel="stylesheet" href="${prefix}css/styles.css?v=${p.slug === "packages" ? "20261128-packages" : "20261114-blog"}" />

${p.blog ? `<link rel="stylesheet" href="${prefix}css/blog.css" />` : ""}
<noscript><style>
  .sec-head, .foot-cta { opacity: 1 !important; transform: none !important; }
</style></noscript>

<style>
  .skip { position: absolute; left: -999px; top: 0; z-index: 200; background: var(--accent-gold); color: #102E4B;
    padding: 0.7em 1.2em; font-family: var(--sans); font-weight: 500; letter-spacing: 0.05em; border-radius: var(--radius); }
  .skip:focus { left: 12px; top: 12px; }
</style>
</head>
<body>
<a class="skip" href="#main">Skip to content</a>`;
}

function header(prefix = "../") {
  return `
<header class="hdr" id="site-header">
  <a class="hdr-brand" href="${prefix}index.html" aria-label="Mango's Photo Booth &amp; Entertainment — home">
    <img src="${prefix}assets/mango-logo-final.png" alt="Mango's Photo Booth &amp; Entertainment logo" width="1210" height="1238" />
  </a>

  <nav class="hdr-nav" aria-label="Primary">
    <a href="${prefix}index.html#events" class="hdr-link">Events</a>
    <a href="${prefix}index.html#how" class="hdr-link">How It Works</a>
    <a href="${prefix}packages/" class="hdr-link">Packages</a>
    <a href="${prefix}index.html#backdrops" class="hdr-link">Backdrops</a>
    <a href="${prefix}gallery/index.html" class="hdr-link">Gallery</a>
    <a href="${prefix}blog/" class="hdr-link">Blog</a>
    <a href="${prefix}index.html#faq" class="hdr-link">FAQ</a>
  </nav>

  <div class="hdr-right">
    <a class="hdr-tel" href="tel:${PHONE}">${PHONE_DISP}</a>
    <a class="hdr-cta" href="https://mangos-photo-booth-and-entertainment.checkcherry.com/reservation" target="_blank" rel="noopener noreferrer" data-loc="header">Book Now</a>
    <button class="hdr-burger" id="hdr-burger" aria-label="Open menu" aria-controls="hdr-mobile" aria-expanded="false">
      <span></span><span></span><span></span>
    </button>
  </div>

  <div class="hdr-mobile" id="hdr-mobile">
    <a href="${prefix}index.html#events">Events</a>
    <a href="${prefix}index.html#how">How It Works</a>
    <a href="${prefix}packages/">Packages</a>
    <a href="${prefix}index.html#backdrops">Backdrops</a>
    <a href="${prefix}gallery/index.html">Gallery</a>
    <a href="${prefix}blog/">Blog</a>
    <a href="${prefix}index.html#faq">FAQ</a>
    <a class="hdr-mobile-cta" href="https://mangos-photo-booth-and-entertainment.checkcherry.com/reservation" target="_blank" rel="noopener noreferrer" data-loc="mobile-menu">Book Now</a>
  </div>
</header>

<!-- Sticky mobile booking bar (phones only; slides up after the hero) -->
<div class="bookbar" id="bookbar" aria-label="Quick booking">
  <a class="btn btn-gold" href="https://mangos-photo-booth-and-entertainment.checkcherry.com/reservation" target="_blank" rel="noopener noreferrer" data-loc="bookbar">Book Now!</a>
</div>`;
}

function footer(prefix) {
  const svc = SERVICE_PAGES.map(s => `      <a href="${prefix}${s}/index.html">${LABELS[s]}</a>`).join("\n");
  const loc = LOCATION_PAGES.map(s => `      <a href="${prefix}${s}/index.html">${LABELS[s]}</a>`).join("\n");
  return `
<footer class="footer" id="contact" data-analytics-section="contact">
  <div class="foot-cta">
    <p class="t-eyebrow">Reserve Your Date</p>
    <h2 class="foot-cta-title">Let&rsquo;s make it<br /><span class="t-italic text-gradient-gold">unforgettable.</span></h2>
    <p class="foot-cta-sub">Tell us about your celebration and we&rsquo;ll craft the perfect experience.</p>
    <div class="foot-cta-actions">
      <a class="btn btn-gold" href="tel:${PHONE}">Give Us a Call</a>
      <a class="btn btn-ghost" href="mailto:${EMAIL}">Send an Email</a>
    </div>
  </div>

  <div class="foot-grid">
    <div class="foot-brand">
      <img src="${prefix}assets/mango-logo-final.png" alt="Mango's Photo Booth &amp; Entertainment logo" class="foot-logo" width="1210" height="1238" />
      <p class="foot-tagline">Luxury photo booth &amp; keepsake experiences for the moments worth remembering.</p>
    </div>
    <nav class="foot-col" aria-label="Services">
      <h3 class="foot-h">Services</h3>
${svc}
      <a href="${prefix}gallery/index.html">Gallery</a>
    </nav>
    <nav class="foot-col" aria-label="Service areas">
      <h3 class="foot-h">Service Areas</h3>
${loc}
    </nav>
    <div class="foot-col">
      <h3 class="foot-h">Contact</h3>
      <a href="tel:${PHONE}">239 &middot; 888 &middot; 7688</a>
      <a href="mailto:${EMAIL}">${EMAIL}</a>
      <span class="foot-muted">Mon&ndash;Sun &middot; 9am&ndash;9pm</span>
    </div>
  </div>

  <div class="foot-base">
    <span>&copy; 2026 Mango&rsquo;s Photo Booth &amp; Entertainment. All rights reserved.</span>
    <div class="foot-social">
      <a href="${INSTAGRAM_URL}" target="_blank" rel="noopener noreferrer" aria-label="Instagram">Instagram</a>
      <a href="${TIKTOK_URL}" target="_blank" rel="noopener noreferrer" aria-label="TikTok">TikTok</a>
      <a href="${FACEBOOK_URL}" target="_blank" rel="noopener noreferrer" aria-label="Facebook">Facebook</a>
    </div>
  </div>
</footer>

<script src="${prefix}js/main.js" defer></script>
</body>
</html>`;
}

function faqHtml(faqs) {
  return faqs.map(f => `    <details class="faq-item">
      <summary class="faq-q">${f.q}</summary>
      <div class="faq-a"><p>${f.a}</p></div>
    </details>`).join("\n");
}

function relatedHtml(slug, prefix) {
  const others = [...SERVICE_PAGES, ...LOCATION_PAGES].filter(s => s !== slug);
  const links = others.map(s => `    <a href="${prefix}${s}/index.html">${LABELS[s]}</a>`).concat([
    `    <a href="${prefix}gallery/index.html">Gallery</a>`
  ]).join("\n");
  return `<section class="section" data-analytics-section="related-pages">
  <div class="related">
    <p class="related-h">Explore more</p>
    <div class="related-links">
${links}
    </div>
  </div>
</section>`;
}

function buildSchema(p) {
  const url = SITE + "/" + p.slug + "/";
  const servedAreas = p.areaServed && p.areaServed.length ? p.areaServed : SERVICE_AREAS;
  const areaNodes = servedAreas.map(n => ({ "@type": "City", "name": n }));
  const offers = [
    {
      "@type": "Offer",
      "price": "550",
      "priceCurrency": "USD",
      "availability": "https://schema.org/InStock",
      "url": SITE + "/packages/",
      "itemOffered": { "@type": "Service", "name": "Mango's Luxury Experience", "serviceType": "Luxury open-air photo booth rental", "description": "Three hours of open-air booth service, unlimited prints, one custom template, themed props, standard backdrop, attendant, instant sharing, and a private gallery." }
    },
    {
      "@type": "Offer",
      "price": "650",
      "priceCurrency": "USD",
      "availability": "https://schema.org/InStock",
      "url": SITE + "/packages/",
      "itemOffered": { "@type": "Service", "name": "Mango's Platinum Experience", "serviceType": "Luxury photo booth rental", "description": "Three hours with the Luxury Experience plus a skin-perfecting beauty filter, upgraded deluxe backdrop, both print sizes, two custom templates, instant sharing, animated GIFs, and a private gallery." }
    },
    {
      "@type": "Offer",
      "price": "1400",
      "priceCurrency": "USD",
      "availability": "https://schema.org/InStock",
      "url": SITE + "/packages/",
      "itemOffered": { "@type": "Service", "name": "Mango's Big Kahuna Experience", "serviceType": "All-inclusive photo booth and event entertainment", "description": "The Platinum Experience plus VIP red carpet, premium backdrop, live keychain or magnet station, Mango Memory Frame, and custom décor." }
    },
    {
      "@type": "Offer",
      "availability": "https://schema.org/InStock",
      "url": SITE + "/#memory-station",
      "itemOffered": { "@type": "Service", "name": "Mango's Live Memory Station Add-On", "serviceType": "Photo keychain and acrylic magnet station", "description": "On-site custom photo keychains and acrylic magnets made as take-home favors during the event." }
    }
  ];
  const breadcrumb = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    "itemListElement": [
      { "@type": "ListItem", "position": 1, "name": "Home", "item": SITE + "/" },
      { "@type": "ListItem", "position": 2, "name": p.crumb, "item": url }
    ]
  };
  const localBusiness = {
    "@context": "https://schema.org",
    "@type": ["LocalBusiness", "EntertainmentBusiness"],
    "@id": SITE + "/#business",
    "name": "Mango's Photo Booth & Entertainment",
    "alternateName": "Mango's Photo Booth",
    "description": BUSINESS.description,
    "url": SITE + "/",
    "telephone": PHONE,
    "email": EMAIL,
    "logo": LOGO_IMG,
    "image": OG_IMG,
    "priceRange": "$550-$1,400",
    "paymentAccepted": BUSINESS.paymentAccepted,
    "category": "Photo booth rental service",
    "serviceType": "Photo booth rental",
    "areaServed": SERVICE_AREAS.map(n => ({ "@type": "City", "name": n })),
    "hasMap": MAP_URL,
    "sameAs": [INSTAGRAM_URL, FACEBOOK_URL, TIKTOK_URL],
    "hasOfferCatalog": {
      "@type": "OfferCatalog",
      "name": "Photo Booth Rental & Entertainment Packages",
      "itemListElement": offers
    }
  };
  const service = {
    "@context": "https://schema.org",
    "@type": "Service",
    "name": p.serviceName,
    "serviceType": "Photo booth rental",
    "provider": BUSINESS,
    "areaServed": areaNodes,
    "url": url,
    "offers": {
      "@type": "AggregateOffer",
      "lowPrice": "550",
      "highPrice": "1400",
      "priceCurrency": "USD",
      "offerCount": "3"
    }
  };
  const faqPage = {
    "@context": "https://schema.org",
    "@type": "FAQPage",
    "mainEntity": p.faqs.map(f => ({
      "@type": "Question",
      "name": f.qPlain,
      "acceptedAnswer": { "@type": "Answer", "text": f.aPlain }
    }))
  };
  const webPage = {
    "@context": "https://schema.org",
    "@type": "WebPage",
    "@id": url + "#webpage",
    "url": url,
    "name": p.title,
    "description": p.description,
    "isPartOf": { "@id": SITE + "/#website" },
    "about": { "@id": SITE + "/#business" }
  };
  const webSite = {
    "@context": "https://schema.org",
    "@type": "WebSite",
    "@id": SITE + "/#website",
    "url": SITE + "/",
    "name": "Mango's Photo Booth & Entertainment",
    "publisher": { "@id": SITE + "/#business" }
  };
  return [breadcrumb, localBusiness, service, faqPage, webPage, webSite]
    .map(o => `<script type="application/ld+json">\n${JSON.stringify(o, null, 2)}\n</script>`)
    .join("\n");
}

function buildPage(p) {
  const prefix = "../";
  const bookingHref = p.bookingHref || "https://mangos-photo-booth-and-entertainment.checkcherry.com/reservation";
  const bookingAttrs = p.bookingHref ? "" : ' target="_blank" rel="noopener noreferrer"';
  return `${head(p)}
${header()}

<main id="main">

<section class="page-hero" data-analytics-section="hero">
  <div class="page-hero-inner">
    <p class="crumb"><a href="../index.html">Home</a> &nbsp;/&nbsp; <span>${p.crumb}</span></p>
    <h1 class="page-h1">${p.h1}</h1>
    <p class="page-lead">${p.lead}</p>
    <div class="page-actions">
      <a class="btn btn-gold btn-packages" href="${bookingHref}"${bookingAttrs} data-analytics-action="primary-hero-cta" data-loc="page-hero">${p.bookingLabel || "Book Now"}</a>
      <a class="btn btn-ghost" href="../packages/" data-analytics-action="view-packages" data-loc="page-hero">View Packages</a>
    </div>
  </div>

  <div class="answer-card">
    <h2>${p.answerH2}</h2>
${p.answerParas.map(t => `    <p>${t}</p>`).join("\n")}
  </div>
</section>

<section class="section" data-analytics-section="content">
  <div class="prose">
${p.prose}
  </div>
</section>

${p.leadForm || ""}

<section class="section faq" data-analytics-section="faq">
  <div class="sec-head sec-head-center">
    <p class="t-eyebrow">Good to Know</p>
    <h2 class="sec-title">${p.faqTitle}</h2>
  </div>
  <div class="faq-list">
${faqHtml(p.faqs)}
  </div>
</section>

${relatedHtml(p.slug, prefix)}

${buildSchema(p)}
</main>
${footer(prefix)}
`;
}

// ---------- reusable content ----------
const PACKAGES_PROSE = `    <h2>Our packages</h2>
    <ul>
      <li><strong>Mango's Luxury Experience — $550.</strong> Three hours of open-air booth service, unlimited on-site prints, your choice of 2x6 or 4x6 print size, a custom template, themed props, a standard backdrop, an on-site attendant, a private online gallery, and free travel across Southwest Florida.</li>
      <li><strong>Mango's Platinum Experience — $650 (most popular).</strong> Everything in Luxury, elevated with animated GIF creation, a skin-perfecting beauty filter, an upgraded deluxe backdrop, both print sizes, and a second custom template design.</li>
      <li><strong>Mango's Big Kahuna Experience — $1,400.</strong> Our premier all-inclusive experience: the full Platinum Experience with animated GIF creation, plus a VIP red-carpet entrance, a premium custom backdrop, a live keychain or magnet station, a Mango Memory Frame loaded with all your photos, and a custom decor enhancement.</li>
    </ul>
    <p>Want take-home favors on the Luxury or Platinum experience? Add a <strong>Live Keychain or Magnet Memory Station</strong> to any package. See full details on the <a href="../packages/">packages page</a>, or <a href="../index.html#book">check your date</a> to lock in your booking.</p>`;

// ---------- page data ----------
const PAGES = [];

// ===== SERVICE PAGES =====
PAGES.push({
  slug: "weddings", crumb: "Weddings",
  title: "Wedding Photo Booth Rental in Fort Myers & SWFL | Mango's Photo Booth",
  ogTitle: "Wedding Photo Booth Rental — Fort Myers & Southwest Florida",
  description: "Luxury wedding photo booth and live-favor stations for Fort Myers, Cape Coral, Naples & Marco Island. Mango's Luxury Experience from $550; Platinum $650; Big Kahuna $1,400 with live keychain & magnet stations. Prints in seconds, gallery in 48 hours.",
  keywords: "wedding photo booth Fort Myers, wedding photo booth rental SWFL, photo booth wedding Naples, keychain favors wedding, magnet station wedding",
  serviceName: "Wedding Photo Booth Rental",
  areaServed: ["Fort Myers","Cape Coral","Naples","Marco Island"],
  h1: "Wedding Photo Booths<br /><span class=\"t-italic\">for Southwest Florida.</span>",
  lead: "Bring your wedding to life with a luxury photo booth experience your guests will talk about long after the last dance — perfectly tailored for any size celebration across Fort Myers, Cape Coral, Naples, and Marco Island.",
  answerH2: "How much is a wedding photo booth?",
  answerParas: [
    "A wedding photo booth rental from Mango's starts at <strong>$550</strong> for Mango's Luxury Experience, with unlimited prints, instant sharing, and a private online gallery. Mango's Platinum Experience (our most popular) is $650, and Mango's Big Kahuna Experience — with a VIP red carpet, premium backdrop, a live keychain or magnet station, and a Mango Memory Frame loaded with all your photos — is $1,400. Live keychain and magnet favor stations can also be added to any package.",
    "Your final price depends on hours of coverage, backdrop, add-ons, and travel within Southwest Florida. Most couples book 2 to 4 hours. <a href=\"../index.html#book\">Check your date</a> for an exact quote."
  ],
  prose: `    <h2>An elegant booth for every wedding</h2>
    <p>From the first dance to the last sparkler send-off, our attended booth captures every unrepeatable moment in print and pixel. Choose our sleek standalone open-air booth, or upgrade to our interactive <strong>Mango's Memory Stations</strong>, where guests create custom live favors they take home the same night.</p>
    <h3>Mango's Memory Stations</h3>
    <p>From photo keychains and magnets to candle jars with custom photo stickers, we turn joyful moments into personalized keepsakes your guests will cherish forever. It's a wedding favor and a guest-book moment in one.</p>
${PACKAGES_PROSE}`,
  faqTitle: "Wedding photo booth <span class=\"t-italic text-gradient-gold\">questions.</span>",
  faqs: [
    { q: "How much does a wedding photo booth cost?", a: "Wedding packages start at $550 for Mango's Luxury Experience. Mango's Platinum Experience (our most popular) is $650, and Mango's Big Kahuna Experience — with a VIP red carpet, premium backdrop, a live keychain or magnet station, and a Mango Memory Frame loaded with all your photos — is $1,400. Final pricing depends on hours, backdrop, add-ons, and travel.", qPlain: "How much does a wedding photo booth cost?", aPlain: "Wedding packages start at $550 for Mango's Luxury Experience. Mango's Platinum Experience (our most popular) is $650, and Mango's Big Kahuna Experience — with a VIP red carpet, premium backdrop, a live keychain or magnet station, and a Mango Memory Frame loaded with all your photos — is $1,400. Final pricing depends on hours, backdrop, add-ons, and travel." },
    { q: "What's included with the booth?", a: "Every booth comes with a professional on-site attendant, unlimited 2x6 or 4x6 prints, a curated prop and backdrop setup, instant photo sharing by text and email, and a private online gallery after your event.", qPlain: "What's included with the booth?", aPlain: "Every booth comes with a professional on-site attendant, unlimited 2x6 or 4x6 prints, a curated prop and backdrop setup, instant photo sharing by text and email, and a private online gallery after your event." },
    { q: "What is a keychain or magnet station?", a: "These are our live-favor stations. Guests watch their photos become custom keychains (50 included) or acrylic magnets (50 included) on the spot, so they leave your wedding with a keepsake the same night.", qPlain: "What is a keychain or magnet station?", aPlain: "These are our live-favor stations. Guests watch their photos become custom keychains (50 included) or acrylic magnets (50 included) on the spot, so they leave your wedding with a keepsake the same night." },
    { q: "Do you travel to our venue?", a: "Yes. We're a service-area business and travel to venues throughout Fort Myers, Cape Coral, Naples, Marco Island, and the rest of Southwest Florida.", qPlain: "Do you travel to our venue?", aPlain: "Yes. We're a service-area business and travel to venues throughout Fort Myers, Cape Coral, Naples, Marco Island, and the rest of Southwest Florida." },
    { q: "How fast do we get our photos?", a: "Every photo is sent instantly by text and email during your wedding, and your full private online gallery is delivered within 48 hours.", qPlain: "How fast do we get our photos?", aPlain: "Every photo is sent instantly by text and email during your wedding, and your full private online gallery is delivered within 48 hours." }
  ]
});

PAGES.push({
  slug: "corporate", crumb: "Corporate & Brands",
  title: "Corporate & Brand Activation Photo Booth | Fort Myers & SWFL",
  ogTitle: "Corporate & Brand Photo Booth — Fort Myers & Southwest Florida",
  description: "Branded corporate photo booth experiences for Fort Myers, Cape Coral & Naples. Custom templates, branded backdrops, instant social sharing, and lead capture. Packages from $550.",
  keywords: "corporate photo booth Fort Myers, brand activation photo booth, corporate event photo booth SWFL, branded photo booth Naples",
  serviceName: "Corporate & Brand Activation Photo Booth",
  bookingLabel: "Book Your Corporate Event",
  bookingHref: "#corporate-lead",
  leadForm: `<section class="section corporate-lead" id="corporate-lead" data-analytics-section="corporate-lead-form">
  <div class="corporate-lead-inner">
    <div class="sec-head sec-head-center">
      <p class="t-eyebrow">Corporate Events</p>
      <h2 class="sec-title">Tell us about your<br /><span class="t-italic text-gradient-gold">brand experience.</span></h2>
    </div>
    <div class="corporate-lead-embed">
      <script src="https://mangos-photo-booth-and-entertainment.checkcherry.com/api/checkcherry_widgets" type="text/javascript" charset="utf-8"></script>
      <div class="checkcherry__widget__contact-form" data-props='{"apiKey":"NQ4-VDE3-VTK","contactFormId":19934,"iframe":false,"host":"https://mangos-photo-booth-and-entertainment.checkcherry.com"}'></div>
    </div>
  </div>
</section>`,
  areaServed: ["Fort Myers","Cape Coral","Naples","Marco Island"],
  h1: "Corporate &amp; Brand<br /><span class=\"t-italic\">photo experiences.</span>",
  lead: "Drive results with Mango's corporate branding events — maximize your ROI and build lasting digital imprints at conferences, grand openings, and brand activations across Southwest Florida.",
  answerH2: "How much is a corporate photo booth?",
  answerParas: [
    "A corporate photo booth activation from Mango's starts at <strong>$550</strong> for a 3-hour open-air booth, scaling up with branded templates, custom backdrops, live keychain & magnet stations, and our all-inclusive Big Kahuna package at $1,400. Pricing depends on hours, branding, add-ons, and travel within Southwest Florida.",
    "Want branded keepsakes for attendees? Our Live Keychain and Magnet stations turn every photo into a take-home product carrying your logo."
  ],
  prose: `    <h2>Branding that travels home with your guests</h2>
    <p>Branded templates, custom backdrops, and instant sharing enhance your social media content in real time, turning your activation into a wall of branded content before the event is over. Every print and digital share carries your logo and message.</p>
    <h3>Lead generation &amp; data capture</h3>
    <p>At open events, our booth doubles as a lead-generation tool — guests opt in to receive their photos, giving your team a warm list of engaged attendees. It's brand awareness and pipeline in a single station.</p>
${PACKAGES_PROSE}`,
  faqTitle: "Corporate photo booth <span class=\"t-italic text-gradient-gold\">questions.</span>",
  faqs: [
    { q: "How much does a corporate photo booth cost?", a: "Corporate activations start at $550 for a 3-hour open-air booth, with branded keychain & magnet stations and an all-inclusive Big Kahuna package at $1,400. Final pricing depends on hours, custom branding, add-ons, and travel.", qPlain: "How much does a corporate photo booth cost?", aPlain: "Corporate activations start at $550 for a 3-hour open-air booth, with branded keychain & magnet stations and an all-inclusive Big Kahuna package at $1,400. Final pricing depends on hours, custom branding, add-ons, and travel." },
    { q: "Can you brand the photos and backdrop?", a: "Yes. We provide branded print templates, custom backdrops, and branded digital sharing so every photo carries your logo and campaign message.", qPlain: "Can you brand the photos and backdrop?", aPlain: "Yes. We provide branded print templates, custom backdrops, and branded digital sharing so every photo carries your logo and campaign message." },
    { q: "Can the booth capture leads?", a: "Yes. At open events, guests opt in to receive their photos, which gives your team a list of engaged attendees for follow-up.", qPlain: "Can the booth capture leads?", aPlain: "Yes. At open events, guests opt in to receive their photos, which gives your team a list of engaged attendees for follow-up." },
    { q: "What areas do you serve?", a: "We serve Fort Myers, Cape Coral, Naples, Marco Island, Estero, Bonita Springs, and the surrounding Southwest Florida region. We travel to your venue.", qPlain: "What areas do you serve?", aPlain: "We serve Fort Myers, Cape Coral, Naples, Marco Island, Estero, Bonita Springs, and the surrounding Southwest Florida region. We travel to your venue." }
  ]
});

PAGES.push({
  slug: "birthdays", crumb: "Birthdays",
  title: "Birthday Photo Booth Rental | Fort Myers & Southwest Florida",
  ogTitle: "Birthday Photo Booth Rental — Fort Myers & SWFL",
  description: "Make any birthday unforgettable with a Mango's photo booth in Fort Myers, Cape Coral & Naples. Personalized experiences for any age, packages from $550. Mango the mascot can make an appearance!",
  keywords: "birthday photo booth Fort Myers, birthday party photo booth SWFL, photo booth birthday Naples, kids birthday photo booth",
  serviceName: "Birthday Photo Booth Rental",
  areaServed: ["Fort Myers","Cape Coral","Naples","Marco Island"],
  h1: "Birthday Photo Booths<br /><span class=\"t-italic\">for every milestone.</span>",
  lead: "Celebrate any milestone with Mango's. We make birthdays unforgettable with personalized digital experiences built for any age — across Fort Myers, Cape Coral, Naples, and Marco Island.",
  answerH2: "How much is a birthday photo booth?",
  answerParas: [
    "A birthday photo booth rental from Mango's starts at <strong>$550</strong> for Mango's Luxury Experience with unlimited prints and instant sharing. Mango's Platinum Experience is $650, and Mango's Big Kahuna Experience is $1,400. Customize any package to wow your guests.",
    "Final pricing depends on hours, backdrop, add-ons, and travel within Southwest Florida. And don't forget — Mango the mascot is available to make an appearance at your event!"
  ],
  prose: `    <h2>A booth built for the party</h2>
    <p>Milestone or backyard bash, our props, prints, and on-site host keep the line moving and the energy high all night long. Customize the backdrop and print template to match your theme, your colors, or the guest of honor.</p>
    <h3>Make it a Mango moment</h3>
    <p>Want to take it over the top? Mango, our mascot, can make a special appearance to surprise your guests and star in the photos. It's the kind of detail people remember long after the candles are out.</p>
${PACKAGES_PROSE}`,
  faqTitle: "Birthday photo booth <span class=\"t-italic text-gradient-gold\">questions.</span>",
  faqs: [
    { q: "How much does a birthday photo booth cost?", a: "Birthday packages start at $550 for Mango's Luxury Experience, up to $1,400 for Mango's Big Kahuna Experience, with live keychain and magnet stations available as add-ons. Final pricing depends on hours, backdrop, add-ons, and travel.", qPlain: "How much does a birthday photo booth cost?", aPlain: "Birthday packages start at $550 for Mango's Luxury Experience, up to $1,400 for Mango's Big Kahuna Experience, with live keychain and magnet stations available as add-ons. Final pricing depends on hours, backdrop, add-ons, and travel." },
    { q: "Is the booth good for all ages?", a: "Yes. Our experiences are built for any age, from kids' parties to milestone birthdays, with props and templates customized to your theme.", qPlain: "Is the booth good for all ages?", aPlain: "Yes. Our experiences are built for any age, from kids' parties to milestone birthdays, with props and templates customized to your theme." },
    { q: "Can Mango the mascot come to the party?", a: "Yes! Mango is available to make a special appearance at your event — just ask when you check your date.", qPlain: "Can Mango the mascot come to the party?", aPlain: "Yes! Mango is available to make a special appearance at your event — just ask when you check your date." },
    { q: "What areas do you serve?", a: "We serve Fort Myers, Cape Coral, Naples, Marco Island, Estero, Bonita Springs, and the surrounding Southwest Florida region. We travel to your venue.", qPlain: "What areas do you serve?", aPlain: "We serve Fort Myers, Cape Coral, Naples, Marco Island, Estero, Bonita Springs, and the surrounding Southwest Florida region. We travel to your venue." }
  ]
});

PAGES.push({
  slug: "quinceaneras", crumb: "Quinceañeras",
  title: "Quinceañera Photo Booth Rental | Fort Myers & SWFL",
  ogTitle: "Quinceañera Photo Booth Rental — Fort Myers & Southwest Florida",
  description: "A glamour photo booth worthy of the celebration. Quinceañera photo booth and live-favor stations in Fort Myers, Cape Coral & Naples. Packages from $550, keepsakes the whole familia will treasure.",
  keywords: "quinceañera photo booth, quinceanera photo booth Fort Myers, photo booth quince SWFL, glam photo booth Naples",
  serviceName: "Quinceañera Photo Booth Rental",
  areaServed: ["Fort Myers","Cape Coral","Naples","Marco Island"],
  h1: "Quinceañera<br /><span class=\"t-italic\">photo booths.</span>",
  lead: "A glamour booth worthy of the celebration — beauty filters, a couture backdrop, and keepsakes the whole familia will treasure, across Fort Myers, Cape Coral, Naples, and Marco Island.",
  answerH2: "How much is a quinceañera photo booth?",
  answerParas: [
    "A quinceañera photo booth rental from Mango's starts at <strong>$550</strong> for Mango's Luxury Experience. Most quinces choose Mango's Platinum Experience ($650) for its beauty filter, or Mango's Big Kahuna Experience ($1,400), which includes a live keychain or magnet station so every guest takes home a custom favor.",
    "Final pricing depends on hours, backdrop, add-ons, and travel within Southwest Florida. <a href=\"../index.html#book\">Check your date</a> to reserve."
  ],
  prose: `    <h2>Glamour for the guest of honor</h2>
    <p>Mango's Platinum Experience adds a skin-perfecting beauty filter and an optional glam black &amp; white look, paired with a couture backdrop that matches your colors and theme. It's the photo moment every quinceañera deserves.</p>
    <h3>Favors the whole familia keeps</h3>
    <p>Upgrade to a Live Keychain or Magnet Station and every guest leaves with a custom keepsake from the night — 50 included — turning your celebration into something everyone remembers.</p>
${PACKAGES_PROSE}`,
  faqTitle: "Quinceañera photo booth <span class=\"t-italic text-gradient-gold\">questions.</span>",
  faqs: [
    { q: "How much does a quinceañera photo booth cost?", a: "Quinceañera packages start at $550 for Mango's Luxury Experience, with Mango's Platinum Experience at $650 and Mango's Big Kahuna Experience at $1,400 (live keychain and magnet stations available as add-ons). Final pricing depends on hours, backdrop, add-ons, and travel.", qPlain: "How much does a quinceanera photo booth cost?", aPlain: "Quinceanera packages start at $550 for Mango's Luxury Experience, with Mango's Platinum Experience at $650 and Mango's Big Kahuna Experience at $1,400 (live keychain and magnet stations available as add-ons). Final pricing depends on hours, backdrop, add-ons, and travel." },
    { q: "Do you have a beauty filter and custom backdrop?", a: "Yes. Mango's Platinum Experience includes a skin-perfecting beauty filter and an optional glam black and white look, with a backdrop matched to your theme and colors.", qPlain: "Do you have a beauty filter and custom backdrop?", aPlain: "Yes. Mango's Platinum Experience includes a skin-perfecting beauty filter and an optional glam black and white look, with a backdrop matched to your theme and colors." },
    { q: "Can guests take home a keepsake?", a: "Yes. Our Live Keychain and Magnet stations create custom favors on the spot, with 50 included, so every guest leaves with a memento.", qPlain: "Can guests take home a keepsake?", aPlain: "Yes. Our Live Keychain and Magnet stations create custom favors on the spot, with 50 included, so every guest leaves with a memento." },
    { q: "What areas do you serve?", a: "We serve Fort Myers, Cape Coral, Naples, Marco Island, Estero, Bonita Springs, and the surrounding Southwest Florida region. We travel to your venue.", qPlain: "What areas do you serve?", aPlain: "We serve Fort Myers, Cape Coral, Naples, Marco Island, Estero, Bonita Springs, and the surrounding Southwest Florida region. We travel to your venue." }
  ]
});

PAGES.push({
  slug: "holiday-parties", crumb: "Holiday Parties",
  title: "Holiday Party Photo Booth Rental | Fort Myers & SWFL",
  ogTitle: "Holiday Party Photo Booth Rental — Fort Myers & Southwest Florida",
  description: "From office galas to grand openings, Mango's photo booth has your holiday party covered in Fort Myers, Cape Coral & Naples. Packages from $550, prints in seconds, gallery in 48 hours.",
  keywords: "holiday party photo booth Fort Myers, office party photo booth SWFL, Christmas party photo booth Naples, grand opening photo booth",
  serviceName: "Holiday Party Photo Booth Rental",
  areaServed: ["Fort Myers","Cape Coral","Naples","Marco Island"],
  h1: "Holiday Party<br /><span class=\"t-italic\">photo booths.</span>",
  lead: "From office galas to grand openings, any event is the perfect place for your guests to make memories and take home prints — Mango's has you covered across Southwest Florida.",
  answerH2: "How much is a holiday party photo booth?",
  answerParas: [
    "A holiday party photo booth rental from Mango's starts at <strong>$550</strong> for Mango's Luxury Experience with unlimited prints and instant sharing. Mango's Platinum Experience is $650, and Mango's Big Kahuna Experience — with a live keychain or magnet station included — is $1,400.",
    "Final pricing depends on hours, backdrop, add-ons, and travel within Southwest Florida. The holidays book up fast — <a href=\"../index.html#book\">check your date</a> early."
  ],
  prose: `    <h2>The sparkle for your season</h2>
    <p>Office galas, seasonal soirées, and grand openings all come alive with a booth. We bring the sparkle, you bring the guests, and everyone leaves with a print in hand. Seasonal backdrops and themed props keep the energy festive all night.</p>
    <h3>Keepsakes for the whole team</h3>
    <p>Add a Live Keychain or Magnet Station and your team and clients take home a custom favor from the party — a small, memorable thank-you that carries the night home with them.</p>
${PACKAGES_PROSE}`,
  faqTitle: "Holiday party photo booth <span class=\"t-italic text-gradient-gold\">questions.</span>",
  faqs: [
    { q: "How much does a holiday party photo booth cost?", a: "Holiday party packages start at $550 for a 3-hour open-air booth, up to $1,400 for the all-inclusive Big Kahuna, with live keychain and magnet stations available as add-ons. Final pricing depends on hours, backdrop, add-ons, and travel.", qPlain: "How much does a holiday party photo booth cost?", aPlain: "Holiday party packages start at $550 for a 3-hour open-air booth, up to $1,400 for the all-inclusive Big Kahuna, with live keychain and magnet stations available as add-ons. Final pricing depends on hours, backdrop, add-ons, and travel." },
    { q: "Do you do office and corporate holiday parties?", a: "Yes. From office galas to client appreciation events and grand openings, we bring seasonal backdrops, props, and instant sharing to make it memorable.", qPlain: "Do you do office and corporate holiday parties?", aPlain: "Yes. From office galas to client appreciation events and grand openings, we bring seasonal backdrops, props, and instant sharing to make it memorable." },
    { q: "How fast do we get our photos?", a: "Every photo is sent instantly by text and email during the party, and your full private online gallery is delivered within 48 hours.", qPlain: "How fast do we get our photos?", aPlain: "Every photo is sent instantly by text and email during the party, and your full private online gallery is delivered within 48 hours." },
    { q: "What areas do you serve?", a: "We serve Fort Myers, Cape Coral, Naples, Marco Island, Estero, Bonita Springs, and the surrounding Southwest Florida region. We travel to your venue.", qPlain: "What areas do you serve?", aPlain: "We serve Fort Myers, Cape Coral, Naples, Marco Island, Estero, Bonita Springs, and the surrounding Southwest Florida region. We travel to your venue." }
  ]
});

// ===== LOCATION PAGES =====
function locationPage(slug, city, blurb, travelNote) {
  return {
    slug, crumb: city,
    title: `Photo Booth Rental in ${city}, FL | Mango's Photo Booth & Entertainment`,
    ogTitle: `Photo Booth Rental in ${city}, Florida`,
    description: `Luxury photo booth rental in ${city}, FL for weddings, birthdays, corporate events and quinceañeras. Custom backdrops, live photo keychains and packages from $550.`,
    keywords: `photo booth rental ${city} FL, photo booth ${city}, wedding photo booth ${city}, live photo keychain ${city}`,
    serviceName: `Photo Booth Rental in ${city}`,
    areaServed: [city],
    h1: `Photo Booth Rental<br /><span class=\"t-italic\">in ${city}.</span>`,
    lead: `${blurb} Mango's brings a luxury photo booth and live-favor experience to ${city} and all of Southwest Florida — for weddings, corporate events, birthdays, quinceañeras, and holiday parties.`,
    answerH2: `How much does a photo booth cost in ${city}?`,
    answerParas: [
      `A photo booth rental in ${city} from Mango's starts at <strong>$550</strong> for Mango's Luxury Experience, including unlimited prints, instant sharing, and a private online gallery. Mango's Platinum Experience (our most popular) is $650, and Mango's Big Kahuna Experience — with a VIP red carpet, premium backdrop, and a live keychain or magnet station — is $1,400.`,
      `Your final price depends on event size, hours, backdrop, add-ons, and ${travelNote} <a href=\"../index.html#book\">Check your date</a> for an exact quote.`
    ],
    prose: `    <h2>Your ${city} photo booth company</h2>
    <p>We're a service-area business based in Fort Myers, and we travel to venues throughout ${city} — from waterfront resorts and country clubs to backyards and downtown event spaces. Every booking includes a professional on-site attendant who handles setup, keeps the line moving, and makes sure your guests have a blast.</p>
    <h3>Every kind of ${city} celebration</h3>
    <p>Planning a <a href="../weddings/index.html">wedding</a>, a <a href="../corporate/index.html">corporate activation</a>, a <a href="../birthdays/index.html">birthday</a>, a <a href="../quinceaneras/index.html">quinceañera</a>, or a <a href="../holiday-parties/index.html">holiday party</a>? We tailor the booth, backdrop, and keepsakes to your event and your style.</p>
${PACKAGES_PROSE}`,
    faqTitle: `Photo booth in ${city} <span class=\"t-italic text-gradient-gold\">questions.</span>`,
    faqs: [
      { q: `How much does a photo booth cost in ${city}?`, a: `In ${city}, packages start at $550 for Mango's Luxury Experience, with Mango's Platinum Experience at $650 and Mango's Big Kahuna Experience at $1,400 (live keychain and magnet stations available as add-ons). Final pricing depends on event size, hours, backdrop, add-ons, and travel.`, qPlain: `How much does a photo booth cost in ${city}?`, aPlain: `In ${city}, packages start at $550 for Mango's Luxury Experience, with Mango's Platinum Experience at $650 and Mango's Big Kahuna Experience at $1,400 (live keychain and magnet stations available as add-ons). Final pricing depends on event size, hours, backdrop, add-ons, and travel.` },
      { q: `Do you serve ${city}?`, a: `Yes. We serve ${city} and the surrounding Southwest Florida region, including Fort Myers, Cape Coral, Naples, and Marco Island. We travel to your venue.`, qPlain: `Do you serve ${city}?`, aPlain: `Yes. We serve ${city} and the surrounding Southwest Florida region, including Fort Myers, Cape Coral, Naples, and Marco Island. We travel to your venue.` },
      { q: "What's included with the rental?", a: "Every booth comes with a professional on-site attendant, unlimited 2x6 or 4x6 prints, a curated prop and backdrop setup, instant photo sharing by text and email, and a private online gallery after your event.", qPlain: "What's included with the rental?", aPlain: "Every booth comes with a professional on-site attendant, unlimited 2x6 or 4x6 prints, a curated prop and backdrop setup, instant photo sharing by text and email, and a private online gallery after your event." },
      { q: "How fast do we get our photos?", a: "Every photo is sent instantly by text and email during your event, and your full private online gallery is delivered within 48 hours.", qPlain: "How fast do we get our photos?", aPlain: "Every photo is sent instantly by text and email during your event, and your full private online gallery is delivered within 48 hours." }
    ]
  };
}

PAGES.push(locationPage("photo-booth-fort-myers", "Fort Myers", "Fort Myers is our home turf.", "since Fort Myers is our base, there's no long-distance travel."));
PAGES.push(locationPage("photo-booth-cape-coral", "Cape Coral", "Just across the river from our Fort Myers base, Cape Coral is one of our most-served cities.", "the short trip from Fort Myers."));
PAGES.push(locationPage("photo-booth-naples", "Naples", "We bring the same luxury experience down to Naples.", "travel from Fort Myers to Naples."));
PAGES.push(locationPage("photo-booth-marco-island", "Marco Island", "From beachfront weddings to island celebrations, we love Marco Island events.", "travel from Fort Myers to Marco Island."));

// ---------- additive AI/local-search landing pages ----------
function localSearchPage({ slug, crumb, title, ogTitle, description, keywords, serviceName, h1, lead, venueCopy, faqTitle, faqs, areaServed }) {
  return {
    slug, crumb, title, ogTitle, description, keywords, serviceName,
    areaServed: areaServed || SERVICE_AREAS,
    h1,
    lead,
    answerH2: `What does a ${serviceName} cost?`,
    answerParas: [
      `Mango's packages start at <strong>$550</strong> for three hours of attended photo booth service. Platinum is $650, and Big Kahuna is $1,400 with premium décor and a Live Memory Station.` ,
      `We travel to your venue, handle setup, and keep the experience moving. <a href="../index.html#book">Check your date</a> through our secure CheckCherry booking flow for an exact quote.`
    ],
    prose: `    <h2>${serviceName} for Southwest Florida celebrations</h2>
    <p>${venueCopy}</p>
    <h3>What Mango's brings to your venue</h3>
    <p>Every booking includes an on-site attendant, unlimited prints, instant text and email sharing, and a private gallery after the event. Add a skin-perfecting beauty filter, custom backdrop, VIP red carpet, or Live Memory Station for photo keychains and acrylic magnets guests can take home.</p>
${PACKAGES_PROSE}`,
    faqTitle,
    faqs
  };
}

PAGES.push(localSearchPage({
  slug: "photo-booth-rental-fort-myers-fl",
  crumb: "Photo Booth Rental Fort Myers",
  title: "Photo Booth Rental Fort Myers, FL | Mango's Photo Booth & Entertainment",
  ogTitle: "Photo Booth Rental Fort Myers, Florida | Mango's",
  description: "Book a luxury photo booth rental in Fort Myers, FL. Attended service, custom backdrops, instant sharing and live photo keychains for weddings, birthdays and events.",
  keywords: "photo booth rental Fort Myers FL, Fort Myers event entertainment, live photo keychains Fort Myers",
  serviceName: "Photo Booth Rental in Fort Myers",
  h1: "Photo Booth Rental<br /><span class=\"t-italic\">in Fort Myers, FL.</span>",
  lead: "Mango's is based in Fort Myers and brings a polished, attended photo booth experience to celebrations throughout Lee County and Southwest Florida.",
  venueCopy: "Planning a celebration near The Heitman House, the Burroughs Home, downtown Fort Myers, or a private venue? We coordinate delivery, setup, backdrop placement, and guest flow around your event timeline. We are an independent service-area business and are not affiliated with any venue.",
  faqTitle: "Fort Myers photo booth <span class=\"t-italic text-gradient-gold\">questions.</span>",
  faqs: [
    { q: "Do you deliver and set up in Fort Myers?", a: "Yes. We deliver, set up, attend, and pack down at Fort Myers venues. We confirm access, parking, setup timing, and power requirements before the event.", qPlain: "Do you deliver and set up in Fort Myers?", aPlain: "Yes. We deliver, set up, attend, and pack down at Fort Myers venues. We confirm access, parking, setup timing, and power requirements before the event." },
    { q: "How much is a Fort Myers photo booth rental?", a: "Packages start at $550 for three hours. Platinum is $650 and Big Kahuna is $1,400. Add-ons and final travel details are confirmed through CheckCherry.", qPlain: "How much is a Fort Myers photo booth rental?", aPlain: "Packages start at $550 for three hours. Platinum is $650 and Big Kahuna is $1,400. Add-ons and final travel details are confirmed through CheckCherry." },
    { q: "Can guests get photo keychains at the event?", a: "Yes. Add the Live Memory Station for custom photo keychains or acrylic magnets made on-site as take-home favors.", qPlain: "Can guests get photo keychains at the event?", aPlain: "Yes. Add the Live Memory Station for custom photo keychains or acrylic magnets made on-site as take-home favors." }
  ],
  areaServed: SERVICE_AREAS
}));

PAGES.push(localSearchPage({
  slug: "photo-booth-rental-naples-fl",
  crumb: "Photo Booth Rental Naples",
  title: "Photo Booth Rental Naples, FL | Mango's Photo Booth & Entertainment",
  ogTitle: "Photo Booth Rental Naples, Florida | Mango's",
  description: "Luxury photo booth rental in Naples, FL for weddings, birthdays, corporate events and private celebrations. Custom backdrops, instant sharing and live photo keychains.",
  keywords: "photo booth rental Naples FL, Naples wedding photo booth, Naples event entertainment, photo keychain station Naples",
  serviceName: "Photo Booth Rental in Naples",
  h1: "Photo Booth Rental<br /><span class=\"t-italic\">in Naples, FL.</span>",
  lead: "Bring Mango's attended photo booth and keepsake experience to your Naples celebration, from coastal weddings to private parties and brand events.",
  venueCopy: "For events near Naples Beach Club, downtown Naples, waterfront resorts, or private estates, we plan arrival and setup around the venue's load-in rules. Mango's is an independent service-area business and is not affiliated with any venue.",
  faqTitle: "Naples photo booth <span class=\"t-italic text-gradient-gold\">questions.</span>",
  faqs: [
    { q: "Do you travel from Fort Myers to Naples?", a: "Yes. Mango's travels to Naples venues with delivery, setup, an on-site attendant, pack down, and a private gallery after the event.", qPlain: "Do you travel from Fort Myers to Naples?", aPlain: "Yes. Mango's travels to Naples venues with delivery, setup, an on-site attendant, pack down, and a private gallery after the event." },
    { q: "What is included in a Naples photo booth package?", a: "Every package includes three hours, an attendant, unlimited prints, instant sharing, props, a backdrop setup, and a private online gallery. Premium upgrades are available.", qPlain: "What is included in a Naples photo booth package?", aPlain: "Every package includes three hours, an attendant, unlimited prints, instant sharing, props, a backdrop setup, and a private online gallery. Premium upgrades are available." },
    { q: "Can you create custom wedding or brand templates?", a: "Yes. We create custom print templates and can coordinate branded backdrops and sharing for weddings, corporate activations, and private events.", qPlain: "Can you create custom wedding or brand templates?", aPlain: "Yes. We create custom print templates and can coordinate branded backdrops and sharing for weddings, corporate activations, and private events." }
  ],
  areaServed: SERVICE_AREAS
}));

PAGES.push(localSearchPage({
  slug: "photo-booth-rental-cape-coral-fl",
  crumb: "Photo Booth Rental Cape Coral",
  title: "Photo Booth Rental Cape Coral, FL | Mango's Photo Booth & Entertainment",
  ogTitle: "Photo Booth Rental Cape Coral, Florida | Mango's",
  description: "Book a luxury photo booth in Cape Coral, FL with attended service, custom backdrops, instant sharing and live photo keychains for celebrations and brand events.",
  keywords: "photo booth rental Cape Coral FL, Cape Coral wedding photo booth, Cape Coral event entertainment, live photo keychains",
  serviceName: "Photo Booth Rental in Cape Coral",
  h1: "Photo Booth Rental<br /><span class=\"t-italic\">in Cape Coral, FL.</span>",
  lead: "Just across the river from our Fort Myers base, Mango's brings a high-touch photo booth and live keepsake experience to Cape Coral venues.",
  venueCopy: "Whether your event is near Cape Harbour, a waterfront home, a private clubhouse, or a corporate venue, we confirm load-in, power, setup space, and timing before we arrive. Mango's is not affiliated with any venue.",
  faqTitle: "Cape Coral photo booth <span class=\"t-italic text-gradient-gold\">questions.</span>",
  faqs: [
    { q: "Do you offer delivery and setup in Cape Coral?", a: "Yes. We travel to Cape Coral, set up the booth and backdrop, provide an attendant during the event, and pack everything down afterward.", qPlain: "Do you offer delivery and setup in Cape Coral?", aPlain: "Yes. We travel to Cape Coral, set up the booth and backdrop, provide an attendant during the event, and pack everything down afterward." },
    { q: "How quickly do guests receive their photos?", a: "Guests can receive photos instantly by text and email during the event. The full private gallery is delivered after the celebration.", qPlain: "How quickly do guests receive their photos?", aPlain: "Guests can receive photos instantly by text and email during the event. The full private gallery is delivered after the celebration." },
    { q: "Do you serve corporate events in Cape Coral?", a: "Yes. We support corporate and brand activations with branded templates, custom backdrops, instant sharing, and optional live keepsake stations.", qPlain: "Do you serve corporate events in Cape Coral?", aPlain: "Yes. We support corporate and brand activations with branded templates, custom backdrops, instant sharing, and optional live keepsake stations." }
  ],
  areaServed: SERVICE_AREAS
}));

PAGES.push(localSearchPage({
  slug: "wedding-photo-booth-southwest-florida",
  crumb: "Wedding Photo Booth Southwest Florida",
  title: "Wedding Photo Booth Southwest Florida | Mango's Photo Booth & Entertainment",
  ogTitle: "Wedding Photo Booth Rental in Southwest Florida | Mango's",
  description: "Luxury wedding photo booth rental across Fort Myers, Naples, Cape Coral, Marco Island, Estero and Bonita Springs. Custom backdrops, prints and live photo favors.",
  keywords: "wedding photo booth Southwest Florida, wedding photo booth Fort Myers, wedding photo booth Naples, wedding photo favors",
  serviceName: "Wedding Photo Booth Rental in Southwest Florida",
  h1: "Wedding Photo Booths<br /><span class=\"t-italic\">across Southwest Florida.</span>",
  lead: "Give your guests an attended photo experience with instant prints, a private gallery, custom styling, and take-home keychains or magnets.",
  venueCopy: "Mango's serves wedding venues across Lee and Collier counties, including celebrations near The Heitman House, the Burroughs Home, Naples Beach Club, waterfront venues, and private estates. We coordinate load-in and setup directly with your venue team and are not affiliated with any listed venue.",
  faqTitle: "Southwest Florida wedding photo booth <span class=\"t-italic text-gradient-gold\">questions.</span>",
  faqs: [
    { q: "Where do you provide wedding photo booth service?", a: "We travel throughout Fort Myers, Cape Coral, Naples, Marco Island, Estero, Bonita Springs, and surrounding Lee and Collier County venues.", qPlain: "Where do you provide wedding photo booth service?", aPlain: "We travel throughout Fort Myers, Cape Coral, Naples, Marco Island, Estero, Bonita Springs, and surrounding Lee and Collier County venues." },
    { q: "What wedding package is most popular?", a: "The Platinum Experience is $650 and adds a beauty filter, upgraded backdrop, both print sizes, two templates, instant sharing, and animated GIFs. Big Kahuna adds VIP décor and the Live Memory Station.", qPlain: "What wedding package is most popular?", aPlain: "The Platinum Experience is $650 and adds a beauty filter, upgraded backdrop, both print sizes, two templates, instant sharing, and animated GIFs. Big Kahuna adds VIP décor and the Live Memory Station." },
    { q: "Can you set up before the ceremony or reception?", a: "Yes. We confirm the venue's access window, setup location, power, and guest-flow plan before the wedding so the booth is ready when you want it open.", qPlain: "Can you set up before the ceremony or reception?", aPlain: "Yes. We confirm the venue's access window, setup location, power, and guest-flow plan before the wedding so the booth is ready when you want it open." }
  ],
  areaServed: SERVICE_AREAS
}));

// ---------- write files ----------
let count = 0;
for (const p of PAGES) {
  const dir = path.join(__dirname, p.slug);
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), buildPage(p), "utf8");
  count++;
  console.log("wrote " + p.slug + "/index.html");
}
require("./scripts/build-blog")({ root: __dirname, site: SITE, head, header, footer });
// The homepage owns the package descriptions, prices, and booking links.
const home = fs.readFileSync(path.join(__dirname, "index.html"), "utf8");
const options = home.match(/<!-- package-options:start -->([\s\S]+?)<!-- package-options:end -->/);
if (!options) throw new Error("Missing homepage package options");
const packageHead = head({
  slug: "packages", title: "Photo Booth Packages | Mango’s Photo Booth",
  description: "Compare Mango’s Luxury, Platinum and Big Kahuna photo booth packages. Three-hour packages start at $550 in Southwest Florida.",
  socialImage: SITE + "/assets/package-mangos-luxury.png", socialType: "image/png",
  socialWidth: 1254, socialHeight: 1254, socialAlt: "Mango’s Luxury Experience"
});
const packagePage = packageHead + header() +
  '<main id="main" class="section packages package-options" aria-label="Photo booth packages" data-analytics-section="packages">' +
  options[1].replaceAll('src="assets/', 'src="../assets/').replace('loading="lazy"', 'fetchpriority="high"') +
  '</main>' + footer("../");
fs.mkdirSync(path.join(__dirname, "packages"), { recursive: true });
fs.writeFileSync(path.join(__dirname, "packages/index.html"), packagePage);
console.log("Done. " + count + " pages generated.");
