"""Trains the model, grades it and saves it.

    python -m classifier.train

To teach it more, add rows to classifier/titles.csv and run it again.
Split "Train" = it studies them. Split "Test" = it doesn't see them until the exam.
Titles with Source MASSIVE come from Amazon, licensed CC BY 4.0: https://github.com/alexa/massive
"""
import csv
from collections import Counter
from pathlib import Path

import joblib
import numpy as np
from sklearn.model_selection import StratifiedKFold

from classifier.model import Model, spanish

FOLDER = Path(__file__).parent
MODEL_FILE = FOLDER / "model.joblib"


def read(split):
    with open(FOLDER / "titles.csv", encoding="utf-8-sig") as f:
        rows = [r for r in csv.DictReader(f) if r["Split"] == split]
    return [r["Title"] for r in rows], np.array([r["Scene"] for r in rows])


def cross_validate(titles, scenes, use_spacy):
    """Hides 1/5 of the examples, trains on the rest and grades the hidden ones. Five rounds."""
    said, confidence = np.empty(len(titles), object), np.zeros(len(titles))
    for a, b in StratifiedKFold(5, shuffle=True, random_state=0).split(titles, scenes):
        m = Model(use_spacy).fit([titles[i] for i in a], scenes[a])
        said[b], confidence[b] = m.classify([titles[i] for i in b])
    return said, confidence


def pick_min_confidence(right, confidence, goal=0.95):
    """The lowest confidence at which 95% of the answers are right."""
    for minimum in np.arange(0.1, 0.96, 0.02):
        answers = confidence >= minimum
        if answers.any() and right[answers].mean() >= goal:
            return float(minimum)
    return 0.95


def main():
    use_spacy = spanish() is not None
    if not use_spacy:
        print("WARNING: Spanish spaCy model not found. Training without it, so it will be less accurate.\n")
    titles, scenes = read("Train")
    said, confidence = cross_validate(titles, scenes, use_spacy)
    right = said == scenes

    model = Model(use_spacy).fit(titles, scenes)
    model.min_confidence = pick_min_confidence(right, confidence)
    joblib.dump(model, MODEL_FILE)

    exam, expected = read("Test")
    exam_said, c = model.classify(exam)
    answers = c >= model.min_confidence
    wrong = answers & (exam_said != expected)
    print(f"Studied {len(titles)} titles across {len(set(scenes))} scenes")
    print(f"Cross-validation: {right.mean():.0%} (the most honest score)")
    print(f"Exam: {(exam_said == expected).mean():.0%} of {len(exam)}")
    print(f"Only answers when {model.min_confidence:.0%} sure: {answers.sum()} from the exam, {wrong.sum()} wrong")
    print("\nMost common mix-ups:")
    for (was, got), n in Counter((str(a), str(b)) for a, b in zip(scenes, said) if a != b).most_common(5):
        print(f"  {was} -> {got}: {n}")


if __name__ == "__main__":
    main()
