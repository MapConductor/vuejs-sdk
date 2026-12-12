import { defineComponent, h, type PropType, type VNodeChild } from 'vue';
import type { SingletonMapContent } from './types';

const ContentOutlet = defineComponent({
  name: 'SingletonMapContentOutlet',
  props: { render: { type: Function as PropType<() => VNodeChild>, required: true } },
  // The page's slot runs here, inside the shared map view: the overlays it
  // creates inject that view's context, and the page state the slot reads is
  // tracked by this render, so a page change re-renders only its overlays.
  setup: props => () => props.render() as ReturnType<typeof h>,
});

/**
 * The React singleton views' `{content && <Fragment key={content.owner}>{content.children}</Fragment>}`:
 * the current page's overlays, keyed by the page so a new page never inherits
 * the previous page's overlay components.
 */
export const SingletonMapChildren = defineComponent({
  name: 'SingletonMapChildren',
  props: { content: { type: Object as PropType<SingletonMapContent | null>, default: null } },
  setup: props => () => {
    const content = props.content;
    return content?.children ? h(ContentOutlet, { key: content.owner, render: content.children }) : null;
  },
});
