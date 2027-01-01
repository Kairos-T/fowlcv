<script lang="ts">
  import type { AppShellModel } from '../app-shell-types';
  import TypographyPanel from './TypographyPanel.svelte';
  let { model }: { model: AppShellModel } = $props();
</script>

<aside class="editor" data-view-key={model.editorViewKey}>
  {@html model.searchHtml}
  <div class="editor-heading">
    <div class="editor-heading-text"><h1>{model.editorHeading.title}</h1><p>{model.editorHeading.description}</p></div>
    <button type="button" class="button subtle" id="mobile-preview-action">{@html model.icon('eye', 17)} Preview</button>
  </div>
  {#if model.typography}
    <TypographyPanel model={model.typography} />
  {:else}
    {@html model.editorHtml}
  {/if}
  <div class="editor-footer">
    <button class="chicken-button" data-chicken-button aria-label="Make the chicken hop">{@html model.icon('chicken', 17)}</button>
    <span>Your story. We’ll handle the rest.</span>
  </div>
</aside>
