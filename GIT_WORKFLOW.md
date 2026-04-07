# Git Repository & Branching Strategy

## Overview

This document outlines the Git workflow, branching strategy, and commit conventions for the LensUp project.

---

## Branching Strategy: Trunk-Based Development

### Main Branch

**`main`** - Production-ready code
- Protected branch
- Requires pull request reviews
- Auto-deploys to Docker Compose (backend) and Netlify (frontend)
- All CI/CD checks must pass before merge

### Feature Branches

Create feature branches from `main`:

```bash
# New feature
git checkout -b feature/add-payment-integration

# Bug fix
git checkout -b fix/booking-double-submit

# Hotfix (critical production issue)
git checkout -b hotfix/auth-token-expiry

# Documentation
git checkout -b docs/update-api-documentation

# CI/CD changes
git checkout -b ci/add-security-scanning
```

### Workflow Diagram

```
┌─────────────────────────────────────────────┐
│  feature/add-booking-system                 │
│  (Development work happens here)            │
└──────────────────┬──────────────────────────┘
                   │
                   ↓ Create Pull Request
            ┌──────────────────┐
            │   PR Validation  │
            │  - Backend CI/CD │
            │  - Frontend CI/CD│
            │  - Code Review   │
            └────────┬─────────┘
                     │
                     ↓ Merge (Squash & Merge)
            ┌────────────────────┐
            │   main branch      │
            │  (Protected)       │
            └────────┬───────────┘
                     │
                     ↓ Auto-Deploy
            ┌────────────────────┐
            │   Production       │
            │  - Docker Compose      │
            │  - Netlify         │
            └────────────────────┘
```

---

## Commit Message Convention

Follow **Conventional Commits** specification.

### Format

```
<type>(<scope>): <subject>

<body>

<footer>
```

### Types

| Type | Description | Example |
|------|-------------|---------|
| `feat` | New feature | `feat(auth): Add JWT token refresh endpoint` |
| `fix` | Bug fix | `fix(booking): Resolve double-booking race condition` |
| `docs` | Documentation only | `docs(deployment): Update Render setup guide` |
| `style` | Code style (no logic change) | `style(components): Format with Prettier` |
| `refactor` | Code refactoring | `refactor(services): Extract API client logic` |
| `test` | Add/update tests | `test(auth): Add unit tests for signup validation` |
| `chore` | Build, dependencies, etc. | `chore(deps): Update Spring Boot to 2.7.19` |
| `ci` | CI/CD changes | `ci(backend): Add dependency security scanning` |
| `perf` | Performance improvements | `perf(feed): Add database query caching` |

### Scopes

Common scopes for this project:

- **Backend:** `auth`, `booking`, `photographer`, `feed`, `reel`, `review`, `api-gateway`
- **Frontend:** `components`, `pages`, `services`, `hooks`, `contexts`
- **Infrastructure:** `ci`, `deployment`, `docker`, `render`, `netlify`
- **Documentation:** `docs`, `readme`, `architecture`

### Examples

**Good Commits:**

```bash
feat(auth): Implement OAuth2 social login
fix(booking): Prevent race condition in availability check
docs(deployment): Add PostgreSQL (Docker) backup guide
ci(frontend): Add Playwright E2E tests to PR validation
refactor(photographer): Extract portfolio logic to service layer
test(feed): Add integration tests for post creation
chore(deps): Upgrade React Router to v6.30.1
perf(api-gateway): Enable response caching for static routes
```

**Bad Commits (avoid):**

```bash
update code
fix bug
wip
testing
asdfasdf
Update README.md
```

### Multi-line Commits

For complex changes, use extended commit messages:

```bash
git commit -m "feat(booking): Add calendar integration

- Integrate with Google Calendar API
- Add iCalendar export functionality
- Implement booking reminders via email

Closes #123"
```

---

## Pull Request Workflow

### 1. Create Feature Branch

```bash
# Update main branch
git checkout main
git pull origin main

# Create feature branch
git checkout -b feature/your-feature-name
```

### 2. Make Changes & Commit

```bash
# Stage files
git add .

# Commit with conventional message
git commit -m "feat(scope): Description"

# Push to GitHub
git push origin feature/your-feature-name
```

### 3. Open Pull Request

1. Go to GitHub repository
2. Click **"Compare & pull request"**
3. Fill in PR template:
   - **Title:** Same as commit message
   - **Description:** What changed and why
   - **Related Issues:** Link to GitHub issues
   - **Testing:** How you tested the changes
   - **Screenshots:** If UI changes
4. Click **"Create pull request"**

### 4. PR Validation

GitHub Actions will automatically run:
- ✅ Backend build & tests
- ✅ Frontend build & tests
- ✅ ESLint checks
- ✅ Playwright E2E tests (if applicable)

### 5. Code Review

- At least 1 reviewer approval required
- Address review comments
- Update branch if needed

### 6. Merge

Once approved and CI passes:
1. **Squash and merge** (preferred) - Creates single commit
2. Delete feature branch after merge
3. Auto-deploy to production triggered

---

## Branch Protection Rules

### For `main` branch:

Configure in **GitHub → Settings → Branches → Add rule**:

1. **Require pull request reviews before merging**
   - Required approving reviews: 1
   - Dismiss stale reviews when new commits are pushed

