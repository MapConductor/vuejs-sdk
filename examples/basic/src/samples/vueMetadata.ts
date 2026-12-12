import { getSamplePageMetadata, type SupportedLanguage } from './sampleRegistry';

/**
 * sampleRegistry.ts is copied from the React example unchanged (so future syncs
 * are a plain diff), and its titles name the React SDK. This is the only place
 * that turns them into the Vue SDK's.
 */
export function getVueSamplePageMetadata(
  page: string | undefined,
  provider: string | undefined,
  language: SupportedLanguage = 'en',
): { title: string; description: string } {
  const metadata = getSamplePageMetadata(page, provider, language);
  return {
    title: metadata.title.replace(/React SDK/g, 'Vue SDK'),
    description: metadata.description.replace(/React SDK/g, 'Vue SDK'),
  };
}
