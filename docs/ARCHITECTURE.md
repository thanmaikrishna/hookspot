# Architecture

HookSpot is a static web app: plain HTML, CSS and JavaScript with no build step. It runs from
`index.html` and works when opened straight from disk.

## Load order

The scripts are classic scripts, loaded in the order listed in `index.html`. They share one global
scope, so order matters:

1. `js/data` and `js/core`: data, the model, the rules and the translations. These have no
   page code.
2. `js/ui/helpers.js`: shared helpers.
3. UI modules. The "Check message" core (`checker.js`) runs first and fills the static page.
   `layout/tabs.js` then sorts the page into tabs, and the remaining modules add their own
   widgets to the tabs it created. The games and the games menu come next, and
   `layout/columns.js` runs last to arrange the checker into two columns.

## Layout

The page is full width: the header band runs edge to edge, and everything below it sits in a centred column up to 1,120 px wide. At 900 px and wider, CSS grid puts the checker,
sender, "Before you act", help and "How it works" tabs into two or three columns. Below that, everything
stacks in a single column, which is the phone layout.

## How a check flows

```
text box --input--> show()  (js/ui/check-message/checker.js)
                     |  predict()        js/core/model.js     wording model
                     |  findWarnings()   js/core/rules.js     keyword rules
                     v
        document event "hookspot:checked"
                     |
   gauge + preview   link card   steps   overall card
                                              |
                                  document event "hookspot:overall"
                                              |
                                          fish mascot
```

Widgets do not call each other. They react to the two events, so a widget can be added or removed
without touching the others.

## Model

`js/core/model.js` is a Naive Bayes classifier over single words and two-word phrases with Laplace
smoothing. It is rebuilt from `SMS_DATASET` each time the page loads. `crossValidate()` produces the
scores shown on the "How it works" tab, and `compareModels()` trains a logistic regression on the
same folds for comparison.

## Rules

`js/core/rules.js` holds everything that is not machine learning: `WARNING_RULES` (message patterns),
`linkSigns()` (web addresses), `senderRisk()` (sender form) and `detectLanguage()`. Each rule is a
pattern plus a plain-language reason, so a rule can be added without touching any other code.

## Languages

`detectLanguage()` looks at the script of the message. English messages use the model and the
rules. Hindi and Telugu messages use the rules only, and the Overall card is written in that language
using `RESULT_TEXT` and `REASON_TRANSLATIONS` in `js/core/i18n.js`.

## Adding a game

1. Write `createMyGame()` in `js/ui/games/my-game.js`. It returns the game's panel element.
2. Load it in `index.html` before `games.js`.
3. Add it to the `games` list in `js/ui/games/games.js`.

Games stop themselves when their panel or tab is hidden (`element.closest("[hidden]")`).

## Tests

`tests/helpers/load-page.js` loads the real `index.html` in jsdom, with a fake canvas and an
optional fake clock, so the tests run the same code a browser runs.

## Guide bot

`js/data/guide-topics.js` holds the topics: patterns with weights, an answer and follow-up topics.
`js/core/guide.js` scores a typed question against them (a suggestion button's exact text always
opens its own topic). `js/ui/guide-bot.js` draws the chat panel. To add a topic, add an entry to
`GUIDE_TOPICS`; the test `topic data is consistent` checks that ids and labels are unique and every
follow-up exists.

## Fonts and outside requests

The two fonts are in `assets/fonts` and loaded with `@font-face`, so the page contacts no outside
service. A test fails if an external stylesheet, script, image or font is added by mistake.

## Accessibility

The page has a "Skip to content" link, labelled form fields, visible keyboard focus, text sized in
`rem`, light and dark themes that pass the 4.5:1 contrast standard, and no motion when the device asks
for reduced motion. A `<noscript>` notice explains that JavaScript is needed.
