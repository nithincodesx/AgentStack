import type { Metadata } from "next";
import FreeApisExplorer from "@/components/free-apis-explorer";
import { freeApiStats } from "@/data/free-apis";

export const metadata: Metadata = {
  title: "Free AI APIs and models",
  description: `Every free way to run an AI model: ${freeApiStats.freeTiers} verified free tiers, ${freeApiStats.trials} trial credits, plus ${freeApiStats.notFree} popular providers with no free tier (or unconfirmed), labelled honestly — checked against official pricing/docs, plus local runtimes that need no account.`,
  alternates: { canonical: "/free-apis" },
  openGraph: { url: "/free-apis", type: "website" },
  twitter: { card: "summary_large_image" },
};

const faqs = [
  {
    q: "Is there a free AI API that needs no credit card?",
    a: "Yes — most providers here work without one. Google AI Studio and Groq only need an email, and OVHcloud AI Endpoints answer anonymously with no account at all. Use the No card and No signup filters to see them. Anything labelled trial credit is a one-off grant, not a recurring free tier.",
  },
  {
    q: "Which free tier has the highest limits?",
    a: "It depends what you count. By per-minute rate, NVIDIA NIM (40/min) leads; Google AI Studio pairs a free tier with a 1M context window but only shows exact limits in its dashboard; OpenRouter gives 50 free requests/day across 25+ models. The free-tier score blends limits, context, signup friction and model count so you can sort by it.",
  },
  {
    q: "Can I ship something to production on a free tier?",
    a: "Prototype on them, yes. Production, rarely — free tiers usually have no uptime promise, tight rate limits, and some forbid commercial use outright. Build on free, price the paid tier before you launch.",
  },
  {
    q: "What does OpenAI-compatible actually mean?",
    a: "The provider accepts the same request shape as the OpenAI SDK. You swap two lines — the base URL and the API key — and the rest of your code stays unchanged. Almost every provider listed here works that way; each detail page has copy-paste snippets.",
  },
  {
    q: "Why are Hugging Face, DeepSeek and Mistral listed if they are not free?",
    a: "Because people look for them here. Checked against official pricing on 2026-12-20, Hugging Face, DeepSeek, LLM7.io and Ollama Cloud have no free tier, and Mistral and Nscale could not be confirmed — so they are labelled no free tier / free tier unconfirmed, get no score, and sort last. Use the Not free filter to see only them.",
  },
  {
    q: "Do I need a GPU to run a model locally?",
    a: "No. llama.cpp and GPT4All run smaller models on an ordinary laptop CPU, and any recent Mac runs them well through MLX. A GPU buys speed and bigger models, not access.",
  },
];

export default function FreeApisPage() {
  return (
    <div className="page-wrap">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "FAQPage",
            mainEntity: faqs.map((f) => ({
              "@type": "Question",
              name: f.q,
              acceptedAnswer: { "@type": "Answer", text: f.a },
            })),
          }),
        }}
      />
      <section className="fa-hero">
        <span className="eyebrow">Free APIs · verified against official docs 2026-12-20</span>
        <h1>Every free way to<br />run a <span>model.</span></h1>
        <p className="hero-copy">
          {freeApiStats.freeTiers} verified free tiers and {freeApiStats.trials} trial credits — plus{" "}
          {freeApiStats.notFree} popular providers with no free tier (or unconfirmed), labelled honestly.
          Rate limits, context windows, signup friction and the models you actually get.
        </p>
      </section>

      <FreeApisExplorer />

      <section className="section fa-faq">
        <div className="section-heading">
          <div>
            <span className="eyebrow">Straight answers</span>
            <h2>Questions people actually ask</h2>
          </div>
        </div>
        <div className="fa-faq-list">
          {faqs.map((f) => (
            <details key={f.q} className="fa-faq-item">
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </section>
    </div>
  );
}
