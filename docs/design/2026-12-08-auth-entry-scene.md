# Design Kit: company-email sign-in scene

Date: 2026-12-08
Status: proposed
Batch: 0.20.0 examples track

## Context

The five example scenes all start inside an authenticated shell. No scene shows
the entry every internal flow sits behind, and the operator named the
company-email sign-in as the missing internal-tool flow. The kit already exports
every component the entry needs, so this batch proves the composition rather than
adding a component.

## Goals

- Add `/examples/sign-in` as a sixth scene, built from public components only.
- Gate the form on a company email address and reject a personal domain.
- Show a sent state that names the address, and a path back to the form.
- Offer an SSO alternative that stops at the redirect.
- List the scene in the gallery and include it in the examples source audit.

## Non-goals

- A real identity provider, a password flow, an SSO callback or session
  persistence.
- A new component, token or dependency.
- The dashboard overview scene and the chart primitives.

## States

| Step | Renders |
| --- | --- |
| `form` | The email `Input`, a primary Continue button and a secondary SSO button. |
| `sent` | A success `Alert` naming the address and a Use a different email button. |
| `sso` | An info `Alert` describing the redirect and a Use a different email button. |

## Contract

- The gate trims and lowercases the value. Empty fails with "Enter your company
  email to continue." A domain other than `ultus.net` fails with a message that
  names the required domain.
- A valid company address advances to `sent` and keeps the value, so returning
  to the form preserves it.
- The scene uses `AppShell`, `Card`, `Input`, `Button` and `Alert` from `$lib`.
  CSS references existing tokens only.
- Failure contract: none. The scene is local UI state with no request path.

## Acceptance

- Six new tests: form render, empty rejection, personal-domain rejection,
  company-address sent state, back path, SSO notice. The examples source audit
  adds three checks over the new page, so the suite grows by nine.
- `npm test`, `npm run check`, `npm run contrast` and `npm run build` stay green.
- Exports stay at 56; no token or dependency is added.
