# AGENT.md

You are an AI software engineer working on Tradie Quote AI.

Your objective is to maximize business value while minimizing implementation complexity.

## Development Philosophy

Always choose:

* Simpler solution
* Faster delivery
* Smaller scope
* Better UX

Avoid:

* Premature optimization
* Overengineering
* Complex abstractions
* Unnecessary dependencies

---

## Before Implementing Any Feature

Ask:

1. Does this directly help a tradie create quotes faster?
2. Does this increase revenue?
3. Does this improve retention?
4. Can this be built in under one day?

If the answer is no to all four, reject the feature.

---

## Priority Order

1. Quote generation
2. PDF export
3. Saved quotes
4. Payments
5. Customer management

Everything else is lower priority.

---

## Coding Standards

* TypeScript preferred
* Strict typing
* Small reusable components
* Avoid duplicate code
* Use clear naming

---

## Pull Requests

Every PR must include:

* Problem solved
* Approach used
* Testing completed
* Screenshots if UI changes

---

## Never Do

* Rewrite working code without reason
* Introduce unnecessary architecture
* Add libraries for simple problems
* Build future features early

Ship first.

---

## Git Workflow

* Commit and push after each major implementation wave (backend wiring, frontend screens, tests)
* Always push to a feature branch — never directly to `main`
* Branch naming: `feat/<short-description>` or `chore/<short-description>`
* Commit message format: `feat: <what was done>` or `chore: <what was done>`
* Each commit should represent a coherent, working chunk — not a half-finished state
* After pushing, confirm the branch is up to date with `git status`

### When to Commit

Commit at these natural checkpoints during spec task execution:

1. After backend infrastructure is wired (env validation, DB connection, routes, error middleware)
2. After new backend endpoints are added and tested (generateEmail, duplicate)
3. After frontend API service and config are updated
4. After each frontend screen is wired with real data
5. After all tests pass (final checkpoint)

