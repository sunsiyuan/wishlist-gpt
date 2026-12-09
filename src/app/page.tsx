import Image from "next/image";
import Link from "next/link";
import { AddToChatGpt } from "./AddToChatGpt";
import ListedOn from "./components/ListedOn";
import { getChatGptAppUrl } from "../lib/chatgpt";
import { getSiteUrl } from "../lib/siteUrl";
import { launchUrl } from "../lib/launch";

// One example list, shown twice: as the owner sees it in ChatGPT, and as family sees the link.
const EXAMPLE = [
  { id: "lego", domain: "lego.com", title: "LEGO Classic Medium Creative Brick Box", price: "$34.99", img: "/preview/lego.jpg", note: "Any LEGO Classic set is fine", family: "taken" },
  { id: "crayola", domain: "walmart.com", title: "Crayola Inspiration Art Case", price: "$24.97", img: "/preview/crayola.jpg", note: null, family: "available" },
  { id: "camera", domain: "polaroid.com", title: "Polaroid OneStep 2 Instant Camera", price: "$119.99", img: "/preview/camera.jpg", note: null, family: "yours" },
] as const;

const STEPS = [
  {
    title: "Make lists by chatting",
    body: "“Start Mia’s Christmas list and add the LEGO Classic box.” ChatGPT finds the product, photo and price. One list per person or occasion.",
  },
  {
    title: "Send one link",
    body: "Friends and family open it on any phone or computer. No app to install, no account to create.",
  },
  {
    title: "They claim it, you stay surprised",
    body: "“I’ll get this” stops double gifts. Who picked what stays hidden from you.",
  },
];

function Frame({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <figure className="m-0 flex flex-col gap-3">
      <figcaption className="text-xs font-extrabold uppercase tracking-[0.08em] text-secondary dark:text-secondary-dark">
        {label}
      </figcaption>
      <div className="rounded-card border border-border dark:border-border-dark bg-background-light dark:bg-background-dark-light shadow-card dark:shadow-card-dark p-4">
        {children}
      </div>
    </figure>
  );
}

function Card({ item, mode }: { item: (typeof EXAMPLE)[number]; mode: "owner" | "family" }) {
  const taken = mode === "family" && item.family === "taken";
  const yours = mode === "family" && item.family === "yours";
  return (
    <div className="flex flex-col overflow-hidden rounded-card border border-border dark:border-border-dark bg-background-light dark:bg-background-dark-light">
      <div className="relative aspect-square bg-white">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={item.img} alt={item.title} loading="lazy" className={`absolute inset-0 h-full w-full object-contain ${taken ? "opacity-40" : ""}`} />
        {taken ? (
          <span className="absolute top-1.5 right-1.5 rounded-pill bg-primary text-white px-2 py-0.5 text-[9px] font-extrabold">Taken</span>
        ) : null}
        {yours ? (
          <span className="absolute top-1.5 right-1.5 rounded-pill bg-accent text-accent-fg px-2 py-0.5 text-[9px] font-extrabold">You’re getting this</span>
        ) : null}
      </div>
      <div className={`flex flex-1 flex-col gap-0.5 p-2 ${taken ? "opacity-50" : ""}`}>
        <span className="text-[8.5px] font-extrabold uppercase tracking-[0.08em] text-secondary dark:text-secondary-dark">{item.domain}</span>
        <span className="text-[11px] font-semibold leading-snug line-clamp-2">{item.title}</span>
        {item.note ? <span className="text-[10px] italic text-secondary dark:text-secondary-dark line-clamp-1">“{item.note}”</span> : null}
        <span className="text-xs font-extrabold tabular-nums">{item.price}</span>
        {mode === "family" ? (
          <span className="mt-1 text-[10px]">
            {taken ? (
              <span className="text-secondary dark:text-secondary-dark">Grandma is getting this</span>
            ) : yours ? (
              <span className="font-bold text-accent">Buy it →</span>
            ) : (
              <span className="block rounded-[7px] border border-primary dark:border-primary-dark py-1 text-center font-bold">I’ll get this</span>
            )}
          </span>
        ) : null}
      </div>
    </div>
  );
}

