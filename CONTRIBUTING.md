# Contributing to Hirefde

Thanks for helping build an open talent directory.

## Before opening a pull request

1. Search existing issues and discussions.
2. For substantial changes, open an issue describing the problem and proposed solution.
3. Keep changes focused and include tests for business logic.
4. Never commit real personal data, resumes, secrets, `.env` files or production exports.

## Development checks

```bash
npm install
npm run typecheck
npm test
npm run build
```

## Pull requests

- Explain the user-visible change.
- Include screenshots only when UI changes materially.
- Document database migration changes.
- Explain security/privacy implications when touching personal data, public reads, exports or support requests.

## Product principles

Contributions must preserve free public discovery, no paid ranking, no conventional user accounts, candidate consent, explainable matching and a practical correction/deletion process. A proposal that changes these principles needs explicit product discussion.