2. **Require status checks to pass before merging**
   - Required checks:
     - `Backend CI/CD / build-and-test`
     - `Frontend CI/CD / build-and-lint`
     - `Frontend CI/CD / test-unit`
     - `Pull Request Checks / validate-backend`
     - `Pull Request Checks / validate-frontend`

3. **Require conversation resolution before merging**

4. **Require linear history** (squash or rebase, no merge commits)

5. **Include administrators** (enforce for everyone)

6. **Allow force pushes:** Disabled

7. **Allow deletions:** Disabled

---

## Git Workflow Commands

### Starting New Work

```bash
# Pull latest changes
git checkout main
git pull origin main

# Create feature branch
git checkout -b feature/new-feature
```

### During Development

```bash
# Check status
git status

# Stage changes
git add .
# or specific files
git add src/components/NewComponent.tsx

# Commit
git commit -m "feat(components): Add NewComponent"

# Push to remote
git push origin feature/new-feature

# Pull latest main (if main was updated)
git checkout main
git pull origin main
git checkout feature/new-feature
git rebase main  # or git merge main
```

### Fixing Commit Messages

```bash
# Last commit only
git commit --amend -m "feat(auth): Correct message"

# Force push (only if branch not shared)
git push origin feature/new-feature --force
```

### Cleaning Up

```bash
# Delete merged local branches
git branch -d feature/old-feature

# Delete remote branch
git push origin --delete feature/old-feature

# Prune deleted remote branches
git fetch --prune
```

---

## Release Management

### Version Tagging

Create tags for releases:

```bash
# Create annotated tag
git tag -a v1.0.0 -m "Release version 1.0.0"

# Push tag to remote
git push origin v1.0.0

# List tags
git tag -l
```

### Semantic Versioning

Follow **semver** (MAJOR.MINOR.PATCH):

- **MAJOR** (v2.0.0): Breaking changes
- **MINOR** (v1.1.0): New features (backward compatible)
- **PATCH** (v1.0.1): Bug fixes

Example:
```bash
v1.0.0  # Initial release
v1.0.1  # Bug fix
v1.1.0  # New feature added
v2.0.0  # Breaking API changes
```

---

## Undoing Changes

### Undo Uncommitted Changes

```bash
# Discard changes to specific file
git checkout -- filename

# Discard all changes
git reset --hard HEAD

# Unstage files
git reset HEAD filename
```

### Undo Commits

```bash
# Undo last commit (keep changes)
git reset --soft HEAD~1

# Undo last commit (discard changes)
git reset --hard HEAD~1

# Revert a commit (creates new commit)
git revert <commit-hash>
```

---

## Best Practices

### Do's ✅

- ✅ Commit often with meaningful messages
- ✅ Keep commits small and focused
- ✅ Pull from main before creating feature branch
- ✅ Rebase feature branch on main regularly
- ✅ Delete branches after merging
- ✅ Use conventional commit messages
- ✅ Review your own PR before requesting review
- ✅ Write descriptive PR descriptions

### Don'ts ❌

- ❌ Commit directly to `main` branch
- ❌ Use vague commit messages ("fix", "update", "wip")
- ❌ Commit secrets or API keys
- ❌ Commit build artifacts (use .gitignore)
- ❌ Force push to shared branches
- ❌ Create massive PRs (split into smaller ones)
- ❌ Merge without CI passing
- ❌ Leave branches unmerged for weeks

---

## Troubleshooting

### Merge Conflicts

```bash
# During merge/rebase
git status  # See conflicted files

# Edit files to resolve conflicts
# Look for <<<<<<< HEAD markers

# After resolving
git add <resolved-file>
git rebase --continue  # if rebasing
git commit  # if merging
```

### Accidentally Committed to Main

```bash
# Create branch from current state
git branch feature/accidental-work

# Reset main to remote
git checkout main
git reset --hard origin/main

# Continue work on feature branch
git checkout feature/accidental-work
```

### Lost Commits

```bash
# View reflog (all actions)
git reflog

# Recover lost commit
git checkout <commit-hash>
git branch feature/recovered-work
```

---

## CI/CD Integration

Pushing to GitHub triggers workflows:

### On `push` to `main`:
1. **Backend CI/CD** - Build, test, deploy all 9 services via Docker Compose
2. **Frontend CI/CD** - Build, test, deploy to Netlify

### On `pull_request`:
1. **PR Checks** - Build and test both backend and frontend
2. **E2E Tests** - Run Playwright tests against Netlify preview

### Weekly (scheduled):
1. **Dependency Check** - Security vulnerability scanning

---

## Quick Reference

```bash
# Daily workflow
git checkout main
git pull origin main
git checkout -b feature/my-feature
# ... make changes ...
git add .
git commit -m "feat(scope): Description"
git push origin feature/my-feature
# ... create PR on GitHub ...

# After PR merged
git checkout main
git pull origin main
git branch -d feature/my-feature
```

---

## Getting Help

- **Git Documentation:** https://git-scm.com/doc
- **Conventional Commits:** https://www.conventionalcommits.org/
- **GitHub Flow:** https://guides.github.com/introduction/flow/
- **Semantic Versioning:** https://semver.org/

---

**Last Updated:** March 19, 2026
