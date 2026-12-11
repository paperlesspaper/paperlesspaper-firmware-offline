// Language of the web UI: German or English.
//
// The German text stays where it is (markup and code), the English text stands right next to it:
//   index.html   data-en="…"             replaces the text of an element without child elements
//                data-en-html="…"        replaces the content of an element with markup inside
//                                        (only for plain markup: ids and event listeners inside would be lost)
//                data-en-<attribute>="…" for aria-label, placeholder, title and content
//   JavaScript   tr("Deutsch", "English"), evaluated when the text is shown
//
// The language follows the browser: German if its preferred language is German, English
// otherwise. The language button in the header switches it; that choice is remembered.

const STORAGE_KEY = "paperlesspaper-language";
const LANGUAGES = ["de", "en"];
const ATTRIBUTES = ["aria-label", "placeholder", "title", "content"];
const SELECTOR = ["[data-en]", "[data-en-html]", ...ATTRIBUTES.map((name) => `[data-en-${name}]`)].join(",");

/** German if the first language the browser asks for is German (de, de-DE, de-AT, de-CH, …), else English. */
export function detectLanguage() {
  const preferred = (navigator.languages && navigator.languages[0]) || navigator.language || "";
  return /^de\b/i.test(preferred) ? "de" : "en";
}

function storedLanguage() {
  try {
    const value = localStorage.getItem(STORAGE_KEY);
    return LANGUAGES.includes(value) ? value : null;
  } catch (e) {
    return null; // storage blocked: follow the browser
  }
}

function storeLanguage(lang) {
  try {
    localStorage.setItem(STORAGE_KEY, lang);
  } catch (e) {
    // storage blocked: the choice holds until the page is closed
  }
}

let language = storedLanguage() || detectLanguage();
const listeners = new Set();

export function getLanguage() {
  return language;
}

/** The text in the current language. */
export function tr(de, en) {
  return language === "en" ? en : de;
}

/** Locale for dates and times in the current language. */
export function getLocale() {
  return language === "en" ? "en-GB" : "de-DE";
}

/**
 * Shows the static text of one element in the current language. The German original is kept in
 * data-de attributes on first use, so copies of an element (cloneNode) can switch as well.
 */
export function translateElement(el) {
  const en = language === "en";
  if (el.hasAttribute("data-en")) {
    if (!el.hasAttribute("data-de")) el.setAttribute("data-de", el.textContent.replace(/\s+/g, " ").trim());
    el.textContent = el.getAttribute(en ? "data-en" : "data-de");
  }
  if (el.hasAttribute("data-en-html")) {
    if (!el.hasAttribute("data-de-html")) el.setAttribute("data-de-html", el.innerHTML);
    el.innerHTML = el.getAttribute(en ? "data-en-html" : "data-de-html");
  }
  for (const name of ATTRIBUTES) {
    if (!el.hasAttribute(`data-en-${name}`)) continue;
    if (!el.hasAttribute(`data-de-${name}`)) el.setAttribute(`data-de-${name}`, el.getAttribute(name) ?? "");
    el.setAttribute(name, el.getAttribute(en ? `data-en-${name}` : `data-de-${name}`));
  }
}

function translatePage() {
  document.documentElement.lang = language;
  document.querySelectorAll(SELECTOR).forEach(translateElement);
  const button = document.getElementById("btnLanguage");
  if (button) {
    // The button names the language it switches to.
    const other = language === "en" ? "de" : "en";
    button.textContent = other.toUpperCase();
    button.setAttribute("lang", other);
    button.setAttribute("aria-label", other === "de" ? "Sprache: Deutsch" : "Language: English");
    button.title = button.getAttribute("aria-label");
  }
}

/** Calls `fn` after every switch of the language, for texts the code has written. */
export function onLanguageChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

export function setLanguage(lang) {
  if (!LANGUAGES.includes(lang)) return;
  storeLanguage(lang);
  if (lang === language) return;
  language = lang;
  translatePage();
  listeners.forEach((fn) => fn(language));
}

// The markup is German. Translated right away, before the rest of the page sets its own texts.
translatePage();
document.getElementById("btnLanguage")?.addEventListener("click", () => setLanguage(language === "en" ? "de" : "en"));
