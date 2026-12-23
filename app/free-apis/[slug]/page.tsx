import type { Metadata } from "next";
import { pageMetadata } from "@/lib/seo";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import CopyCode from "@/components/copy-code";
import { KindBadge, ProviderIcon } from "@/components/free-apis-explorer";
import { freeApiProviders, freeTierScore, getProvider, providerCta } from "@/data/free-apis";

export function generateStaticParams() {
  return freeApiProviders.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const provider = getProvider(slug);
  if (!provider) return {};
  const kindLabel = { free: "free tier", trial: "trial credit", paid: "no free tier", unverified: "free tier unconfirmed" }[provider.kind];
  const title = provider.kind === "paid" || provider.kind === "unverified" ? `${provider.name} — ${kindLabel}` : `${provider.name} free tier`;
  const description = `${provider.name}: ${provider.freeTier} (${kindLabel}), ${provider.contextWindow} context, ${provider.modelCount} models, signup by ${provider.signup}. Base URL, code snippets and official pricing link.`;
  return pageMetadata({ title, description, path: `/free-apis/${provider.slug}` });
}

export default async function FreeApiDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const provider = getProvider(slug);
  if (!provider) notFound();

  const model = provider.models[0] ?? "model-name";
  const pythonSnippet = provider.baseUrl
    ? `from openai import OpenAI\n\nclient = OpenAI(\n    base_url="${provider.baseUrl}",\n    api_key="YOUR_${provider.slug.replaceAll("-", "_").toUpperCase()}_KEY",\n)\n\nresponse = client.chat.completions.create(\n    model="${model}",  # pick a model from the list above\n    messages=[{"role": "user", "content": "Hello!"}],\n)\nprint(response.choices[0].message.content)`
    : "";
  const jsSnippet = provider.baseUrl
    ? `import OpenAI from "openai";\n\nconst client = new OpenAI({\n  baseURL: "${provider.baseUrl}",\n  apiKey: process.env.${provider.slug.replaceAll("-", "_").toUpperCase()}_KEY,\n});\n\nconst response = await client.chat.completions.create({\n  model: "${model}", // pick a model from the list above\n  messages: [{ role: "user", content: "Hello!" }],\n});\nconsole.log(response.choices[0].message.content);`
    : "";

  return (
    <div className="page-wrap">
      <section className="detail-hero">
        <div className="breadcrumbs">
          <Link href="/free-apis"><ArrowLeft aria-hidden="true" size={13} /> Free APIs</Link>
          <span aria-hidden="true">/</span>
          <span>{provider.name}</span>
        </div>
        <div className="detail-title-row">
          <div>
            <div className="fa-detail-head">
              <ProviderIcon provider={provider} size={52} />
              <span className="eyebrow">{provider.tagline}</span> <KindBadge kind={provider.kind} />
            </div>
            <h1>{provider.name}</h1>
            <p>{provider.rateLimits}. {provider.modelCount} models, {provider.contextWindow} context window, signup by {provider.signup}{provider.kind === "trial" ? " — trial credit, not a recurring free tier" : provider.kind === "paid" ? " — this provider is NOT free" : provider.kind === "unverified" ? " — free tier could not be confirmed, do not assume it is free" : ""}.</p>
            <div className="hero-actions">
              <a className="button button-primary" href={provider.getKeyUrl} target="_blank" rel="noreferrer">
                {provider.kind === "free" ? "Get a free key" : providerCta(provider.kind)} <ArrowUpRight aria-hidden="true" size={14} />
              </a>
              <a className="button" href={provider.docsUrl} target="_blank" rel="noreferrer">
                Docs <ArrowUpRight aria-hidden="true" size={14} />
              </a>
            </div>
          </div>
          <div className="detail-score">
            <strong>{provider.kind === "paid" || provider.kind === "unverified" ? "—" : freeTierScore(provider)}</strong>
            <span>{provider.kind === "paid" || provider.kind === "unverified" ? "not scored — no free tier" : "free-tier score / 100"}</span>
          </div>
        </div>
      </section>

      <div className="detail-layout">
        <div>
          <section className="panel">
            <h2>{provider.kind === "paid" || provider.kind === "unverified" ? "Models" : "Free models"}</h2>
            <div className="card-tags">
              {provider.models.map((m) => <span className="tag" key={m}>{m}</span>)}
              {provider.modelCount > provider.models.length && (
                <span className="tag">+{provider.modelCount - provider.models.length} more</span>
              )}
            </div>
          </section>

          {provider.baseUrl ? (
            <>
              <section className="panel">
                <h2>Base URL</h2>
                <div className="fa-baseurl">
                  <code>{provider.baseUrl}</code>
                  <CopyCode value={provider.baseUrl} label="Copy base URL" />
                </div>
                <p className="fa-card-note">OpenAI-compatible: swap the base URL and key in the OpenAI SDK, keep the rest of your code.</p>
              </section>
              <section className="panel">
                <h2>Python</h2>
                <pre className="code-block">{pythonSnippet}</pre>
                <CopyCode value={pythonSnippet} label="Copy Python snippet" />
              </section>
              <section className="panel">
                <h2>JavaScript</h2>
                <pre className="code-block">{jsSnippet}</pre>
                <CopyCode value={jsSnippet} label="Copy JS snippet" />
              </section>
            </>
          ) : (
            <section className="panel">
              <h2>Getting started</h2>
              <p className="fa-card-note">
                This provider does not publish a simple OpenAI-compatible base URL — follow its docs for the
                exact endpoint and request format.
              </p>
              <a className="text-link" href={provider.docsUrl} target="_blank" rel="noreferrer">
                Open the docs <ArrowUpRight aria-hidden="true" size={13} />
              </a>
            </section>
          )}
        </div>

        <aside>
          <section className="panel">
            <h3>{provider.kind === "paid" || provider.kind === "unverified" ? "Status" : "Free tier"}</h3>
            <dl className="detail-meta">
              <div><dt>Headline</dt><dd>{provider.freeTier}</dd></div>
              <div><dt>{provider.kind === "paid" || provider.kind === "unverified" ? "Pricing status" : "Rate limits"}</dt><dd>{provider.rateLimits}</dd></div>
              <div><dt>Context window</dt><dd>{provider.contextWindow}</dd></div>
              <div><dt>Models</dt><dd>{provider.modelCount}</dd></div>
              <div><dt>Type</dt><dd>{{ free: "Free tier", trial: "Trial credit", paid: "No free tier", unverified: "Free tier unconfirmed" }[provider.kind]}</dd></div>
              <div><dt>Signup</dt><dd>{provider.signup}</dd></div>
              <div><dt>Free-tier score</dt><dd>{provider.kind === "paid" || provider.kind === "unverified" ? "— (not scored)" : `${freeTierScore(provider)} / 100`}</dd></div>
            </dl>
          </section>
          <section className="panel">
            <h3>Source</h3>
            <p className="fa-card-note">
              Status checked {provider.lastVerified} against the provider&apos;s official pricing/docs.
              Offers change often — confirm on the source page before building on a number.
            </p>
            <a className="text-link" href={provider.sourceUrl} target="_blank" rel="noreferrer">
              Official source <ArrowUpRight aria-hidden="true" size={13} />
            </a>
          </section>
        </aside>
      </div>
    </div>
  );
}
