/**
 * Shared layout for the redesigned ("illustrated") tool pages, in the style of the Age
 * Calculator: a titled input card, a titled result card whose rows show as coloured tiles,
 * then feature cards, "How is this calculated?", common uses, examples and related tools.
 *
 * `showcase()` takes a view that is already built the usual way (a `.tool-layout` with a
 * `.tool-form`, a `section.result` and, optionally, the `details.tool-notes` disclosure) and
 * rearranges it. The tool's own logic, ids and accessibility wiring are not touched, so a
 * page can be redesigned without rewriting its calculator. The notes become the "How is this
 * calculated?" panel.
 */
import { h } from '../../lib/dom';
import { toolsByCategory, type CategoryId } from '../../registry';
import { toHref } from '../../router/router';
import { icon, type UiIcon } from '../icons';
import { TOOL_ICONS } from '../toolkits';
import type { ToolContext } from './kit';

export type Tone = 'blue' | 'green' | 'amber' | 'violet' | 'rose' | 'cyan';

export interface ShowcaseExample {
  /** Emoji or short symbol shown in the round badge. */
  badge: string;
  title: string;
  sub: string;
  /**
   * Control id → value, applied in this order; each control then gets input and change events.
   * For a radio or checkbox the value ticks it ('1') or clears it ('0').
   */
  values: Record<string, string>;
}

export interface CardSpec {
  icon: UiIcon;
  title: string;
  intro?: string;
}

export interface ShowcaseSpec {
  /** Registry id of the tool (excluded from the related list). */
  id: string;
  category: CategoryId;
  form: CardSpec;
  /** File tools: heading for the upload card (`.image-input` or `.sc-upload` in the layout). */
  upload?: CardSpec;
  result: { icon: UiIcon; title: string };
  /** Four short feature cards: icon, tone, title, text. */
  features: Array<[UiIcon, Tone, string, string]>;
  how: { title: string; paragraphs?: string[] };
  uses: { title: string; items: string[] };
  examples?: { title: string; intro: string; items: ShowcaseExample[] };
  related: { title: string; intro: string };
  /** Whether choosing an example submits the form (default: true when there is a <form>). */
  submitOnExample?: boolean;
}

let uid = 0;

