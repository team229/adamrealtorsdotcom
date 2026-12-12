/**
 * Single source of truth for the site's content.
 * Mirrors the content model used by the original adamtherealtor.com build.
 */

export interface NavItem {
  label: string;
  href: string;
  external?: boolean;
}

export interface NavGroup extends NavItem {
  items?: NavItem[];
}

export interface SocialLink {
  label: string;
  href: string;
  bg: string;
  icon: 'instagram' | 'x' | 'facebook' | 'linkedin' | 'youtube';
}

export interface Faq {
  id: string;
  question: string;
  answer: string;
}

export interface ContactMethod {
  id: string;
  icon: 'phone' | 'mail' | 'map-pin';
  label: string;
  value: string;
  detail: string;
  href: string;
}

/**
 * Canonical origin of the deployed site.
 * Set PUBLIC_SITE_URL at build time to match the live domain
 * (e.g. PUBLIC_SITE_URL=https://adamrealtorsdotcom.com npm run build).
 */
export const SITE_URL = import.meta.env.PUBLIC_SITE_URL || 'https://www.adamtherealtor.com';

export const site = {
  name: 'Adam Shaaban | Century 21 Realtor',
  url: SITE_URL,
  agentName: 'Adam',
  agentFullName: 'Adam Shaaban',
  agentTitle: 'Southern California Realtor',
  agentBio: [
    "I'm Adam Shaban, a real estate agent at Century 21. I'm here to help you through every step of the way and will work with you to make sure the home buying/selling process is great and successful.",
    'I was born in Jordan and grew up in the Emirates. I have been living in Southern California since 2007.',
    'I have been in sales for more than 10 years and am known for my professionalism, deep knowledge, and negotiation skills.',
    "I'm here to help you through every step of the way and will work with you to make sure the home buying/selling process is great and successful.",
  ],
  phone: '323-707-2707',
  phoneHref: 'tel:+13237072707',
  email: 'Adam.shaaban@c21affiliated.com',
  address: '5241 E. Santa Ana Canyon Rd, Suite 100 Anaheim, CA 92807',
  dre: 'DRE #02254921',
  brokerage: 'Century 21 Affiliated',
  portrait: '/images/adam-portrait.png',
} as const;

/** Canonical locations used for internal linking, navigation and schema. */
export interface CityPage {
  name: string;
  slug: string;
  route: string;
}

export const cityPages: CityPage[] = [
  { name: 'Anaheim', slug: 'anaheim-ca-home-for-sale', route: '/anaheim-ca-home-for-sale/' },
  { name: 'Fullerton', slug: 'fullerton-ca-home-for-sale', route: '/fullerton-ca-home-for-sale/' },
  {
    name: 'Garden Grove',
    slug: 'garden-grove-ca-home-for-sale',
    route: '/garden-grove-ca-home-for-sale/',
  },
  {
    name: 'Huntington Beach',
    slug: 'huntington-beach-ca-home-for-sale',
    route: '/huntington-beach-ca-home-for-sale/',
  },
  { name: 'Irvine', slug: 'irvine-ca-home-for-sale', route: '/irvine-ca-home-for-sale/' },
  { name: 'Long Beach', slug: 'long-beach-ca-home-for-sale', route: '/long-beach-ca-home-for-sale/' },
  {
    name: 'Newport Beach',
    slug: 'newport-beach-ca-home-for-sale',
    route: '/newport-beach-ca-home-for-sale/',
  },
  { name: 'Orange', slug: 'orange-ca-home-for-sale', route: '/orange-ca-home-for-sale/' },
  {
    name: 'Westminster',
    slug: 'westminster-ca-home-for-sale',
    route: '/westminster-ca-home-for-sale/',
  },
];

/**
 * Full Orange County service area for the listings city filter. The dropdown
 * only filters the CRMLS inventory; these extra cities are not city pages.
 */
export const serviceAreaCities: string[] = [
  ...cityPages.map((city) => city.name),
  'Santa Ana',
  'Costa Mesa',
  'Tustin',
  'Buena Park',
  'La Habra',
  'Placentia',
  'Yorba Linda',
  'Fountain Valley',
  'Seal Beach',
  'Cypress',
  'Villa Park',
];

export const neighborhoodNewsUrl =
  'https://engage.century21.com/neighborhood_news/page?agent_uuid=a22c6308-ef0b-4be8-8764-be65c7effe93&status=active&days=30&from_email=false&ptype=1%2C2%2C3%2C4%2C5%2C7%2C9';

