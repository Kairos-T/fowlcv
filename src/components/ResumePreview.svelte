<script lang="ts">
  import type { AppShellModel } from '../app-shell-types';
  let { model }: { model: AppShellModel } = $props();
</script>

<!-- svelte-ignore a11y_no_noninteractive_tabindex (The preview accepts keyboard zoom shortcuts.) -->
<main class="preview-area" tabindex="0" aria-label="Resume preview. Use Control or Command plus or minus to zoom the resume.">
  <div class="preview-toolbar">
    <button class="icon-button mobile-preview-toggle" id="toggle-mobile-preview" aria-label={model.mobilePreviewExpanded ? 'Back to editor' : 'Expand preview'}>
      {@html model.icon('chevron', 17)}<span>Back to editing</span>
    </button>
    <div class="preview-label">{@html model.icon('eye', 17)}<span>Live preview</span><span class="live-dot"></span></div>
    <div class="preview-tools">
      <button class="icon-button" id="undo" aria-label="Undo" disabled={!model.canUndo}>{@html model.icon('undo', 16)}</button>
      <button class="icon-button redo" id="redo" aria-label="Redo" disabled={!model.canRedo}>{@html model.icon('undo', 16)}</button>
      <span class="tool-divider"></span>
      <button class="icon-button" id="zoom-out" aria-label="Zoom out">−</button>
      <span id="zoom-label">{model.zoom}%</span>
      <button class="icon-button" id="zoom-in" aria-label="Zoom in">+</button>
      <select id="zoom-fit-mode" aria-label="Preview zoom mode" value={model.zoomMode}>
        <option value="fit-width">Fit width</option>
        <option value="fit-page">Fit page</option>
        <option value="manual">Custom</option>
      </select>
      <span class="tool-divider"></span>
      <button class="paper-button" id="paper-toggle">{model.paper} {@html model.icon('chevron', 12)}</button>
    </div>
  </div>
  <div class="preview-page-status"><strong id="preview-page-summary">{model.pageCount ?? 1} {model.paper} page{(model.pageCount ?? 1) === 1 ? '' : 's'}</strong></div>
  <div class="paper-stage"><div id="resume"></div></div>
  <div class="preview-bottom" hidden><span id="page-count">{model.pageCount ?? 1} page{(model.pageCount ?? 1) === 1 ? '' : 's'}</span></div>
</main>
