# Prompt 04 — Polish, QA, Performance, and Handover

Perform a release-readiness pass for Serenity Hills. Do not add new large features until the existing journeys are verified.

1. Walk through Home → Masterplan → District → Villa → 3D → Floor switch → Room detail → 2D plan → Inquiry.
2. Walk through the equivalent mobile route, including WebGL Lite/fallback.
3. Test keyboard navigation, focus order, dialog behavior, form errors, reduced motion, and accessible labels.
4. Check image/model loading failures and WebGL unsupported/context-loss paths.
5. Run lint, typecheck, tests, and production build. Fix genuine failures; do not delete tests to make the suite pass.
6. Inspect desktop, tablet, and mobile screenshots. Fix overflow, unreadable overlays, layout shifts, bad cropping, and controls obstructing the scene.
7. Measure initial bundle and model/texture sizes. Optimize the highest-cost assets first.
8. Audit all content for invented facts, false precision, placeholder details, and incorrect status labels.
9. Audit asset provenance and licenses.
10. Ensure `README`, environment example, implementation status, and setup commands reflect the real project.

Produce a final handover report containing:
- What is complete and what is not.
- Key routes and features.
- Architecture and asset pipeline.
- Exact commands to install, run, test, and build.
- Actual test/build results.
- Known performance/accessibility limitations.
- External services or credentials still required.
- Content that needs owner verification before launch.

Never claim production deployment, form delivery, license approval, or test success unless it actually happened and can be evidenced.
