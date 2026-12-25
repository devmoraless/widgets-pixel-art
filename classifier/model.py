"""The model that reads a title ("fut con los cuates") and picks a scene ("Soccer").

It studies titles in English, Spanish, Portuguese, French, German and Italian. The spaCy vectors only help with Spanish.
"""
import json
import re
import unicodedata
from functools import lru_cache
from pathlib import Path

import numpy as np
from scipy.sparse import csr_matrix, hstack
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression

EMOJIS = {"💕": " amor ", "❤": " amor ", "🎂": " pastel ", "✈": " avión ", "⚽": " fútbol ", "🐶": " perro "}
LANGUAGES = [json.loads(f.read_text("utf-8")) for f in sorted((Path(__file__).parent.parent / "catalog" / "languages").glob("*.json"))]


def group(name):
    """Words that play the same part in every language: group("homework") has "tarea", "homework", "devoirs"..."""
    return {w for language in LANGUAGES for w in language["groups"].get(name, ())}


STOP_WORDS = group("stop_words")


@lru_cache
def spanish():
    """Loads the Spanish spaCy model once. Returns None if it isn't installed."""
    try:
        import spacy

        return spacy.load(
            "es_core_news_lg",
            exclude=["parser", "ner", "tagger", "morphologizer", "lemmatizer", "attribute_ruler"],
        )
    except (ImportError, OSError):
        return None


def replace_emojis(title):
    for emoji, word in EMOJIS.items():
        title = title.replace(emoji, word)
    return title.lower()


# Letters that don't lose their accent like the others: "Fußball" -> "fussball", "sœur" -> "soeur"
TWO_LETTERS = {"ß": "ss", "œ": "oe", "æ": "ae", "ø": "o"}


def clean(title):
    """'Análisis de SANGRE!!' -> ['analisis', 'de', 'sangre']"""
    letters = replace_emojis(title)
    for letter, two in TWO_LETTERS.items():
        letters = letters.replace(letter, two)
    letters = unicodedata.normalize("NFD", letters)
    no_accents = "".join(c for c in letters if unicodedata.category(c) != "Mn")
    return re.findall(r"[a-z0-9]+", no_accents)


def meaning(title):
    """Averages the spaCy vectors: 300 numbers that sum up what the title is about."""
    vocab = spanish().vocab
    vectors = []
    for word in re.findall(r"\w+", replace_emojis(title)):
        if word not in STOP_WORDS and vocab[word].has_vector:
            v = vocab[word].vector
            vectors.append(v / (np.linalg.norm(v) + 1e-9))
    v = np.mean(vectors, 0) if vectors else np.zeros(300)
    return v / (np.linalg.norm(v) + 1e-9)


class Model:
    """Combines three clues (words, pieces of words and meaning) and learns how much each one weighs."""

    def __init__(self, use_spacy):
        self.use_spacy = use_spacy
        self.min_confidence = 0.9  # train.py works it out

    def _clues(self, titles):
        cleaned = [" ".join(clean(t)) for t in titles]
        parts = [self.words.transform(cleaned), self.pieces.transform(cleaned)]
        if self.use_spacy:
            parts.append(csr_matrix(np.array([meaning(t) for t in titles]) * 1.5))
        return hstack(parts).tocsr()

    def fit(self, titles, scenes):
        cleaned = [" ".join(clean(t)) for t in titles]
        self.words = TfidfVectorizer(token_pattern=r"\w+", stop_words=sorted(STOP_WORDS)).fit(cleaned)
        self.pieces = TfidfVectorizer(analyzer="char_wb", ngram_range=(3, 5), sublinear_tf=True).fit(cleaned)
        self.regression = LogisticRegression(C=20, max_iter=3000).fit(self._clues(titles), scenes)
        return self

    def classify(self, titles):
        """Returns (scenes, confidences). Confidence goes from 0 to 1."""
        p = self.regression.predict_proba(self._clues(titles))
        return self.regression.classes_[p.argmax(1)], p.max(1)
