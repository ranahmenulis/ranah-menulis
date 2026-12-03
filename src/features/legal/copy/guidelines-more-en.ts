import type { GuidelinesSection } from "./guidelines-id";

/** Sections 06–10 of RanahMenulis Community Guidelines (en). */
export const guidelinesSectionsPart2En: readonly GuidelinesSection[] = [
  {
    id: "privacy-user-safety",
    number: "06",
    title: "Privacy & User Safety",
    tagline: "Protect Privacy Together",
    paragraphs: ["User safety and privacy are essential parts of the RanahMenulis ecosystem."],
    listIntro: "Every user must:",
    items: [
      "Keep other users' personal information confidential.",
      "Never share phone numbers, addresses, emails, or personal details without the owner's consent.",
      "Never take or use another person's work for commercial purposes without permission.",
      "Never take actions that threaten the security of another user's account.",
      "Never engage in fraud, impersonation, or manipulative conduct.",
      "Never use information obtained via RanahMenulis to harass, intimidate, or harm others.",
    ],
    closing: [
      "If you encounter suspicious activity or anything that may endanger other users, report it promptly to the RanahMenulis team through the available support channels.",
    ],
  },
  {
    id: "community-projects-collaboration",
    number: "07",
    title: "Community Projects & Collaboration",
    tagline: "Growing Together",
    paragraphs: [
      "RanahMenulis provides spaces for users to collaborate across writing programs, projects, and community initiatives.",
    ],
    listIntro: "In every collaboration, users are expected to:",
    items: [
      "Follow the rules and requirements of each program.",
      "Fulfill agreed responsibilities.",
      "Respect every contributor's effort.",
      "Avoid actions that harm participants or organizers.",
      "Maintain transparency regarding payments, royalties, revenue sharing, and project duties.",
      "Respect the copyright and ownership of each contributor's work.",
    ],
    closing: [
      "Everyone involved in a collaborative project is responsible for understanding and honoring the agreements made.",
    ],
  },
  {
    id: "conflict-of-interest",
    number: "08",
    title: "Conflict of Interest",
    tagline: "Upholding Integrity and Trust",
    paragraphs: [
      "RanahMenulis respects users who have professional, business, or personal pursuits outside the platform.",
      "However, every user must stay transparent and never abuse their position or access within the RanahMenulis ecosystem.",
    ],
    listIntro: "Users are expected to:",
    items: [
      "Be transparent whenever a business interest is relevant to a project or collaboration.",
      "Never use an admin, moderator, or community manager role for improper personal gain.",
      "Never exploit member trust for covert marketing.",
      "Never use internal access or community data for business gain without required approval.",
      "Avoid actions that create conflicts of interest and harm other users.",
    ],
    closing: [
      "Any commercial partnership using RanahMenulis facilities or carrying the RanahMenulis name requires formal terms and official approval from RanahMenulis.",
    ],
  },
  {
    id: "platform-responsibility",
    number: "09",
    title: "Platform Responsibility & User Transactions",
    tagline: "Transparency and Accountability",
    paragraphs: [
      "RanahMenulis provides tools to support writing, collaboration, manuscript development, and interaction among members.",
      "However, users remain responsible for agreements, transactions, communications, and partnerships entered into with other users, except where RanahMenulis officially acts as the organizer or contracting party.",
    ],
    listIntro: "Users should understand that:",
    items: [
      "Not every publisher, event organizer, seller, or external provider mentioned by users is an official RanahMenulis partner.",
      "RanahMenulis does not automatically guarantee the quality, safety, or outcome of external services offered by users.",
      "Each user is responsible for verifying the details, terms, and credibility of any party they choose to work with.",
      "Every transaction and agreement must be transparent and based on mutual consent.",
    ],
    closing: [
      "When RanahMenulis officially hosts a specific program, project, or transaction, that program's specific terms apply as additional guidance.",
      "This does not waive RanahMenulis's responsibility for obligations required of the platform by law.",
    ],
  },
  {
    id: "reporting-enforcement",
    number: "10",
    title: "Reporting & Enforcement",
    tagline: "Safeguarding Community Quality",
    paragraphs: [
      "RanahMenulis has the authority to review user activity suspected of violating these Community Guidelines.",
      "If you spot a violation, you may report it to the RanahMenulis team via the available support channels.",
      "Every report is reviewed based on information, evidence, context, and severity.",
    ],
    subsections: [
      {
        heading: "Enforcement Stages",
        intro:
          "Enforcement measures may be applied progressively based on the severity and frequency of violations:",
        ordered: true,
        items: [
          "Warning: A notice to the user requesting that the violating activity stop.",
          "Content Removal: Removal of content or material that breaches policy.",
          "Feature Restriction: Temporary limits placed on specific features.",
          "Temporary Suspension: Account suspension for a set period.",
          "Permanent Suspension: Permanent account deactivation for severe or repeated violations.",
        ],
        outro: [
          "RanahMenulis may determine the most appropriate action based on context and severity.",
          "For severe violations—such as fraud, serious threats, misuse of personal data, or conduct endangering other users—action may be taken immediately without progressing through every warning stage.",
        ],
      },
      {
        heading: "Right to Appeal",
        intro: "",
        items: [],
        outro: [
          "Users who disagree with a moderation action have the right to submit an appeal to the RanahMenulis team through official support channels.",
          "Each appeal is reviewed based on the available context, evidence, and information.",
          "RanahMenulis is committed to handling every report and appeal objectively, proportionally, and responsibly.",
        ],
      },
    ],
  },
];
