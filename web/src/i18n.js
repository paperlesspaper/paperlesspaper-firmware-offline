// Language of the web UI: English or German.
//
// The English text is the source (markup and code), the German text stands right next to it:
//   index.html   data-de="…"             replaces the text of an element without child elements
//                data-de-html="…"        replaces the content of an element with markup inside
//                                        (only for plain markup: ids and event listeners inside would be lost)
//                data-de-<attribute>="…" for aria-label, placeholder, title and content
//   JavaScript   tr("English", "Deutsch"), evaluated when the text is shown
//
// The language follows the browser: German if its preferred language is German, English
// otherwise. The language button in the header switches it; that choice is remembered.

const STORAGE_KEY = "paperlesspaper-language";
const LANGUAGES = ["en", "de"];
const ATTRIBUTES = ["aria-label", "placeholder", "title", "content"];
const SELECTOR = ["[data-de]", "[data-de-html]", ...ATTRIBUTES.map((name) => `[data-de-${name}]`)].join(",");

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
export function tr(en, de) {
  return language === "de" ? de : en;
}

/** Locale for dates and times in the current language. */
export function getLocale() {
  return language === "de" ? "de-DE" : "en-GB";
}

/**
 * Shows the static text of one element in the current language. The English original is kept in
 * data-en attributes on first use, so copies of an element (cloneNode) can switch as well.
 */
export function translateElement(el) {
  const de = language === "de";
  if (el.hasAttribute("data-de")) {
    if (!el.hasAttribute("data-en")) el.setAttribute("data-en", el.textContent.replace(/\s+/g, " ").trim());
    el.textContent = el.getAttribute(de ? "data-de" : "data-en");
  }
  if (el.hasAttribute("data-de-html")) {
    if (!el.hasAttribute("data-en-html")) el.setAttribute("data-en-html", el.innerHTML);
    el.innerHTML = el.getAttribute(de ? "data-de-html" : "data-en-html");
  }
  for (const name of ATTRIBUTES) {
    if (!el.hasAttribute(`data-de-${name}`)) continue;
    if (!el.hasAttribute(`data-en-${name}`)) el.setAttribute(`data-en-${name}`, el.getAttribute(name) ?? "");
    el.setAttribute(name, el.getAttribute(de ? `data-de-${name}` : `data-en-${name}`));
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

// The markup is English. Translated right away, before the rest of the page sets its own texts.
translatePage();
document.getElementById("btnLanguage")?.addEventListener("click", () => setLanguage(language === "en" ? "de" : "en"));
