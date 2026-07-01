# Coding Standards

- TypeScript strict — no `any` without justification.
- Functional components + hooks only.
- Max 250 lines per component, 50 lines per function.
- Named exports for components.
- Path alias `@/*` → `src/*`.
- No hardcoded colors — consume `src/theme/` tokens.
- No business logic in screens — extract to hooks/services.
