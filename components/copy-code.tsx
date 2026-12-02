"use client";

import { useState } from "react";

export default function CopyCode({ value, label = "Copy" }: { value: string; label?: string }) {
  const [message, setMessage] = useState("");

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setMessage("Copied");
    } catch (error) {
      console.error("Could not copy code snippet", error);
      setMessage("Clipboard unavailable");
    }
  }

  return <div className="copy-code">
    <button className="button button-small" type="button" onClick={copy}>{message === "Copied" ? "Copied" : label}</button>
    <span aria-live="polite">{message}</span>
  </div>;
}
