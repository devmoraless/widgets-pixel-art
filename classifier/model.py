"""The model that reads a title ("fut con los cuates") and picks a scene ("Soccer").

It reads titles written in Spanish: the training examples and the spaCy vectors are Spanish.
"""
import re
import unicodedata
from functools import lru_cache

import numpy as np
from scipy.sparse import csr_matrix, hstack
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.linear_model import LogisticRegression

EMOJIS = {"💕": " amor ", "❤": " amor ", "🎂": " pastel ", "✈": " avión ", "⚽": " fútbol ", "🐶": " perro "}
STOP_WORDS = set("de la el los las con en a mi mis al del por para y lo un una pa x que se".split())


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


def clean(title):
    """'Análisis de SANGRE!!' -> ['analisis', 'de', 'sangre']"""
    letters = unicodedata.normalize("NFD", replace_emojis(title))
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
        self.words = TfidfVectorizer(token_pattern=r"\w+", stop_words=list(STOP_WORDS)).fit(cleaned)
        self.pieces = TfidfVectorizer(analyzer="char_wb", ngram_range=(3, 5), sublinear_tf=True).fit(cleaned)
        self.regression = LogisticRegression(C=20, max_iter=3000).fit(self._clues(titles), scenes)
        return self

    def classify(self, titles):
        """Returns (scenes, confidences). Confidence goes from 0 to 1."""
        p = self.regression.predict_proba(self._clues(titles))
        return self.regression.classes_[p.argmax(1)], p.max(1)
