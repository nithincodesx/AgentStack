// Video skills for coding agents, curated from GitHub search on 2026-12-20.
// Stars/forks are that day's snapshot — refresh before quoting them as live.

export type VideoSkillCategory =
  | "Motion graphics"
  | "Video editing"
  | "Shorts & Reels"
  | "AI video prompts"
  | "Animation & 3D"
  | "Captions & voice"
  | "Toolkits & lists";

export interface VideoSkill {
  slug: string;
  name: string;
  repo: string;
  repoUrl: string;
  description: string;
  category: VideoSkillCategory;
  stars: number;
  forks: number;
  worksWith: string[];
  stack: string[];
  skillCount?: number;
  icon: string;
  lastChecked: string;
}

const icon = (slug: string) => `/icons/video-skills/${slug}.svg`;
const checked = "2026-12-20";
const CC = "Claude Code";
const CX = "Codex";
const CU = "Cursor";
const CP = "Copilot";
const GM = "Gemini CLI";

type Row = [string, string, string, string, VideoSkillCategory, number, number, string[], string[], number?];
const rows: Row[] = [
  ["hyperframes", "HyperFrames", "heygen-com/hyperframes", "HeyGen's open-source video editor for agents: write HTML, render MP4, remake existing footage from a prompt.", "Toolkits & lists", 110857, 10358, [CC, CX], ["HyperFrames", "GSAP", "FFmpeg"]],
  ["video-shotcraft", "Video Shotcraft", "Vincentwei1021/video-shotcraft", "Cinematic, editable product promos in Remotion: 124 shot recipe cards, motion previews, beat sync and sound design.", "Motion graphics", 28066, 2548, [CC, CX], ["Remotion", "CapCut"]],
  ["rea-video", "Rea Video", "JuneYaooo/rea-video", "Reverse-engineers any video shot by shot — filmed, AI-generated or coded — and explains how to remake it.", "Video editing", 20567, 2900, [CC, CX], ["FFmpeg", "Remotion", "Whisper"]],
  ["ffmpeg-skill", "FFmpeg Skill", "kajisho5/ffmpeg-skill", "Local video editor for coding agents: 41 FFmpeg tools plus an MCP server. Cut, caption, reframe, loudness, platform exports — no cloud, no keys.", "Video editing", 18044, 1374, [CC, CX, CU, GM], ["FFmpeg", "Whisper", "MCP"], 41],
  ["opencreator", "OpenCreator", "krillinai/OpenCreator", "Creator workspace powered by Codex: download, translate and dub video in 120+ languages, edit with agents in one place.", "Toolkits & lists", 15146, 1737, [CX], ["TTS", "FFmpeg", "Dubbing"]],
  ["stickman-video-director", "Stickman Video Director", "doorlessai/stickman-video-director", "Turns a script into animated stickman videos for faceless YouTube, Shorts and TikTok: 20+ styles, voiceover, captions, SFX.", "Shorts & Reels", 12827, 2130, [CC, CX], ["Python", "TTS", "Captions"]],
  ["youtube-agent-skill", "YouTube Agent Skill", "Jakeschincariol/youtube-agent-skill", "Eleven skills that run a YouTube channel: hook-scored scripts, title/thumbnail pairing, retention reading and a Shorts cutter.", "Shorts & Reels", 10762, 2833, [CC], ["YouTube", "Retention"], 11],
  ["explainer-video", "Explainer Video", "doorlessai/explainer-video", "Recreates the visual styles of 100+ viral explainer channels (Vox, Kurzgesagt, 3Blue1Brown) in pure Three.js and Canvas code.", "Animation & 3D", 4232, 639, [CC, CX, CU], ["Three.js", "Manim", "Remotion"]],
  ["awesome-claude-video-skills", "Awesome Claude Video Skills", "zhuyansen/awesome-claude-video-skills", "Curated index of 180 open-source video skills and toolkits for coding agents, grouped by type and security-graded.", "Toolkits & lists", 4070, 400, [CC, CX], ["Remotion", "HyperFrames"], 180],
  ["openchatcut", "OpenChatCut", "0xsline/OpenChatCut", "Local-first conversational video editor: professional multi-track timeline, agent skills, MCP integration, Remotion rendering.", "Video editing", 3694, 573, [CC, CX], ["Remotion", "FFmpeg", "MCP"]],
  ["herk-edit-kit", "Herk Edit Kit", "nateherkai/herk-edit-kit", "Edit videos, reels and Shorts with transcript-driven cuts, storytelling structure and 406 motion-graphics cards.", "Video editing", 3688, 811, [CC, CX], ["HyperFrames", "Motion graphics"], 15],
  ["awesome-short-drama-skills", "Awesome Short Drama Skills", "UnderleveledBuilder/awesome-short-drama-skills", "Curated skills for AI short drama: screenwriting, storyboards and Seedance / Kling / MiniMax video prompts.", "AI video prompts", 3609, 420, [CC, CX], ["Seedance", "Kling", "MiniMax"]],
  ["motion-skills", "Motion Skills", "iart-ai/motion-skills", "56 skills that teach your agent motion graphics and video: kinetic type, data-viz, explainers, Reels, WebGL, Manim.", "Motion graphics", 3424, 407, [CC, CX, CU], ["GSAP", "Manim", "Remotion", "Three.js"], 56],
  ["chengfeng-videocut-skills", "Chengfeng Videocut Skills", "Agentchengfeng/chengfeng-videocut-skills", "A video-editing agent built on Claude Code skills, from a working Chinese creator workflow.", "Video editing", 3337, 414, [CC], ["Claude Skills"]],
  ["agent-video-toolkit", "Agent Video Toolkit", "digitalsamba/agent-video-toolkit", "Make videos with your coding agent — script, AI voiceover, music, clips and render — on open models that cost cents.", "Toolkits & lists", 3097, 535, [CC, CX], ["Remotion", "Blender", "ElevenLabs"]],
  ["video-talkcraft", "Video Talkcraft", "Vincentwei1021/video-talkcraft", "Voiceover-driven explainer studio: word-level voice sync, 109 motion recipe cards, anti-slideshow camera, Remotion render.", "Motion graphics", 2906, 290, [CC, CX], ["Remotion", "Kinetic type"]],
  ["claude-real-video", "Claude Real Video", "HUANGCHIHHUNGLeo/claude-real-video", "Lets an LLM actually watch a video: scene-aware deduplicated frames plus transcript, from a URL or local file, all local.", "Captions & voice", 2454, 216, [CC, CX], ["FFmpeg", "Whisper", "OCR"]],
  ["motionmaxxing", "Motionmaxxing", "Tejashmakwana/motionmaxxing", "Turns slop-looking AI videos into films that look made by a motion designer.", "Motion graphics", 2329, 245, [CC], ["GSAP", "HyperFrames"]],
  ["claude-remotion-skill", "Claude Remotion Skill", "haidrrrry/claude-remotion-skill", "Teaches Claude to create and edit professional motion graphics with Remotion: B-roll, captions, sound design from one prompt.", "Motion graphics", 1906, 251, [CC], ["Remotion", "Captions"]],
  ["video-podcast-maker", "Video Podcast Maker", "Agents365-ai/video-podcast-maker", "Turns a topic into a narrated explainer video with subtitles and text-to-speech.", "Animation & 3D", 1759, 186, [CC, CX], ["Remotion", "TTS", "Subtitles"]],
  ["higgsfield-seedance2-skills", "Higgsfield × Seedance 2.0 Skills", "beshuaxian/higgsfield-seedance2-jineng", "15 prompt skills for AI video generation: cinematic, 3D CGI, anime, e-commerce ads and music videos, each with a 2-second hook framework.", "AI video prompts", 1115, 185, [CC], ["Seedance", "Higgsfield"], 15],
  ["claude-youtube", "Claude YouTube", "AgriciDaniel/claude-youtube", "YouTube creator skill: channel audits, video SEO, retention scripts, thumbnails, Shorts optimization and analytics.", "Shorts & Reels", 1096, 211, [CC], ["YouTube", "SEO"]],
  ["muse-video-prompt-skill", "Muse Video Prompt Skill", "masonmosen/muse-video-prompt-skill", "Prompt workflow for Muse's built-in video generation: six-part templates, multi-segment stitching, frame verification.", "AI video prompts", 980, 157, [CC], ["Muse Video", "Prompting"]],
  ["claude-shorts-skills", "Claude Shorts Skills", "fahniazz/claude-shorts-skills", "Turns your PC into an animation studio: 3D cartoon story Shorts, word-synced captions, Minecraft story videos — no AI video generator.", "Shorts & Reels", 954, 127, [CC], ["Remotion", "Three.js"]],
  ["video-explainer", "Video Explainer", "petergyang/video-explainer", "Turns any topic, doc, codebase or URL into a crisp one-minute explainer in Motion, Illustrated or 3D style.", "Animation & 3D", 914, 113, [CC, CX], ["HyperFrames", "Motion graphics"]],
  ["video-recap-skills", "Video Recap Skills", "zenstory-ai/video-recap-skills", "Narrated video recaps: automatic scene cuts, vision-written commentary, voiceover mixing, CapCut draft export, no GPU needed.", "Captions & voice", 704, 123, [CC, CX], ["FFmpeg", "TTS", "CapCut"]],
  ["ai-shortfilm-prompts", "AI Shortfilm Prompts", "jnMetaCode/ai-shortfilm-prompts", "Turns an idea into a cinematic, model-ready video prompt for Sora, Kling, Veo or Seedance: 21 genre templates, five-stage structure.", "AI video prompts", 627, 111, [CC], ["Sora", "Kling", "Veo", "Seedance"]],
  ["video-fetcher-to-markdown", "Video Fetcher to Markdown", "JimmySadek/video-fetcher-to-markdown", "Turns YouTube, Instagram, TikTok and X video links into Obsidian-ready notes: transcripts, frames, metadata, timestamps.", "Captions & voice", 560, 50, [CC, CX], ["Whisper", "yt-dlp", "Obsidian"]],
  ["ai-video-generator-claude", "AI Video Generator (Claude)", "rediumvex/ai-video-generator-claude", "10 skills that write studio-quality AI video prompts for Seedance on Higgsfield: viral hooks, SaaS demos, faceless content.", "AI video prompts", 542, 74, [CC], ["Seedance", "Higgsfield"], 10],
  ["cinematic-skills", "Cinematic Skills", "AustinZ21/cinematic-skills", "Skills that direct films instead of just generating them: camera language, shot planning, still-to-film pipeline.", "AI video prompts", 409, 59, [CC], ["HyperFrames", "Cinematography"]],
  ["clipwing-skills", "Clipwing Skills", "Clipwing/skills", "Claude skills for video editing, in Python.", "Video editing", 378, 42, [CC], ["Python"]],
  ["awesome-motion-design-agent-skills", "Awesome Motion Design Agent Skills", "frankxai/awesome-motion-design-agent-skills", "Curated motion-design skills: GSAP, Motion, Remotion, Lottie and Rive for web animation and programmatic video.", "Toolkits & lists", 361, 72, [CC, CX, CP], ["GSAP", "Remotion", "Lottie"]],
  ["video-agent-skills", "Video Agent Skills", "Melvynx/video-agent-skills", "Free skills to script, edit and publish Shorts, Reels, TikTok and YouTube video, with its own local render engine.", "Shorts & Reels", 333, 71, [CC], ["FFmpeg", "Whisper"]],
  ["remotion-superpowers", "Remotion Superpowers", "DojoCodingLabs/remotion-superpowers", "Full Remotion production studio: AI voiceovers, music, stock footage, generation, TikTok captions, transitions, AI review loop. 15 skills, 5 MCP servers.", "Motion graphics", 227, 40, [CC, CX, GM], ["Remotion", "ElevenLabs", "MCP"], 15],
  ["film-studio-skills", "Film Studio Skills", "machina-exm/film-studio-skills", "Seven installable skills running a script-to-shot-prompts pipeline for high-end AI video productions.", "AI video prompts", 208, 31, [CC, CX], ["Seedance", "Higgsfield"], 7],
  ["ecommerce-video-skills", "Ecommerce Video Skills", "xianyu110/ecommerce-video-skills", "12 short-video commerce skills: 3-second hooks, selling-point storyboards, image-to-video prompts, auto-captions, FFmpeg assembly, TikTok Shop export.", "Shorts & Reels", 196, 27, [CC, CX, CU], ["FFmpeg", "edge-tts", "TikTok Shop"], 12],
  ["remotion-claude-code-plugin", "Remotion Agent Skills (official)", "remotion-dev/claude-code-plugin", "Remotion's own agent skills for Claude Code, from the Remotion team.", "Motion graphics", 144, 46, [CC], ["Remotion"]],
  ["vidmoat-skills", "Vidmoat Skills", "vidmoat/skills", "Open SKILL.md skills for video editing: captions, audio, colour and pacing across every major coding agent.", "Video editing", 8, 2, [CC, CX, CP, CU, GM], ["FFmpeg", "Captions"]],
  ["boring-tools", "Boring Tools", "brookejlacey/boring-tools", "Agent-driven editing where the edit is text: no timeline, no project file, nothing uploaded. FFmpeg, Whisper, Python and a SKILL.md.", "Video editing", 12, 1, [CC], ["FFmpeg", "Whisper"]],
  ["manim-skill", "Manim Skill", "vumichien/manim-skill", "Turns ideas, papers and math into Manim animations through a four-role Claude Code agent pipeline.", "Animation & 3D", 13, 1, [CC], ["Manim"]],
];

export const videoSkills: VideoSkill[] = rows.map(
  ([slug, name, repo, description, category, stars, forks, worksWith, stack, skillCount]) => ({
    slug,
    name,
    repo,
    repoUrl: `https://github.com/${repo}`,
    description,
    category,
    stars,
    forks,
    worksWith,
    stack,
    skillCount,
    icon: icon(slug),
    lastChecked: checked,
  }),
);

export const videoSkillCategories: VideoSkillCategory[] = [
  "Motion graphics",
  "Video editing",
  "Shorts & Reels",
  "AI video prompts",
  "Animation & 3D",
  "Captions & voice",
  "Toolkits & lists",
];

export const videoSkillStats = {
  skills: videoSkills.length,
  totalStars: videoSkills.reduce((sum, s) => sum + s.stars, 0),
  categories: videoSkillCategories.filter((c) => videoSkills.some((s) => s.category === c)).length,
  codexReady: videoSkills.filter((s) => s.worksWith.includes("Codex")).length,
};

export function getVideoSkill(slug: string): VideoSkill | undefined {
  return videoSkills.find((s) => s.slug === slug);
}

export function formatStars(n: number): string {
  if (n >= 1000) return `${(n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(/\.0$/, "")}k`;
  return String(n);
}
