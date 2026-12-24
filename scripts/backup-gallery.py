#!/usr/bin/env python3
"""Save every published gallery deck, its comments and the tag list as JSON.

Uses only the public Firestore REST API, so it needs no credentials.
Writes gallery-backups/<UTC date>.json. Exits non-zero if anything fails, and
refuses to save an empty gallery, so a broken database never looks like a backup.
"""
import json, pathlib, sys, urllib.parse, urllib.request
from datetime import datetime, timezone

PROJECT = "old-border-shandalar-decks"
BASE = f"https://firestore.googleapis.com/v1/projects/{PROJECT}/databases/(default)/documents"
OUT = pathlib.Path(__file__).resolve().parent.parent / "gallery-backups"
PAGE = 100


def call(url, body=None):
    data = json.dumps(body).encode() if body else None
    req = urllib.request.Request(url, data, {"Content-Type": "application/json"})
    with urllib.request.urlopen(req, timeout=30) as r:
        return json.load(r)


def published_decks():
    decks, last = [], None
    while True:
        query = {
            "from": [{"collectionId": "decks"}],
            "where": {"fieldFilter": {"field": {"fieldPath": "status"}, "op": "EQUAL",
                                      "value": {"stringValue": "published"}}},
            "orderBy": [{"field": {"fieldPath": "__name__"}}],
            "limit": PAGE,
        }
        if last:
            query["startAt"] = {"values": [{"referenceValue": last}], "before": False}
        page = [r["document"] for r in call(f"{BASE}:runQuery", {"structuredQuery": query}) if "document" in r]
        decks += page
        if len(page) < PAGE:
            return decks
        last = page[-1]["name"]


def documents(path):
    docs, token = [], ""
    while True:
        page = call(f"{BASE}/{path}?pageSize=300&pageToken={urllib.parse.quote(token)}")
        docs += page.get("documents", [])
        token = page.get("nextPageToken", "")
        if not token:
            return docs


def main():
    decks = published_decks()
    if not decks:
        sys.exit("No decks returned: nothing saved.")
    comments = {}
    for deck in decks:
        deck_id = deck["name"].rsplit("/", 1)[1]
        found = documents(f"decks/{urllib.parse.quote(deck_id, safe='')}/comments")
        if found:
            comments[deck_id] = found
    now = datetime.now(timezone.utc)
    OUT.mkdir(exist_ok=True)
    target = OUT / f"{now:%Y-%m-%d}.json"
    tmp = target.with_suffix(".tmp")
    tmp.write_text(json.dumps({"project": PROJECT, "savedAt": now.isoformat(), "decks": decks,
                               "comments": comments, "tags": documents("tags")}, indent=1))
    tmp.replace(target)
    print(f"Saved {len(decks)} decks and {sum(map(len, comments.values()))} comments to {target}")


if __name__ == "__main__":
    main()
