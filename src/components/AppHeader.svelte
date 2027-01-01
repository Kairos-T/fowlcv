<script lang="ts">
  import type { AppShellModel } from '../app-shell-types';
  let { model }: { model: AppShellModel } = $props();
</script>

<header class="topbar">
  <a class="brand" href={model.basePath}>
    {@html model.icon('chicken', 30)}<span>fowl<span class="brand-light">cv</span></span><span class="beta">beta</span>
  </a>
  <div class="document-title">
    <input aria-label="Resume name" id="document-title" value={model.title}>
    <span class={["save-state", {"save-error":model.saveStatus?.error}]}>
      {#if model.saveStatus?.saved ?? true}{@html model.icon('check', 14)}{/if}
      {model.saveStatus?.message ?? 'All changes saved'}
    </span>
  </div>
  <div class="header-actions" hidden={model.tab === 'information'}>
    <button class="button subtle" id="save-file">{@html model.icon('download', 17)}<span>Editable backup</span></button>
    <button class="button primary" id="export">{@html model.icon('download', 17)} Export PDF</button>
  </div>
</header>
