"""Tests the wording model with scikit-learn, using the same data as the web app.

Setup:  pip install -r requirements.txt
Run:    python scripts/evaluate.py

1. Reads the SMS dataset from js/data/sms-dataset.js and prints 5-fold
   cross-validated precision, recall and accuracy for a Naive Bayes model.
2. If scripts/my_messages.csv has rows (columns: message,label where label is
   "spam" or "normal"), trains on the full dataset and reports how many of your
   own messages it gets right. That file stays on your computer: it is listed
   in .gitignore and never uploaded.
"""

import csv
import json
import re
from pathlib import Path

from sklearn.feature_extraction.text import CountVectorizer
from sklearn.metrics import classification_report
from sklearn.model_selection import StratifiedKFold, cross_val_predict
from sklearn.naive_bayes import MultinomialNB
from sklearn.pipeline import make_pipeline

ROOT = Path(__file__).resolve().parent.parent
DATASET = ROOT / "js" / "data" / "sms-dataset.js"
MY_MESSAGES = Path(__file__).resolve().parent / "my_messages.csv"


def load_dataset():
    """Returns the messages and labels (1 = spam, 0 = normal) from the JavaScript file."""
    source = DATASET.read_text(encoding="utf-8")
    rows = json.loads(re.search(r"const SMS_DATASET = (\[.*\]);", source, re.S).group(1))
    texts, labels = zip(*rows)
    return list(texts), list(labels)


def build_model():
    """Words and two-word phrases, counted and fed to Naive Bayes (as in the web app)."""
    return make_pipeline(CountVectorizer(ngram_range=(1, 2)), MultinomialNB())


def cross_validate(texts, labels):
    folds = StratifiedKFold(5, shuffle=True, random_state=42)
    predictions = cross_val_predict(build_model(), texts, labels, cv=folds)
    print(classification_report(labels, predictions, target_names=["normal", "spam"], digits=3))


def check_my_messages(texts, labels):
    if not MY_MESSAGES.exists():
        return
    with MY_MESSAGES.open(encoding="utf-8-sig") as handle:
        mine = list(csv.DictReader(handle))
    if not mine:
        return
    model = build_model().fit(texts, labels)
    guesses = model.predict([row["message"] for row in mine])
    correct = sum(int(guess) == (row["label"].strip().lower() == "spam") for row, guess in zip(mine, guesses))
    print(f"Your messages: {correct} of {len(mine)} correct")


if __name__ == "__main__":
    texts, labels = load_dataset()
    cross_validate(texts, labels)
    check_my_messages(texts, labels)
