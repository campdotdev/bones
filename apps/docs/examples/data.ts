// The timeline and the sample JSON endpoints use the same records.
const sales = [
  { name: "Olivia Martin", id: "maya", email: "olivia@example.com", amount: "$1,999.00" },
  { name: "Jackson Lee", id: "noah", email: "jackson@example.com", amount: "$349.00" },
  { name: "Isabella Nguyen", id: "elia", email: "isabella@example.com", amount: "$129.00" },
  { name: "William Chen", id: "leo", email: "william@example.com", amount: "$499.00" },
];

export const people = sales.map(({ id, name }) => ({ id, name }));

const messages = [
  ["New project brief", "The team is ready to start on Monday. Will you join us?"],
  ["Flight itinerary", "We land at noon and leave for the lake at two."],
  ["Design review", "Can we make the table headings easier to read?"],
  ["A few notes", "Thanks for sending your sketches over. I like the second one."],
].map(([subject, body], i) => ({ id: i + 1, sender: people[i], subject, body }));

const tasks = ["Audit color contrast", "Test mobile layouts", "Publish release notes"].map(
  (title, i) => ({ id: i + 1, title, owner: people[i], done: i < 2 }),
);

export const responses = {
  weeklySales: { total: "$24,780" },
  growth: { change: "18.2%" },
  trend: {
    path: "M0 90 Q18 63 36 70 T72 60 T108 51 T144 43 T180 32 T216 44 T252 33 T288 20 T324 27 T360 19 T396 15 L420 4",
  },
  arrivals: [
    { id: "headphones", name: "Studio Pro", price: "$249", photo: "headphones" },
    { id: "camera", name: "Alpha 7R", price: "$1,899", photo: "camera" },
  ],
  restaurants: [
    { id: "olive", name: "Olive & Vine", cuisine: "Italian" },
    { id: "juniper", name: "Juniper", cuisine: "French" },
  ],
  availability: { olive: ["6:15", "7:00", "8:30"], juniper: ["5:30", "6:45", "8:00"] },

  metrics: [
    { revenue: "$24,780", orders: "1,429", growth: ["12.4%", "8.2%"] },
    { revenue: "$92,658", orders: "5,074", growth: ["9.8%", "5.1%"] },
  ],
  history: [
    [
      22, 33, 30, 42, 37, 45, 53, 47, 52, 45, 37, 40, 58, 65, 61, 69, 74, 66, 60, 62, 77, 89, 81,
      85, 94,
    ],
    [
      40, 45, 48, 36, 30, 37, 51, 46, 55, 64, 60, 53, 66, 69, 65, 72, 68, 84, 94, 78, 83, 80, 76,
      89, 86,
    ],
  ],
  sales,
  featured: [
    { id: "headphones", title: "Studio headphones", price: "$249" },
    { id: "watch", title: "Classic watch", price: "$180" },
  ],
  products: [
    { id: "camera", title: "Digital camera", price: "$849" },
    { id: "speaker", title: "Portable speaker", price: "$135" },
    { id: "music-player", title: "Music player", price: "$149" },
  ],
  post: {
    author: people[0],
    date: "Yesterday at 4:38 PM",
    caption:
      "Out of office for a few days. A quiet morning on the lake before the next leg of the trip.",
    photo: "lake",
  },
  unread: messages.slice(0, 2),
  earlier: messages.slice(2),
  user: { ...people[0], handle: "@olivia" },
  profile: {
    cover: "mountains",
    bio: "Designer and photographer based in Lisbon. Keeping a field journal of quiet places.",
    posts: 148,
    followers: 924,
  },
  account: { ...people[1], workspace: "Personal workspace" },
  settings: { name: people[1].name, email: sales[1].email },
  headline: {
    title: "A slower route through the Alps",
    author: people[2],
    date: "May 19 · 4 min read",
  },
  article: {
    cover: "mountains",
    intro:
      "There’s a small wooden cabin where the trail meets the lake. We arrived just before sunrise, when the only sound was a pair of boots on the gravel.",
    paragraph:
      "The longer route takes another hour. It follows the water around the bend, past a stand of pine trees and up to the ridge.",
  },
  orders: people.map((person, i) => ({ id: 1024 + i, customer: person.name })),
  payments: Object.fromEntries(
    sales.map((person, i) => [
      1024 + i,
      { status: person.id === "leo" ? "Pending" : "Paid", amount: person.amount },
    ]),
  ),

  story: { title: "Designing for real data", date: "Apr 18, 2026" },
  summary: {
    text: "Set aside enough space for the most common length. Leave the paragraph free to grow if a translation needs another line.",
    readTime: "3 minutes",
  },
  contributors: people.map(({ id, name }) => ({ id, name, avatar: id })),
  issue: {
    labels: ["Design", "In progress", "Accessibility", "High priority", "Frontend"],
    updated: "today",
  },
  library: { title: "Component library" },
  release: {
    description: "Your shared components, typography, and color tokens are ready for review.",
    status: "Published",
  },
  delivery: { standard: "Your package arrives in three to five business days." },
  express: {
    description: "Next business day for orders before noon.",
    window: "Your delivery window is 9 AM to noon.",
  },
  gallery: { cover: "mountains", lake: "lake", camera: "camera" },
  report: { orders: 1429, revenue: 24780 },
  estimates: { CSV: "52 KB", JSON: "86 KB" },
  workspace: { name: "Studio" },
  counts: { Files: "24 documents", Activity: "3 changes", Team: "6 members" },

  team: { name: "Design systems" },
  collection: { title: "Component library", note: "Last reviewed on Friday." },
  files: [
    { id: "research", name: "Research and customer interviews" },
    { id: "quarterly", name: "Quarterly planning notes and priorities.pdf" },
    { id: "brand", name: "Brand guidelines for partner sites.png" },
  ],
  metadata: {
    research: { detail: "Shared folder", size: "8 files" },
    quarterly: { detail: "Updated today", size: "2 MB" },
    brand: { detail: "Updated yesterday", size: "4 MB" },
  },
  traffic: { Views: "24,890", Visitors: "8,104" },
  engagement: { Saves: "1,024", Shares: "630", Clicks: "3,820", Signups: "256" },

  invoices: [1042, 1041, 1040],
  billing: {
    1042: { status: "Due", total: "$120.00" },
    1041: { status: "Paid", total: "$85.00" },
    1040: { status: "Paid", total: "$85.00" },
  },
  contact: { email: sales[0].email },
  items: [
    { id: "headphones", name: "Studio headphones", variant: "Graphite", price: "$199" },
    { id: "watch", name: "Field watch", variant: "Midnight", price: "$89" },
  ],
  totals: { subtotal: "$288" },
  revenue: { total: "18,420" },
  comparison: { change: "12.4%", heights: [30, 42, 36, 55, 43, 67, 54, 74, 64, 85, 75, 96] },
  preview: { title: "A quiet morning by the lake", cover: "lake", readTime: "5 min read" },
  excerpt: {
    text: "Before the first ferry crosses the water, there’s a moment when the whole valley stands still.",
  },
  tasks,

  organization: { name: "Workspace" },
  usage: { storage: "54 GB" },
  membership: { count: 12 },
  cart: { subtotal: "128.50" },
  promotion: { discount: 0 },
  build: { name: "Preview deployment", columns: ["Open", "Closed", "Review", "Backlog"] },
  review: {
    status: "Queued",
    labels: ["Pending", "Approved", "Waiting for review"],
    counts: [10, 11, 12, 13],
  },
  translations: {
    german: "Aktualisierung der Benachrichtigungseinstellungen für alle Arbeitsbereiche",
    arabic: "إعدادات الحساب",
  },
  document: {
    message: "سيتم حفظ التغييرات في جميع مساحات العمل.",
    filename: "A document with a very long name that will not fit inside a narrow container.pdf",
  },
  wallet: { label: "Available balance" },
  balance: { amount: "$3,124.00" },
  author: { name: "Ada" },
  favorite: { name: "Ada", label: "Favorite" },
  plan: { title: "Team plan" },
  benefits: { description: "Plan details and account limits" },
  price: { amount: "1,480" },
  total: { amount: "1,480" },
  introduction: { text: "This paragraph reserves two lines inside its padding and border." },
  body: {
    text: "This longer paragraph can grow beyond its three reserved lines as the available width changes.",
  },
};
