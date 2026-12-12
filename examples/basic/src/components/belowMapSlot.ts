import type { InjectionKey, Ref } from 'vue';

/** The element under the map stage where SamplePageLayout puts a page's below-map card. */
export const BelowMapSlot: InjectionKey<Ref<HTMLElement | null>> = Symbol('BelowMapSlot');
