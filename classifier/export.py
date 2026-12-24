"""Trains the light model for the phone and saves it as numbers that JavaScript can read.

    python -m classifier.export

It's the same model without the spaCy vectors (500 MB don't fit in an app), so it is less accurate and doubts more often.
"""
import json
from pathlib import Path

from classifier.model import STOP_WORDS, Model
from classifier.train import cross_validate, pick_min_confidence, read

PHONE_FILE = Path(__file__).parent.parent / "mobile" / "page" / "model.json"


def train():
    titles, scenes = read("Train")
    said, confidence = cross_validate(titles, scenes, use_spacy=False)
    model = Model(use_spacy=False).fit(titles, scenes)
    model.min_confidence = pick_min_confidence(said == scenes, confidence)
    return model


def as_numbers(model):
    """Each clue becomes a row: [how rare it is, its weight in scene 1, in scene 2...]. Weights are stored x100 to save space."""
    weights = model.regression.coef_.T
    offset = len(model.words.vocabulary_)

    def rows(clues, start):
        return {
            clue: [round(float(clues.idf_[i]), 4), *(round(float(w) * 100) for w in weights[start + i])]
            for clue, i in sorted(clues.vocabulary_.items())
        }

    return {
        "scenes": model.regression.classes_.tolist(),
        "base": [round(float(b), 4) for b in model.regression.intercept_],
        "min_confidence": round(model.min_confidence, 2),
        "stop_words": sorted(STOP_WORDS),
        "words": rows(model.words, 0),
        "pieces": rows(model.pieces, offset),
    }


if __name__ == "__main__":
    numbers = as_numbers(train())
    PHONE_FILE.write_text(json.dumps(numbers, ensure_ascii=False, separators=(",", ":")), "utf-8")
    print(f"{PHONE_FILE.name}: {PHONE_FILE.stat().st_size / 1e6:.1f} MB, answers when {numbers['min_confidence']:.0%} sure")
