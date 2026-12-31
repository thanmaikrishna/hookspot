# Keeping the warning signs current

Updates are made by hand on purpose. An app that changes itself from user input can be
poisoned by scammers, and a wrong rule in a safety tool can mislead people.

## Monthly routine (about 30 minutes)

1. Read new advisories from official sources, for example I4C, RBI, TRAI and Sanchar Saathi.
2. For each new scam pattern, add or edit a rule in `WARNING_RULES` in `js/core/rules.js`
   (in each supported language where possible). If it teaches something new, add a message to a
   game in `js/ui/games/` and a scene to `js/ui/before-you-act.js`. If people are likely to ask
   about it, add a topic to `js/data/guide-topics.js` (patterns, answer, follow-ups) and a line to
   the list in `tests/guide-bot.test.js`.
3. Add or update a test in `tests/rules.test.js`, then run `npm test`.
4. Test the change on your own labelled messages in `scripts/my_messages.csv`
   (kept on your computer, never uploaded) with `python scripts/evaluate.py`.
5. Check normal messages for false alarms before you publish.
6. Run `npm run format`, then commit with a short note, for example
   "Add rule for fake courier fee scams".

A monthly reminder issue is opened automatically by `.github/workflows/monthly-review.yml`.

## Updating the training data

The wording model learns from `js/data/sms-dataset.js` every time the page loads. To add newer
examples, append `["message text", 1]` for spam or `["message text", 0]` for a normal message, then
check the new accuracy with `python scripts/evaluate.py` and `npm test`. Remove names, phone numbers
and account details first.
