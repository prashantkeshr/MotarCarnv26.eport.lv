"""Per-item result stores, so that adding a few pages does not refetch every batch."""
import gzip
import json
import os

from api import CACHE


def load(name):
    path = os.path.join(CACHE, name + ".store.gz")
    if not os.path.exists(path):
        return {}
    with gzip.open(path, "rt", encoding="utf-8") as f:
        return json.load(f)


def save(name, data):
    os.makedirs(CACHE, exist_ok=True)
    path = os.path.join(CACHE, name + ".store.gz")
    with gzip.open(path + ".tmp", "wt", encoding="utf-8") as f:
        json.dump(data, f)
    os.replace(path + ".tmp", path)