/** Rearranges a built tool view into the illustrated page layout. */
export function showcase(ctx: ToolContext, layout: HTMLElement, spec: ShowcaseSpec): HTMLElement {
  const n = ++uid;
  const ids = {
    form: `sc-form-title-${n}`,
    upload: `sc-upload-title-${n}`,
    result: `sc-result-title-${n}`,
    how: `sc-how-${n}`,
    uses: `sc-uses-${n}`,
    try: `sc-try-${n}`,
    related: `sc-related-${n}`,
  };
  layout.classList.add('sc-main');

  /** Titled card head; an existing direct `h2` (with its id) is replaced, so labels still work. */
  const headInto = (card: HTMLElement, id: string, c: CardSpec, cls = 'sc-head-icon'): void => {
    const old = card.querySelector<HTMLElement>(':scope > h2');
    const headingId = old?.id || id;
    card.removeAttribute('aria-label');
    card.setAttribute('aria-labelledby', headingId);
    const head = h(
      'div',
      { class: 'sc-card-head' },
      h('span', { class: cls }, icon(c.icon, 22)),
      h(
        'div',
        {},
        h('h2', { id: headingId, class: 'sc-card-title' }, c.title),
        c.intro ? h('p', {}, c.intro) : null,
      ),
    );
    if (old) old.replaceWith(head);
    else card.prepend(head);
  };

  // ---- Upload card (file tools) ----
  const upload = spec.upload
    ? layout.querySelector<HTMLElement>(':scope > .image-input, :scope > .sc-upload')
    : null;
  if (upload && spec.upload) {
    upload.classList.add('sc-upload');
    headInto(upload, ids.upload, spec.upload);
  }

  // ---- Input card: the real <form> first (an upload card can also carry .tool-form) ----
  const form =
    layout.querySelector<HTMLElement>(':scope > form.tool-form') ??
    [...layout.querySelectorAll<HTMLElement>(':scope > .tool-form')].find((el) => el !== upload) ??
    null;
  if (form) {
    form.classList.add('sc-form');
    headInto(form, ids.form, spec.form);
  }

  // ---- Result card ----
  const result = layout.querySelector<HTMLElement>('section.result');
  if (result) {
    result.classList.add('sc-result');
    result.removeAttribute('aria-label');
    result.setAttribute('aria-labelledby', ids.result);
    const head = h(
      'div',
      { class: 'sc-result-head' },
      h('span', { class: 'sc-head-icon sc-head-icon-soft' }, icon(spec.result.icon, 20)),
      h('h2', { id: ids.result, class: 'sc-card-title' }, spec.result.title),
    );
    const oldTitle = result.querySelector(':scope > .result-title');
    if (oldTitle) oldTitle.replaceWith(head);
    else result.prepend(head);
  }

  // ---- Notes → "How is this calculated?" ----
  const notesEl = layout.querySelector<HTMLElement>(':scope > details.tool-notes');
  const fromNotes = notesEl
    ? [...notesEl.querySelectorAll('li')].map((li) => li.textContent ?? '')
    : [];
  notesEl?.remove();
  const how = spec.how.paragraphs ?? fromNotes;

  // ---- Examples ----
  const applyExample = (ex: ShowcaseExample): void => {
    let first: HTMLElement | null = null;
    for (const [id, value] of Object.entries(ex.values)) {
      const el = root.querySelector<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>(
        `#${id}`,
      );
      if (!el) continue;
      // Radios and checkboxes: any value but '', '0' or 'false' ticks them.
      if (el instanceof HTMLInputElement && (el.type === 'radio' || el.type === 'checkbox'))
        el.checked = !['', '0', 'false'].includes(value);
      else el.value = value;
      el.dispatchEvent(new Event('input', { bubbles: true }));
      el.dispatchEvent(new Event('change', { bubbles: true }));
      first ??= el;
    }
    const formEl = root.querySelector('form.tool-form');
    if (formEl instanceof HTMLFormElement && (spec.submitOnExample ?? true)) formEl.requestSubmit();
    // Show the user where the values went (and the result) on small screens.
    (result ?? first)?.scrollIntoView?.({ block: 'nearest', behavior: 'smooth' });
  };

  const examples = spec.examples
    ? h(
        'section',
        { class: 'sc-panel sc-try', 'aria-labelledby': ids.try },
        h(
          'div',
          { class: 'sc-panel-head' },
          h('span', { class: 'sc-emoji', 'aria-hidden': 'true' }, '💡'),
          h(
            'div',
            {},
            h('h2', { id: ids.try }, spec.examples.title),
            h('p', {}, spec.examples.intro),
          ),
        ),
        h(
          'ul',
          { class: 'sc-examples', role: 'list' },
          ...spec.examples.items.map((ex) => {
            const b = h(
              'button',
              { type: 'button', class: 'sc-example', 'aria-label': `${ex.title}: ${ex.sub}` },
              h('span', { class: 'sc-example-badge', 'aria-hidden': 'true' }, ex.badge),
              h(
                'span',
                { class: 'sc-example-text' },
                h('strong', {}, ex.title),
                h('span', {}, ex.sub),
              ),
              icon('arrow-right', 16),
            );
            b.addEventListener('click', () => applyExample(ex));
            return h('li', {}, b);
          }),
        ),
      )
    : null;

  // ---- Related tools (same toolkit) ----
  const related = toolsByCategory(spec.category).filter(
    (t) => t.id !== spec.id && t.status === 'available',
  );
  const relatedEl = related.length
    ? h(
        'nav',
        { class: 'sc-panel sc-related', 'aria-labelledby': ids.related },
        h(
          'div',
          { class: 'sc-panel-head' },
          h('span', { class: 'sc-panel-icon sc-tone-blue' }, icon('grid', 22)),
          h(
            'div',
            {},
            h('h2', { id: ids.related }, spec.related.title),
            h('p', {}, spec.related.intro),
          ),
        ),
        h(
          'ul',
          { class: 'sc-related-list', role: 'list' },
          ...related.map((t) =>
            h(
              'li',
              {},
              h(
                'a',
                { href: toHref({ name: 'tool', id: t.id }), class: 'sc-related-link' },
                h(
                  'span',
                  { class: `sc-related-icon card-icon card-${spec.category}` },
                  icon(TOOL_ICONS[t.id] ?? 'toolbox', 18),
                ),
                h('span', { class: 'sc-related-name' }, t.name[ctx.lang]),
                icon('arrow-right', 16),
              ),
            ),
          ),
        ),
      )
    : null;

  const root = h(
    'div',
    { class: `sc-page sc-cat-${spec.category}`, 'data-own-related': 'true' },
    layout,
    h(
      'ul',
      { class: 'sc-features', role: 'list' },
      ...spec.features.map(([name, tone, title, text]) =>
        h(
          'li',
          { class: 'sc-feature' },
          h('span', { class: `sc-panel-icon sc-tone-${tone}` }, icon(name, 24)),
          h('div', {}, h('h3', {}, title), h('p', {}, text)),
        ),
      ),
    ),
    h(
      'div',
      { class: 'sc-info' },
      h(
        'section',
        { class: 'sc-panel sc-how', 'aria-labelledby': ids.how },
        h('span', { class: 'sc-panel-icon sc-tone-blue' }, icon('info', 24)),
        h('div', {}, h('h2', { id: ids.how }, spec.how.title), ...how.map((p) => h('p', {}, p))),
      ),
      h(
        'section',
        { class: 'sc-panel sc-uses', 'aria-labelledby': ids.uses },
        h('span', { class: 'sc-panel-icon sc-tone-green' }, icon('check', 24)),
        h(
          'div',
          {},
          h('h2', { id: ids.uses }, spec.uses.title),
          h(
            'ul',
            { class: 'sc-checks', role: 'list' },
            ...spec.uses.items.map((u) => h('li', {}, icon('check', 16), u)),
          ),
        ),
      ),
    ),
    examples || relatedEl
      ? h(
          'div',
          { class: `sc-bottom${examples && relatedEl ? '' : ' sc-bottom-single'}` },
          examples,
          relatedEl,
        )
      : null,
  );
  return root;
}

/** A coloured value tile (for views that draw their own result rather than result rows). */
export function scTile(label: string, value: string, tone: Tone, name?: UiIcon): HTMLElement {
  return h(
    'div',
    { class: `sc-tile sc-tone-${tone}` },
    h('dt', { class: 'sc-tile-label' }, label),
    h(
      'dd',
      { class: 'sc-tile-value' },
      name ? h('span', { class: 'sc-tile-icon' }, icon(name, 22)) : null,
      h('span', {}, value),
    ),
  );
}
