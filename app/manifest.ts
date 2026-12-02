import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "AgentStack",
    short_name: "AgentStack",
    description: "Trusted MCP servers and agent skills for your AI coding tool.",
    start_url: "/",
    display: "standalone",
    background_color: "#0c0e0e",
    theme_color: "#0c0e0e",
    icons: [{ src: "/icon.svg", sizes: "any", type: "image/svg+xml", purpose: "any" }],
  };
}
