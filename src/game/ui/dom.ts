// spec: CITY-HUD-R027
// spec: CITY-HUD-R018
// spec: CITY-HUD-R015.1
// spec: CITY-HUD-R017
// spec: CITY-HUD-R025
// Shared DOM helpers for all UI components

/**
 * Creates a styled HTML element with the given tag, classes, and attributes.
 */
export function createElement<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  classes: string[],
  attrs?: Record<string, string>,
  text?: string,
): HTMLElementTagNameMap[K];
export function createElement(
  tag: string,
  classes: string[],
  attrs?: Record<string, string>,
  text?: string,
): HTMLElement;
export function createElement(
  tag: string,
  classes: string[],
  attrs: Record<string, string> = {},
  text?: string,
): HTMLElement {
  const el = document.createElement(tag);
  if (text !== undefined) {
    el.textContent = text;
  }
  if (classes.length > 0) {
    el.className = classes.join(' ');
  }
  for (const [key, value] of Object.entries(attrs)) {
    el.setAttribute(key, value);
  }
  return el;
}

/**
 * Creates an overlay container for UI panels.
 */
export function createOverlay(name: string): HTMLElement {
  const overlay = createElement('div', ['ui-overlay', name], {
    role: 'dialog',
    'aria-modal': 'true',
    'aria-label': name,
  });
  overlay.style.position = 'absolute';
  overlay.style.top = '0';
  overlay.style.left = '0';
  overlay.style.width = '100%';
  overlay.style.height = '100%';
  overlay.style.display = 'none';
  overlay.style.zIndex = '1000';
  return overlay;
}

/**
 * Shows an overlay element.
 */
export function showOverlay(overlay: HTMLElement): void {
  overlay.style.display = 'flex';
  overlay.style.flexDirection = 'column';
  overlay.style.alignItems = 'center';
  overlay.style.justifyContent = 'center';
}

/**
 * Hides an overlay element.
 */
export function hideOverlay(overlay: HTMLElement): void {
  overlay.style.display = 'none';
}

/**
 * Creates a styled button element.
 */
export function createButton(
  label: string,
  className: string = '',
  attrs: Record<string, string> = {},
): HTMLButtonElement {
  const btn = createElement('button', ['ui-button', className], {
    type: 'button',
    ...attrs,
  });
  btn.textContent = label;
  return btn;
}

/**
 * Creates a text element with the given content and styling.
 */
export function createText(
  content: string,
  classes: string[] = [],
  attrs: Record<string, string> = {},
): HTMLElement {
  const el = createElement('span', ['ui-text', ...classes], attrs);
  el.textContent = content;
  return el;
}

/**
 * Creates a label and input pair for a setting control.
 */
export function createSettingControl(
  labelText: string,
  inputElement: HTMLElement,
): HTMLElement {
  const container = createElement('div', ['ui-setting-control']);
  const label = createText(labelText, ['ui-label']);
  container.appendChild(label);
  container.appendChild(inputElement);
  return container;
}

/**
 * Creates a range slider (volume/FOV).
 */
export function createSlider(
  min: number,
  max: number,
  step: number,
  value: number,
  name: string,
): HTMLInputElement {
  const slider = document.createElement('input') as HTMLInputElement;
  slider.type = 'range';
  slider.min = String(min);
  slider.max = String(max);
  slider.step = String(step);
  slider.value = String(value);
  slider.name = name;
  slider.className = 'ui-slider';
  return slider;
}

/**
 * Creates a checkbox toggle.
 */
export function createToggle(name: string, checked: boolean = false): HTMLInputElement {
  const toggle = document.createElement('input') as HTMLInputElement;
  toggle.type = 'checkbox';
  toggle.name = name;
  toggle.checked = checked;
  toggle.className = 'ui-toggle';
  return toggle;
}

/**
 * Creates a select dropdown.
 */
export function createSelect(
  options: { value: string; label: string }[],
  selectedValue: string,
  name: string,
): HTMLSelectElement {
  const select = document.createElement('select') as HTMLSelectElement;
  select.name = name;
  select.className = 'ui-select';
  for (const opt of options) {
    const option = document.createElement('option');
    option.value = opt.value;
    option.textContent = opt.label;
    if (opt.value === selectedValue) {
      option.selected = true;
    }
    select.appendChild(option);
  }
  return select;
}

/**
 * Creates a panel heading.
 */
export function createHeading(level: number, text: string): HTMLElement {
  return createElement(`h${level}`, ['ui-heading'], {}, text);
}
