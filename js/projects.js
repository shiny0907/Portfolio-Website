// Newest work first. Covers are the top of each design at full width (WebP, 1024x768).
// url (optional): the live site, shown as a VISIT SITE button next to VIEW CASE STUDY.
// caseStudy: the case study, one entry per section (the keys match CASE_SECTIONS in case.js):
//   text:   the paragraphs, in order: ["First paragraph.", "Second paragraph."]. Empty: a COMING SOON placeholder
//           (OVERVIEW shows the description above instead).
//   images: one entry per picture, in order. '' is an empty frame waiting for a picture. Fill one in with its path,
//           'assets/images/mindset2learn-wireframes.webp', or with { src, alt } to describe it for screen readers:
//           { src: 'assets/images/mindset2learn-wireframes.webp', alt: 'Early wireframes of the home page' }.
//           A picture keeps its own shape; add ratio (width / height, e.g. 16 / 9) to force one.
//           Add or remove entries to change how many pictures a section has.
export const PROJECTS = [
  { title: "MINDSET2LEARN", role: "Client website", year: "2026", url: "https://mindset2learn.com", desc: "A live site for an in-home K-12 tutoring company. A warm cream and orange palette with a serif accent in the headline, clear paths for each stage of school, and a free assessment form that turns visits into bookings.", tags: ["Figma", "Client", "Education"], cover: 'assets/images/project-mindset2learn.webp',
    caseStudy: {
      overview: {
        text: [
          "Mindset2Learn is an in-home tutoring company serving K–12 and college students in Northern Virginia, Maryland, and DC. I redesigned and rebuilt their website from scratch as the company's Executive Assistant.",
          "I was the only designer and developer: I designed it in Figma, coded it, hosted it on GitHub Pages, and moved the domain over through Cloudflare. I started in October 2026 and the new site went live on mindset2learn.com on November 11, 2026."
        ],
        images: [
          { src: '', alt: "Homepage hero on desktop" }
        ]
      },
      problem: {
        text: [
          "The old site was built and hosted by an outside agency, so the owner couldn't easily update it or control it. The details didn't line up: the phone number on the site didn't match a separate marketing site, and some contact links used the wrong spelling of the domain.",
          "The branding was also out of date. The company had moved to a new orange bulb logo, but the site still felt like the old navy-and-yellow look. Parents looking for a tutor had no clear path to find the right help for their child's age or to book a first session."
        ],
        images: [
          { src: '', alt: "The old logo next to the new logo" },
          { src: '', alt: "The old navy-and-yellow \"Meet Mr. Robinson\" flyer" }
        ]
      },
      process: {
        text: [
          "I started by listing what parents need to know before they reach out: who the tutors are, what ages and subjects are covered, and how to get started. I designed the pages in Figma, then built them by hand.",
          "To launch, I got admin access to the company's Cloudflare account and pointed the domain to GitHub Pages, leaving the email records untouched so nobody's email broke. After launch I set up Google Search Console, submitted a sitemap, and updated the Google Business Profile so search results pointed to the new site."
        ],
        images: [
          { src: '', alt: "Figma frames or wireframes" },
          { src: '', alt: "The Cloudflare DNS setup" },
          { src: '', alt: "Google Search Console" }
        ]
      },
      decisions: {
        text: [
          "A warm, friendly look. I used a cream and orange palette that matches the new logo, with a serif accent word in the headline (\"Tutoring that builds confidence, not just grades\") so it feels personal instead of corporate.",
          "Paths for each stage of school. Instead of one long list of subjects, the site groups help into building strong foundations, keeping up as school gets harder, and staying on track in college, so parents find their situation quickly.",
          "A free assessment form as the main action. Every page leads to one clear next step, which turns visitors into booked families."
        ],
        images: [
          { src: '', alt: "The \"Support for every stage of school\" section" },
          { src: '', alt: "The free assessment form" }
        ]
      },
      design: {
        text: [
          "The final site has Home, Tutoring, How It Works, About Us, and Careers pages. It uses real photos of tutors working with students, and every page has a \"Get Started\" button that leads to the free assessment form. The Careers page also collects tutor applications, which helps with hiring.",
          "The company now owns and controls its own site, and I can update it any time."
        ],
        images: [
          { src: '', alt: "Desktop pages" },
          { src: '', alt: "Mobile view" },
          { src: '', alt: "The About Us page" }
        ]
      },
      learned: {
        text: [
          "The site is live and Google now shows it with sitelinks for Tutoring, About Us, Book a Free Assessment, and College Tutoring.",
          "The biggest lesson: I should have saved a full backup of the old site before switching the domain. Once it was disconnected, I had nothing to show what it looked like.",
          "I also learned that a launch isn't finished when the site goes live. Getting Google to index the new pages and drop the old ones took its own work."
        ],
        images: [
          { src: '', alt: "The Google search result with the new sitelinks" }
        ]
      }
    }
  },
  { title: "JOE MCDAVID", role: "Landing page design", year: "", desc: "A portfolio for a landscape and travel photographer. Oversized editorial type, a strict black and white grid, and plenty of room for the photos to breathe.", tags: ["Figma", "Editorial", "Photography"], cover: 'assets/images/project-joe-mcdavid.webp',
    caseStudy: {
      overview:  { text: [], images: [''] },
      problem:   { text: [], images: ['', ''] },
      process:   { text: [], images: ['', '', ''] },
      decisions: { text: [], images: ['', ''] },
      design:    { text: [], images: ['', '', ''] },
      learned:   { text: [], images: [''] }
    }
  },
  { title: "MAPALO", role: "Landing page design", year: "", desc: "An AI memory product with a hand-drawn identity. Chalky scribble illustrations and a serif wordmark make a technical product feel calm and human.", tags: ["Figma", "Illustration", "AI Product"], cover: 'assets/images/project-mapalo.webp',
    caseStudy: {
      overview:  { text: [], images: [''] },
      problem:   { text: [], images: ['', ''] },
      process:   { text: [], images: ['', '', ''] },
      decisions: { text: [], images: ['', ''] },
      design:    { text: [], images: ['', '', ''] },
      learned:   { text: [], images: [''] }
    }
  },
  { title: "LUMNOS", role: "Landing page design", year: "", desc: "A design studio site built on heavy condensed type and a single gold accent, with a scattered gallery of recent work that rewards scrolling.", tags: ["Figma", "Studio", "Typography"], cover: 'assets/images/project-lumnos.webp',
    caseStudy: {
      overview:  { text: [], images: [''] },
      problem:   { text: [], images: ['', ''] },
      process:   { text: [], images: ['', '', ''] },
      decisions: { text: [], images: ['', ''] },
      design:    { text: [], images: ['', '', ''] },
      learned:   { text: [], images: [''] }
    }
  },
  { title: "GENRETRADE", role: "Landing page design", year: "", desc: "A waitlist page for a platform that turns music genres into tradable assets. Vinyl photography, a lime accent, and an expandable feature list.", tags: ["Figma", "Fintech", "Waitlist"], cover: 'assets/images/project-genretrade.webp',
    caseStudy: {
      overview:  { text: [], images: [''] },
      problem:   { text: [], images: ['', ''] },
      process:   { text: [], images: ['', '', ''] },
      decisions: { text: [], images: ['', ''] },
      design:    { text: [], images: ['', '', ''] },
      learned:   { text: [], images: [''] }
    }
  },
  { title: "INDESIGN", role: "Landing page design", year: "", desc: "A bridal fashion storefront with elegant serif headlines, arched photo crops, and small image pills set right into the copy.", tags: ["Figma", "E-commerce", "Fashion"], cover: 'assets/images/project-indesign.webp',
    caseStudy: {
      overview:  { text: [], images: [''] },
      problem:   { text: [], images: ['', ''] },
      process:   { text: [], images: ['', '', ''] },
      decisions: { text: [], images: ['', ''] },
      design:    { text: [], images: ['', '', ''] },
      learned:   { text: [], images: [''] }
    }
  },
  { title: "ACURA", role: "Landing page design", year: "", desc: "A Dutch real estate site with a search bar over the hero, handpicked listings, a category grid, and an FAQ.", tags: ["Figma", "Real Estate", "Search"], cover: 'assets/images/project-acura.webp',
    caseStudy: {
      overview:  { text: [], images: [''] },
      problem:   { text: [], images: ['', ''] },
      process:   { text: [], images: ['', '', ''] },
      decisions: { text: [], images: ['', ''] },
      design:    { text: [], images: ['', '', ''] },
      learned:   { text: [], images: [''] }
    }
  },
  { title: "JOSHUA EDWARDS", role: "Client website", year: "", desc: "A personal site for a math tutor: his name set huge, one strong photo, reviews from students, and oversized contact links that are impossible to miss.", tags: ["Figma", "Client", "Personal Brand"], cover: 'assets/images/project-joshua-edwards.webp',
    caseStudy: {
      overview:  { text: [], images: [''] },
      problem:   { text: [], images: ['', ''] },
      process:   { text: [], images: ['', '', ''] },
      decisions: { text: [], images: ['', ''] },
      design:    { text: [], images: ['', '', ''] },
      learned:   { text: [], images: [''] }
    }
  },
  { title: "COLLISEAM", role: "Lead Designer and Project Manager", year: "2024–2025", desc: "A community platform for junior developers and designers. I led a team of 7 and built the full design system in Figma, from the landing page to the app.", tags: ["Figma", "Design System", "Team of 7"], cover: 'assets/images/project-colliseam.webp',
    caseStudy: {
      overview:  { text: [], images: [''] },
      problem:   { text: [], images: ['', ''] },
      process:   { text: [], images: ['', '', ''] },
      decisions: { text: [], images: ['', ''] },
      design:    { text: [], images: ['', '', ''] },
      learned:   { text: [], images: [''] }
    }
  }
];
