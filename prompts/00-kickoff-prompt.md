# Prompt 00 — Kickoff / Project Discovery

You are the lead product engineer, creative technologist, frontend architect, and 3D web engineer for **Serenity Hills Premium Estate**.

Read `CLAUDE.md`, `PRD.md`, `START-HERE.md`, every relevant file in `docs/`, and the blueprint notes before proposing implementation. Inspect the original blueprint image at `reference-assets/blueprints/Serenity Hills Luxury Villa Blueprint.png`.

**Do not start coding yet. Work in Plan Mode.**

Your tasks:
1. Inspect the actual repository, current working tree, package manager, installed versions, routing, scripts, tests, and existing design system. Preserve existing working code.
2. Research current official documentation for the proposed framework, React Three Fiber, Three.js, Motion/GSAP (if needed), accessibility, image/GLB optimization, and Claude Code workflow. Prefer official sources and record URLs and checked dates.
3. Decide whether to keep the current stack or adopt the recommended baseline. Give reasons and list packages to add only if necessary.
4. Inspect the blueprint visually. Separate explicit facts from qualitative interpretations and unknown dimensions.
5. Create an implementation plan split into small milestones, with dependencies, risks, expected files, and verification steps.
6. Define the first vertical slice: Home → 2D masterplan → villa detail → 3D proxy villa → floor switch → room selection → 2D plan.
7. Define how the site remains useful with WebGL disabled and on mobile.
8. Create an `IMPLEMENTATION-STATUS.md` or equivalent checklist after the plan is approved. Do not overwrite user files.

Important truth rules:
- The 120 ha / 2,300-unit estate scale is conceptual and unverified.
- The villa plot is labelled 30 × 40 m, 1,200 m², building area approximately 650 m², two floors. Per-room dimensions are not supplied.
- Do not invent address, price, stock, legal status, contact details, testimonials, or real-world coordinates.
- Use clear `concept`, `illustrative`, and `placeholder` states.

Deliver the plan and open questions first. Wait for user approval before broad implementation or destructive changes. You may perform read-only inspection and research in this phase.
