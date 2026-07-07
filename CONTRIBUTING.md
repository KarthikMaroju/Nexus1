# Contributing to NexusHR

## Branch Strategy

- `main` — always deployable.
- `develop` — integration branch for the current sprint.
- `feature/<sprint-number>-<short-description>` — e.g. `feature/2-attendance-module`.

## Commit Convention

This project follows [Conventional Commits](https://www.conventionalcommits.org/):

```
feat(auth): add refresh token rotation with reuse detection
fix(leave): correct date-range validation off-by-one
test(auth): add unit tests for OAuth2 success handler
docs(readme): update local setup instructions
chore(ci): bump JaCoCo plugin version
```

Types: `feat`, `fix`, `test`, `docs`, `chore`, `refactor`, `perf`, `style`.

## Pull Requests

1. Branch off `develop`.
2. Ensure `mvn clean verify` (backend) and `npm run lint && npm run type-check && npm run test -- --run && npm run build` (frontend) all pass locally.
3. Fill out the PR template completely, including test evidence.
4. At least one review required before merge.

## Code Style

- Backend: standard Java conventions, Lombok for boilerplate, MapStruct for DTO mapping — never hand-roll mapping code that MapStruct can generate.
- Frontend: functional components only, hooks over class components, Tailwind utility classes over ad-hoc CSS.
- No commented-out code, no `TODO`s left in merged PRs — open an issue instead.
