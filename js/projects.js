// Best work first. Covers are the top of each design at full width, as a 16:9 browser window shows it (WebP,
// 1600x900): the Portfolio cards and the case study show it whole, so they all match. With a video, the cover is
// the video's own first frame as Chrome draws it, so nothing shifts when the video fades in over it.
// url (optional): the live site, shown as a VISIT SITE button next to VIEW CASE STUDY.
// video (optional): a muted recording of the site in use (WebM, 1600x900), starting where the cover is. It plays
// over the cover once the Portfolio card is selected and at the start of the case study; the cover stays with
// reduced motion or data saving on.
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
//   fonts:  { name, use, weights, sample, italic, sampleWeight, sampleWidth, fallback, google or url }. google is the family as
//           Google Fonts writes it ("Geist:wght@400;700"), or url a font file on a site that allows loading it from
//           elsewhere; it's loaded when the case study opens, so each font shows in itself. sampleWidth sets a variable
//           font's width ("80%"), for a design that narrows it (its google family must include the wdth axis).
//   colors: { name, hex }.
// hidden (optional): true keeps a project off the site everywhere (the Portfolio page, its case study, search engines) without
//   deleting it: Take it out and run tools/update-seo.mjs to bring one back.
// pictureOnly (optional): true shows the project on the Portfolio page as its picture and words, with no way into its
//   case study: the ones still waiting for one. These go last in the list. Take it out once the case study is written.
const ALL = [
  { title: "COLLISEAM", role: "Lead Designer and Project Manager", year: "2024–2026", url: "https://shiny0907.github.io/Colliseam/", desc: "A community platform for junior developers and designers. I led a team of 7 and built the full design system in Figma, then redesigned the whole app around it in 2026.", tags: ["Figma", "Design System", "Team of 7"], cover: 'assets/images/project-colliseam.webp', video: 'assets/videos/colliseam-app.webm',
    // The 2026 design system the app runs on now, not the old Nexus colors
    styleGuide: {
      fonts: [
        { name: "Inter", use: "Headings, body text and labels", weights: "400 to 700", sample: "Build something real together.", sampleWeight: 700, google: "Inter:wght@400;500;600;700" }
      ],
      colors: [
        { name: "Blue", hex: "#4178E6" }, { name: "Link blue", hex: "#8FB4FF" }, { name: "Background", hex: "#111111" },
        { name: "Card", hex: "#151515" }, { name: "Field", hex: "#222222" }, { name: "Line", hex: "#333333" },
        { name: "White", hex: "#FFFFFF" }
      ]
    },
    caseStudy: {
      // OVERVIEW and FINAL DESIGN are the app as it runs now. Every Figma frame is in PROCESS.
      overview:  { text: [
          "Colliseam is where junior developers and designers find each other and make projects together. When we started, it was called Nexus.",
          "I started it with a friend, a developer I met online, and recruited almost everyone else through Discord until we were a team of 7. I led the team and designed the whole app. We worked on it every day for a year and a half, for free and for fun."
        ], images: [
          { src: 'assets/images/colliseam-live-home.webp', alt: "Home: what needs you, your projects with your next task, the calendar and people to build with", ratio: 16 / 10 }
        ] },
      problem:   { text: [
          "I wanted to make a real project, but I'm a designer. I needed a developer to make it with, and I had no idea where to find one.",
          "Developers were stuck on the other side of the same problem, because they need designers too. I couldn't find a place where the two could meet, so we decided to make one."
        ], images: [] },
      // PROCESS: every frame in the Figma file. The playground scatters pictures outward from the first, so the finished
      // Figma design comes first (its sign up and setup last), then the old Nexus logo (its moodboard first, then the
      // logo frames, wordmarks and first sketch), then earlier versions of screens that changed, then the
      // explorations set aside (the Graveyard page), and the wireframes last, on the outskirts.
      process:   { text: [
          "I gave everyone on the team a role and tasks, and we met on a call every week to go over the work. We all had different ideas, so we talked them through, and reworked the whole project from Nexus into Colliseam. Feedback from testers helped us fix a bunch of bugs and improve things like making posts. We also presented it to our parents and their peers.",
          "I designed it all in Figma first, from 2024 to 2025. Every frame from that file is here: the wireframes, the landing pages and screens we set aside, and the finished design.",
          "Nexus had its own logo, a globe of orbits, which came from a moodboard of atoms, orbits and wireframe globes."
        ], images: [
          { src: 'assets/images/colliseam-home-full.webp', alt: "Home: your projects and tasks, recent posts and activity" },
          { src: 'assets/images/colliseam-project-chat.webp', alt: "A project's chat: channels on the left, members by role on the right" },
          { src: 'assets/images/colliseam-community.webp', alt: "Community: posts with code and pictures, trending tags and people to follow" },
          { src: 'assets/images/colliseam-kanban.webp', alt: "The project's Kanban board: To Do, In Progress and Done" },
          { src: 'assets/images/colliseam-kanban-task.webp', alt: "A task opened: description, pictures, subtasks, status, priority, assignee and due date" },
          { src: 'assets/images/colliseam-messages-chat.webp', alt: "A conversation with replies and files" },
          { src: 'assets/images/colliseam-profile-self.webp', alt: "Your own profile: banner, bio, skills, medals and your feed" },
          { src: 'assets/images/colliseam-find-projects.webp', alt: "Find Your Projects: a grid of projects with filters" },
          { src: 'assets/images/colliseam-sticky-notes.webp', alt: "Sticky notes: a canvas of notes, tools at the bottom, members on the right" },
          { src: 'assets/images/colliseam-search.webp', alt: "Search for React: All, Tags, Users and Projects, tags to follow, and posts with React" },
          { src: 'assets/images/colliseam-discussions.webp', alt: "Project discussions: a list of topics" },
          { src: 'assets/images/colliseam-discussion-open.webp', alt: "A discussion opened, with its replies" },
          { src: 'assets/images/colliseam-announcements.webp', alt: "Project announcements" },
          { src: 'assets/images/colliseam-tag.webp', alt: "A tag's posts with Projects for You beside them" },
          { src: 'assets/images/colliseam-post-reply.webp', alt: "Replying to a post" },
          { src: 'assets/images/colliseam-quickfind.webp', alt: "QuickFind: turn your GitHub repositories into projects" },
          { src: 'assets/images/colliseam-create-1.webp', alt: "The dashboard with the Create menu open: a post or a project" },
          { src: 'assets/images/colliseam-create-2.webp', alt: "Create Project in a panel over the dashboard" },
          { src: 'assets/images/colliseam-create-3.webp', alt: "Create Project: tags and questions for people who want to join" },
          { src: 'assets/images/colliseam-create-4.webp', alt: "Create Project: the last step" },
          { src: 'assets/images/colliseam-kanban-new-task.webp', alt: "Creating a task with a picture and subtasks" },
          { src: 'assets/images/colliseam-sticky-notes-edit.webp', alt: "Sticky notes with one selected and the text tools above it" },
          { src: 'assets/images/colliseam-project-settings.webp', alt: "Project settings: general, members, roles, privacy, questions, and deleting the project" },
          { src: 'assets/images/colliseam-messages-reply.webp', alt: "Replying to a message in a conversation" },
          { src: 'assets/images/colliseam-messages-chat-2.webp', alt: "A longer conversation" },
          { src: 'assets/images/colliseam-messages-chat-3.webp', alt: "A conversation with the people list narrowed" },
          { src: 'assets/images/colliseam-messages-request.webp', alt: "A message request from someone new" },
          { src: 'assets/images/colliseam-messages-empty.webp', alt: "Messages with nothing open" },
          { src: 'assets/images/colliseam-notifications.webp', alt: "The notifications panel: follows, upvotes, join requests and replies" },
          { src: 'assets/images/colliseam-profile-projects.webp', alt: "Someone else's profile, Projects tab" },
          { src: 'assets/images/colliseam-profile-repos.webp', alt: "Someone else's profile, Repositories tab" },
          { src: 'assets/images/colliseam-discussion-new.webp', alt: "Starting a new discussion" },
          { src: 'assets/images/colliseam-app-settings.webp', alt: "App settings: your account, picture, name, username, profession and biography" },
          { src: 'assets/images/colliseam-landing.webp', alt: "The landing page, the whole scroll" },
          { src: 'assets/images/colliseam-landing-alt.webp', alt: "Another landing page layout, the whole scroll" },
          { src: 'assets/images/colliseam-not-found.webp', alt: "Page not found" },
          { src: 'assets/images/colliseam-sign-up.webp', alt: "Sign up: the Join Us form beside a blue gradient" },
          { src: 'assets/images/colliseam-setup-preview-1.webp', alt: "Profile setup with a live preview of your profile beside it: your picture" },
          { src: 'assets/images/colliseam-setup-preview-2.webp', alt: "The live preview while you fill in your username and display name" },
          { src: 'assets/images/colliseam-setup-preview-3.webp', alt: "The live preview while you write your biography" },
          { src: 'assets/images/colliseam-setup-preview-4.webp', alt: "The live preview while you add your profession and experience" },
          { src: 'assets/images/colliseam-setup-preview-5.webp', alt: "The live preview while you add your skills" },
          { src: 'assets/images/colliseam-setup-profile.webp', alt: "Profile setup: your picture, username and display name" },
          { src: 'assets/images/colliseam-setup-role.webp', alt: "Profile setup: are you a developer or a designer?" },
          { src: 'assets/images/colliseam-setup-describes.webp', alt: "Profile setup: what describes you best" },
          { src: 'assets/images/colliseam-setup-describes-2.webp', alt: "Profile setup: what describes you best, as a designer" },
          { src: 'assets/images/colliseam-setup-experience.webp', alt: "Profile setup: years of experience" },
          { src: 'assets/images/colliseam-setup-project.webp', alt: "Profile setup: are you here for a project? Create one or join one" },
          { src: 'assets/images/colliseam-setup-pick-projects.webp', alt: "Profile setup: pick projects to join" },
          { src: 'assets/images/colliseam-setup-done.webp', alt: "Profile setup: everything set" },
          { src: 'assets/images/colliseam-nexus-moodboard.webp', alt: "The moodboard for the old Nexus logo: atoms and orbits, a wireframe globe, a glowing sphere and other logos built on orbits" },
          { src: 'assets/images/colliseam-nexus-logo-1.webp', alt: "The Nexus logo: a globe of orbits with blue points in a dark rounded square, above NEXUS with a blue E" },
          { src: 'assets/images/colliseam-nexus-logo-2.webp', alt: "The Nexus globe with a blue orbit around it, above NEXUS" },
          { src: 'assets/images/colliseam-nexus-logo-3.webp', alt: "The Nexus globe with a blue graduation cap in a dark rounded square, above NEXUS" },
          { src: 'assets/images/colliseam-nexus-logo-4.webp', alt: "The graduation cap version with thinner orbits" },
          { src: 'assets/images/colliseam-nexus-logo-5.webp', alt: "The graduation cap version with the points moved" },
          { src: 'assets/images/colliseam-nexus-logo-6.webp', alt: "The graduation cap version with lighter points" },
          { src: 'assets/images/colliseam-nexus-logo-7.webp', alt: "The first Nexus mark: a black globe of orbits with a graduation cap, above NEXUS" },
          { src: 'assets/images/colliseam-nexus-logo-8.webp', alt: "The Nexus wordmark with the small globe and cap beside it" },
          { src: 'assets/images/colliseam-nexus-logo-9.webp', alt: "The same wordmark, a second version" },
          { src: 'assets/images/colliseam-nexus-wordmarks.webp', alt: "Wordmark tries: Nexus with a molecule for the N, a wireframe globe, and Nexus with a globe in place of the x or the e" },
          { src: 'assets/images/colliseam-nexus-sketch.webp', alt: "The first sketch: a globe of orbits inside a search icon, then on its own with a graduation cap" },
          { src: 'assets/images/colliseam-project-v1.webp', alt: "A project page before you join, an earlier version: about, tags, members and the feed" },
          { src: 'assets/images/colliseam-project-v2.webp', alt: "The same project page, a second version" },
          { src: 'assets/images/colliseam-project-v3.webp', alt: "The project page with a member's profile card open" },
          { src: 'assets/images/colliseam-messages-v1.webp', alt: "Messages, an earlier version, with a menu open" },
          { src: 'assets/images/colliseam-messages-v2.webp', alt: "Messages with nothing open, an earlier version" },
          { src: 'assets/images/colliseam-messages-v3.webp', alt: "Messages with nothing open, another earlier version" },
          { src: 'assets/images/colliseam-search-v1.webp', alt: "Search results for React, an earlier version" },
          { src: 'assets/images/colliseam-search-v2.webp', alt: "Search results, a second earlier version" },
          { src: 'assets/images/colliseam-search-v3.webp', alt: "Search results, a third earlier version" },
          { src: 'assets/images/colliseam-search-v4.webp', alt: "Search results grouped into tags, users and projects, with You Might Like below" },
          { src: 'assets/images/colliseam-find-v1.webp', alt: "Find Your Project: the QuickFind menu and project cards with Join buttons" },
          { src: 'assets/images/colliseam-find-v2.webp', alt: "Find Your Project with a person's card" },
          { src: 'assets/images/colliseam-find-v3.webp', alt: "Find Your Project before GitHub is connected" },
          { src: 'assets/images/colliseam-find-v4.webp', alt: "Find Your Project with the Add a Project panel open" },
          { src: 'assets/images/colliseam-dashboard-v1.webp', alt: "The dashboard, an earlier version: your projects, tasks and announcements" },
          { src: 'assets/images/colliseam-composer-4.webp', alt: "The post composer, empty" },
          { src: 'assets/images/colliseam-composer-3.webp', alt: "The post composer with words and two pictures, before tags" },
          { src: 'assets/images/colliseam-composer-2.webp', alt: "The post composer: adding tags, with React chosen and more suggested" },
          { src: 'assets/images/colliseam-composer-1.webp', alt: "The post composer with React and NextJS tags and a note on the word limit" },
          { src: 'assets/images/colliseam-feed-post-light.webp', alt: "A post with code in the feed, in light" },
          { src: 'assets/images/colliseam-gy-home-01.webp', alt: "An early Home: a profile card, the feed, Trending and Communities" },
          { src: 'assets/images/colliseam-gy-home-02.webp', alt: "Home with Trending and Jobs beside the feed" },
          { src: 'assets/images/colliseam-gy-home-03.webp', alt: "Home with 25 new posts, Trending and Jobs" },
          { src: 'assets/images/colliseam-gy-home-04.webp', alt: "Home with communities, Recent and For You in the sidebar" },
          { src: 'assets/images/colliseam-gy-home-05.webp', alt: "A profile opened in the middle column" },
          { src: 'assets/images/colliseam-gy-home-06.webp', alt: "Home with a profile panel on the right, the full page" },
          { src: 'assets/images/colliseam-gy-home-07.webp', alt: "Home with a profile card: bio, skills and medals" },
          { src: 'assets/images/colliseam-gy-home-08.webp', alt: "The profile card version, the full page" },
          { src: 'assets/images/colliseam-gy-home-09.webp', alt: "The profile card over a pixel-art banner" },
          { src: 'assets/images/colliseam-gy-home-10.webp', alt: "The profile card over a cherry-blossom banner" },
          { src: 'assets/images/colliseam-gy-home-11.webp', alt: "The profile card with a link and a second post" },
          { src: 'assets/images/colliseam-gy-home-12.webp', alt: "The profile card version with connections, the full page" },
          { src: 'assets/images/colliseam-gy-home-13.webp', alt: "The profile card over the banner, another take" },
          { src: 'assets/images/colliseam-gy-home-14.webp', alt: "A profile with a cat banner, tabs and the feed" },
          { src: 'assets/images/colliseam-gy-home-15.webp', alt: "The cat banner profile with code posts, the full page" },
          { src: 'assets/images/colliseam-gy-home-16.webp', alt: "A profile with a code post under the cat banner" },
          { src: 'assets/images/colliseam-gy-community.webp', alt: "A community page: banner, members and how many are online" },
          { src: 'assets/images/colliseam-gy-home-17.webp', alt: "Home with For You and Following, a code post, related posts and courses" },
          { src: 'assets/images/colliseam-gy-home-18.webp', alt: "The For You feed, another take" },
          { src: 'assets/images/colliseam-gy-home-19.webp', alt: "The For You feed with the profile menu open" },
          { src: 'assets/images/colliseam-gy-home-20.webp', alt: "Home with Your Questions and Your Projects in the sidebar" },
          { src: 'assets/images/colliseam-gy-home-21.webp', alt: "Home with a profile card in the sidebar and Projects on the right" },
          { src: 'assets/images/colliseam-gy-home-22.webp', alt: "The same Home in dark" },
          { src: 'assets/images/colliseam-gy-home-23.webp', alt: "Home with the profile card, the full page" },
          { src: 'assets/images/colliseam-gy-create-post-1.webp', alt: "Create Post over Home" },
          { src: 'assets/images/colliseam-gy-create-post-2.webp', alt: "Create Post: picking a community, with the profile menu open" },
          { src: 'assets/images/colliseam-gy-create-post-3.webp', alt: "Create Post: picking the type of post" },
          { src: 'assets/images/colliseam-gy-edit-profile.webp', alt: "Edit Your Profile: banner, picture, name, bio and connections" },
          { src: 'assets/images/colliseam-gy-create-project-1.webp', alt: "Create Your Project, an early version: cover, name, about and roles" },
          { src: 'assets/images/colliseam-gy-create-project-2.webp', alt: "Create Your Project with the tags listed" },
          { src: 'assets/images/colliseam-gy-create-project-3.webp', alt: "Create Your Project with an avatar, a thumbnail and roles" },
          { src: 'assets/images/colliseam-gy-create-project-4.webp', alt: "Create Your Project with pay" },
          { src: 'assets/images/colliseam-gy-create-project-5.webp', alt: "Create Your Project with the roles you're looking for" },
          { src: 'assets/images/colliseam-gy-explore-1.webp', alt: "Explore in dark: popular tags and posts, the full page" },
          { src: 'assets/images/colliseam-gy-explore-2.webp', alt: "Explore with a post's menu open" },
          { src: 'assets/images/colliseam-gy-explore-3.webp', alt: "Explore with the share menu open" },
          { src: 'assets/images/colliseam-gy-explore-4.webp', alt: "Explore, another state" },
          { src: 'assets/images/colliseam-gy-explore-5.webp', alt: "Explore after scrolling down" },
          { src: 'assets/images/colliseam-gy-explore-6.webp', alt: "Explore: popular tags, a hover card and Link Copied" },
          { src: 'assets/images/colliseam-gy-explore-7.webp', alt: "Explore in dark grey" },
          { src: 'assets/images/colliseam-gy-explore-8.webp', alt: "Explore with the tags listed down the page" },
          { src: 'assets/images/colliseam-gy-explore-9.webp', alt: "Explore in dark: popular tags and You Might Like, the full page" },
          { src: 'assets/images/colliseam-gy-home-dark-1.webp', alt: "Home in dark with the icon sidebar: the feed, related posts, followed tags and friends" },
          { src: 'assets/images/colliseam-gy-home-dark-2.webp', alt: "The dark Home, another take" },
          { src: 'assets/images/colliseam-gy-search-1.webp', alt: "Search in dark: tags, users and projects, with You Might Like" },
          { src: 'assets/images/colliseam-gy-search-2.webp', alt: "Search for React in dark: tags, users and projects" },
          { src: 'assets/images/colliseam-gy-search-3.webp', alt: "Posts with React, in dark, the full page" },
          { src: 'assets/images/colliseam-gy-projects.webp', alt: "Your projects as cards, in dark" },
          { src: 'assets/images/colliseam-gy-project-dash-wire.webp', alt: "Project dashboard wireframe: greeting, who's online, activity, tasks and calendar" },
          { src: 'assets/images/colliseam-gy-project-dash.webp', alt: "Project dashboard in dark: progress, members, activity, tasks and calendar" },
          { src: 'assets/images/colliseam-gy-dashboard.webp', alt: "An early dark dashboard: projects, your tasks, announcements and activity" },
          { src: 'assets/images/colliseam-gy-messages.webp', alt: "Messages in dark: who's active, conversations and a chat" },
          { src: 'assets/images/colliseam-gy-feed-light.webp', alt: "A feed column with a code post, in light" },
          { src: 'assets/images/colliseam-gy-right-column.webp', alt: "The right column: related posts, followed tags and friends online" },
          { src: 'assets/images/colliseam-gy-composer-01.webp', alt: "The post composer: type of post and tags" },
          { src: 'assets/images/colliseam-gy-composer-02.webp', alt: "The post composer, another take" },
          { src: 'assets/images/colliseam-gy-composer-03.webp', alt: "The post composer with Critique Help chosen" },
          { src: 'assets/images/colliseam-gy-composer-04.webp', alt: "The post composer with a picture" },
          { src: 'assets/images/colliseam-gy-composer-05.webp', alt: "The post composer with two pictures" },
          { src: 'assets/images/colliseam-gy-composer-06.webp', alt: "The post composer with two pictures, wider" },
          { src: 'assets/images/colliseam-gy-composer-07.webp', alt: "The post composer with a title and formatted text" },
          { src: 'assets/images/colliseam-gy-composer-08.webp', alt: "The post composer: adding tags, with React suggested" },
          { src: 'assets/images/colliseam-gy-composer-09.webp', alt: "The post composer with pictures between paragraphs" },
          { src: 'assets/images/colliseam-gy-create-post-4.webp', alt: "Create Post: title, body and formatting tools" },
          { src: 'assets/images/colliseam-gy-create-post-5.webp', alt: "Create Post: the Type of post menu" },
          { src: 'assets/images/colliseam-gy-create-post-6.webp', alt: "Create Post: adding tags, with React suggested" },
          { src: 'assets/images/colliseam-gy-confirm-delete.webp', alt: "Are you sure? Deleting a post" },
          { src: 'assets/images/colliseam-gy-style-guide.webp', alt: "An early style guide: colors and icons" },
          { src: 'assets/images/colliseam-gy-branding.webp', alt: "Early logos, when the app was called Nexus" },
          { src: 'assets/images/colliseam-gy-landing-wire-video.webp', alt: "Landing wireframe: a video or demo block" },
          { src: 'assets/images/colliseam-gy-landing-wire-how.webp', alt: "Landing wireframe: a How It Works carousel" },
          { src: 'assets/images/colliseam-gy-landing-wire-contact.webp', alt: "Landing wireframe: Let's Make Something Happen, with a contact button" },
          { src: 'assets/images/colliseam-gy-landing-wire-cta.webp', alt: "Landing wireframe: a call to action with Get Started" },
          { src: 'assets/images/colliseam-gy-landing-wire-media.webp', alt: "Landing wireframe: a large media block" },
          { src: 'assets/images/colliseam-gy-landing-wire-cta-blue.webp', alt: "Landing wireframe: the call to action in blue" },
          { src: 'assets/images/colliseam-gy-landing-navy-hero.webp', alt: "Landing hero in navy: a home for developers, market for recruiters" },
          { src: 'assets/images/colliseam-gy-landing-navy-features.webp', alt: "Landing: Our Features beside a phone illustration" },
          { src: 'assets/images/colliseam-gy-landing-navy-audience.webp', alt: "Landing: Developers and Recruiters cards on navy" },
          { src: 'assets/images/colliseam-gy-landing-navy-cards.webp', alt: "Landing: Learn, Freelance and Tools cards on navy" },
          { src: 'assets/images/colliseam-gy-hero-1.webp', alt: "Landing hero, when the app was called Nexus: the name over a blue wave" },
          { src: 'assets/images/colliseam-gy-hero-2.webp', alt: "Landing hero: the name over the wave, another take" },
          { src: 'assets/images/colliseam-gy-hero-3.webp', alt: "Landing hero: a home for developers and designers, over the wave" },
          { src: 'assets/images/colliseam-gy-hero-4.webp', alt: "Landing hero in light: a home for developers, market for recruiters" },
          { src: 'assets/images/colliseam-gy-hero-5.webp', alt: "Landing hero in dark: a home for developers, market for recruiters" },
          { src: 'assets/images/colliseam-gy-features-1.webp', alt: "Feature cards: Learn, Freelance and Tools, on white" },
          { src: 'assets/images/colliseam-gy-features-2.webp', alt: "Feature cards on beige" },
          { src: 'assets/images/colliseam-gy-features-3.webp', alt: "Feature cards in light blue" },
          { src: 'assets/images/colliseam-gy-features-moodboard.webp', alt: "A moodboard for the feature cards" },
          { src: 'assets/images/colliseam-gy-how-dark.webp', alt: "How It Works carousel, dark" },
          { src: 'assets/images/colliseam-gy-how-light.webp', alt: "How It Works carousel, light" },
          { src: 'assets/images/colliseam-gy-steps-1.webp', alt: "Our Features: a phone illustration beside Community, Productivity, User safety and Giving back" },
          { src: 'assets/images/colliseam-gy-steps-2.webp', alt: "Our Features in blue and white" },
          { src: 'assets/images/colliseam-gy-audience.webp', alt: "Become a Developer or Recruiter: two cards beside a globe" },
          { src: 'assets/images/colliseam-gy-footer-1.webp', alt: "Footer: About, Resources, Partners, Legal and a newsletter field" },
          { src: 'assets/images/colliseam-gy-footer-2.webp', alt: "A slimmer footer" },
          { src: 'assets/images/colliseam-gy-landing-dark-full.webp', alt: "An early dark landing page, the whole scroll" },
          { src: 'assets/images/colliseam-gy-landing-dark-full-2.webp', alt: "Another dark landing page, the whole scroll" },
          { src: 'assets/images/colliseam-gy-sign-up-1.webp', alt: "Sign up: Join Us beside a clipboard illustration" },
          { src: 'assets/images/colliseam-gy-sign-up-2.webp', alt: "Sign up in dark, with Google and GitHub" },
          { src: 'assets/images/colliseam-gy-sign-up-3.webp', alt: "Sign up beside a blue gradient" },
          { src: 'assets/images/colliseam-gy-setup-picture.webp', alt: "Profile setup: add a picture, with the profile it fills in beside it" },
          { src: 'assets/images/colliseam-gy-setup-crop.webp', alt: "Profile setup: cropping your picture" },
          { src: 'assets/images/colliseam-gy-404.webp', alt: "Page not found, with a 404 illustration" },
          { src: 'assets/images/colliseam-gy-learn-courses.webp', alt: "Wireframe: a Learn page with filters and course tiles" },
          { src: 'assets/images/colliseam-gy-learn-solo.webp', alt: "Wireframe: a solo JavaScript lesson" },
          { src: 'assets/images/colliseam-gy-profile-wire.webp', alt: "Wireframe: a profile with a picture, @username and About" },
          { src: 'assets/images/colliseam-wire-hero-01.webp', alt: "Landing hero wireframe: LEARN CREATE EXPLORE in big type" },
          { src: 'assets/images/colliseam-wire-hero-02.webp', alt: "Landing hero wireframe: the three words stacked tighter, with an image box" },
          { src: 'assets/images/colliseam-wire-hero-03.webp', alt: "Landing hero wireframe: LEARN. CREATE. EXPLORE. as a list" },
          { src: 'assets/images/colliseam-wire-hero-04.webp', alt: "Landing hero wireframe: a home for developers, market for recruiters, with an image on the right" },
          { src: 'assets/images/colliseam-wire-hero-05.webp', alt: "Landing hero wireframe: the headline centred over a wide image" },
          { src: 'assets/images/colliseam-wire-hero-06.webp', alt: "Landing hero wireframe: LEARN.CREATE.EXPLORE. on one line" },
          { src: 'assets/images/colliseam-wire-hero-07.webp', alt: "Landing hero wireframe: the three words beside a tilted image" },
          { src: 'assets/images/colliseam-wire-hero-08.webp', alt: "Landing hero wireframe: a small headline in the corner, image on the right" },
          { src: 'assets/images/colliseam-wire-hero-09.webp', alt: "Landing hero wireframe: the three words in big type with a short line below" },
          { src: 'assets/images/colliseam-wire-hero-10.webp', alt: "Landing hero wireframe: the headline beside an empty screen" },
          { src: 'assets/images/colliseam-wire-hero-11.webp', alt: "Landing hero wireframe: the headline beside a grid of images" },
          { src: 'assets/images/colliseam-wire-hero-12.webp', alt: "Landing hero wireframe: the headline beside one tall image" },
          { src: 'assets/images/colliseam-wire-hero-13.webp', alt: "Landing hero wireframe: the headline with a tall image on the right" },
          { src: 'assets/images/colliseam-wire-hero-14.webp', alt: "Landing hero wireframe: A HOME FOR DEVELOPERS, MARKET FOR RECRUITERS in capitals" },
          { src: 'assets/images/colliseam-wire-hero-15.webp', alt: "Learn section wireframe: Solo Learn, Dynamic Courses and Collaboration along a line" },
          { src: 'assets/images/colliseam-wire-hero-16.webp', alt: "Learn section wireframe: the same three ideas, rearranged" }
        ] },
      decisions: { text: [
          "A design system the team could follow. At first the developers didn't have the exact padding and margins, so they had to eye each component, and the screens didn't match my designs. Setting the details of every component gave them something clear to work from.",
          "One set of parts for the whole app. One logo in a few colors, a style guide and an icon set, and pieces used all over the app: member menus that change with your role, project cards, notification cards, sticky notes and the post composer."
        ], images: [
          { src: 'assets/images/colliseam-logo-blue.webp', alt: "The logo mark in blue and white on black" },
          { src: 'assets/images/colliseam-style-guide.webp', alt: "The style guide: colors, type, buttons and inputs" },
          { src: 'assets/images/colliseam-icons.webp', alt: "The icon set" },
          { src: 'assets/images/colliseam-logo-white.webp', alt: "The logo mark in white on black" },
          { src: 'assets/images/colliseam-logo-peach.webp', alt: "The logo mark on peach" },
          { src: 'assets/images/colliseam-logo-red.webp', alt: "The logo mark on red" },
          { src: 'assets/images/colliseam-logo-banner.webp', alt: "The logo mark on a wide dark banner" },
          { src: 'assets/images/colliseam-member-menu-owner.webp', alt: "A member menu with every action: profile, edit username and name, message, promote to admin or mod, follow, kick, report and ban" },
          { src: 'assets/images/colliseam-member-menu-admin.webp', alt: "A member menu that can promote to mod but not to admin" },
          { src: 'assets/images/colliseam-member-menu-mod.webp', alt: "Another version of the full member menu" },
          { src: 'assets/images/colliseam-member-menu-member.webp', alt: "A member menu without promotions: message, follow, kick, report and ban" },
          { src: 'assets/images/colliseam-member-menu-self.webp', alt: "The shortest member menu: profile, edit your name, message, follow and report" },
          { src: 'assets/images/colliseam-quickfind-menu.webp', alt: "The QuickFind options: Search Project, View your Projects, Add a Project and Help" },
          { src: 'assets/images/colliseam-project-card.webp', alt: "A project card: name, description, tags, counts and a Join button" },
          { src: 'assets/images/colliseam-project-cards.webp', alt: "Project cards with a screenshot, owner, status and tags" },
          { src: 'assets/images/colliseam-notification-cards.webp', alt: "Notification cards for completed projects" },
          { src: 'assets/images/colliseam-composer-states.webp', alt: "The post composer in its states" },
          { src: 'assets/images/colliseam-sticky-note-states.webp', alt: "Sticky notes in every color, with their menus for edit, color, pin and delete" },
          { src: 'assets/images/colliseam-sticky-note-add.webp', alt: "A single sticky note: For Task Reminders" }
        ] },
      // FINAL DESIGN: the app today. The core of the app comes first, so it sits in the middle of the playground and
      // leads the strip; signing in, signing up and setup come last, on the outskirts.
      design:    { text: [
          "The team ended with a basic working version. In 2026 I revamped the whole app, the UI and how it works, around one design system for every button, input and icon.",
          "You sign up, tell it what you do and how much time you have, and it shows you teams that need you. Home puts what needs you first: join requests, late tasks and each project's next task.",
          "Each project gets a workspace with chat, announcements, discussions, a task board, sticky notes and a calendar, with members listed by role. When a project is finished, the team vouches for each other, and it shows on their profiles.",
          "Every page works on a phone too, with a tab bar at the bottom."
        ], images: [
          { src: 'assets/images/colliseam-live-workspace.webp', alt: "A project's workspace: how much is done, what's open, due this week or late, your tasks, and members by role" },
          { src: 'assets/images/colliseam-live-project-page.webp', alt: "A project's page before you join: who's on the team, what it's looking for, and Ask to join" },
          { src: 'assets/images/colliseam-live-home.webp', alt: "Home: what needs you, your projects with your next task, the calendar and people to build with" },
          { src: 'assets/images/colliseam-live-tasks.webp', alt: "The task board: To Do and In Progress, with priority, due date and who it's for" },
          { src: 'assets/images/colliseam-live-messages.webp', alt: "Messages: who's active, conversations and a chat" },
          { src: 'assets/images/colliseam-live-discover.webp', alt: "Explore projects: filters by topic, role and time, and a project preview" },
          { src: 'assets/images/colliseam-live-community.webp', alt: "Community: posts by For You, Following and Explore, with trending tags" },
          { src: 'assets/images/colliseam-live-profile.webp', alt: "Your profile: role, bio, posts, projects, stats and skills" },
          { src: 'assets/images/colliseam-live-sticky-notes.webp', alt: "Sticky notes: the team's moodboard" },
          { src: 'assets/images/colliseam-live-channel.webp', alt: "A project's chat channel" },
          { src: 'assets/images/colliseam-live-calendar.webp', alt: "The project calendar: every task with a due date" },
          { src: 'assets/images/colliseam-live-discussion.webp', alt: "A design discussion with replies" },
          { src: 'assets/images/colliseam-live-requests.webp', alt: "Requests to join: each person's answers, with Accept and Decline" },
          { src: 'assets/images/colliseam-live-finished-project.webp', alt: "A finished project, with a card to vouch for the people you built it with" },
          { src: 'assets/images/colliseam-live-notifications.webp', alt: "Notifications: follows, likes, replies, join requests and tasks" },
          { src: 'assets/images/colliseam-live-post.webp', alt: "A post asking for feedback, with pictures and replies" },
          { src: 'assets/images/colliseam-live-search.webp', alt: "Search for React: tags, people, projects and posts" },
          { src: 'assets/images/colliseam-live-people.webp', alt: "Explore people: who's open to projects, by role, skill and time" },
          { src: 'assets/images/colliseam-live-announcements.webp', alt: "Announcements for the whole team" },
          { src: 'assets/images/colliseam-live-project-settings.webp', alt: "Project settings: pictures, name and about, members, roles and requests" },
          { src: 'assets/images/colliseam-live-phone-home.webp', alt: "Home on a phone, with the tab bar at the bottom" },
          { src: 'assets/images/colliseam-live-phone-workspace.webp', alt: "A project's workspace on a phone" },
          { src: 'assets/images/colliseam-live-phone-project.webp', alt: "A project's page on a phone" },
          { src: 'assets/images/colliseam-live-phone-messages.webp', alt: "Messages on a phone" },
          { src: 'assets/images/colliseam-live-phone-profile.webp', alt: "A profile on a phone" },
          { src: 'assets/images/colliseam-live-settings.webp', alt: "Settings: your pictures, name, role, focus and bio" },
          { src: 'assets/images/colliseam-live-setup-4.webp', alt: "Step 4: teams looking for people, the ones that need what you do first" },
          { src: 'assets/images/colliseam-live-setup-2.webp', alt: "Step 2: what you do, your specialty and how long you've done it" },
          { src: 'assets/images/colliseam-live-setup-3.webp', alt: "Step 3: start a project, join a team, or both, and the time you can give" },
          { src: 'assets/images/colliseam-live-setup-5.webp', alt: "Step 5: what you're good at, with suggestions for your role" },
          { src: 'assets/images/colliseam-live-setup-1.webp', alt: "Profile setup, step 1: your picture, name and username" },
          { src: 'assets/images/colliseam-live-check-email.webp', alt: "Check your email, with a button that opens your inbox" },
          { src: 'assets/images/colliseam-live-sign-up.webp', alt: "Create your account, with the password rules checked as you type" },
          { src: 'assets/images/colliseam-live-sign-in.webp', alt: "Sign in: email and password, or Google and GitHub, beside a blue gradient" }
        ] },
      learned:   { text: [
          "Finding the developers was only the start. If I don't give clear instructions for each component, nobody can match what I drew. That's how I learned to make an actual design system.",
          "This was my first time designing the unfun part: settings, dashboards, all the screens behind the landing page. I had to think about how each one works, because a single button can have a lot of different functions.",
          "Everyone was working for free, so a big part of leading was encouraging people. And marketing is really hard. Getting people to actually use what you made is a whole other job."
        ], images: [] }
    }
  },
  { title: "MINDSET2LEARN", role: "Client website", year: "2026", url: "https://mindset2learn.com", desc: "A live site for an in-home K-12 tutoring company. A warm cream and orange palette with a serif accent in the headline, clear paths for each stage of school, and a free assessment form that turns visits into bookings.", tags: ["Figma", "Client", "Education"], cover: 'assets/images/project-mindset2learn.webp', video: 'assets/videos/m2l-landing.webm', styleGuide: {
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
          "Mindset2Learn is an in-home tutoring company serving K–12 and college students in Northern Virginia, Maryland, and DC. I redesigned their website from scratch as the company's Executive Assistant.",
          "I was the only designer. I designed it in Figma and handled the launch, including moving the domain over through Cloudflare. I started in October 2026 and the new site went live on mindset2learn.com on November 11, 2026."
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
          "I started by listing what parents need to know before they reach out: who the tutors are, what ages and subjects are covered, and how to get started. Then I designed each page in Figma around those answers.",
          "To launch, I got admin access to the company's Cloudflare account and pointed the domain to GitHub Pages, leaving the email records untouched so nobody's email broke. After launch I set up Google Search Console, submitted a sitemap, and updated the Google Business Profile so search results pointed to the new site."
        ],
        images: [
          { src: 'assets/images/m2l-figma-home.webp', alt: "The full homepage design in Figma" },
          { src: 'assets/images/m2l-figma-how-it-works.webp', alt: "The How It Works page in Figma, with a dashed path linking the three steps" },
          { src: 'assets/images/m2l-figma-tutoring.webp', alt: "The Tutoring page and the Building strong foundations page for grades Pre-K to 5 in Figma" },
          { src: 'assets/images/m2l-figma-careers.webp', alt: "The Careers page and the Part-Time Tutor application in Figma" },
          { src: 'assets/images/m2l-figma-about.webp', alt: "The About Us page in Figma" },
          { src: 'assets/images/m2l-google-sitelinks.webp', alt: "Google's result for Mindset2Learn Tutoring, with sitelinks for Tutoring, About Us, Book a Free Assessment, College Tutoring, and Learning Support" }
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
          "The final site has 14 pages: Home; Tutoring, with a page for each stage of school (Pre-K to 5, 6 to 8, 9 to 12, and college) plus Learning Support, SOL Prep, and Foreign Languages; How It Works; About Us; a booking page; and Careers, with a tutor application. It uses real photos of tutors working with students, and every page has a \"Get Started\" button that leads to the free assessment form. The Careers page also collects tutor applications, which helps with hiring.",
          "The company now owns and controls its own site, so updates no longer have to go through an agency.",
          "The owner and the leadership team loved it, and it's in real use: tutors find the job on the Careers page and apply through it."
        ],
        // Every page of the live site, whole, as of December 2026: desktop in the menu's order, then the phone layout
        images: [
          { src: 'assets/images/m2l-page-home.webp', alt: "The whole homepage on desktop: the hero, support for every stage of school, SOL prep, the approach, testimonials, questions, and the free assessment form" },
          { src: 'assets/images/m2l-page-tutoring.webp', alt: "The Tutoring page: every subject in an open-and-close list, the stages of school, SOL prep, and a Get Started call to action" },
          { src: 'assets/images/m2l-page-grades-k5.webp', alt: "The grades Pre-K to 5 page, Building strong foundations: common struggles, a box of skills to grab and toss, how we teach, and links to the other levels" },
          { src: 'assets/images/m2l-page-grades-6-8.webp', alt: "The grades 6 to 8 page, Keeping up as school gets harder, laid out like the other grade pages" },
          { src: 'assets/images/m2l-page-grades-9-12.webp', alt: "The grades 9 to 12 page, Getting ready for what comes next, laid out like the other grade pages" },
          { src: 'assets/images/m2l-page-college.webp', alt: "The college page, Staying on track in college, laid out like the grade pages" },
          { src: 'assets/images/m2l-page-learning-support.webp', alt: "The Learning Support page, Support for how your child learns, for students with ADHD, dyslexia, and other learning differences" },
          { src: 'assets/images/m2l-page-sol-prep.webp', alt: "The SOL Prep page, Walk into SOL season ready: why SOLs feel so stressful, the skills covered, and how the prep starts early" },
          { src: 'assets/images/m2l-page-foreign-languages.webp', alt: "The Foreign Languages page, Speaking a new language with confidence: common struggles, vocabulary, grammar and conversation, and practice that sticks" },
          { src: 'assets/images/m2l-page-how-it-works.webp', alt: "The How It Works page, From first call to real progress: pre-screening, a plan built for your child, sessions and progress, where lessons happen, and questions" },
          { src: 'assets/images/m2l-page-about.webp', alt: "The About Us page: the mission in large type, the founder, what sets the company apart, and the team behind every session" },
          { src: 'assets/images/m2l-page-book.webp', alt: "The booking page: the free assessment form, Ready to see what your child can do?" },
          { src: 'assets/images/m2l-page-careers.webp', alt: "The Careers page, Find your place on our team, with the part-time tutor opening" },
          { src: 'assets/images/m2l-page-apply-tutor.webp', alt: "The Part-Time Tutor application: the role, what we look for, and the form with subjects, availability, and a resume upload" },
          { src: 'assets/images/m2l-phone-home.webp', alt: "The whole homepage on a phone, every section stacked in one column" },
          { src: 'assets/images/m2l-phone-tutoring.webp', alt: "The Tutoring page on a phone" },
          { src: 'assets/images/m2l-phone-grades-k5.webp', alt: "The grades Pre-K to 5 page on a phone, with the box of skills" },
          { src: 'assets/images/m2l-phone-how-it-works.webp', alt: "The How It Works page on a phone" },
          { src: 'assets/images/m2l-phone-about.webp', alt: "The About Us page on a phone" },
          { src: 'assets/images/m2l-phone-book.webp', alt: "The free assessment form on a phone" }
        ]
      },
      learned: {
        text: [
          "The new site is live, and Google now shows it with sitelinks for Tutoring, About Us, Book a Free Assessment, College Tutoring, and Learning Support, so parents searching for the company land on the right page.",
          "Owning the launch end to end taught me that going live is only half the job. Getting Google to index the new pages and drop the old ones was its own project: Search Console, a sitemap, and an updated Business Profile.",
          "Next time, I'll archive the old site before switching the domain. A full backup keeps a record of where the project started and makes the before and after easy to show."
        ],
        images: []
      }
    }
  },
  { title: "LUMNOS", role: "Lead Designer", year: "2024–2026", url: "https://epiclegionstudio.github.io/Lumnos/", desc: "A creative studio site built around light: a 3D studio room you look into, a gold glow that follows the cursor, and a star that turns as you scroll past the services.", tags: ["Figma", "Studio", "Typography"], cover: 'assets/images/project-lumnos.webp', video: 'assets/videos/lm-landing.webm',
    styleGuide: {
      fonts: [
        { name: "Montserrat", use: "Wordmarks and headings", weights: "500 to 800", sample: "LUMNOS", sampleWeight: 800, google: "Montserrat:wght@500;600;800" },
        { name: "Inter", use: "Body text and labels", weights: "500 and 600", sample: "Creative, modern, and impactful design.", sampleWeight: 500, google: "Inter:wght@500;600" },
        { name: "Libre Baskerville", italic: true, fallback: "Georgia, serif", use: "The gold accent word", sample: "Design it.", google: "Libre+Baskerville:ital@1" }
      ],
      colors: [
        { name: "Gold", hex: "#E5B026" }, { name: "Off-white", hex: "#F3F1EA" }, { name: "Black", hex: "#151515" }
      ]
    },
    caseStudy: {
      // OVERVIEW and FINAL DESIGN: the live 2026 redesign. PROBLEM: the old design, as it stood in March 2025 before the redesign.
      overview:  { text: [
          "Lumnos is the website for a creative studio, built around the idea of light: the studio's work, services, and team, all in one place.",
          "I started it with friends in 2024 as a project for fun, as Lead Designer. A friend handled development; the design, from the first concepts to the final site, was all mine. After a two-year break, I came back in 2026 and redesigned the whole site."
        ], images: [
          { src: 'assets/images/lm-final-home-hero.webp', alt: "The redesigned home page: a 3D studio room at night in a rounded frame, with LUMNOS in huge off-white capitals and Dream Big. We'll Design it. below" }
        ] },
      problem:   { text: [
          "In 2024, none of us knew how to make 3D. I bought a pack of 3D shapes online, licensed for commercial use. It came with Blender and Figma files, but the shapes were red, not the color I wanted, and without 3D skills we couldn't change them.",
          "The first version went live, but only as a side project, not a real studio site. With 3D that clashed with the rest of the design, it never felt finished, and we put it down for two years."
        ], images: [
          { src: 'assets/images/lm-old-hero.webp', alt: "The old home page: a dark rounded panel with a 3D ring, LUMNOS in large white type below it, and Dream Big. We'll Design it. in the corner" },
          { src: 'assets/images/lm-old-statement.webp', alt: "The old statement: DESIGN ISN'T JUST ABOUT LOOKS, IT'S ABOUT CREATING EXPERIENCES THAT RESONATE AND RESULTS THAT MATTER in white capitals on black" },
          { src: 'assets/images/lm-old-services-intro.webp', alt: "The old services intro: CRAFTING BOLD DIGITAL EXPERIENCES in gold capitals, with a short paragraph on the right" },
          { src: 'assets/images/lm-old-services-list.webp', alt: "The old services list: 01 Web Design & Development, 02 Branding & Identity, 03 UX/UI Design, with a 3D star beside them" },
          { src: 'assets/images/lm-old-works-1.webp', alt: "The old RECENT WORKS section: the title in gold capitals above cream cards for the Genretrade and Nexus projects" },
          { src: 'assets/images/lm-old-closing.webp', alt: "The old closing section: DESIGNING BRILLIANCE, ILLUMINATING BRANDS in gold beside a 3D diamond, with a paragraph about the team" },
          { src: 'assets/images/lm-old-footer.webp', alt: "The old footer: LET'S ILLUMINATE YOUR IDEAS above contact and social links, and LET'S TALK in huge black type on cream" }
        ] },
      // PROCESS: concepts explored for the redesign, furthest from the final design first, then the first full
      // Figma design (lm-v1-*: home page section by section, the Work and About pages, the phone layout).
      process:   { text: [
          "Two years later, real 3D on a website was finally within reach, so I reopened the project. I started with a few mock-ups. The typefaces weren't right yet, but the footer was already set, and it barely changed in the final site.",
          "From there I went section by section: making the 3D shapes my own, updating the typefaces, and fully redesigning the sections that no longer matched how I design now."
        ], images: [
          { src: 'assets/images/lm-concept-serif-page.webp', alt: "A full-page concept: LUMNOS in a large serif, a strip of project thumbnails, the studio statement, OUR SERVICES and RECENT WORKS lists, and LET'S TALK in a huge serif footer" },
          { src: 'assets/images/lm-concept-serif-hero.webp', alt: "A concept home page: LUMNOS in a huge white serif across the top, with ABOUT, WORK and CONTACT below it and three project screenshots in a row" },
          { src: 'assets/images/lm-concept-grid.webp', alt: "A concept home page on a thin line grid: LUMNOS in bold sans capitals at the bottom left with a short intro above it, and Dream Big. We'll Design It. in white and gold on the right" },
          { src: 'assets/images/lm-concept-gallery.webp', alt: "A concept close to the final design: LUMNOS in bold sans capitals, Dream Big. We'll Design it. on the right, and a row of project screenshots with the centre one, Indesign, enlarged" },
          { src: 'assets/images/lm-v1-home-hero.webp', alt: "The first full design's home page: LUMNOS in huge bold capitals on a thin line grid, a short intro above it, and Dream Big. We'll Design It. in white and gold on the right" },
          { src: 'assets/images/lm-v1-home-statement.webp', alt: "The studio statement, DESIGN ISN'T JUST ABOUT LOOKS, IT'S ABOUT CREATING EXPERIENCES THAT RESONATE, lighting up word by word as the page scrolls, ending on TOGETHER in italic serif" },
          { src: 'assets/images/lm-v1-home-services.webp', alt: "The services section: CRAFTING BOLD DIGITAL EXPERIENCES in gold capitals, then Web Design & Development, Branding & Identity and UX/UI Design, each numbered in gold italic serif" },
          { src: 'assets/images/lm-v1-home-works.webp', alt: "RECENT WORKS in huge gold capitals above a scattered gallery of project cards for GenreTrade, Nexus and Indesign, ending in a MORE WORK link" },
          { src: 'assets/images/lm-v1-home-closing.webp', alt: "The closing section: DESIGNING BRILLIANCE, ILLUMINATING BRANDS in gold capitals beside a black 3D diamond, a paragraph about the team and a LEARN MORE link" },
          { src: 'assets/images/lm-v1-home-footer.webp', alt: "The footer on off-white: LET'S ILLUMINATE YOUR IDEAS beside contact and social links, and LET'S TALK in huge black capitals" },
          { src: 'assets/images/lm-v1-work.webp', alt: "The Work page: WORK in huge capitals, Explore how we've illuminated the digital presence of businesses worldwide on the right, and a list of projects with a preview of the one under the cursor, GenreTrade" },
          { src: 'assets/images/lm-v1-about-top.webp', alt: "The About page: ABOUT in huge capitals, a line on the team with experiences in gold italic serif, the mission statement, and a black 3D flower" },
          { src: 'assets/images/lm-v1-about-team.webp', alt: "THE MINDS BEHIND THE MAGIC in gold capitals, with black and white photos of the team, Shining Yu, Lead Designer, Graeme E. Smith, Project Manager, and Jesse Sissala, Developer, around TOGETHER, WE COMBINE CREATIVITY, STRATEGY, AND INNOVATION" },
          { src: 'assets/images/lm-v1-mobile-hero.webp', alt: "The home page on a phone: a MENU button, a 3D ring in a dark panel, LUMNOS in large capitals, Dream Big. We'll Design It. and the intro" },
          { src: 'assets/images/lm-v1-mobile-services.webp', alt: "The phone layout of the statement and the services list, stacked in one column" },
          { src: 'assets/images/lm-v1-mobile-end.webp', alt: "The phone layout of the closing section with the 3D diamond, then the off-white footer with LET'S TALK" },
          { src: 'assets/images/lm-v1-mobile-menu.webp', alt: "The phone menu: HOME, ABOUT, WORK and CONTACTS in large capitals, with round gold Behance, Discord and X buttons at the bottom" }
        ] },
      decisions: { text: [
          "Gold for light. Lumnos comes from luminous, so a single gold accent does the glowing against black and off-white.",
          "A window into the studio. The hero went from a single shape to a 3D room you look into, lit by a desk lamp, so the first thing visitors see is the studio itself.",
          "Shapes that move. Now that the 3D is real, a gold star turns as you scroll through the services and points to each one in turn.",
          "Videos instead of screenshots. Each project in Recent Works plays a recording of its site being scrolled, so the work feels alive instead of static."
        ], images: [
          { src: 'assets/images/lm-final-home-services.webp', alt: "The services section: half of a gold-edged 3D star pointing to 01 UI / UX Design, with a 01 / 05 counter" },
          { src: 'assets/images/lm-final-home-works.webp', alt: "RECENT WORKS in huge gold capitals above cream cards for Mindset2Learn and Loren Pierce, each playing a recording of its site" }
        ] },
      // FINAL DESIGN: the live site, December 2026: the home page section by section, About, Work and Contact, then a big screen, a tablet and a phone
      design:    { text: [
          "The live site has four pages: Home, About, Work, and Contact. The home page opens on the 3D studio, then a statement you light up with a gold glow that follows your cursor (on phones, the words light up as you scroll), the five services around the turning star, Recent Works, and a closing section with a 3D diamond.",
          "Every page ends on the same footer, Let's illuminate your ideas and LET'S TALK, revealed as the last section's corners round off."
        ], images: [
          { src: 'assets/images/lm-final-home-hero.webp', alt: "The live home page: a 3D studio room at night in a rounded frame, lit by a desk lamp and a spotlight on a poster that reads YOUR BRAND, IN THE LIGHT, with LUMNOS in huge off-white capitals and Dream Big. We'll Design it. below" },
          { src: 'assets/images/lm-final-home-statement.webp', alt: "The studio statement in faint capitals on black, with the gold cursor grown into a disc that lights up the words under it" },
          { src: 'assets/images/lm-final-home-services.webp', alt: "Crafting bold digital experiences: half of a gold-edged 3D star on the left, a gold line pointing to 01 UI / UX Design with its tags, and a 01 / 05 counter" },
          { src: 'assets/images/lm-final-home-motion.webp', alt: "The services section further down: the star has turned and points to 03 3D & Motion, with Web Development coming up next" },
          { src: 'assets/images/lm-final-home-works.webp', alt: "RECENT WORKS in huge gold capitals above cream cards for Mindset2Learn and Loren Pierce, each playing a recording of its site" },
          { src: 'assets/images/lm-final-home-works-modpacks.webp', alt: "RECENT WORKS sliding sideways as the page scrolls, now showing the Mark's Modpacks card" },
          { src: 'assets/images/lm-final-home-closing.webp', alt: "The closing section: Designing brilliance, illuminating brands. with brands in gold italic serif, a black 3D diamond with gold edges, and a paragraph about the team" },
          { src: 'assets/images/lm-final-home-footer.webp', alt: "The footer revealed on off-white: Let's illuminate your ideas beside contacts and socials, and LET'S TALK in huge black capitals" },
          { src: 'assets/images/lm-final-about-top.webp', alt: "The About page: ABOUT in huge capitals, A studio of designers and developers who believe every brand deserves its spotlight, and the start of the manifesto" },
          { src: 'assets/images/lm-final-about-manifesto.webp', alt: "The manifesto in large capitals: WE'D RATHER MAKE ONE THING brilliant THAN TEN THINGS FINE. EVERY BRAND HAS A light OF ITS OWN. WE FIND IT." },
          { src: 'assets/images/lm-final-about-team.webp', alt: "The team: black and white photos drifting past as the page scrolls, Shining Yu, Lead Designer, on the left, around Four people, one studio: creativity, strategy and code, working as one to make brands shine." },
          { src: 'assets/images/lm-final-about-process.webp', alt: "How we work: four steps in a row, Listen, Shape, Build and Launch, each with a short line" },
          { src: 'assets/images/lm-final-work.webp', alt: "The Work page: WORK in huge capitals and a list of projects, with a preview of the selected one, Colliseam" },
          { src: 'assets/images/lm-final-contact.webp', alt: "The Contact page: CONTACT in huge capitals and a brief written as a sentence to fill in, Hi, I'm your name from company, with tags for the help needed and the budget" },
          { src: 'assets/images/lm-final-big-hero.webp', alt: "The home page on a big screen: the 3D studio room stretched wide, with LUMNOS and Dream Big. We'll Design it. below" },
          { src: 'assets/images/lm-final-big-works.webp', alt: "RECENT WORKS on a big screen, with the cards and their recordings scaled up to fill the width" },
          { src: 'assets/images/lm-final-big-work.webp', alt: "The Work page on a big screen: the project list and the larger preview of Colliseam" },
          { src: 'assets/images/lm-final-big-contact.webp', alt: "The Contact page on a big screen: the brief to fill in, scaled up" },
          { src: 'assets/images/lm-final-tablet-hero.webp', alt: "The home page on a tablet: the 3D studio room in a tall frame, LUMNOS, the tagline and the intro" },
          { src: 'assets/images/lm-final-tablet-services.webp', alt: "The services on a tablet: the gold star at the left edge pointing to 03 3D & Motion" },
          { src: 'assets/images/lm-final-tablet-works.webp', alt: "RECENT WORKS on a tablet: the title, then one card per row, starting with Mindset2Learn" },
          { src: 'assets/images/lm-final-tablet-work.webp', alt: "The Work page on a tablet: each project's name above its cover, Colliseam and Mindset2Learn first" },
          { src: 'assets/images/lm-final-tablet-contact.webp', alt: "The Contact page on a tablet: the brief to fill in" },
          { src: 'assets/images/lm-final-phone-hero.webp', alt: "The home page on a phone: the 3D studio room in a tall rounded frame, LUMNOS, Dream Big. We'll Design it. and the intro" },
          { src: 'assets/images/lm-final-phone-statement.webp', alt: "The statement on a phone, where there is no cursor: the words light up one by one as the page scrolls" },
          { src: 'assets/images/lm-final-phone-services.webp', alt: "The services on a phone: the gold 3D star at the left edge and 01 UI / UX Design beside it" },
          { src: 'assets/images/lm-final-phone-works.webp', alt: "RECENT WORKS on a phone, with one card per row, starting with Mindset2Learn" },
          { src: 'assets/images/lm-final-phone-works-more.webp', alt: "Further down RECENT WORKS on a phone: the Loren Pierce and Mark's Modpacks cards on alternating sides, each playing a recording of its site" },
          { src: 'assets/images/lm-final-phone-closing.webp', alt: "The closing section on a phone, with the 3D diamond" },
          { src: 'assets/images/lm-final-phone-footer.webp', alt: "The footer on a phone: Let's illuminate your ideas, contacts and socials, and LET'S TALK" },
          { src: 'assets/images/lm-final-phone-about.webp', alt: "The About page on a phone: ABOUT and the manifesto, stacked" },
          { src: 'assets/images/lm-final-phone-work.webp', alt: "The Work page on a phone: WORK, then each project's name above its cover, starting with Colliseam and Mindset2Learn" },
          { src: 'assets/images/lm-final-phone-contact.webp', alt: "The Contact page on a phone: the brief to fill in, with the tags wrapping onto more lines" }
        ] },
      learned:   { text: [
          "New tools changed what I can design. 3D shapes, and even whole 3D rooms, were out of reach in 2024. Now I can bring them to life, so ideas don't have to stay in the drawer.",
          "It was also my first time putting live recordings of my other websites into a portfolio, and I pushed past safe choices, like the star that turns as you scroll.",
          "Next time, I'll make sure I can change every piece of a design myself, so one asset I can't edit never holds the whole project back."
        ], images: [] }
    }
  },
  { title: "LOREN PIERCE", role: "Designer", year: "2024–2026", url: "https://shiny0907.github.io/Photography-Website/", desc: "A portfolio for a travel and street photographer. Oversized editorial type, a strict black and white grid, and plenty of room for the photos to breathe.", tags: ["Figma", "Editorial", "Photography"], cover: 'assets/images/project-loren-pierce.webp', video: 'assets/videos/lp-landing.webm',
    styleGuide: {
      fonts: [
        { name: "Bricolage Grotesque", use: "The name and headings", weights: "600 and 800", sample: "LOREN PIERCE*", sampleWeight: 800, sampleWidth: "80%", google: "Bricolage+Grotesque:opsz,wdth,wght@12..96,75..100,600..800" },
        { name: "Inter", use: "Body text", weights: "400 and 500", sample: "Every frame is built on light, structure and patience.", sampleWeight: 400, google: "Inter:wght@400;500" }
      ],
      colors: [
        { name: "Ink", hex: "#111111" }, { name: "White", hex: "#FFFFFF" }, { name: "Gray", hex: "#737373" }
      ]
    },
    caseStudy: {
      overview:  { text: [
          "Loren Pierce is a portfolio for my best friend Loren, a new travel and street photographer. It shows his photos from Prague, Berlin, New York, Japan and the Philippines across three pages: Home, Work and Services.",
          "It started from a photography design I made two years earlier. When Loren came back from his trips with a camera full of photos, it was the perfect fit."
        ], images: [
          { src: 'assets/images/lp-final-home-hero.webp', alt: "The home page: LOREN PIERCE* in huge black condensed type across the top, a photo of Prague Castle above the river, and a short intro about the photographer" }
        ] },
      // PROBLEM: the original Figma design from two years earlier, whole and then section by section
      problem:   { text: [
          "Loren had photos from his trips, but nowhere to show them.",
          "I had the other half: this photography design, sitting in my Figma files for two years. A Figma file can't show how a page scrolls or how a photo opens, and recruiters want to click through a real website."
        ], images: [
          { src: 'assets/images/lp-v1-home.webp', alt: "The original Figma design of the whole home page, two years earlier, in black and white: a huge condensed name with an asterisk, then My Expertise, My Process, My Featured Work and a black footer" },
          { src: 'assets/images/lp-v1-hero.webp', alt: "The original hero: JOE MCDAVID* in huge black condensed type, a misty forest in the snow, and a short intro beside an arrow" },
          { src: 'assets/images/lp-v1-expertise.webp', alt: "My Expertise on a black panel: a headline with some words in white and some in gray, Nature, Sports and Travel on the right, and a row of photos of the Oregon coast and a sheep in a field" },
          { src: 'assets/images/lp-v1-process.webp', alt: "My Process: Refining Beauty in Every Detail, three steps, Capture, Refine and Deliver, and a wide photo of Sawnee Mountain with a My Services button" },
          { src: 'assets/images/lp-v1-featured.webp', alt: "My Featured Work: Through the lens of adventure and human connection, Japan, Oregon and Ireland listed beside photos of an Osaka street and Osaka Castle, and a View Full Portfolio button" },
          { src: 'assets/images/lp-v1-footer.webp', alt: "The original footer on black: Let's Work and an email address, the page and social links, a striped asterisk, and the name running across the bottom" }
        ] },
      // PROCESS: the first sketch of the Work page, then two earlier ideas for a Services page section
      process:   { text: [
          "The home page barely changed from that original design. I designed it in one pass and it still felt right, so I kept the layout and rewrote each section around Loren: what he shoots, how he works and where he's been.",
          "The Work and Services pages were new. I'd had the Work page in my head for a long time, so I sketched it first: rows of photos hanging from one straight edge. For Services, I tried two layouts before landing on one that keeps one service in focus at a time."
        ], images: [
          { src: 'assets/images/lp-sketch-work.webp', alt: "A first sketch of the Work page: two rows of photo frames, some tall and some wide, hanging at different heights from one straight top edge, each row with a short line for its title" },
          { src: 'assets/images/lp-idea-service-photo-left.webp', alt: "An earlier idea for a service: 01 TRAVEL & LOCATION in huge condensed capitals, a large photo of Prague Castle on the left, and on the right Quote on request, a short description, a What's included list and a Get in Touch for a Quote button" },
          { src: 'assets/images/lp-idea-service-list.webp', alt: "Another earlier idea: the four services stacked in a list on the left with TRAVEL & LOCATION picked out in black and the others in gray, and its details, a 01 / 04 counter, the button and the Prague photo on the right" }
        ] },
      decisions: { text: [
          "A huge name. The site is about Loren, so his name runs across the top in big condensed type: bold, modern and impossible to miss.",
          "Black and white only. The design stays minimal and clean, so the photos bring all the color.",
          "Rows that slide. On the Work page, each place is a row of photos that slides sideways as you scroll, something newer and more fun than a plain grid.",
          "A smooth zoom. Clicking a photo zooms into its row instead of jumping to a new page, so browsing never breaks the flow.",
          "An asterisk as a signature. It follows the name and shows up across the site, down to the loading screen, giving the clean design a touch of its own."
        ], images: [
          { src: 'assets/images/lp-final-work-rows.webp', alt: "The NEW YORK row on the Work page, sliding sideways as you scroll, with JAPAN coming up below" },
          { src: 'assets/images/lp-final-work-focus.webp', alt: "A photo of Tyn Church clicked open on the Work page: the camera zooms into its row, the photos beside it fade, and a strip of thumbnails counts 04 / 15" }
        ] },
      // FINAL DESIGN: the live site, December 2026: Home section by section, Work, Services, then the phone layout
      design:    { text: [
          "The live site has three pages. Home introduces Loren, what he shoots, how he works and five featured places. Work has one row of photos per place, and Services lists what he can shoot for clients, with answers to common questions.",
          "On phones, everything stacks into one column."
        ], images: [
          { src: 'assets/images/lp-final-home-hero.webp', alt: "The home page: LOREN PIERCE* in huge black condensed type across the top, a photo of Prague Castle above the river, and a short intro about the photographer" },
          { src: 'assets/images/lp-final-home-what-i-shoot.webp', alt: "What I Shoot on a black panel: Streets, buildings and the occasional garden, a list of Streets, Architecture and Nature, and a slideshow of street photos opening on Chinatown in Manila" },
          { src: 'assets/images/lp-final-home-how-i-work.webp', alt: "How I Work: Mostly, I just walk, three steps, Walk, Wait and Edit, and a wide photo of the Prague rooftops" },
          { src: 'assets/images/lp-final-home-featured.webp', alt: "Featured Work: Five places so far, with Prague, Berlin, New York, Japan and the Philippines listed beside photos of Tyn Church and Berlin Cathedral that drift past as you scroll" },
          { src: 'assets/images/lp-final-home-featured-japan.webp', alt: "Featured Work further down: Japan picked out in the list, beside Kinkaku-ji and the Shibuya Crossing" },
          { src: 'assets/images/lp-final-home-footer.webp', alt: "The footer on black: Let's Work and the email address, the page and social links, and LOREN PIERCE* running across the bottom" },
          { src: 'assets/images/lp-final-work.webp', alt: "The Work page: one row of photos per place, starting with PRAGUE, 15 photos, at different heights along one straight top edge" },
          { src: 'assets/images/lp-final-work-rows.webp', alt: "The NEW YORK row on the Work page, sliding sideways as you scroll, with JAPAN coming up below" },
          { src: 'assets/images/lp-final-work-focus.webp', alt: "A photo of Tyn Church clicked open on the Work page: the camera zooms into its row, the photos beside it fade, and a strip of thumbnails counts 04 / 15" },
          { src: 'assets/images/lp-final-services.webp', alt: "The Services page: What I Can Shoot for You, a short intro, and the first service, TRAVEL & LOCATION, beside a photo of Prague" },
          { src: 'assets/images/lp-final-services-travel.webp', alt: "TRAVEL & LOCATION in focus, with the other services, Architecture & Spaces, Brand & Editorial and Prints & Licensing, fading below it, and a Get in Touch for a Quote button" },
          { src: 'assets/images/lp-final-services-editorial.webp', alt: "BRAND & EDITORIAL in focus, beside a street photo of a vintage car under a red tent" },
          { src: 'assets/images/lp-final-services-questions.webp', alt: "Good to Know: questions and answers on what a shoot costs, how long the photos take, travel, and how the photos can be used" },
          { src: 'assets/images/lp-final-phone-hero.webp', alt: "The home page on a phone: LOREN PIERCE* across the top, the Prague photo and the intro" },
          { src: 'assets/images/lp-final-phone-what-i-shoot.webp', alt: "What I Shoot on a phone, with the slideshow under the text" },
          { src: 'assets/images/lp-final-phone-how-i-work.webp', alt: "How I Work on a phone, with the steps stacked" },
          { src: 'assets/images/lp-final-phone-featured.webp', alt: "Featured Work on a phone: the list of five places, then the photos one under another" },
          { src: 'assets/images/lp-final-phone-footer.webp', alt: "The footer on a phone" },
          { src: 'assets/images/lp-final-phone-work.webp', alt: "The Work page on a phone: PRAGUE, BERLIN and NEW YORK, each a row of photos" },
          { src: 'assets/images/lp-final-phone-services.webp', alt: "The Services page on a phone: What I Can Shoot for You and TRAVEL & LOCATION" },
          { src: 'assets/images/lp-final-phone-services-editorial.webp', alt: "BRAND & EDITORIAL on a phone, with its photo and the Get in Touch for a Quote button" }
        ] },
      learned:   { text: [
          "This was my first design built around so many photos. The challenge was fitting them all together without the page feeling crowded, which is why the rows, the white space and the black and white frame matter so much.",
          "It also got a design out of my Figma files and onto the web, where people can scroll it, open the photos and see the motion.",
          "Next time, I want to push it further and try something more radical, now that I know the clean version works."
        ], images: [] }
    }
  },
  { title: "FELINE", role: "Designer", year: "2023–2026", url: "https://epiclegionstudio.github.io/Feline/", desc: "A tiny pixel-art planet of cats. Spin the world to find 46 cats where their breeds come from, then click one to meet it: its story, its real coat colors and a fun fact.", tags: ["Personal", "Pixel Art", "3D"], cover: 'assets/images/project-feline.webp', video: 'assets/videos/fe-planet.webm',
    styleGuide: {
      fonts: [
        { name: "Press Start 2P", use: "Titles and headings", sample: "FELINE", fallback: "monospace", google: "Press+Start+2P" },
        { name: "VT323", use: "Body text", sample: "Spin the world to find 46 cats.", fallback: "monospace", google: "VT323" }
      ],
      colors: [
        { name: "Night", hex: "#140B07" }, { name: "Cream", hex: "#FBE9CF" }, { name: "Gold", hex: "#FFCF7A" },
        { name: "Sand", hex: "#C8A888" }, { name: "Brown", hex: "#6B3D22" }, { name: "Red", hex: "#C8402E" }
      ]
    },
    caseStudy: {
      // PROBLEM: the first version, as it stood in October 2023 (cut off above the footer)
      overview:  { text: [
          "Feline is a website for learning about cat breeds, because I really love cats. It's a tiny 3D planet where 46 cats stand where their breeds come from, each with a card about its story, its coat colors and a fun fact.",
          "It's also the project I've redesigned the most: from my very first website in 2023, to a Figma redesign in 2024, to the planet in 2026."
        ], images: [
          { src: 'assets/images/fe-final-planet.webp', alt: "The planet: a pixel-art Earth in space with cat name tags like Maine Coon, Manx and Norwegian Forest Cat, the sun glowing behind, and the Library of 46 cats on the left" }
        ] },
      problem:   { text: [
          "The 2023 version was the first website I ever designed. I didn't know how to design yet. I was testing the waters, and working on it is how I got into design.",
          "It was pink and purple, the pages didn't hold together, and on phones the layout fell apart."
        ], images: [
          { src: 'assets/images/fe-old-index.webp', alt: "The 2023 home page: a pixel-art banner of a cat on a window ledge looking out over a purple night city under a full moon, titled Shiny's Website, above a counter, a dice roll and test forms in plain browser styling" },
          { src: 'assets/images/fe-old-progress.webp', alt: "The 2023 Progress page: Explore My Life, Games, and Cat-tastic Memories, an HTML/CSS tag, and cards for Day 1 to Day 9 of learning web development, still filled with placeholder text" },
          { src: 'assets/images/fe-old-song.webp', alt: "The 2023 About Me page, My Favorite Songs: the lyrics to Wavy Gravy by Okey Dokey in a purple box beside a yellow cover, with page numbers below" },
          { src: 'assets/images/fe-old-phone-index.webp', alt: "The 2023 home page on a phone: the menu links pile up over the banner in large type" },
          { src: 'assets/images/fe-old-phone-progress.webp', alt: "The 2023 Progress page on a phone: the day cards squeezed into narrow columns" },
          { src: 'assets/images/fe-old-phone-song.webp', alt: "The 2023 song page on a phone: the lyrics squeezed into a column a few words wide" }
        ] },
      // PROCESS: the 2024 Figma redesign, a guide to cat breeds: the whole home page, then section by section
      process:   { text: [
          "In 2024 I started meeting developers, and we turned Feline into an ultimate guide to cat breeds, just for fun and practice. This orange design came out of learning to work together.",
          "Then, like most of my projects, it sat for two years. When I came back to build my portfolio, I kept the idea, learning about cat breeds, and redesigned it from scratch as a 3D planet."
        ], images: [
          { src: 'assets/images/fe-v2-home.webp', alt: "The 2024 Figma redesign of the whole Feline home page, a guide to cat breeds in light gray, black and orange, from the hero down to the newsletter footer" },
          { src: 'assets/images/fe-v2-hero.webp', alt: "The hero: WELCOME TO FELINE in heavy black capitals with FELINE in orange, Your Ultimate Guide to Cat Breeds, a Learn More button, and an orange cat asleep in a white arch" },
          { src: 'assets/images/fe-v2-discover.webp', alt: "Discover the World of Cats: a kitten on a scratching post in a tall rounded frame, beside a paragraph about the site and an Explore Database button" },
          { src: 'assets/images/fe-v2-breeds.webp', alt: "A carousel of breeds: a large card with a spotted cat and its name, 4 / 10, a Learn More button, and smaller cards to the sides with Next and Back" },
          { src: 'assets/images/fe-v2-why.webp', alt: "Why Feline?: three gray cards, Comprehensive Information, Expert Contributions and User-Friendly Design, each with an orange icon" },
          { src: 'assets/images/fe-v2-about.webp', alt: "About Us: three overlapping photos of cats and kittens beside the mission, to give reliable information on every cat breed" },
          { src: 'assets/images/fe-v2-newsletter.webp', alt: "Join Our Newsletter: an email field above an orange curve, and a cat in a round orange frame" }
        ] },
      decisions: { text: [
          "A planet to explore. Instead of a list, the breeds live on a world you spin, each standing where it comes from, so learning about a cat starts with where it's from.",
          "Low-poly and pixelated on purpose. I love the look of old video games, with blocky shapes and chunky pixels, and the cats look cute in it: fun, cute and adorable.",
          "Cats you can play with. You can pet each cat and switch between its real coat colors, so learning about breeds feels like playing.",
          "Short and fun to read. Each card keeps it light: a few stats, a short description and a fun fact."
        ], images: [
          { src: 'assets/images/fe-final-planet-asia.webp', alt: "The planet spun round to Asia, with tags for the Siberian, Persian, Birman, Burmese, Singapura and Japanese Bobtail where their breeds come from" },
          { src: 'assets/images/fe-final-cat-pet.webp', alt: "A cream tabby Scottish Fold being petted, its eyes closed in a happy smile, standing on a grassy cliff" }
        ] },
      // FINAL DESIGN: the live site, December 2026, on a laptop: loading, the planet, search, then the cats; then a big screen, a tablet and a phone
      design:    { text: [
          "The live site is one 3D planet. A pixel-art loading screen leads to the world, with a Library of all 46 cats on the left. You drag to spin the planet, scroll to zoom, and each cat stands in the place its breed comes from.",
          "Clicking a cat glides down to it. Its card shows where it's from, how long it lives, its weight, its personality, a description, a fun fact and its sources. You can pick its real coat colors and pet it.",
          "On phones and tablets, the planet fills the top of the screen, and the Library or the cat's card sits in a panel below it."
        ], images: [
          { src: 'assets/images/fe-final-loading.webp', alt: "The loading screen: a small pixel-art Earth with cat faces on it, above a red loading bar at 69% on warm sand" },
          { src: 'assets/images/fe-final-planet.webp', alt: "The planet: a pixel-art Earth in space with the Americas, Europe and Africa, cat name tags like Maine Coon, Manx and Norwegian Forest Cat, the sun glowing behind, and the Library of 46 cats on the left" },
          { src: 'assets/images/fe-final-planet-asia.webp', alt: "The planet spun round to Asia, with tags for the Siberian, Persian, Birman, Burmese, Singapura and Japanese Bobtail" },
          { src: 'assets/images/fe-final-planet-close.webp', alt: "Zoomed in on Asia: forests, deserts and snowy mountains in low-poly pixel art, with the cats standing where their breeds come from" },
          { src: 'assets/images/fe-final-search.webp', alt: "The Library search: rex typed in, leaving Cornish Rex, Devon Rex and Selkirk Rex" },
          { src: 'assets/images/fe-final-cat-maine-coon.webp', alt: "A Maine Coon standing in a pine forest under the moon, with its card: origin, lifespan, weight, Gentle, Easygoing and Sociable, coat colors, a description and a fun fact" },
          { src: 'assets/images/fe-final-cat-siamese.webp', alt: "A Siamese switched to its blue point coat, with Seal, Chocolate, Blue and Lilac point to pick from on its card" },
          { src: 'assets/images/fe-final-cat-pet.webp', alt: "A cream tabby Scottish Fold being petted, its eyes closed in a happy smile, standing on a grassy cliff" },
          { src: 'assets/images/fe-final-cat-sphynx.webp', alt: "A hairless pink Sphynx with big ears, beside its card from Toronto, 1966" },
          { src: 'assets/images/fe-final-cat-bengal.webp', alt: "A spotted Bengal on a cliff above the sea, beside its card" },
          { src: 'assets/images/fe-final-cat-persian.webp', alt: "A round white Persian on the sand, beside its card" },
          { src: 'assets/images/fe-final-big-planet.webp', alt: "The planet on a big screen, with more space around it" },
          { src: 'assets/images/fe-final-tablet-planet.webp', alt: "The planet on a tablet: the planet fills the top, with the Library of 46 cats in a panel below it" },
          { src: 'assets/images/fe-final-tablet-cat.webp', alt: "A Scottish Fold on a tablet, with its card in the panel below" },
          { src: 'assets/images/fe-final-phone-planet.webp', alt: "The planet on a phone, above the Library" },
          { src: 'assets/images/fe-final-phone-cat.webp', alt: "A Scottish Fold on a phone, with the top of its card: origin, lifespan, weight, personality and coat colors" },
          { src: 'assets/images/fe-final-phone-cat-end.webp', alt: "The same card scrolled down on a phone: the fun fact, sources, and the Prev, Pet and Next buttons" }
        ] },
      learned:   { text: [
          "It's normal to switch ideas and take years-long breaks on a project. What matters is coming back and finishing it.",
          "I'm a much better designer now than I was in 2023 or 2024, and you can see it side by side: the same love of cats, designed three times, each one better than the last."
        ], images: [] }
    }
  },
  { title: "MARK’S MODPACKS", role: "Lead Designer and Manager", year: "2023–2026", url: "https://epiclegionstudio.github.io/MarkModpacks/", desc: "A redesigned site for a Minecraft modpack creator, built with a small team. Bold condensed type, a stacked picker for the featured packs, blocky pixel transitions between sections, and a gallery of in-game builds.", tags: ["Figma", "Gaming", "Team"], cover: 'assets/images/project-epic-legion.webp', video: 'assets/videos/el-landing.webm',
    styleGuide: {
      fonts: [
        { name: "Helina", use: "Display: titles and headings", sample: "WHERE EVERY BLOCK TELLS A STORY.", url: "https://epiclegionstudio.github.io/MarkModpacks/fonts/Helina.ttf" },
        { name: "Geist", use: "Body text", weights: "400 and 500", sample: "Hello Pilgrim! Welcome to Villedor.", google: "Geist:wght@400;500" }
      ],
      colors: [
        { name: "Navy", hex: "#0B1F32" }, { name: "Cream", hex: "#F4EFEC" }, { name: "Night", hex: "#0E0D0D" }
      ]
    },
    caseStudy: {
      // OVERVIEW and FINAL DESIGN: the live redesign, section by section, then a big screen, a tablet and a phone. PROBLEM: the old design, before it.
      overview:  { text: [
          "Mark's Modpacks is the home of Epic Legion's Minecraft modpacks: one scrolling page where players browse the featured packs and jump to CurseForge or Modrinth to download them.",
          "I first designed it in 2023 as Lead Designer and Manager for a team of five friends. It was my first ever website. In 2026 I came back to it and redesigned it from the ground up.",
          "Mark's packs were already popular, with players downloading them on CurseForge and Modrinth. The site gave his work a home of its own."
        ], images: [
          { src: 'assets/images/el-new-hero.webp', alt: "The redesigned home page: MARK'S MODPACKS in large type over a foggy night forest with a glowing green block" }
        ] },
      problem:   { text: [
          "When I came back to my first design, nothing was broken, but the interface looked dated and no longer matched how I design now.",
          "The sandy yellow clashed with the navy, and the wide, rounded headings felt soft next to Minecraft's hard, blocky edges. Long paragraphs of lore made visitors read before they could pick a pack."
        ], images: [
          { src: 'assets/images/el-home-hero.webp', alt: "The old home page: the title EPIC LEGION, MODPACKS BY MARK over the night forest, with the menu open beside SIGN IN" },
          { src: 'assets/images/el-picker.webp', alt: "The old modpack picker: tabs for Dying Light, BruhPak 2, Rinthed, WILD and Epicly Galaxy above a description and a screenshot gallery" },
          { src: 'assets/images/el-modpacks.webp', alt: "The old REDEFINE YOUR EXPERIENCE section in wide type on black, with modpack cards drifting past" },
          { src: 'assets/images/el-gallery.webp', alt: "The old gallery: a row of tall in-game screenshots of a treehouse, a misty pink valley, and green hills" },
          { src: 'assets/images/el-team.webp', alt: "The old OUR TEAM section: a profile for Shining, Lead Designer/Manager, with a short bio and teammate avatars" },
          { src: 'assets/images/el-stay-epic.webp', alt: "The old closing banner: STAY EPIC over a field of purple flowers" },
          { src: 'assets/images/el-sign-in.webp', alt: "The old sign in page: a navy form with username and password beside a snowy in-game build" }
        ] },
      process:   { text: [
          "I reopened the design in Figma and started with research, comparing display typefaces until I found one with the heavy, square shapes of Minecraft's blocks.",
          "Then I redesigned each section with more room around it, and tried two layouts for the modpack picker before settling on the stacked list. I also removed the navigation bar, since a single scrolling page doesn't need one."
        ], images: [
          { src: 'assets/images/el-figma-home.webp', alt: "The Figma design of the home page: MARK'S MODPACKS over the night forest, the two intro lines, and the stacked modpack list beside a screenshot" },
          { src: 'assets/images/el-figma-picker.webp', alt: "Two Figma layouts for the modpack picker: the stacked list beside a tilted screenshot, and the name and description above a wide screenshot" }
        ] },
      decisions: { text: [
          "The right display typeface. Helina is heavy, condensed, and square-edged, so every heading looks built from blocks.",
          "Navy and off-white, no yellow. Dropping the yellow left navy as the one standout color against a warm off-white, with near-black for the night sections.",
          "Transitions that fit Minecraft. Sections change with a blocky pixel wipe instead of smooth, rounded reveals, and the night sections got a starfield of square stars, with shooting stars you can click to make a wish.",
          "Sharp edges everywhere. I removed the rounded corners from pictures and panels, so every shape matches the blocks."
        ], images: [
          { src: 'assets/images/el-picker-old-new.webp', alt: "The modpack picker, old and new: the old one navy with tabs, a rounded screenshot, and a long paragraph; the new one off-white with a stacked list in Helina, a shorter description, and a sharp-edged stack of screenshots" },
          { src: 'assets/images/el-new-transition.webp', alt: "A blocky pixel transition: black blocks rise over the modpack picker as the page moves into the next section" }
        ] },
      design:    { text: [
          "The redesign keeps the original structure: the night-forest hero, the intro lines, the modpack picker, the floating modpack cards, the gallery, the team, and the Stay Epic sign-off. What changed is how it flows. Each section hands off to the next with the pixel wipe, so the page reads as one continuous scroll.",
          "In the picker, each pack's screenshots sit in a stack of cards, so you can tell there are more shots behind the first one. The page now ends with a simple footer and a Back to Top button."
        ], images: [
          { src: 'assets/images/el-new-intro.webp', alt: "IMMERSE YOURSELF IN A WORLD OF ENDLESS MODS, then WHERE EVERY BLOCK TELLS A STORY darkening word by word as the page scrolls" },
          { src: 'assets/images/el-new-picker.webp', alt: "The new modpack picker: a stacked list of Dying Light, BruhPak 2, Rinthed, WILD and Epicly Galaxy beside a tilted stack of screenshots" },
          { src: 'assets/images/el-new-pack-bruhpak.webp', alt: "The picker with BruhPak 2 open: its description unfolds in the list and its screenshots take over the stack" },
          { src: 'assets/images/el-new-explore.webp', alt: "AND THERE ARE MANY MORE MODPACKS FOR YOU TO EXPLORE… in large type on the starry black background" },
          { src: 'assets/images/el-new-modpacks.webp', alt: "EXPLORE NEW DIMENSIONS on a starry black background, with cards for the Bruh's Shop and Optimized Forge modpacks drifting past" },
          { src: 'assets/images/el-new-bosses.webp', alt: "Further down the stars: CONQUER POWERFUL BOSSES, with the BruhPak Lite and Farmer's Paradise cards drifting past" },
          { src: 'assets/images/el-new-gallery.webp', alt: "The gallery: tall in-game screenshots of a treehouse, a misty pink valley, and green hills" },
          { src: 'assets/images/el-new-team.webp', alt: "The OUR TEAM section: a profile for Shining, Lead Designer/Manager, beside the gallery" },
          { src: 'assets/images/el-new-stay-epic.webp', alt: "STAY EPIC in bold condensed type over a field of purple flowers" },
          { src: 'assets/images/el-new-footer.webp', alt: "The footer: MARK'S MODPACKS with a BACK TO TOP button" },
          { src: 'assets/images/el-new-big-hero.webp', alt: "The home page on a big screen: the forest and the glowing green block stretched wide under MARK'S MODPACKS" },
          { src: 'assets/images/el-new-big-picker.webp', alt: "The modpack picker on a big screen, with a larger stack of screenshots" },
          { src: 'assets/images/el-new-big-stay-epic.webp', alt: "STAY EPIC on a big screen, the letters standing behind the flowers" },
          { src: 'assets/images/el-new-tablet-hero.webp', alt: "The home page on a tablet: the title at the top and the glowing green block at the bottom right" },
          { src: 'assets/images/el-new-tablet-picker.webp', alt: "The modpack picker on a tablet: the list beside a smaller stack of screenshots" },
          { src: 'assets/images/el-new-tablet-team.webp', alt: "The OUR TEAM section on a tablet, beside the last gallery picture" },
          { src: 'assets/images/el-new-phone-hero.webp', alt: "The home page on a phone: MARK'S MODPACKS over the night forest" },
          { src: 'assets/images/el-new-phone-picker.webp', alt: "The modpack picker on a phone: the screenshots on top and the list below" },
          { src: 'assets/images/el-new-phone-pack.webp', alt: "WILD open on a phone: the screenshots change and its description unfolds in the list" },
          { src: 'assets/images/el-new-phone-team.webp', alt: "The OUR TEAM section on a phone" }
        ] },
      learned:   { text: [
          "Redoing my first design taught me to let one theme drive every choice. Once I committed to Minecraft's blocks, the typeface, the corners, and the transitions all had a clear answer, and the site finally felt like one system.",
          "I also learned that less does more. Fewer colors let navy stand out, shorter text let the pictures speak, and removing the navigation bar cost nothing.",
          "Next time, I'll set those rules before designing a single page, instead of discovering them halfway through."
        ], images: [] }
    }
  },
  { title: "MINDSET2LEARN STAFF", role: "Internal web app", year: "2026", desc: "The staff site behind Mindset2Learn Tutoring. Applications, family inquiries, interviews, clients and tutors in one place, with a weekly availability grid, a tutor map, and pages where applicants apply and book their own interviews.", tags: ["Web App", "Dashboard", "Scheduling"], cover: 'assets/images/project-m2l-staff.webp', video: 'assets/videos/m2l-staff-walk.webm',
    styleGuide: {
      fonts: [
        { name: "Geist", use: "Headings, tables and body text", weights: "400 to 700", sample: "Good evening, Shining", sampleWeight: 700, google: "Geist:wght@400;500;600;700" },
        { name: "Libre Baskerville", italic: true, fallback: "Georgia, serif", use: "The accent word on the Apply and interview pages", sample: "tutor", google: "Libre+Baskerville:ital@1" }
      ],
      colors: [
        { name: "Orange", hex: "#F26A1B" }, { name: "Yellow", hex: "#F1B41C" }, { name: "Peach", hex: "#FDF0E7" },
        { name: "Cream", hex: "#FFFEF9" }, { name: "Warm gray", hex: "#F6F5EF" }, { name: "Ink", hex: "#1C1B18" },
        { name: "Muted", hex: "#5F5D56" }, { name: "Green", hex: "#2F7A3E" }, { name: "Red", hex: "#C2331B" }
      ]
    },
    caseStudy: {
      // Every person and detail in these pictures is made up, except Shining's own name; the office address and email are the public ones from mindset2learn.com
      overview:  { text: [], images: [
          { src: 'assets/images/m2l-staff-dashboard.webp', alt: "The dashboard: Good evening, Shining, counts of new applications, clients and tutors, a graph of tutors and clients over time, the latest notifications, and everyone's times this week" }
        ] },
      // FINAL DESIGN: the staff pages in the menu's order, the tutor's own portal, the applicant's pages, then the phone layout
      design:    { text: [
          "The staff site has a page for each part of running the company: a dashboard with tutor and client numbers over time, notifications, applications, family inquiries, interviews, clients, tutors and a tutor map. Every list can be searched and filtered, and a row opens in place to show its details.",
          "Tutors get their own portal with their week, their students and their availability. Applicants see the public side: the Apply page with an availability grid, then a private page to book their interview, virtual or in person.",
          "On phones, the menu folds away and the tables turn into cards.",
          "It's in real use: the team sends applicants the link, and they apply and book their interviews through it."
        ], images: [
          { src: 'assets/images/m2l-staff-dashboard.webp', alt: "The dashboard: Good evening, Shining, counts of new applications, clients and tutors, a graph of tutors and clients over time, the latest notifications, and everyone's times this week" },
          { src: 'assets/images/m2l-staff-notifications.webp', alt: "Notifications: a feed of new applications, availability changes, booked interviews, family inquiries and tutor requests, each with its time" },
          { src: 'assets/images/m2l-staff-applications.webp', alt: "Applications: totals for all, in progress, hired and not selected, above a table of applicants with role, grades, hours a week, travel time, resume and a status picker" },
          { src: 'assets/images/m2l-staff-application-open.webp', alt: "An application opened in place: contact details, subjects and grades, hours and travel, interview status, notes, and the applicant's free hours on Monday, Wednesday and Thursday as orange bars" },
          { src: 'assets/images/m2l-staff-inquiries.webp', alt: "Inquiries: families who asked about tutoring, with totals for new, called and became clients, and each family's message, a status and a Call button" },
          { src: 'assets/images/m2l-staff-interviews.webp', alt: "Interviews: a form to invite an applicant by email, then upcoming interviews with who hosts and who takes notes, and buttons to reschedule, change who or cancel" },
          { src: 'assets/images/m2l-staff-interviews-everyone.webp', alt: "Everyone's times: a week view of when each leader is free to interview, one color per person, with booked interviews in black" },
          { src: 'assets/images/m2l-staff-clients.webp', alt: "Clients: totals for current clients, tutors teaching, missing info and old clients, above a table of clients with grade, subjects, tutor, days and times, and location" },
          { src: 'assets/images/m2l-staff-client-open.webp', alt: "A client opened in place: the parent's contact details, the sessions, the tutor and sub tutor, notes for the whole team, and buttons to edit, move to old clients or close" },
          { src: 'assets/images/m2l-staff-tutors.webp', alt: "Tutors: totals for current tutors, teaching now and can take more, above a table of tutors with their clients, open hours, subjects, grades and phone" },
          { src: 'assets/images/m2l-staff-tutor-profile.webp', alt: "A tutor's profile: their clients, subs, sessions and hours a week, their week from Sunday to Saturday, and the start of their availability" },
          { src: 'assets/images/m2l-staff-tutor-availability.webp', alt: "A tutor's availability grid by half hour: orange when they're free, yellow for their sessions, and gray for the 30 minutes of driving before and after in-person sessions" },
          { src: 'assets/images/m2l-staff-tutor-map.webp', alt: "Tutor Map: a map of the Fairfax area with a pin for each tutor's home and the office, above cards with each tutor's address, phone and email" },
          { src: 'assets/images/m2l-staff-tutor-portal.webp', alt: "The tutor's own portal: Hi, Daniel!, their students, subs, sessions and hours a week, their week, and their availability" },
          { src: 'assets/images/m2l-staff-tutor-portal-availability.webp', alt: "The tutor's availability in their portal, the same orange and yellow grid, with their students and details below" },
          { src: 'assets/images/m2l-staff-apply.webp', alt: "The public Apply page for Part-Time Tutor: the role, what you'll do and what we're looking for, beside a form with subjects to pick" },
          { src: 'assets/images/m2l-staff-apply-availability.webp', alt: "Further down the Apply page: an empty week grid to click or drag the hours you're free, then hours a week, travel time and how you heard about us" },
          { src: 'assets/images/m2l-staff-booking.webp', alt: "The applicant's private booking page: Hi Alex, let's find a time, a choice of virtual or in person, a calendar to pick a day, and a summary with a Book interview button" },
          { src: 'assets/images/m2l-staff-booked.webp', alt: "Booked: See you Saturday, Alex!, the day, time and Google Meet details, with buttons to pick a different time or cancel" },
          { src: 'assets/images/m2l-staff-phone-dashboard.webp', alt: "The dashboard on a phone: the greeting, the leadership team, the counts stacked, and the graph" },
          { src: 'assets/images/m2l-staff-phone-applications.webp', alt: "Applications on a phone: the totals two by two, then each applicant as a card with a View button and a status picker" },
          { src: 'assets/images/m2l-staff-phone-tutor-portal.webp', alt: "The tutor portal on a phone: Hi, Daniel!, the counts two by two, and their week as a list of days" },
          { src: 'assets/images/m2l-staff-phone-booking.webp', alt: "The booking page on a phone: Hi Alex, let's find a time, and the virtual and in person choices stacked" },
          { src: 'assets/images/m2l-staff-phone-apply.webp', alt: "The Apply page on a phone: Part-Time Tutor, where, how and the pay, and About the role" }
        ] },
      learned:   { text: [], images: [] }
    }
  },
  { pictureOnly: true, title: "MPALO", role: "Landing page design", year: "", desc: "An AI memory product with a hand-drawn identity. Chalky scribble illustrations and a serif wordmark make a technical product feel calm and human.", tags: ["Figma", "Illustration", "AI Product"], cover: 'assets/images/project-mapalo.webp',
    caseStudy: {
      overview:  { text: [], images: [''] },
      problem:   { text: [], images: ['', ''] },
      process:   { text: [], images: ['', '', ''] },
      decisions: { text: [], images: ['', ''] },
      design:    { text: [], images: ['', '', ''] },
      learned:   { text: [], images: [] }
    }
  },
  { pictureOnly: true, title: "GENRETRADE", role: "Landing page design", year: "", desc: "A waitlist page for a platform that turns music genres into tradable assets. Vinyl photography, a lime accent, and an expandable feature list.", tags: ["Figma", "Fintech", "Waitlist"], cover: 'assets/images/project-genretrade.webp',
    caseStudy: {
      overview:  { text: [], images: [''] },
      problem:   { text: [], images: ['', ''] },
      process:   { text: [], images: ['', '', ''] },
      decisions: { text: [], images: ['', ''] },
      design:    { text: [], images: ['', '', ''] },
      learned:   { text: [], images: [] }
    }
  },
  { pictureOnly: true, title: "INDESIGN", role: "Landing page design", year: "", desc: "A bridal fashion storefront with elegant serif headlines, arched photo crops, and small image pills set right into the copy.", tags: ["Figma", "E-commerce", "Fashion"], cover: 'assets/images/project-indesign.webp',
    caseStudy: {
      overview:  { text: [], images: [''] },
      problem:   { text: [], images: ['', ''] },
      process:   { text: [], images: ['', '', ''] },
      decisions: { text: [], images: ['', ''] },
      design:    { text: [], images: ['', '', ''] },
      learned:   { text: [], images: [] }
    }
  },
  { pictureOnly: true, title: "ACURA", role: "Landing page design", year: "", desc: "A Dutch real estate site with a search bar over the hero, handpicked listings, a category grid, and an FAQ.", tags: ["Figma", "Real Estate", "Search"], cover: 'assets/images/project-acura.webp',
    caseStudy: {
      overview:  { text: [], images: [''] },
      problem:   { text: [], images: ['', ''] },
      // PROCESS: the original Figma design of the home page, whole and then section by section
      process:   { text: [], images: [
          { src: 'assets/images/ac-v1-home.webp', alt: "The original Figma design of the whole Acura home page, from the search hero down to the footer" },
          { src: 'assets/images/ac-v1-hero.webp', alt: "The hero: Find Your Dream Dutch Home. over a photo of a brick Dutch house, with a search bar for what you're looking for, type, price and location, and an orange Search button" },
          { src: 'assets/images/ac-v1-listings.webp', alt: "HANDPICKED listings with arrows and a progress bar, cards showing a photo, price, address and size, then Family Homes, Townhouses and Apartments, each with a View More button" },
          { src: 'assets/images/ac-v1-how-it-works.webp', alt: "HOW IT WORKS on black: Search Properties, Contact Our Agents and Schedule Viewing, each with an orange icon" },
          { src: 'assets/images/ac-v1-about.webp', alt: "ABOUT US: the mission, to connect people with homes that reflect the architectural heritage of the Netherlands, over a large photo of brick townhouses with Get to know us." },
          { src: 'assets/images/ac-v1-faq.webp', alt: "FAQs: five questions in an open-and-close list, the first open, with orange plus and close buttons" },
          { src: 'assets/images/ac-v1-discover.webp', alt: "DISCOVER YOUR HOME on black: a grid of six categories, Beach Homes, Holiday Homes, Waterfront, Penthouses, Desert Retreats and Investments, and an Explore Catalogue button" },
          { src: 'assets/images/ac-v1-contact.webp', alt: "CONTACT US: a photo of a thatched house reflected in water beside a form for name, phone, email and a description, then the footer with the Acura logo and link columns" }
        ] },
      decisions: { text: [], images: ['', ''] },
      design:    { text: [], images: ['', '', ''] },
      learned:   { text: [], images: [] }
    }
  },
  { pictureOnly: true, title: "JOSHUA EDWARDS", role: "Client website", year: "", desc: "A personal site for a math tutor: his name set huge, one strong photo, reviews from students, and oversized contact links that are impossible to miss.", tags: ["Figma", "Client", "Personal Brand"], cover: 'assets/images/project-joshua-edwards.webp',
    caseStudy: {
      overview:  { text: [], images: [''] },
      problem:   { text: [], images: ['', ''] },
      process:   { text: [], images: ['', '', ''] },
      decisions: { text: [], images: ['', ''] },
      design:    { text: [], images: ['', '', ''] },
      learned:   { text: [], images: [] }
    }
  }
];
export const PROJECTS = ALL.filter(function (p) { return !p.hidden; });
// The ones with a case study to open (first in the list, so a project's number is the same in both)
export const CASES = PROJECTS.filter(function (p) { return !p.pictureOnly; });
