import { computed, nextTick, reactive, shallowRef } from 'vue';

/**
 * Whether any of a page's collections (`<Markers>`, `<Circles>`, `<Polylines>`,
 * `<Polygons>`) is still putting its states on the map. The React example's
 * useLoadingOverlay.
 *
 * `v-bind="loading.bind(key)"` on each collection, one key per collection:
 * it gives the collection `onAddStart` / `onAddEnd`. A collection that stops
 * being rendered while it loads gets no `onAddEnd`, so a key not bound in a
 * render stops counting (React prunes after every render; here after the
 * render in which `bind` was called).
 */
export function useLoadingOverlay() {
  const active = shallowRef<ReadonlySet<string>>(new Set());
  let bound = new Set<string>();
  let pruneScheduled = false;

  function prune() {
    pruneScheduled = false;
    const current = active.value;
    const kept = [...current].filter(key => bound.has(key));
    if (kept.length !== current.size) active.value = new Set(kept);
    bound = new Set();
  }

  function bind(key: string) {
    bound.add(key);
    if (!pruneScheduled) {
      pruneScheduled = true;
      void nextTick(prune);
    }
    return {
      onAddStart: () => {
        if (!active.value.has(key)) active.value = new Set(active.value).add(key);
      },
      onAddEnd: () => {
        if (!active.value.has(key)) return;
        const next = new Set(active.value);
        next.delete(key);
        active.value = next;
      },
    };
  }

  // reactive(): `loading.active` reads as a boolean in templates.
  return reactive({ active: computed(() => active.value.size > 0), bind });
}
