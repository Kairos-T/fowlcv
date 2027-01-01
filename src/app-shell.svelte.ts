import { flushSync, mount } from 'svelte';
import AppShell from './components/AppShell.svelte';
import type { AppShellModel, AppShellSnapshot } from './app-shell-types';

// Existing editor bindings still expect fresh nodes for legacy HTML regions.
// Svelte retains the application chrome and preview while those regions migrate.
const snapshot: AppShellSnapshot = $state({ model: null, revision: 0 });
let app: ReturnType<typeof mount> | undefined;

export function renderAppShell(model: AppShellModel): void {
  flushSync(() => {
    snapshot.model = model;
    snapshot.revision++;
    if (!app) {
      const target = document.getElementById('app');
      if (!target) throw new Error('FowlCV application root is missing.');
      app = mount(AppShell, { target, props: { snapshot } });
    }
  });
}

/** Update retained Svelte controls without rebuilding legacy editor regions. */
export function patchAppShell(patch: Partial<AppShellModel>): void {
  const current = snapshot.model;
  if (!current || Object.entries(patch).every(([key, value]) => Object.is(current[key as keyof AppShellModel], value))) return;
  flushSync(() => { snapshot.model = { ...current, ...patch }; });
}
