// Free AI API providers + local runtimes.
// Verified 2026-12-20 against each provider's official pricing/docs only.
// Trial/program credits are labelled kind: "trial" — not recurring free tiers.
// Popular providers with no free tier on official pages are kept and labelled
// kind: "paid"; ones whose free tier could not be confirmed are "unverified".
// Neither is scored or presented as free.

export type SignupFriction = "none" | "email" | "phone" | "card" | "unknown";
export type ProviderKind = "free" | "trial" | "paid" | "unverified";

export interface FreeApiProvider {
  slug: string;
  name: string;
  tagline: string;
  kind: ProviderKind;
  freeTier: string;
  rateLimits: string;
  /** Rough normalized free requests/day, used only for the free-tier score. */
  dailyRequests: number;
  contextWindow: string;
  contextTokens: number;
  models: string[];
  modelCount: number;
  signup: SignupFriction;
  baseUrl?: string;
  getKeyUrl: string;
  docsUrl: string;
  sourceUrl: string;
  icon: string;
  lastVerified: string;
}

export interface LocalRuntime {
  slug: string;
  name: string;
  type: string;
  tagline: string;
  baseUrl: string;
  downloadUrl: string;
  icon: string;
}

const icon = (slug: string) => `/icons/free-apis/${slug}.svg`;
const verified = "2026-12-20";