/** Internal route so the header nav never leaves the site. */
export const neighborhoodNewsHref = '/neighborhood-news/';

export const valuationWidgetUrl =
  'https://app.cloudcma.com/api_widget/806ed06610f9789526ca7ec97a55a11d/show?post_url=https://app.cloudcma.com&source_url=ua';

/** Internal route so the header nav never leaves the site. */
export const homeValuationHref = '/home-valuation/';

/** Internal listings route (data snapshot built from MoxiWorks). */
export const searchHomesHref = '/listings/';

/** Primary navigation. Groups without items render as a single link. */
export const nav: NavGroup[] = [
  { label: 'Home', href: '/' },
  {
    label: 'Buy',
    href: '/buyers/',
    items: [
      { label: 'Buying Guide', href: '/buyers/' },
      { label: 'Search Homes for Sale', href: searchHomesHref },
      { label: 'Get Pre-Approved', href: '/mortgage/' },
      { label: 'Request a Consultation', href: '/contact/' },
    ],
  },
  {
    label: 'Sell',
    href: '/sellers/',
    items: [
      { label: 'Selling Guide', href: '/sellers/' },
      { label: 'Get a Home Value Estimate', href: homeValuationHref },
      { label: 'Request a Consultation', href: '/contact/' },
    ],
  },
  {
    label: 'Get a Mortgage',
    href: '/mortgage/',
    items: [
      { label: 'Mortgage Center', href: '/mortgage/' },
      { label: 'Payment Calculator', href: '/mortgage/#calculator' },
      { label: 'Affordability Calculator', href: '/mortgage/#affordability' },
      { label: 'Closing Costs', href: '/mortgage/#closing-costs' },
    ],
  },
  { label: 'About', href: '/about/' },
  { label: 'Blog', href: '/blog/' },
];

/** Social profiles rendered in the footer. */
export const socials: SocialLink[] = [
  {
    label: 'Instagram',
    href: 'https://www.instagram.com/adam.socal.realtor/',
    bg: '#E1306C',
    icon: 'instagram',
  },
  { label: 'X', href: 'https://x.com', bg: '#000000', icon: 'x' },
  {
    label: 'Facebook',
    href: 'https://www.facebook.com/profile.php?id=61578765337089',
    bg: '#1877F2',
    icon: 'facebook',
  },
  {
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/in/osama-adam-shaban-310b06201',
    bg: '#0A66C2',
    icon: 'linkedin',
  },
  {
    label: 'YouTube',
    href: 'https://www.youtube.com/@adam.realestate-agent',
    bg: '#FF0000',
    icon: 'youtube',
  },
];

