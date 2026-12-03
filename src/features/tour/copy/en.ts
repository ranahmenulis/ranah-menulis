import type { tour as source } from "./id";

export const tour: typeof source = {
  menu: "Guide",
  controls: {
    back: "Back",
    next: "Continue",
    finish: "Done",
    skip: "Skip",
    progress: "{current}/{total}",
    announce: "Step {current} of {total}: {title}",
    readGuidelines: "Read Community Guidelines",
  },
  picker: {
    title: "Guide",
    description:
      "A short guide to each feature. Open one any time; the ones you finished do not open by themselves again.",
    list: "List of guides",
    close: "Close",
    here: "This page",
    start: "Start",
    again: "Again",
    stepCount: "{count} steps",
    status: { completed: "Done", skipped: "Skipped", new: "Not seen yet" },
  },
  items: {
    ecosystem: {
      name: "Keeping RanahMenulis healthy",
      summary: "A quick reminder to protect our shared writing space.",
      steps: [
        {
          title: "Help keep RanahMenulis healthy",
          body: "Let us grow together respectfully: welcome differing views, keep your work original, avoid spam or unapproved external promotion, and protect fellow writers' privacy.",
        },
      ],
    },
    notes: {
      name: "Studio: creating a manuscript",
      summary: "Write, save, and manage your manuscripts.",
      steps: [
        {
          title: "Studio, your place to write",
          body: "Studio is where you write and manage all your manuscripts. The Works tab lists your writing; the Streak and Statistics tabs show your writing habit.",
        },
        {
          title: "Start a new manuscript",
          body: "Press Write (on a phone, the pencil button), then choose Document for a single piece, Import to bring in a Word, HTML, or text file, or Book for a manuscript with many chapters.",
        },
        {
          title: "Name it and start writing",
          body: "A new document asks for a document name first; that name shows in the list. You write the title and the text right in the editor, and everything saves by itself, with no save button.",
        },
        {
          title: "Save and manage",
          body: "Group manuscripts into folders. A book has a cover, a synopsis, and chapters you can reorder. The ⋯ menu on each row offers Archive, Duplicate, and type and tags.",
        },
        {
          title: "Search, filter, Archive, and Trash",
          body: "Search with the search icon or Ctrl+K (⌘K on a Mac), then filter by Type and Tag. Manuscripts you no longer use can go to Archive, and discarded ones go to Trash, where you can still restore them.",
        },
      ],
    },
    streak: {
      name: "Studio: Streak",
      summary: "Build a daily writing habit.",
      steps: [
        {
          title: "Streak, a writing habit",
          body: "Streak counts how many days in a row you reach your daily word target. The idea is simple: write a little, but every day.",
        },
        {
          title: "Set a daily target",
          body: "Press Set target (or Edit) to choose how many words a day. A new target applies right away today, and what you wrote today counts.",
        },
        {
          title: "Reach your target",
          body: "Words from your manuscripts in Studio are counted automatically. When today's target is reached, your streak goes up and the day gets a dot on the calendar. Today is not counted until the target is reached.",
        },
        {
          title: "Calendar and progress",
          body: "The calendar marks every day that reached the target. Below it are your writing rhythm and your previous streaks. For word-count charts, open the Statistics tab.",
        },
      ],
    },
    statistics: {
      name: "Studio: Statistics",
      summary: "Read how your writing is growing.",
      steps: [
        {
          title: "Writing statistics",
          body: "Statistics show how much and how often you write. The data comes from your manuscripts in Studio and only you can see it.",
        },
        {
          title: "The words you wrote",
          body: "The bar chart shows words per period, with the total at the top. Hover or swipe over a bar to see its number; the table under the chart holds every value.",
        },
        {
          title: "Daily, weekly, monthly",
          body: "Choose Daily (30 days), Weekly (12 weeks), or Monthly (12 months). Pace, favorite day and hour, and the number of days that met your target help you understand your productive rhythm.",
        },
      ],
    },
    post: {
      name: "Community: creating a post",
      summary: "Share your writing and connect with other writers.",
      steps: [
        {
          title: "Community, a space to share writing",
          body: "In the Word Space tab you read what other writers share. Writing Circles are in the tab next to it.",
        },
        {
          title: "Create a post",
          body: "Press Write a post, then write directly (up to 500 words) and add one image if you like; an image needs alternative text. Every new post is public, so publish only what is ready for others to read.",
        },
        {
          title: "Appreciate, comment, and Follow",
          body: "Appreciate the writing you like, leave a Comment, and Follow the writer so their posts show up on Home.",
        },
        {
          title: "Save and share",
          body: "Save a post to read later; your list is in Saved. Share opens your device's share menu or copies the post link. You can delete your own posts from the ⋯ menu.",
        },
      ],
    },
    circle: {
      name: "Community: Writing Circles",
      summary: "Write together with a group of writers.",
      steps: [
        {
          title: "Writing Circles",
          body: "A Writing Circle is a group of writers who cheer each other on. Its members have a word-count leaderboard that is only visible inside the circle.",
        },
        {
          title: "Create a circle, Public or Private",
          body: "Press Create a circle, fill in a name and description, then choose Public (anyone joins at once) or Private (new members need an admin's approval). You automatically become the admin of the circle you create.",
        },
        {
          title: "Join with a code",
          body: "Have a code from an admin? Press Join with a code, check the code, look at the circle preview, then Join. In a Private circle, your request waits for an admin's approval.",
        },
        {
          title: "Details and management",
          body: "A circle page shows its members, leaderboard, and statistics. Admins share the code to invite members, answer join requests, and manage the circle.",
        },
      ],
    },
    leaderboard: {
      name: "Writing Circles: Leaderboard",
      summary: "How words are counted and how to read the ranking.",
      steps: [
        {
          title: "The circle leaderboard",
          body: "Only members of a circle can see its leaderboard. Every member is on it, starting at 0 words, ranked by the words written in the current period.",
        },
        {
          title: "Link a manuscript",
          body: "Words are counted only from the manuscript you link: one document or one book (all its chapters) per circle. Press Link work on the circle's statistics card, then choose it. The same manuscript can be used in several circles.",
        },
        {
          title: "Change or unlink",
          body: "You can switch the linked manuscript or unlink it any time. Words from an unlinked manuscript stop counting right away, so choose carefully.",
        },
        {
          title: "Period and ranking",
          body: "A permanent circle counts by calendar month. A 45-Day Challenge counts from its start date through day 45, then the result is frozen as an archive. Equal words mean a tie. The latest words from Studio come in when you open the circle page.",
        },
      ],
    },
    projects: {
      name: "Projects",
      summary: "Find and join writing programs.",
      steps: [
        {
          title: "Projects, writing programs",
          body: "Projects gathers the writing programs you can join, from anthologies to contests.",
        },
        {
          title: "Kinds of programs",
          body: "An Anthology gathers works into a shared book. Solo publishes your own book with a service package. A Writing Class gives lessons, assignments, and a mentor. A Contest has jurors judge entries and announces the winners.",
        },
        {
          title: "Browse and read the requirements",
          body: "Pick a category at the top, then filter by Status and Fee. Open a project to see about the program, manuscript requirements, schedule, fee, and quota.",
        },
        {
          title: "Register or join a project",
          body: "On a project that is open, press Register and accept its terms. A free project registers you at once; a paid one waits for a QRIS payment for 2 hours before your seat is released. Once registered, the project page offers the next step, such as Submit work or Open dashboard.",
        },
      ],
    },
  },
};