export const freeApiProviders: FreeApiProvider[] = [
  { slug: "google-ai-studio", name: "Google AI Studio", tagline: "Gemini family", kind: "free", freeTier: "Free tier · 1M context", rateLimits: "Free tier with 1M context; exact rate limits are shown in AI Studio (no numeric cap published in docs)", dailyRequests: 500, contextWindow: "1M", contextTokens: 1_000_000, models: ["Gemini Flash family", "Gemini Flash Lite", "Gemini Embedding", "Imagen"], modelCount: 17, signup: "email", baseUrl: "https://generativelanguage.googleapis.com/v1beta/openai/", getKeyUrl: "https://aistudio.google.com/apikey", docsUrl: "https://ai.google.dev/gemini-api/docs", sourceUrl: "https://ai.google.dev/gemini-api/docs/pricing", icon: icon("google-ai-studio"), lastVerified: verified },
  { slug: "groq", name: "Groq", tagline: "fastest inference", kind: "free", freeTier: "100 requests/day", rateLimits: "Main chat models: 10 requests/min, 100 requests/day, 8K tokens/min, 200K tokens/day on the free tier", dailyRequests: 100, contextWindow: "131K", contextTokens: 131_000, models: ["GPT-OSS 120B", "Qwen 27B class", "GPT-OSS 20B", "Groq Compound"], modelCount: 7, signup: "email", baseUrl: "https://api.groq.com/openai/v1", getKeyUrl: "https://console.groq.com/keys", docsUrl: "https://console.groq.com/docs", sourceUrl: "https://console.groq.com/docs/rate-limits", icon: icon("groq"), lastVerified: verified },
  { slug: "nvidia-nim", name: "NVIDIA NIM", tagline: "biggest catalog", kind: "free", freeTier: "40 requests/min", rateLimits: "40 requests per minute; official pages don't state a daily cap, exact model count or max context", dailyRequests: 1000, contextWindow: "varies", contextTokens: 131_000, models: ["GPT-OSS 120B", "DeepSeek family", "Llama family", "Qwen family", "Nemotron family"], modelCount: 5, signup: "unknown", baseUrl: "https://integrate.api.nvidia.com/v1", getKeyUrl: "https://build.nvidia.com", docsUrl: "https://docs.api.nvidia.com", sourceUrl: "https://build.nvidia.com", icon: icon("nvidia-nim"), lastVerified: verified },
  { slug: "openrouter", name: "OpenRouter", tagline: ":free model router", kind: "free", freeTier: "25+ models at $0", rateLimits: ":free models: 20 requests/min, 50 requests/day (1,000/day after buying $10 of credits)", dailyRequests: 50, contextWindow: "1M", contextTokens: 1_000_000, models: ["GLM Flash :free", "Gemma :free", "Nemotron :free", "Free Models Router"], modelCount: 25, signup: "email", baseUrl: "https://openrouter.ai/api/v1", getKeyUrl: "https://openrouter.ai/keys", docsUrl: "https://openrouter.ai/docs", sourceUrl: "https://openrouter.ai/pricing", icon: icon("openrouter"), lastVerified: verified },
  { slug: "vercel-ai-gateway", name: "Vercel AI Gateway", tagline: "one gateway, many models", kind: "free", freeTier: "Monthly credits", rateLimits: "Monthly gateway credits (quick-start mentions $5/month; not on the current pricing page). Card verification required", dailyRequests: 100, contextWindow: "1M", contextTokens: 1_000_000, models: ["GPT-OSS 120B", "Gemini Flash", "GLM Flash", "DeepSeek family"], modelCount: 12, signup: "card", baseUrl: "https://ai-gateway.vercel.sh/v1", getKeyUrl: "https://vercel.com/dashboard", docsUrl: "https://vercel.com/docs/ai-gateway", sourceUrl: "https://vercel.com/docs/ai-gateway", icon: icon("vercel-ai-gateway"), lastVerified: verified },
  { slug: "amd-radeon-cloud", name: "AMD Token Factory", tagline: "China-site daily points", kind: "free", freeTier: "Daily points allowance", rateLimits: "China-site Token Factory only: daily points cap, ~20 requests/min per account (the $10/day figure in docs is an example, not a guarantee)", dailyRequests: 200, contextWindow: "1M", contextTokens: 1_000_000, models: ["DeepSeek Flash family", "Qwen Flash class", "MiniCPM family"], modelCount: 5, signup: "email", baseUrl: "https://developer.amd.com.cn/radeon/api/v1", getKeyUrl: "https://developer.amd.com.cn/radeon", docsUrl: "https://amd-aim.github.io/radeon-cloud-docs", sourceUrl: "https://amd-aim.github.io/radeon-cloud-docs", icon: icon("amd-radeon-cloud"), lastVerified: verified },
  { slug: "requesty", name: "Requesty", tagline: "router with a free lane", kind: "free", freeTier: "200 requests/day", rateLimits: "200 requests per day on free models", dailyRequests: 200, contextWindow: "1M", contextTokens: 1_000_000, models: ["Laguna family", "Gemma 31B class", "Nemotron family"], modelCount: 12, signup: "email", baseUrl: "https://router.requesty.ai/v1", getKeyUrl: "https://app.requesty.ai", docsUrl: "https://docs.requesty.ai", sourceUrl: "https://docs.requesty.ai", icon: icon("requesty"), lastVerified: verified },
  { slug: "cerebras", name: "Cerebras", tagline: "wafer-scale speed", kind: "trial", freeTier: "$5 credit · 30 days", rateLimits: "$5 trial credit valid 30 days; verified payment method required. No permanent free tier", dailyRequests: 50, contextWindow: "65K", contextTokens: 65_000, models: ["GPT-OSS 120B", "Gemma 31B class"], modelCount: 2, signup: "card", baseUrl: "https://api.cerebras.ai/v1", getKeyUrl: "https://cloud.cerebras.ai", docsUrl: "https://inference-docs.cerebras.ai", sourceUrl: "https://inference-docs.cerebras.ai", icon: icon("cerebras"), lastVerified: verified },
  { slug: "cloudflare-workers-ai", name: "Cloudflare Workers AI", tagline: "edge inference", kind: "free", freeTier: "10,000 neurons/day", rateLimits: "10,000 neurons per day on the free plan; flagship Llama 3.3 70B context is 24K (varies by model)", dailyRequests: 300, contextWindow: "24K+", contextTokens: 24_000, models: ["GPT-OSS 120B", "Llama family", "Qwen Coder", "Whisper", "FLUX Schnell"], modelCount: 40, signup: "email", baseUrl: "https://api.cloudflare.com/client/v4/accounts/{account_id}/ai/v1", getKeyUrl: "https://dash.cloudflare.com", docsUrl: "https://developers.cloudflare.com/workers-ai", sourceUrl: "https://developers.cloudflare.com/workers-ai/platform/pricing", icon: icon("cloudflare-workers-ai"), lastVerified: verified },
  { slug: "cohere", name: "Cohere", tagline: "Command + embeddings", kind: "free", freeTier: "1,000 requests/month", rateLimits: "Trial key: 20 chat requests/min, 1,000 API calls/month, Command A 256K context", dailyRequests: 33, contextWindow: "256K", contextTokens: 256_000, models: ["Command A family", "Command R family", "Embed family", "Rerank"], modelCount: 12, signup: "email", baseUrl: "https://api.cohere.ai/compatibility/v1", getKeyUrl: "https://dashboard.cohere.com/api-keys", docsUrl: "https://docs.cohere.com", sourceUrl: "https://docs.cohere.com", icon: icon("cohere"), lastVerified: verified },
  { slug: "modelscope", name: "ModelScope", tagline: "Qwen home turf", kind: "free", freeTier: "Free quota (caveat)", rateLimits: "Free API quota exists, but the 2,000 requests/day figure is competition-participant framing — general quota not confirmed", dailyRequests: 500, contextWindow: "1M", contextTokens: 1_000_000, models: ["Qwen family", "DeepSeek family", "GLM family", "Qwen Embedding"], modelCount: 50, signup: "phone", baseUrl: "https://api-inference.modelscope.cn/v1", getKeyUrl: "https://modelscope.cn/my/myaccesstoken", docsUrl: "https://modelscope.cn/docs", sourceUrl: "https://modelscope.cn", icon: icon("modelscope"), lastVerified: verified },
  { slug: "z-ai", name: "Z.ai (Zhipu)", tagline: "GLM Flash free", kind: "free", freeTier: "GLM Flash models free", rateLimits: "GLM Flash models free with rate limits", dailyRequests: 500, contextWindow: "200K", contextTokens: 200_000, models: ["GLM 4.7 Flash", "GLM 4.5 Flash", "GLM 4 Flash"], modelCount: 4, signup: "phone", baseUrl: "https://api.z.ai/api/paas/v4", getKeyUrl: "https://z.ai/manage-apikey/apikey-list", docsUrl: "https://docs.z.ai", sourceUrl: "https://docs.z.ai", icon: icon("z-ai"), lastVerified: verified },
  { slug: "sambanova", name: "SambaNova", tagline: "fast open models", kind: "free", freeTier: "20 requests/day", rateLimits: "Free tier covers only gpt-oss-120b + gemma-4-31B-it (preview): 20 requests/min, 20 requests/day, 200K tokens/day", dailyRequests: 20, contextWindow: "128K", contextTokens: 128_000, models: ["gpt-oss-120b", "gemma-4-31B-it"], modelCount: 2, signup: "email", baseUrl: "https://api.sambanova.ai/v1", getKeyUrl: "https://cloud.sambanova.ai/apis", docsUrl: "https://docs.sambanova.ai", sourceUrl: "https://docs.sambanova.ai", icon: icon("sambanova"), lastVerified: verified },
  { slug: "ovhcloud", name: "OVHcloud AI Endpoints", tagline: "no account needed", kind: "free", freeTier: "Free models, anonymous", rateLimits: "Anonymous: 2 requests/min per IP per model on free models. Authenticated keys need a payment method", dailyRequests: 1000, contextWindow: "262K", contextTokens: 262_000, models: ["Qwen Guard family", "Stable Diffusion XL", "Riva TTS"], modelCount: 7, signup: "none", baseUrl: "https://oai.endpoints.kepler.ai.cloud.ovh.net/v1", getKeyUrl: "https://endpoints.ai.cloud.ovh.net", docsUrl: "https://docs.ovhcloud.com", sourceUrl: "https://docs.ovhcloud.com", icon: icon("ovhcloud"), lastVerified: verified },
  { slug: "alibaba-model-studio", name: "Alibaba Model Studio", tagline: "Qwen token grants", kind: "trial", freeTier: "1M tokens/model · 90 days", rateLimits: "1M free tokens per model for 90 days (Singapore region). Trial grant, not a recurring free tier", dailyRequests: 100, contextWindow: "1M", contextTokens: 1_000_000, models: ["Qwen Plus family", "Qwen Coder Plus"], modelCount: 5, signup: "phone", baseUrl: "https://dashscope-intl.aliyuncs.com/compatible-mode/v1", getKeyUrl: "https://bailian.console.alibabacloud.com", docsUrl: "https://www.alibabacloud.com/help/en/model-studio", sourceUrl: "https://www.alibabacloud.com/help/en/model-studio", icon: icon("alibaba-model-studio"), lastVerified: verified },
  { slug: "opencode-zen", name: "OpenCode Zen", tagline: "free models, OpenCode only", kind: "free", freeTier: "6 free models", rateLimits: "Limited-time free models inside OpenCode only — requests from outside OpenCode return 403", dailyRequests: 200, contextWindow: "1M", contextTokens: 1_000_000, models: ["Nemotron Ultra", "MiMo family", "Big Pickle"], modelCount: 6, signup: "email", baseUrl: "https://opencode.ai/inference/openai/v1", getKeyUrl: "https://opencode.ai/auth", docsUrl: "https://opencode.ai/docs/zen", sourceUrl: "https://opencode.ai/docs/zen", icon: icon("opencode-zen"), lastVerified: verified },
  { slug: "ai21-labs", name: "AI21 Labs", tagline: "Jamba credits", kind: "trial", freeTier: "$10 credits · 3 months", rateLimits: "$10 trial credits valid 3 months, no card required", dailyRequests: 50, contextWindow: "256K", contextTokens: 256_000, models: ["Jamba Mini", "Jamba Large"], modelCount: 2, signup: "email", baseUrl: "https://api.ai21.com/studio/v1", getKeyUrl: "https://studio.ai21.com/account/api-keys", docsUrl: "https://docs.ai21.com", sourceUrl: "https://docs.ai21.com", icon: icon("ai21-labs"), lastVerified: verified },
  { slug: "siliconflow", name: "SiliconFlow", tagline: "$1 starter credit", kind: "trial", freeTier: "$1 free credits", rateLimits: "$1 free credits on the international platform. Trial credit, not a recurring free tier", dailyRequests: 50, contextWindow: "131K", contextTokens: 131_000, models: ["Qwen 8B class", "GLM 9B class"], modelCount: 3, signup: "email", baseUrl: "https://api.siliconflow.com/v1", getKeyUrl: "https://cloud.siliconflow.com/account/ak", docsUrl: "https://docs.siliconflow.com", sourceUrl: "https://siliconflow.com/pricing", icon: icon("siliconflow"), lastVerified: verified },
  { slug: "nebius", name: "Nebius Token Factory", tagline: "Builder Program credit", kind: "trial", freeTier: "$25 Builder credit", rateLimits: "$25 Token Factory credit via the Builder Program. Program says no card, billing docs say bank card required — flagged", dailyRequests: 100, contextWindow: "128K", contextTokens: 128_000, models: ["Llama 70B class"], modelCount: 1, signup: "card", baseUrl: "https://api.tokenfactory.nebius.com/v1", getKeyUrl: "https://tokenfactory.nebius.com", docsUrl: "https://docs.nebius.com", sourceUrl: "https://dev.nebius.com/builders", icon: icon("nebius"), lastVerified: verified },
  // --- Not free: kept because people look for them, labelled honestly. ---
  { slug: "hugging-face", name: "Hugging Face Inference Providers", tagline: "every open model, paid", kind: "paid", freeTier: "No free tier", rateLimits: "Not free: official pricing gives free users no monthly credits. Pay-as-you-go through Inference Providers", dailyRequests: 0, contextWindow: "varies", contextTokens: 131_000, models: ["Llama family", "Qwen family", "DeepSeek family", "FLUX family"], modelCount: 135, signup: "email", baseUrl: "https://router.huggingface.co/v1", getKeyUrl: "https://huggingface.co/docs/inference-providers/pricing", docsUrl: "https://huggingface.co/docs/inference-providers", sourceUrl: "https://huggingface.co/docs/inference-providers/pricing", icon: icon("hugging-face"), lastVerified: verified },
  { slug: "deepseek", name: "DeepSeek", tagline: "cheap, but pay-per-token", kind: "paid", freeTier: "No free tier", rateLimits: "Not free: pay-per-token only on official pricing (cheap per token, but no free tier)", dailyRequests: 0, contextWindow: "varies", contextTokens: 128_000, models: ["DeepSeek Chat family", "DeepSeek Reasoner family"], modelCount: 3, signup: "email", baseUrl: "https://api.deepseek.com", getKeyUrl: "https://api-docs.deepseek.com", docsUrl: "https://api-docs.deepseek.com", sourceUrl: "https://api-docs.deepseek.com", icon: icon("deepseek"), lastVerified: verified },
  { slug: "llm7-io", name: "LLM7.io", tagline: "pay-as-you-go top-up", kind: "paid", freeTier: "No free tier", rateLimits: "Not free: pay-as-you-go top-up on the official site; no recurring free tier confirmed", dailyRequests: 0, contextWindow: "varies", contextTokens: 131_000, models: ["Open model families"], modelCount: 5, signup: "email", baseUrl: "https://api.llm7.io/v1", getKeyUrl: "https://llm7.io", docsUrl: "https://llm7.io", sourceUrl: "https://llm7.io", icon: icon("llm7-io"), lastVerified: verified },
  { slug: "ollama-cloud", name: "Ollama Cloud", tagline: "Ollama, hosted — paid", kind: "paid", freeTier: "No free tier", rateLimits: "Not free: pay per token with no included free usage on official pricing. The local Ollama app below is free", dailyRequests: 0, contextWindow: "varies", contextTokens: 131_000, models: ["GPT-OSS family", "Qwen family", "DeepSeek family"], modelCount: 19, signup: "email", baseUrl: "https://ollama.com/v1", getKeyUrl: "https://ollama.com/pricing", docsUrl: "https://docs.ollama.com/cloud", sourceUrl: "https://ollama.com/pricing", icon: icon("ollama-cloud"), lastVerified: verified },
  { slug: "mistral-ai", name: "Mistral AI", tagline: "free tier unconfirmed", kind: "unverified", freeTier: "Free tier unconfirmed", rateLimits: "Unconfirmed: no numeric free API tier on official pricing; API is pay-as-you-go and a key needs a billing plan", dailyRequests: 0, contextWindow: "256K", contextTokens: 256_000, models: ["Mistral Large family", "Mistral Small family", "Codestral family"], modelCount: 12, signup: "card", baseUrl: "https://api.mistral.ai/v1", getKeyUrl: "https://mistral.ai/pricing", docsUrl: "https://docs.mistral.ai", sourceUrl: "https://mistral.ai/pricing", icon: icon("mistral-ai"), lastVerified: verified },
  { slug: "nscale", name: "Nscale", tagline: "free tier unconfirmed", kind: "unverified", freeTier: "Free tier unconfirmed", rateLimits: "Unconfirmed: official docs say early users may be eligible for credit; conflicting $5 starter claims, nothing confirmed as a free tier", dailyRequests: 0, contextWindow: "128K", contextTokens: 128_000, models: ["Llama family"], modelCount: 2, signup: "unknown", getKeyUrl: "https://docs.nscale.com", docsUrl: "https://docs.nscale.com", sourceUrl: "https://docs.nscale.com", icon: icon("nscale"), lastVerified: verified },
];

