export type ChannelId = "general" | "announcements" | "wins" | "help";

export type ChatMessage = {
  id: string;
  author: string;
  initials: string;
  role?: string;
  time: string;
  text: string;
  tone: "violet" | "peach" | "mint" | "blue" | "rose";
  reactions?: { emoji: string; count: number; mine?: boolean }[];
};

export type CommunityProgram = {
  id: string;
  name: string;
  shortName: string;
  description: string;
  accent: string;
  members: number;
  channels: { id: ChannelId; name: string; description: string; unread?: number }[];
  messages: Record<ChannelId, ChatMessage[]>;
};

export const programs: CommunityProgram[] = [
  {
    id: "si-her-defi",
    name: "Si Her DeFi",
    shortName: "SH",
    description: "Learn DeFi together",
    accent: "#8a45cf",
    members: 428,
    channels: [
      { id: "general", name: "general", description: "Everyday conversation", unread: 4 },
      { id: "announcements", name: "announcements", description: "News from your cohort", unread: 2 },
      { id: "wins", name: "wins-and-progress", description: "Celebrate your milestones" },
      { id: "help", name: "ask-for-help", description: "Questions are welcome" },
    ],
    messages: {
      general: [
        { id: "sd-g-1", author: "Nia Williams", initials: "NW", role: "Community host", time: "9:12 AM", text: "Good morning everyone! What is one thing you’re hoping to understand better this week? ☀️", tone: "violet", reactions: [{ emoji: "💜", count: 8 }, { emoji: "🙌", count: 3 }] },
        { id: "sd-g-2", author: "Amara Rodriguez", initials: "AR", time: "9:24 AM", text: "I finally connected my wallet to the test network yesterday. It felt intimidating at first, but the walkthrough made it click!", tone: "peach", reactions: [{ emoji: "🎉", count: 5 }] },
        { id: "sd-g-3", author: "Jules Carter", initials: "JC", time: "9:31 AM", text: "That’s a big step, Amara! I’m working through the same module today. The glossary has been really helpful too.", tone: "mint", reactions: [{ emoji: "💡", count: 2 }] },
        { id: "sd-g-4", author: "Priya Shah", initials: "PS", time: "9:46 AM", text: "Sharing this week’s study circle notes here for anyone who couldn’t make it. We covered wallets, seed phrases, and staying safe online.", tone: "blue", reactions: [{ emoji: "🙏", count: 4 }, { emoji: "❤️", count: 2 }] },
        { id: "sd-g-5", author: "You", initials: "YO", time: "10:02 AM", text: "Thanks for sharing, Priya! I’m saving these for later.", tone: "rose", reactions: [{ emoji: "✨", count: 1, mine: true }] },
      ],
      announcements: [
        { id: "sd-a-1", author: "Nia Williams", initials: "NW", role: "Community host", time: "Yesterday", text: "Welcome to your Si Her DeFi community! Introduce yourself, ask questions, and celebrate every step forward. You belong here. 💜", tone: "violet", reactions: [{ emoji: "💜", count: 18 }] },
        { id: "sd-a-2", author: "Nia Williams", initials: "NW", role: "Community host", time: "Yesterday", text: "Our next live cohort session is Thursday at 5:00 PM. Add it to your calendar and drop any questions in #ask-for-help.", tone: "violet", reactions: [{ emoji: "📅", count: 9 }] },
      ],
      wins: [
        { id: "sd-w-1", author: "Amara Rodriguez", initials: "AR", time: "Today", text: "Finished my first module and earned my badge! Small steps really do add up. 🎉", tone: "peach", reactions: [{ emoji: "🎉", count: 7 }, { emoji: "👏", count: 3 }] },
        { id: "sd-w-2", author: "Maya Jones", initials: "MJ", time: "Yesterday", text: "Asked my first question in the session instead of staying quiet. The community made it feel easy.", tone: "mint", reactions: [{ emoji: "💜", count: 5 }] },
      ],
      help: [
        { id: "sd-h-1", author: "Lena Okafor", initials: "LO", time: "10:18 AM", text: "Is there a beginner-friendly explanation of what a stablecoin is and how it keeps its value?", tone: "peach", reactions: [{ emoji: "🙋", count: 2 }] },
        { id: "sd-h-2", author: "Nia Williams", initials: "NW", role: "Community host", time: "10:29 AM", text: "Great question! Start with the short lesson in Module 2, then bring any follow-ups to Thursday’s study circle. There are no silly questions here.", tone: "violet", reactions: [{ emoji: "🙏", count: 3 }] },
      ],
    },
  },
  {
    id: "grow3dge",
    name: "Grow3dge",
    shortName: "G3",
    description: "Build your Web3 future",
    accent: "#517a6c",
    members: 316,
    channels: [
      { id: "general", name: "general", description: "Meet your learning community", unread: 3 },
      { id: "announcements", name: "announcements", description: "Program news and events", unread: 1 },
      { id: "wins", name: "wins-and-progress", description: "Share what you’re building" },
      { id: "help", name: "ask-for-help", description: "Learn out loud together" },
    ],
    messages: {
      general: [
        { id: "g-g-1", author: "Avery Brooks", initials: "AB", role: "Community host", time: "9:05 AM", text: "Welcome, builders! Drop a quick intro and tell us what you’re curious about in Web3 this month. 🌱", tone: "mint", reactions: [{ emoji: "👋", count: 11 }] },
        { id: "g-g-2", author: "Imani Cole", initials: "IC", time: "9:18 AM", text: "Hey everyone, I’m Imani. I’m learning smart contract basics and hoping to meet other first-time builders!", tone: "peach", reactions: [{ emoji: "🙌", count: 4 }] },
        { id: "g-g-3", author: "Sam Rivera", initials: "SR", time: "9:38 AM", text: "Just pushed my first tiny project to a testnet. It’s not much, but seeing it work made my whole week.", tone: "blue", reactions: [{ emoji: "🚀", count: 6 }, { emoji: "💚", count: 2 }] },
      ],
      announcements: [
        { id: "g-a-1", author: "Avery Brooks", initials: "AB", role: "Community host", time: "Yesterday", text: "Your next Grow3dge group session is Friday at 4:00 PM. We’ll explore how to turn a project idea into a first prototype.", tone: "mint", reactions: [{ emoji: "📅", count: 7 }] },
      ],
      wins: [
        { id: "g-w-1", author: "Sam Rivera", initials: "SR", time: "Today", text: "First testnet deployment is live! Thank you to everyone who helped debug my setup. 🚀", tone: "blue", reactions: [{ emoji: "🚀", count: 8 }] },
      ],
      help: [
        { id: "g-h-1", author: "Imani Cole", initials: "IC", time: "11:06 AM", text: "What’s the best way to practice reading a smart contract without deploying anything yet?", tone: "peach", reactions: [{ emoji: "💡", count: 2 }] },
        { id: "g-h-2", author: "Avery Brooks", initials: "AB", role: "Community host", time: "11:22 AM", text: "Start with the annotated examples in this week’s lesson. You can also use the community call to walk through one together.", tone: "mint", reactions: [{ emoji: "🙏", count: 2 }] },
      ],
    },
  },
  {
    id: "si-her-dao",
    name: "Si Her DAO",
    shortName: "SD",
    description: "Shape what comes next",
    accent: "#bb5b7d",
    members: 204,
    channels: [
      { id: "general", name: "general", description: "Ideas, questions, and conversation", unread: 2 },
      { id: "announcements", name: "announcements", description: "DAO and cohort updates", unread: 1 },
      { id: "wins", name: "wins-and-progress", description: "Share your contributions" },
      { id: "help", name: "ask-for-help", description: "Get unstuck together" },
    ],
    messages: {
      general: [
        { id: "dao-g-1", author: "Zuri Bennett", initials: "ZB", role: "Community host", time: "8:52 AM", text: "This space is for curious minds and generous ideas. What change would you love to help make in your community? ✨", tone: "rose", reactions: [{ emoji: "💜", count: 10 }] },
        { id: "dao-g-2", author: "Talia Green", initials: "TG", time: "9:11 AM", text: "I’m interested in how communities make decisions together. Looking forward to learning from all of you.", tone: "mint", reactions: [{ emoji: "🙌", count: 3 }] },
        { id: "dao-g-3", author: "Nia Williams", initials: "NW", time: "9:35 AM", text: "Our first discussion circle was so thoughtful. I’m still thinking about the idea of building trust before building tools.", tone: "violet", reactions: [{ emoji: "💭", count: 4 }] },
      ],
      announcements: [
        { id: "dao-a-1", author: "Zuri Bennett", initials: "ZB", role: "Community host", time: "Yesterday", text: "The next Si Her DAO gathering is Wednesday at 6:00 PM. Bring one question or idea you’d like to explore together.", tone: "rose", reactions: [{ emoji: "📅", count: 6 }] },
      ],
      wins: [
        { id: "dao-w-1", author: "Talia Green", initials: "TG", time: "Today", text: "I shared my first proposal idea with the group today. It feels good to contribute, even while I’m still learning.", tone: "mint", reactions: [{ emoji: "💜", count: 5 }, { emoji: "👏", count: 2 }] },
      ],
      help: [
        { id: "dao-h-1", author: "Nia Williams", initials: "NW", time: "10:44 AM", text: "Can someone explain how a DAO proposal moves from an idea to a community decision?", tone: "violet", reactions: [{ emoji: "🙋", count: 3 }] },
        { id: "dao-h-2", author: "Zuri Bennett", initials: "ZB", role: "Community host", time: "11:02 AM", text: "It starts with conversation. We’ll walk through the steps in the next session and share a simple guide afterward.", tone: "rose", reactions: [{ emoji: "🙏", count: 2 }] },
      ],
    },
  },
];

export const channelLabels: Record<ChannelId, string> = {
  general: "general",
  announcements: "announcements",
  wins: "wins-and-progress",
  help: "ask-for-help",
};
