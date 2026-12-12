// Must be imported before 'prismjs'. Prism, when loaded in a browser, schedules
// `highlightAll()` unless `Prism.manual` is set — which rewrites the innerHTML
// of every `code` under a `language-*` class, under Vue's feet (it detached the
// rendered lines and broke the next patch). Highlighting here is done by hand.
(globalThis as { Prism?: { manual?: boolean } }).Prism = { manual: true };
export {};
