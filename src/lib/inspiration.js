/**
 * Content strategy guides shown in the Inspiration hub.
 * Each topic mirrors the layout of a creator playbook: why it works, what to film,
 * starter hooks you can copy and posting tips.
 */
export const INSPIRATION_TOPICS = [
  {
    slug: "get-inspired",
    label: "Get inspired",
    title: "Get inspired",
    description:
      "High-performing videos don't require equipment or a large following, just a phone, natural light and a simple, casual concept.",
    why: ["Authentic beats polished", "Natural light is enough", "Your phone camera is enough"],
    film: [
      "Outfits I wore this week",
      "D'Ah Glow haul",
      "POV: you finally found jeans that fit",
      "Get ready with me",
    ],
    hooks: [
      "I didn't expect this to fit THIS well...",
      "Outfits I wore this week",
      "D'Ah Glow haul!",
      "POV: you finally found jeans that fit",
    ],
    tips: ["Keep it under 30 seconds", "Film 2 or 3 outfits in one session", "Use a trending audio"],
  },
  {
    slug: "talk-to-camera",
    label: "Talk to camera",
    title: "Talk to camera",
    description: "Simple videos where you talk directly to the camera about the product.",
    why: ["Feels authentic", "Builds trust quickly", "Converts well because it sounds personal"],
    film: ["First impressions", "Honest reviews", "Fit checks", "Would I buy this again?"],
    hooks: [
      "Let me tell you about this dress...",
      "I almost didn't order this",
      "This is your sign to get it",
    ],
    tips: ["Look at the lens", "Speak in your normal voice", "Show the product up close"],
  },
  {
    slug: "try-ons",
    label: "Try-ons & styling",
    title: "Try-ons & styling",
    description: "The easiest and most consistent content format.",
    why: ["Viewers instantly see the fit", "Great for watch time", "Easy to batch film"],
    film: ["Try-on hauls", "Styling one piece 3 ways", "Size comparison", "Before and after the fit"],
    hooks: ["Trying on my D'Ah Glow order", "3 ways to style this dress", "Same dress, 3 sizes"],
    tips: ["Film everything in one session", "Keep the mirror clean", "Show your full body"],
  },
  {
    slug: "hauls",
    label: "Hauls & reviews",
    title: "Hauls & reviews",
    description: "Open the order on camera and review every piece as you go.",
    why: ["Encourages multiple product clicks", "Builds excitement", "Helps viewers shop"],
    film: [
      "Mini hauls",
      "Monthly favorites",
      "First impressions",
      "Rating outfits 1-10",
      "Fabric and stretch reviews",
    ],
    hooks: [
      "D'Ah Glow haul!",
      "Rating everything I ordered",
      "These were actually worth it",
      "Here's what surprised me most",
    ],
    tips: ["Be honest", "Mention sizing", "Mention comfort and stretch", "Compare your favorites"],
  },
  {
    slug: "trend-jumping",
    label: "Trend-jumping",
    title: "Trend-jumping",
    description: "Ride a trend that is already working and put your own outfit on it.",
    why: ["Rides existing demand", "Higher reach", "Fast to film"],
    film: ["Trending audio plus one outfit", "Recreate a viral look", "React to a trend with your piece"],
    hooks: ["POV: you saw this trend", "Trying the viral dress", "This trend but affordable"],
    tips: ["Post while the trend is fresh", "Keep your own voice", "Put your link in your bio"],
  },
  {
    slug: "grwm",
    label: "GRWM",
    title: "Get ready with me",
    description: "Get ready on camera and finish with the full outfit.",
    why: ["Long watch time", "Natural product placement", "Easy to repeat every week"],
    film: ["Get ready for work", "Get ready for a date", "Night out prep"],
    hooks: ["GRWM for...", "Come get ready with me", "Getting ready for the night"],
    tips: ["Show the outfit at the end", "Keep the audio chatty", "Mention every piece"],
  },
  {
    slug: "real-life",
    label: "Real life",
    title: "Real life",
    description: "Wear the pieces in your actual day and film it casually.",
    why: ["Relatable", "Builds a following", "Shows clothes in motion"],
    film: ["Running errands", "Coffee run", "Weekend plans", "Travel fits"],
    hooks: [
      "A day in my life in D'Ah Glow",
      "Errands but make it cute",
      "What I wore this weekend",
    ],
    tips: ["Film in natural light", "Show movement", "Keep it casual"],
  },
];

export function topicBySlug(slug) {
  return INSPIRATION_TOPICS.find((topic) => topic.slug === slug) || null;
}