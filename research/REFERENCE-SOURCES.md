# Research Sources & Technical References

**Research checked:** 14 December 2026.  
Use this as a starting bibliography. Claude Code must re-check the live documentation before installing dependencies or relying on version-specific commands.

## Claude Code and Anthropic

- Claude Code — How Claude Code works: https://code.claude.com/docs/en/how-claude-code-works
- Claude Code — Best practices: https://code.claude.com/docs/en/best-practices
- Claude Code — Memory / CLAUDE.md: https://code.claude.com/docs/en/memory
- Claude Code — Settings and permissions: https://code.claude.com/docs/en/settings
- Anthropic Help — Give Claude context with CLAUDE.md: https://support.claude.com/en/articles/14553240-give-claude-context-claude-md-and-better-prompts
- Anthropic Help — Claude Code power-user tips: https://support.claude.com/en/articles/14554000-claude-code-power-user-tips
- Anthropic Models / deprecations: https://docs.anthropic.com/en/docs/about-claude/model-deprecations
- Anthropic Prompting best practices: https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/prompt-templates-and-variables

## Web application

- Next.js App Router: https://nextjs.org/docs/app
- Next.js Image Optimization: https://nextjs.org/docs/app/building-your-application/optimizing/images
- Next.js Fonts: https://nextjs.org/docs/app/building-your-application/optimizing/fonts

## 3D and real-time rendering

- Three.js — Creating a scene: https://threejs.org/manual/pages/creating-a-scene.html
- React Three Fiber — Performance pitfalls: https://r3f.docs.pmnd.rs/advanced/pitfalls
- React Three Fiber — Hooks: https://r3f.docs.pmnd.rs/api/hooks
- React Three Fiber — Scaling performance: https://r3f.docs.pmnd.rs/advanced/scaling-performance

## Practical guidance distilled for this project

- Keep root `CLAUDE.md` focused on persistent project rules and point to deeper documentation for detailed requirements. Anthropic's guides describe `CLAUDE.md` as project context automatically loaded by Claude Code; keep it useful and maintainable.
- For large, multi-file work, begin with Plan Mode, define milestones, and provide a way to verify output. Verification is emphasized by Anthropic's Claude Code guidance.
- In R3F/Three.js, avoid expensive repeated creation of geometry/materials, reuse resources, instance repeated elements, use delta-based updates, and avoid React state updates inside frame loops.
- Treat the 3D canvas as one presentation layer, not the only access path to information.

## Model naming note

The package intentionally does not hardcode a model ID. Anthropic's model documentation is dynamic and may change. Select the strongest Opus option actually shown in the user's Claude Pro / Claude Code interface. If an API model identifier is needed, verify it in current official model documentation rather than guessing a version suffix.