export const localRuntimes: LocalRuntime[] = [
  { slug: "ollama", name: "Ollama", type: "CLI + server", tagline: "One command and the model runs locally.", baseUrl: "localhost:11434/v1", downloadUrl: "https://ollama.com/download", icon: icon("ollama") },
  { slug: "lm-studio", name: "LM Studio", type: "Desktop app", tagline: "Discover, download and chat in a GUI.", baseUrl: "localhost:1234/v1", downloadUrl: "https://lmstudio.ai/download", icon: icon("lm-studio") },
  { slug: "llama-cpp", name: "llama.cpp", type: "Engine", tagline: "The engine everything else builds on.", baseUrl: "localhost:9931/v1", downloadUrl: "https://github.com/ggml-org/llama.cpp", icon: icon("llama-cpp") },
  { slug: "jan", name: "Jan", type: "Desktop app", tagline: "Open-source, fully offline chat app.", baseUrl: "localhost:1337/v1", downloadUrl: "https://jan.ai/download", icon: icon("jan") },
  { slug: "gpt4all", name: "GPT4All", type: "Desktop app", tagline: "Chat with your documents locally. API server is off by default — enable it in settings.", baseUrl: "localhost:4891/v1", downloadUrl: "https://gpt4all.io", icon: icon("gpt4all") },
  { slug: "vllm", name: "vLLM", type: "Inference server", tagline: "Production serving on your own GPU.", baseUrl: "localhost:8000/v1", downloadUrl: "https://docs.vllm.ai", icon: icon("vllm") },
  { slug: "mlx", name: "MLX", type: "Apple Silicon", tagline: "Fastest local inference on M-series Macs.", baseUrl: "localhost:8080/v1", downloadUrl: "https://github.com/ml-explore/mlx", icon: icon("mlx") },
  { slug: "llamafile", name: "llamafile", type: "Single binary", tagline: "One file: model + runtime. Download, run.", baseUrl: "localhost:8080/v1", downloadUrl: "https://github.com/mozilla-ocho/llamafile", icon: icon("llamafile") },
  { slug: "koboldcpp", name: "KoboldCpp", type: "Single binary", tagline: "llama.cpp tuned for writing and roleplay.", baseUrl: "localhost:5001/v1", downloadUrl: "https://github.com/LostRuins/koboldcpp", icon: icon("koboldcpp") },
];