export const contact = {
  meta: {
    title: 'Contact Adam Shaaban | Century 21 Affiliated',
    description:
      'Talk to Adam Shaaban about buying, selling, or investing in Southern California real estate. Free consultation, no pressure — call, text, or send a message.',
    ogImage: `${SITE_URL}/images/adam-portrait.png`,
  },
  hero: {
    badge: "Let's Talk",
    headline: "I'm Here to Help",
    subheadline:
      "Whether you're buying, selling, or just have a question, send me your information below and I'll personally get back to you.",
  },
  formTitle: 'Send us a Message and will get back ASAP',
  promise: {
    title: 'My Promise',
    body: 'I personally respond to every inquiry within 2 hours during business hours. No bots, no assistants — just me.',
    facts: [
      { id: 'pf1', label: 'Response time', value: 'Under 2 hrs' },
      { id: 'pf2', label: 'Office hours', value: 'Mon–Sat, 8am–7pm PT' },
      { id: 'pf3', label: 'Availability', value: 'Accepting new clients' },
    ],
  },
  socialProof: {
    responseTime: '< 2 hrs',
    satisfactionRate: '98%',
    clientsHelped: '500+',
    yearsInSoCal: '12+',
  },
  stats: [
    { value: '< 2 hrs', label: 'Avg. response time' },
    { value: '98%', label: 'Client satisfaction' },
    { value: '500+', label: 'Clients helped' },
    { value: '12+', label: 'Years in SoCal' },
  ],
  contactMethods: [
    {
      id: 'cm1',
      icon: 'phone',
      label: 'Call or Text',
      value: '323-707-2707',
      detail: 'Call or text Adam directly',
      href: 'tel:+13237072707',
    },
    {
      id: 'cm2',
      icon: 'mail',
      label: 'Email',
      value: 'Adam.shaaban@c21affiliated.com',
      detail: 'Send Adam a message anytime',
      href: 'mailto:Adam.shaaban@c21affiliated.com',
    },
    {
      id: 'cm3',
      icon: 'map-pin',
      label: 'Office',
      value: 'Anaheim Hills, California',
      detail: 'Serving Southern California',
      href: '#',
    },
  ] satisfies ContactMethod[],
  inquiryTypes: [
    { id: 'iq1', label: 'I want to buy a home' },
    { id: 'iq2', label: 'I want to sell my home' },
    { id: 'iq3', label: "I'm an investor" },
    { id: 'iq4', label: 'I want to rent' },
    { id: 'iq5', label: 'I have a general question' },
  ],
  faqs: [
    {
      id: 'faq1',
      question: 'How quickly do you respond?',
      answer:
        'I personally respond to every message within 2 hours during business hours (Mon–Sat, 8am–7pm PT). For urgent matters, call or text directly.',
    },
    {
      id: 'faq2',
      question: 'Is the initial consultation really free?',
      answer:
        "Absolutely. There's no cost, no obligation, and no pressure. I believe in earning your trust before asking for your business.",
    },
    {
      id: 'faq3',
      question: 'Do you work with first-time buyers?',
      answer:
        "Yes — first-time buyers are some of my favorite clients. I'll walk you through every step, explain everything clearly, and make sure you feel confident at closing.",
    },
    {
      id: 'faq4',
      question: 'How much should I budget for a down payment and closing costs?',
      answer:
        'Your upfront costs depend on your loan program, purchase price, and available assistance. Adam can help you compare realistic down-payment options, estimate closing costs, and plan a comfortable monthly payment before you start touring homes.',
    },
    {
      id: 'faq5',
      question: 'Should I get pre-approved before I start looking at homes?',
      answer:
        'Yes. A pre-approval helps you understand your buying range, strengthens your offer, and lets you move quickly when the right home appears. Adam can help you prepare for the process and connect you with trusted lending resources.',
    },
    {
      id: 'faq6',
      question: 'How do you determine what my home is worth?',
      answer:
        "Adam reviews recent comparable sales, your home's condition and features, local buyer demand, and current competition. You will receive a clear pricing strategy designed to attract qualified buyers while protecting your goals.",
    },
    {
      id: 'faq7',
      question: 'What should I do before listing my home for sale?',
      answer:
        'Start with a walkthrough and pricing consultation. Adam will help you prioritize repairs, staging, photography, timing, and marketing so you can focus on the updates most likely to improve your sale outcome.',
    },
    {
      id: 'faq8',
      question: 'Can I buy a new home before selling my current one?',
      answer:
        'Often, yes. The best approach depends on your equity, financing, timeline, and comfort with risk. Adam can help you compare sale-first, buy-first, and contingency strategies so you can make a confident plan.',
    },
  ] satisfies Faq[],
  notReady: {
    title: 'Not ready to reach out yet?',
    body: "Explore the tools and resources below — and come back when you're ready. I'll be here.",
    tools: [
      {
        id: 't1',
        icon: 'home',
        title: 'Get My Home Value',
        body: 'Get an instant, data-driven estimate for your Southern California home.',
        href: homeValuationHref,
      },
      {
        id: 't2',
        icon: 'calculator',
        title: 'Buyers Guide',
        body: 'Search, offer, inspect, close — a step-by-step walkthrough of buying in Orange County.',
        href: '/buyers/',
      },
      {
        id: 't3',
        icon: 'trending-up',
        title: 'Sellers Guide',
        body: 'Pricing, preparation, marketing and negotiation — what selling actually involves.',
        href: '/sellers/',
      },
    ],
  },
};

export const footerLinks = {
  buy: [
    { label: 'Buyers Guide', href: '/buyers/' },
    { label: 'Search Homes', href: searchHomesHref },
    { label: 'Get Pre-Approved', href: '/contact/' },
    { label: 'About Adam', href: '/about/' },
  ],
  sell: [
    { label: 'Sellers Guide', href: '/sellers/' },
    { label: 'Get a Home Value Estimate', href: homeValuationHref },
    { label: 'Request a Consultation', href: '/contact/' },
    { label: 'Neighborhood News', href: neighborhoodNewsHref },
  ],
  areas: cityPages.map((city) => ({ label: city.name, href: city.route })),
  legal: [
    { label: 'Privacy Policy', href: '/privacy/' },
    { label: 'Terms of Use', href: '/terms/' },
    { label: 'Accessibility', href: '/accessibility/' },
  ],
};
