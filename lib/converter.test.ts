import { describe, expect, it } from "vitest";
import { convertSkill } from "./converter";

describe("skill converter", () => {
  it("normalizes frontmatter and retargets instructions and install path", () => {
    const result = convertSkill("---\nname: demo\ndescription: A focused skill for reviewing project code.\nargument-hint: review this change\n---\n\nSave to .claude/skills/demo/SKILL.md and use Claude Code.", "claude-code", "copilot");
    expect(result).toContain('name: "demo"');
    expect(result).toContain(".github/skills/demo/SKILL.md");
    expect(result).toContain("Copilot");
    expect(result).toContain("argument-hint: review this change");
    expect(result).not.toContain("Save to .claude/skills/demo/SKILL.md");
  });
});