/**
 * Free-tier score (0–100), transparent formula:
 *  - limits:  up to 45 pts, log-scaled normalized free requests/day (capped at 2,000);
 *             trial credits score half on limits — they run out, free tiers recur
 *  - context: up to 20 pts, log-scaled context window (1M = full marks)
 *  - signup:  up to 15 pts (none 15, email 12, phone/unknown 7, card 2)
 *  - models:  up to 20 pts, sqrt-scaled free model count
 * Paid and unverified providers score 0 and display "—": no free tier, no score.
 */
export function freeTierScore(p: FreeApiProvider): number {
  if (p.kind === "paid" || p.kind === "unverified") return 0;
  const limitsBase = 45 * (Math.log10(Math.min(p.dailyRequests, 2000) + 1) / Math.log10(2001));
  const limits = p.kind === "trial" ? limitsBase / 2 : limitsBase;
  const context = 20 * Math.min(1, Math.log10(p.contextTokens) / 6);
  const signup = { none: 15, email: 12, phone: 7, unknown: 7, card: 2 }[p.signup];
  const models = Math.min(20, Math.sqrt(p.modelCount) * 2.2);
  return Math.round(limits + context + signup + models);
}

export const freeApiStats = {
  providers: freeApiProviders.length,
  freeTiers: freeApiProviders.filter((p) => p.kind === "free").length,
  trials: freeApiProviders.filter((p) => p.kind === "trial").length,
  paid: freeApiProviders.filter((p) => p.kind === "paid").length,
  unverified: freeApiProviders.filter((p) => p.kind === "unverified").length,
  notFree: freeApiProviders.filter((p) => p.kind === "paid" || p.kind === "unverified").length,
  /** All indexed models across listed providers (not all free — see kind). */
  freeModels: freeApiProviders.reduce((sum, p) => sum + p.modelCount, 0),
  /** No-card count among free tiers + trials only. */
  noCard: freeApiProviders.filter(
    (p) => (p.kind === "free" || p.kind === "trial") && (p.signup === "none" || p.signup === "email" || p.signup === "phone"),
  ).length,
  noSignup: freeApiProviders.filter((p) => p.kind === "free" && p.signup === "none").length,
  localRuntimes: localRuntimes.length,
};

export function providerCta(kind: ProviderKind): string {
  if (kind === "trial") return "Get trial credit";
  if (kind === "paid") return "View pricing";
  if (kind === "unverified") return "Check current offer";
  return "Get key";
}

export function getProvider(slug: string): FreeApiProvider | undefined {
  return freeApiProviders.find((p) => p.slug === slug);
}
