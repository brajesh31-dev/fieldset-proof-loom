# Fieldset Proof Loom

Original fictional print-setting editorial archive and native fieldset demonstration. Compare successful named controls in actual local FormData, the first legend exception, native validity and separately applied state.

![Original fieldset proof illustration](site/art/cover.svg)

## Contents
- [Four original proofs](#four-original-proofs)
- [Run and test](#run-and-test)
- [Native contract](#native-contract)
- [Draft and applied state](#draft-and-applied-state)
- [Architecture and verification](#architecture-and-verification)
- [Provenance and scope](#provenance-and-scope)

## Four original proofs

Six canonical routes and a custom 404 organize the fictional practice. Four original vector plates link into actual preset states.

| Study | Fieldset | Legend stamp | Group settings |
|---|---|---|---|
| Open | Enabled | Checked | Ink, paper, A |
| Held | Disabled | Checked | Retained, excluded |
| Color | Enabled | Checked | Oxide, linen, B, foil |
| Clean | Enabled | Unchecked | Blue, card, C |

The settings are artificial tokens, not print machinery, real customer data or a security boundary.

## Run and test

Static runtime is dependency-free. Serve `site/` over HTTP or run the browser fixture at the GitHub Pages project subpath.

```sh
npm test
npm install --no-save --no-package-lock --ignore-scripts --no-audit --no-fund playwright@1.62.1
CHROMIUM_PATH=/path/to/chrome npm run test:browser
```

## Native contract

The outside Hold checkbox controls the native fieldset.disabled property. The fieldset's first legend contains the separately named Stamp checkbox, which remains enabled even when the fieldset is disabled. Other descendants (three ink radios, stock select, code input, foil checkbox) are disabled by inheritance. Their values are retained but are omitted from the actual FormData entry list and excluded from native constraint validation.

The app constructs FormData(form) locally. The entry order follows actual form order. A checked Hold contributes lock=yes. A checked Stamp contributes stamp=yes in both fieldset states. For the enabled group, selected ink, stock, and code contribute; checked foil contributes foil=yes. Disabled group controls and unchecked checkboxes do not contribute. Code is a required one-to-four uppercase ASCII letter token. FormData may include an invalid enabled text draft, but Apply checks native validity and the independent model before committing.

Native reset restores default checkbox, radio, select and text values. The reset event schedules a state sync after the browser reset action; the fieldset disabled property follows the reset Hold checkbox. Reset does not change the applied snapshot.

## Draft and applied state

Initially Open is applied: stamp=yes, ink=ink, stock=paper, code=A. Type an invalid lowercase code and native validity becomes false, Apply disabled. Hold the fieldset: its controls become disabled and excluded, and native validity becomes true because the invalid group text is not validated. Draft receipt becomes lock=yes, stamp=yes; applied receipt remains the original until Apply. Apply commits the held state including retained raw values locally. Toggle the legend stamp to remove its entry even while held. Restore applied draft copies the last applied raw settings back. Native Reset returns the default open draft independently of the applied snapshot.

There is no external submission. Apply is a button, not a submit control. The form submit event is prevented for implicit submission. CSP form-action 'none' and connect-src 'none' impose an additional client-side network restriction, not a security authorization mechanism. No persistence.

## Architecture and verification

```mermaid
flowchart LR
 D[Native controls] --> F[Native fieldset]
 F --> N[Native FormData entry list]
 D --> M[Independent inclusion model]
 N --> R[Draft receipt]
 M --> R
 R --> A[Validated local Apply]
 A --> S[Applied snapshot]
```

- `site/model.mjs`: bounded presets, independent inclusion and validity model.
- `site/app.mjs`: actual native FormData, disabled fieldset property, reset event, draft and applied receipts.
- `tests/model.test.mjs`: exhaustive 360 finite combinations against a distinct literal inclusion table and validity set; explicit default, held and invalid examples.
- `tests/browser.cjs`: eight Chromium journeys at 320/390/768/1280 widths and both motion preferences. Inspect actual FormData entries, inherited :disabled versus individual disabled IDL property, first legend effective enablement, actual willValidate and form.checkValidity, patternMismatch, native keyboard, touch Apply, native Reset and applied independence, archive, local GET-only network, artwork, strict overflow, custom 404 and no page errors.
- Pinned Pages deployment after model/browser tests; independent CodeQL full JavaScript extraction.

## Provenance and scope

Original vector artwork, text, implementation and fictional settings. Conceptual references: WHATWG HTML form elements and form-control infrastructure. The public Framer Areal listing inspired broad editorial hierarchy and typography only, no copied source/assets/layout/text. No real user data, account, storage, payment, print production or security gate. Host may retain ordinary asset logs. See [NOTICE](NOTICE.md), [SECURITY](SECURITY.md), [CONTRIBUTING](CONTRIBUTING.md).

## Verified deployment checkpoint — 29 December 2026

Repaired source commit [e7cb5e865](https://github.com/brajesh31-dev/fieldset-proof-loom/commit/e7cb5e865198cd04f09add3506242812c203c312): [Pages workflow](https://github.com/brajesh31-dev/fieldset-proof-loom/actions/runs/52610518061) passed two model tests and all eight hosted Chromium journeys and deployed successfully. [CodeQL](https://github.com/brajesh31-dev/fieldset-proof-loom/actions/runs/52610518201) passed both jobs; logs verify full extraction of four JavaScript files and two Actions workflows. The four open vulnerability, malware, code and secret alert lists each showed zero at this checkpoint. Neither a passing scanner nor disabled controls are a security boundary.

The first hosted test exposed an actual native reset ordering bug. Reset synchronization now runs after the default action; the browser fixture waits for the resulting native state before rechecking its existing assertions. On the live bench, invalid lowercase token disabled Apply; holding the fieldset preserved the enabled first-legend stamp and produced two draft entries while the prior applied four remained. Apply committed two; Space on the legend stamp changed draft to one while applied remained two; Restore retained the lowercase raw token, and Reset returned an enabled fieldset with default four draft entries while keeping the two applied entries. An alternate oxide/linen/TEST/foil state produced five matching actual and applied entries. These are local synthetic settings only.
