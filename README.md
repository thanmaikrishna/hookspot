# HookSpot

**See the hook? Skip the bite.**

HookSpot helps people get a second opinion on a suspicious message, caller or request. Every scam is bait with a hidden hook. HookSpot helps you spot it before you bite.

Live demo: _add your GitHub Pages link here_

## Features

- **Check message**: a Naive Bayes wording model, warning-sign rules and a link check, with the reasons shown in plain words.
- **Check sender**: warning signs for numbers, sender IDs and email addresses, plus a locked report builder for authorities.
- **Before you act**: 14 animated scenes showing what happens when someone goes along with a common trick, and the safe alternative.
- **Games** with Easy, Medium and Hard levels: Bait Run, Door Guard and Reef Post.
- **Emergency** checklist and a **guide bot**: a rule-based helper (not an AI chatbot) with 28 prepared topics, follow-up suggestions and answers for what to do after a scam.

## Screenshots

| Check message (laptop) | Check message (phone) |
| --- | --- |
| ![Check message on a laptop](docs/screenshots/check-message-desktop.png) | ![Check message on a phone](docs/screenshots/check-message-mobile.png) |

| Before you act | Games | Guide bot (dark mode) |
| --- | --- | --- |
| ![Animated scene showing what happens when you keep a secret](docs/screenshots/before-you-act-desktop.png) | ![Bait Run game](docs/screenshots/games-desktop.png) | ![Guide bot in dark mode on a phone](docs/screenshots/guide-dark-mobile.png) |

## Run it

No server, build step or account is needed. Open `index.html` in a browser.

## Project structure

```
index.html              Page markup; loads the scripts below in order
css/style.css           All styling, with light and dark themes
js/
  data/sms-dataset.js   5,171 labelled SMS messages (training and test data)
  data/guide-topics.js  Questions and answers for the guide bot
  core/                 Logic with no page code
    model.js            Naive Bayes model, cross-validation, model comparison
    rules.js            Warning rules, link check, sender check, language detection
    i18n.js             Result text for each supported language
    guide.js            Matches a typed question to a guide topic
  ui/                   Everything that touches the page
    helpers.js          $, el(), bag(), levelButtons()
    layout/tabs.js      Builds the tabs (columns.js splits the checker into two columns)
    check-message/      The "Check message" tab (checker, preview, steps, link card, overall card)
    check-sender/       The "Check sender" tab (form handler, report builder)
    games/              Bait Run, Door Guard, Reef Post and the games menu
    ...                 Before you act, Emergency, guide bot, mascot, help, how it works
scripts/evaluate.py     Tests the same model with scikit-learn
scripts/audit-layout.py Checks the layout at seven screen sizes in a real browser
tests/                  Automated tests (Node's built-in test runner and jsdom)
docs/ARCHITECTURE.md    How the pieces fit together
UPDATING.md             The monthly routine for keeping the rules current
```

## Put it online (GitHub Pages)

1. Push the project to a public GitHub repository.
2. In the repository, open **Settings, then Pages**, choose **Deploy from a branch**, select `main` and the root folder, and save.
3. Tick **Enforce HTTPS** once it appears. The site is then served at `https://<your-name>.github.io/<repository>/`.
4. Optional: in **Settings, then General, then Social preview**, upload `docs/social-preview.png` so the repository card looks good when shared.

## Tests and formatting

```
npm install
npm test               # runs the automated tests
npm run format:check   # checks code formatting (npm run format fixes it)
```

For the Python version of the model test:

```
pip install -r requirements.txt
python scripts/evaluate.py
```

To check the layout at phone, tablet and laptop sizes (needs `pip install playwright` and `python -m playwright install chromium`):

```
python scripts/audit-layout.py
```

To test your own messages, copy `scripts/my_messages.example.csv` to `scripts/my_messages.csv`, add rows, and run the script again. That file is ignored by Git, so your messages are never uploaded.

## Results

5-fold cross-validation on 5,171 SMS messages:

| Model               | Accuracy | Precision | Recall |
| ------------------- | -------- | --------- | ------ |
| Naive Bayes         | 98.5%    | 98.5%     | 89.4%  |
| Logistic regression | 98.1%    | 98.9%     | 85.9%  |

These scores use older English messages. They do not predict how the app handles today's scams.

## Limits

- The machine learning model reads English only. Messages in other supported languages get keyword checks.
- HookSpot cannot confirm who sent a message or whether a link has been reported.
- Rules can raise false alarms and can miss new scams. It is an awareness tool, not a security product.

## Privacy

Messages are checked in your browser and are not sent anywhere. The page makes no requests to outside services: the fonts are included in `assets/fonts`, and there is no tracking or analytics.

## Keeping it current

Rules are reviewed and updated by hand each month. See [UPDATING.md](UPDATING.md).

## Data and license

Code: MIT (see `LICENSE`). Training data: SMS Spam Collection (Almeida and Hidalgo), UCI Machine Learning Repository, CC BY 4.0. Exact duplicates were removed.
