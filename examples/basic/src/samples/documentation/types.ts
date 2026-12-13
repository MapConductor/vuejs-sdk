import type { SupportedLanguage } from '../sampleRegistry';

/**
 * One sample page's documentation content.
 *
 * Each page keeps its template snippet, its `(2)` script setup and every
 * language's prose in a single file under `./pages`, so adding or editing a page
 * is a local change. The code generator in `./index.ts` assembles these into the
 * full, provider-specific single-file component shown by the docs component.
 */
export interface SamplePageDoc {
  /** The `<template>` snippet, using `<MapViewContainer>` as the provider placeholder. */
  code: string;
  /** The `(2)` `<script setup>` statements: the page's data and state (omitted when there is none). */
  state?: string;
  /** Helper functions and constants placed at the top of `<script setup>`, before the map. */
  helpers?: string;
  /**
   * Import lines this page needs beyond the shared table in `./index.ts`
   * (which adds an import only for the names it lists), e.g. a marker icon
   * from `@mapconductor/js-icons`.
   */
  imports?: string;
  /** Initial viewport for this example's data. */
  camera?: { latitude: number; longitude: number; zoom: number };
  /**
   * Prose explanation of the snippet, one entry per supported language.
   *
   * Each language maps to an array of page-specific paragraphs. The content is
   * deliberately unique per page — the docs component renders these paragraphs
   * verbatim and no longer adds shared boilerplate, so search engines see
   * distinct text on every sample page instead of duplicated copy.
   */
  explanation: Record<SupportedLanguage, string[]>;
}
