import { computed } from 'vue';
import { useRoute } from 'vue-router';
import { isSupportedLanguage, translate, type Phrase, type SupportedLanguage } from './language';

export { translate } from './language';
export type { Phrase } from './language';

// Same as the React example's samples/i18n.ts, except that `useSampleI18n` is a
// composable on vue-router's route: `language` is a ComputedRef, and `t` reads
// it, so a template that calls `t(...)` re-renders when the language changes.

export function getLanguageFromPath(pathname: string): SupportedLanguage {
  const language = pathname.split('/').filter(Boolean).at(-1);
  return isSupportedLanguage(language) ? language : 'en';
}

export function useSampleI18n() {
  const route = useRoute();
  const language = computed(() => getLanguageFromPath(route.path));
  return {
    language,
    t: (phrase: Phrase) => translate(language.value, phrase),
  };
}
