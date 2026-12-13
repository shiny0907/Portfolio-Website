// Newest work first. Covers are the top of each design at full width (WebP, 1024x768).
// url (optional): the live site, shown as a VISIT SITE button next to VIEW CASE STUDY.
// caseCoverRatio (optional): the case study shows the cover cut down to this shape (width / height), keeping its top.
// caseStudy: the case study, one entry per section (the keys match CASE_SECTIONS in case.js):
//   text:   the paragraphs, in order: ["First paragraph.", "Second paragraph."]. Empty: a COMING SOON placeholder
//           (OVERVIEW shows the description above instead).
//   images: one entry per picture, in order. '' is an empty frame waiting for a picture. Fill one in with its path,
//           'assets/images/mindset2learn-wireframes.webp', or with { src, alt } to describe it for screen readers:
//           { src: 'assets/images/mindset2learn-wireframes.webp', alt: 'Early wireframes of the home page' }.
//           A picture keeps its own shape; add ratio (width / height, e.g. 16 / 9) to force one (it's cut down
//           from the bottom and sides, keeping its top).
//           Add or remove entries to change how many pictures a section has.
// styleGuide (optional): the typefaces and colors, shown as a card after KEY DECISIONS' words:
//   fonts:  { name, use, weights, sample, italic, sampleWeight, fallback, google }. google is the family as Google Fonts
//           writes it ("Geist:wght@400;700"); it's loaded when the case study opens, so each font shows in itself.
//   colors: { name, hex }.
export const PROJECTS = [
  { title: "MINDSET2LEARN", role: "Client website", year: "2026", url: "https://mindset2learn.com", desc: "A live site for an in-home K-12 tutoring company. A warm cream and orange palette with a serif accent in the headline, clear paths for each stage of school, and a free assessment form that turns visits into bookings.", tags: ["Figma", "Client", "Education"], cover: 'assets/images/project-mindset2learn.webp', caseCoverRatio: 1024 / 612, styleGuide: {
      fonts: [
        { name: "Geist", use: "Headings and body", weights: "400 to 700", sample: "Tutoring that builds confidence", sampleWeight: 700, google: "Geist:wght@400;700" },
        { name: "Libre Baskerville", italic: true, fallback: "Georgia, serif", use: "The accent word in headlines", sample: "confidence", google: "Libre+Baskerville:ital@1" }
      ],
      colors: [
        { name: "Orange", hex: "#F26A1B" }, { name: "Yellow", hex: "#F1B41C" }, { name: "Peach", hex: "#FDF0E7" },
        { name: "Cream", hex: "#FFFEF9" }, { name: "Warm gray", hex: "#F6F5EF" }, { name: "Ink", hex: "#1C1B18" },
        { name: "Muted", hex: "#5F5D56" }
      ]
    },
    caseStudy: {
      overview: {
        text: [
          "Mindset2Learn is an in-home tutoring company serving K–12 and college students in Northern Virginia, Maryland, and DC. I redesigned and rebuilt their website from scratch as the company's Executive Assistant.",
          "I was the only designer and developer: I designed it in Figma, coded it, hosted it on GitHub Pages, and moved the domain over through Cloudflare. I started in October 2026 and the new site went live on mindset2learn.com on November 11, 2026."
        ],
        images: [
          { src: 'assets/images/m2l-home-hero.webp', ratio: 1440 / 851, alt: "The Mindset2Learn homepage on desktop: the headline Tutoring that builds confidence, not just grades, beside a photo of a tutor working with a student" }
        ]
      },
      problem: {
        text: [
          "The old site was built and hosted by an outside agency, so the owner couldn't easily update it or control it. The details didn't line up: the phone number on the site didn't match a separate marketing site, and some contact links used the wrong spelling of the domain.",
          "The branding was also out of date. The company had moved to a new orange bulb logo, but the site still felt like the old navy-and-yellow look. Parents looking for a tutor had no clear path to find the right help for their child's age or to book a first session."
        ],
        images: [
          { src: 'assets/images/m2l-logo-old-new.webp', alt: "The old Mindset2Learn logo, a thin orange and yellow outline of a bulb holding an open book, next to the new one, a solid orange bulb with an M inside and the name in bold black" },
          { src: 'assets/images/m2l-logo-system.webp', alt: "The new logo system: the full logo, a version with an In-Home Tutoring tag, the bulb on its own, and the wordmark, each in color, black, and white on light and dark backgrounds" }
        ]
      },
      process: {
        text: [
          "I started by listing what parents need to know before they reach out: who the tutors are, what ages and subjects are covered, and how to get started. I designed the pages in Figma, then built them by hand.",
          "To launch, I got admin access to the company's Cloudflare account and pointed the domain to GitHub Pages, leaving the email records untouched so nobody's email broke. After launch I set up Google Search Console, submitted a sitemap, and updated the Google Business Profile so search results pointed to the new site."
        ],
        images: [
          { src: 'assets/images/m2l-figma-home.webp', alt: "The full homepage design in Figma" },
          { src: 'assets/images/m2l-figma-how-it-works.webp', alt: "The How It Works page in Figma, with a dashed path linking the three steps" },
          { src: 'assets/images/m2l-figma-tutoring.webp', alt: "The Tutoring page and the Building strong foundations page for grades Pre-K to 5 in Figma" },
          { src: 'assets/images/m2l-figma-careers.webp', alt: "The Careers page and the Part-Time Tutor application in Figma" },
          { src: 'assets/images/m2l-figma-about.webp', alt: "The About Us page in Figma" }
        ]
      },
      decisions: {
        text: [
          "A warm, friendly look. I used a cream and orange palette that matches the new logo, with a serif accent word in the headline (\"Tutoring that builds confidence, not just grades\") so it feels personal instead of corporate.",
          "Paths for each stage of school. Instead of one long list of subjects, the site groups help into building strong foundations, keeping up as school gets harder, and staying on track in college, so parents find their situation quickly.",
          "A free assessment form as the main action. Every page leads to one clear next step, which turns visitors into booked families."
        ],
        images: [
          { src: 'assets/images/m2l-stages.webp', alt: "The Support for every stage of school section: cards for grades Pre-K to 5, 6 to 8, 9 to 12, and college" },
          { src: 'assets/images/m2l-assessment-form.webp', alt: "The free assessment form, headed Ready to see what your child can do?, with a Get Started button" }
        ]
      },
      design: {
        text: [
          "The final site has Home, Tutoring, How It Works, About Us, and Careers pages. It uses real photos of tutors working with students, and every page has a \"Get Started\" button that leads to the free assessment form. The Careers page also collects tutor applications, which helps with hiring.",
          "The company now owns and controls its own site, and I can update it any time."
        ],
        images: [
          { src: 'assets/images/m2l-tutoring-page.webp', alt: "The Tutoring page on desktop, listing math, reading, writing, test prep, and learning support" },
          { src: 'assets/images/m2l-mobile-home.webp', alt: "The homepage on a phone" },
          { src: 'assets/images/m2l-about-page.webp', alt: "The About Us page: Our team of dedicated educators is committed to helping every student become a confident, independent learner" }
        ]
      },
      learned: {
        text: [
          "The new site is live, and Google now shows it with sitelinks for Tutoring, About Us, Book a Free Assessment, College Tutoring, and Learning Support, so parents searching for the company land on the right page.",
          "Owning the launch end to end taught me that going live is only half the job. Getting Google to index the new pages and drop the old ones was its own project: Search Console, a sitemap, and an updated Business Profile.",
          "Next time, I'll archive the old site before switching the domain. A full backup keeps a record of where the project started and makes the before and after easy to show."
        ],
        images: [
          { src: 'assets/images/m2l-google-sitelinks.webp', alt: "Google's result for Mindset2Learn Tutoring, with sitelinks for Tutoring, About Us, Book a Free Assessment, College Tutoring, and Learning Support" }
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
  { title: "EPIC LEGION", role: "Lead Designer and Manager", year: "", desc: "A site for a Minecraft modpack creator, built with a small team. A foggy night-forest hero, a tabbed picker for the featured packs, scroll-driven type, and a gallery of in-game builds.", tags: ["Web Design", "Gaming", "Team"], cover: 'assets/images/project-epic-legion.webp',
    caseStudy: {
      overview:  { text: [], images: [
          { src: 'assets/images/el-home-hero.webp', alt: "The Epic Legion home page: the title EPIC LEGION, MODPACKS BY MARK over a foggy night forest with a glowing green block, and the menu open beside SIGN IN" }
        ] },
      problem:   { text: [], images: [
          { src: 'assets/images/el-picker.webp', alt: "The featured modpack picker: tabs for Dying Light, BruhPak 2, Rinthed, WILD and Epicly Galaxy above a description and a screenshot gallery" },
          { src: 'assets/images/el-modpacks.webp', alt: "REDEFINE YOUR EXPERIENCE in large type on black, with modpack cards drifting past as the page scrolls" },
          { src: 'assets/images/el-gallery.webp', alt: "A row of tall in-game screenshots: a treehouse in a blue forest, a misty pink valley, and green hills" },
          { src: 'assets/images/el-team.webp', alt: "The OUR TEAM section: a profile for Shining, Lead Designer/Manager, with a short bio and a row of teammate avatars" },
          { src: 'assets/images/el-stay-epic.webp', alt: "The closing banner: STAY EPIC over a field of purple flowers" },
          { src: 'assets/images/el-sign-in.webp', alt: "The sign in page: a navy form with username and password beside a snowy in-game build" },
          { src: 'assets/images/el-mobile-home.webp', alt: "The home page on a phone: the title at the top, a mostly empty sky, and the green block cut off at the right edge" }
        ] },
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
