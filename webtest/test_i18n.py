"""The English texts in web/src/index.html must be usable by web/src/i18n.js.

    data-en="…"             replaces the text of the element: it must not hold other elements
    data-en-html="…"        replaces the markup inside: no ids in it, the code looks those up once
    data-en-<attribute>="…" needs the attribute it translates

Only files are read here: no browser.
"""

import os
from html.parser import HTMLParser

REPO_ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
INDEX = os.path.join(REPO_ROOT, "web", "src", "index.html")
TRANSLATED_ATTRIBUTES = ("aria-label", "placeholder", "title", "content")
VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr", "use", "path"}


class Elements(HTMLParser):
    """Collects every element with its attributes and the number of child elements."""

    def __init__(self):
        super().__init__()
        self.elements = []
        self.stack = []

    def handle_starttag(self, tag, attrs):
        element = {"tag": tag, "attrs": dict(attrs), "children": 0, "line": self.getpos()[0]}
        if self.stack:
            self.stack[-1]["children"] += 1
        self.elements.append(element)
        if tag not in VOID:
            self.stack.append(element)

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        if tag not in VOID and self.stack and self.stack[-1]["tag"] == tag:
            self.stack.pop()

    def handle_endtag(self, tag):
        while self.stack:
            if self.stack.pop()["tag"] == tag:
                break


def elements():
    parser = Elements()
    with open(INDEX, "r", encoding="utf-8") as f:
        parser.feed(f.read())
    return parser.elements


def describe(element):
    return f'<{element["tag"]}> in line {element["line"]} of web/src/index.html'


def test_page_has_english_texts():
    assert any("data-en" in e["attrs"] for e in elements())


def test_plain_text_translations_hold_no_elements():
    """data-en replaces textContent: child elements (icons, chips) would be lost."""
    wrong = [describe(e) for e in elements() if "data-en" in e["attrs"] and e["children"]]
    assert not wrong, "data-en on elements with child elements (wrap the text in a <span data-en> or use data-en-html): " + ", ".join(wrong)


def test_markup_translations_hold_no_ids():
    """data-en-html replaces the markup: an element the code found by its id would be replaced by a copy."""
    wrong = []
    for e in elements():
        html = e["attrs"].get("data-en-html")
        if html is None:
            continue
        inner = Elements()
        inner.feed(html)
        if any("id" in child["attrs"] for child in inner.elements):
            wrong.append(describe(e))
    assert not wrong, "ids inside data-en-html: " + ", ".join(wrong)


def test_attribute_translations_have_their_attribute():
    wrong = []
    for e in elements():
        for name in TRANSLATED_ATTRIBUTES:
            if f"data-en-{name}" in e["attrs"] and name not in e["attrs"]:
                wrong.append(f"{describe(e)}: data-en-{name} without {name}")
        for key in e["attrs"]:
            if key.startswith("data-en-") and key not in ("data-en-html",) and key[len("data-en-"):] not in TRANSLATED_ATTRIBUTES:
                wrong.append(f"{describe(e)}: {key} is not translated by i18n.js")
    assert not wrong, "; ".join(wrong)


def test_no_empty_translations():
    wrong = [describe(e) for e in elements() for key, value in e["attrs"].items() if key.startswith("data-en") and not (value or "").strip()]
    assert not wrong, "empty English texts: " + ", ".join(wrong)
