// A custom listbox keeps font samples visible in browsers whose native menus ignore option styles.
let dispose = () => {};
export function disposeFontPicker() { dispose(); dispose = () => {}; }
export function bindFontPicker() {
  disposeFontPicker();
  const select = document.getElementById('font-select');
  if (!select) return;
  const controller = new AbortController();
  const listen = (target, name, fn) => target.addEventListener(name, fn, { signal: controller.signal });
  const trigger = document.createElement('button');
  trigger.type = 'button';
  trigger.id = 'font-picker-button';
  trigger.className = 'font-picker-trigger';
  trigger.setAttribute('role', 'combobox');
  trigger.setAttribute('aria-label', 'Font family');
  trigger.setAttribute('aria-haspopup', 'listbox');
  trigger.setAttribute('aria-controls', 'font-picker-options');
  trigger.setAttribute('aria-expanded', 'false');
  const name = document.createElement('span');
  name.textContent = select.value;
  name.style.fontFamily = `"${select.value}"`;
  trigger.append(name);
  select.hidden = true;
  select.after(trigger);
  const popup = document.createElement('div');
  popup.id = 'font-picker-options';
  popup.className = 'font-picker-popup';
  popup.role = 'listbox';
  popup.setAttribute('aria-label', 'Font family');
  popup.hidden = true;
  document.body.append(popup);
  const options = [];
  for (const group of select.querySelectorAll('optgroup')) {
    const section = document.createElement('div');
    section.role = 'group';
    section.setAttribute('aria-label', group.label);
    const heading = document.createElement('div');
    heading.className = 'font-picker-heading';
    heading.textContent = group.label;
    heading.setAttribute('aria-hidden', 'true');
    section.append(heading);
    for (const source of group.querySelectorAll('option')) {
      const option = document.createElement('div');
      option.role = 'option';
      option.id = `font-option-${options.length}`;
      option.className = 'font-picker-option';
      option.textContent = source.textContent;
      option.dataset.value = source.value;
      option.style.fontFamily = `"${source.value}", ${group.label === 'Monospace' ? 'monospace' : group.label === 'Serif' ? 'serif' : 'sans-serif'}`;
      option.setAttribute('aria-selected', String(source.selected));
      listen(option, 'pointerdown', e => e.preventDefault());
      listen(option, 'click', () => choose(options.indexOf(option)));
      options.push(option);
      section.append(option);
    }
    popup.append(section);
  }
  let active = select.selectedIndex, typed = '', typedAt = 0;
  const observer = new IntersectionObserver(entries => {
    for (const entry of entries) if (entry.isIntersecting) {
      document.fonts.load(`16px "${entry.target.dataset.value}"`).catch(() => {});
      observer.unobserve(entry.target);
    }
  }, { root: popup });
  options.forEach(option => observer.observe(option));
  function highlight(index) {
    active = Math.max(0, Math.min(options.length - 1, index));
    options.forEach((option, i) => option.classList.toggle('is-active', i === active));
    trigger.setAttribute('aria-activedescendant', options[active].id);
    options[active].scrollIntoView({ block: 'nearest' });
  }
  function close() {
    if (popup.hidden) return;
    popup.hidden = true;
    trigger.setAttribute('aria-expanded', 'false');
    trigger.removeAttribute('aria-activedescendant');
    popup.dispatchEvent(new Event('close'));
  }
  function open() {
    const rect = trigger.getBoundingClientRect();
    const below = innerHeight - rect.bottom - 12;
    const above = rect.top - 12;
    const upwards = below < 220 && above > below;
    popup.style.width = `${Math.min(rect.width, innerWidth - 24)}px`;
    popup.style.left = `${Math.max(12, Math.min(rect.left, innerWidth - rect.width - 12))}px`;
    popup.style.maxHeight = `${Math.min(360, upwards ? above : below)}px`;
    popup.style.top = upwards ? 'auto' : `${rect.bottom + 6}px`;
    popup.style.bottom = upwards ? `${innerHeight - rect.top + 6}px` : 'auto';
    popup.hidden = false;
    trigger.setAttribute('aria-expanded', 'true');
    highlight(select.selectedIndex);
  }
  function choose(index) {
    close();
    select.value = options[index].dataset.value;
    select.dispatchEvent(new Event('change', { bubbles: true }));
    document.getElementById('font-picker-button')?.focus({ preventScroll: true });
  }
  listen(trigger, 'click', () => popup.hidden ? open() : close());
  listen(trigger, 'keydown', event => {
    const key = event.key;
    if (key === 'Tab' || key === 'Escape') { close(); return; }
    if (['ArrowDown', 'ArrowUp', 'Home', 'End', 'Enter', ' '].includes(key)) {
      event.preventDefault();
      if (popup.hidden) { open(); return; }
      if (key === 'Enter' || key === ' ') choose(active);
      else highlight(key === 'Home' ? 0 : key === 'End' ? options.length - 1 : active + (key === 'ArrowDown' ? 1 : -1));
    } else if (key.length === 1 && !event.ctrlKey && !event.metaKey && !event.altKey) {
      event.preventDefault();
      if (popup.hidden) open();
      typed = Date.now() - typedAt > 700 ? key : typed + key;
      typedAt = Date.now();
      const found = options.findIndex(option => option.textContent.toLowerCase().startsWith(typed.toLowerCase()));
      if (found >= 0) highlight(found);
    }
  });
  listen(document, 'pointerdown', event => { if (!trigger.contains(event.target) && !popup.contains(event.target)) close(); });
  listen(window, 'resize', close);
  const editor = select.closest('.editor');
  if (editor) listen(editor, 'scroll', close);
  dispose = () => { controller.abort(); observer.disconnect(); popup.remove(); };
}