export default function HomePage() {
  // Set once the plugin is listed in the ChatGPT directory; until then visitors add the MCP
  // server themselves.
  const chatGptAppUrl = getChatGptAppUrl();
  const mcpUrl = `${getSiteUrl()}/api/mcp`;
  // Search engines and AI assistants read this to say what the product is and what it costs.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "WebApplication",
    name: "WishlistGPT",
    url: getSiteUrl(),
    applicationCategory: "LifestyleApplication",
    operatingSystem: "Web, ChatGPT",
    description:
      "A gift-list app inside ChatGPT. Make lists with links to any store by chatting, share one link, and givers claim gifts without an account. Claims are hidden from the list owner.",
    offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
    publisher: { "@type": "Organization", name: "JustOG, Inc.", url: getSiteUrl() },
  };

  const primaryCta = chatGptAppUrl ? (
    <a
      href={chatGptAppUrl}
      target="_blank"
      rel="noopener noreferrer"
      className="rounded-button bg-accent text-accent-fg px-7 py-3 font-semibold hover:bg-accent/90 transition-colors"
    >
      Open in ChatGPT
    </a>
  ) : (
    <AddToChatGpt mcpUrl={mcpUrl} />
  );

  return (
    <div className="homepage-glow min-h-screen flex flex-col bg-background dark:bg-background-dark text-primary dark:text-primary-dark">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
      <ListedOn />
      <div className="mx-auto w-full max-w-5xl px-5 sm:px-8">
        <header className="flex items-center justify-between py-5">
          <div className="flex items-center gap-2">
            <Image src="/logo-64.png" alt="" width={28} height={28} className="rounded-[7px]" />
            <span className="font-semibold tracking-tight">WishlistGPT</span>
          </div>
          <Link
            href="/app"
            className="text-sm font-medium text-secondary dark:text-secondary-dark hover:text-primary dark:hover:text-primary-dark transition-colors"
          >
            Your lists
          </Link>
        </header>

        <section className="flex flex-col items-center text-center pt-12 sm:pt-16 pb-14">
          <h1 className="text-4xl sm:text-5xl font-semibold tracking-tight max-w-3xl text-balance">
            A gift list everyone can actually use.
          </h1>
          <p className="mt-5 text-lg text-secondary dark:text-secondary-dark max-w-2xl text-balance">
            Tell ChatGPT what you’d love — for a birthday, the holidays, Secret Santa or a wedding. Send one
            link. Friends and family open it in any browser, tap “I’ll get this”, and nobody buys the same
            thing twice.
          </p>
          <div className="mt-9 flex flex-col items-center gap-3">
            {primaryCta}
            <span className="text-xs text-secondary dark:text-secondary-dark">Free. Nobody you send it to needs an account.</span>
          </div>
        </section>

        <section className="pb-20 grid gap-8 md:grid-cols-2">
          <Frame label="You, in ChatGPT">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm font-bold">
                Mia’s Christmas <span className="font-medium text-secondary dark:text-secondary-dark">· 3 items</span>
              </span>
              <span className="text-[10px] font-bold text-secondary dark:text-secondary-dark">Gift link ✓</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {EXAMPLE.map((item) => (
                <Card key={item.id} item={item} mode="owner" />
              ))}
            </div>
            <p className="mt-3 text-[11px] text-secondary dark:text-secondary-dark">You never see what’s been claimed.</p>
          </Frame>
          <Frame label="Friends & family, from the link">
            <div className="mb-3">
              <span className="text-sm font-bold">Mia’s Christmas</span>
              <p className="m-0 text-[11px] text-secondary dark:text-secondary-dark">Tap “I’ll get this” so nobody buys it twice.</p>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {EXAMPLE.map((item) => (
                <Card key={item.id} item={item} mode="family" />
              ))}
            </div>
          </Frame>
        </section>

        <section className="pb-16">
          <div className="grid gap-6 sm:grid-cols-3">
            {STEPS.map((step, i) => (
              <div
                key={step.title}
                className="rounded-card border border-border dark:border-border-dark bg-background-light dark:bg-background-dark-light p-6"
              >
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-accent text-accent-fg text-sm font-bold mb-4">
                  {i + 1}
                </div>
                <h3 className="font-semibold mb-1.5">{step.title}</h3>
                <p className="text-sm text-secondary dark:text-secondary-dark leading-relaxed">{step.body}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="pb-24">
          <div className="rounded-card border border-border dark:border-border-dark bg-sunken dark:bg-sunken-dark p-6 sm:p-8 text-center">
            <h2 className="text-xl font-semibold tracking-tight">Givers can ask ChatGPT too</h2>
            <p className="mt-2 text-secondary dark:text-secondary-dark max-w-2xl mx-auto">
              Paste the link and ask “what should I get Mia under $30?” ChatGPT reads the list, picks something
              still available, and reserves it — then hands over the link to buy.
            </p>
          </div>
        </section>

        <footer className="border-t border-border dark:border-border-dark py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-sm text-secondary dark:text-secondary-dark">
          <span>© {new Date().getFullYear()} WishlistGPT</span>
          <nav className="flex items-center gap-5">
            <Link href="/app" className="hover:text-primary dark:hover:text-primary-dark transition-colors">
              Your lists
            </Link>
            <Link href="/faq" className="hover:text-primary dark:hover:text-primary-dark transition-colors">
              FAQ
            </Link>
            <Link href="/guides" className="hover:text-primary dark:hover:text-primary-dark transition-colors">
              Guides
            </Link>
            <Link href="/gifts" className="hover:text-primary dark:hover:text-primary-dark transition-colors">
              Gift picks
            </Link>
            <a href={launchUrl("/")} className="hover:text-primary dark:hover:text-primary-dark transition-colors">
              Gift Launch
            </a>
            <Link href="/privacy" className="hover:text-primary dark:hover:text-primary-dark transition-colors">
              Privacy
            </Link>
            <Link href="/terms" className="hover:text-primary dark:hover:text-primary-dark transition-colors">
              Terms
            </Link>
          </nav>
        </footer>
      </div>
    </div>
  );
}
