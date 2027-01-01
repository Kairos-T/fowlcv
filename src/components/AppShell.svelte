<script lang="ts">
  import type { AppShellSnapshot } from '../app-shell-types';
  import AppHeader from './AppHeader.svelte';
  import NavigationRail from './NavigationRail.svelte';
  import EditorPane from './EditorPane.svelte';
  import ResumePreview from './ResumePreview.svelte';
  import AppFooter from './AppFooter.svelte';
  let { snapshot }: { snapshot: AppShellSnapshot } = $props();
  const model = $derived(snapshot.model);
</script>

{#if model}
  <AppHeader {model} />
  {#key snapshot.revision}
    {@html model.resumeTabsHtml}
  {/key}
  <div class={["workspace", model.mobilePreviewExpanded ? "preview-expanded mobile-preview" : "mobile-edit"]} id="resume-workspace" role="tabpanel" aria-labelledby={'tab-' + model.activeResumeId}>
    <NavigationRail {model} />
    {#if model.tab === 'information'}
      {#key snapshot.revision}{@html model.informationHtml}{/key}
    {:else if model.tab === 'resumes'}
      {#key snapshot.revision}{@html model.resumesHtml}{/key}
    {:else}
      {#key snapshot.revision}<EditorPane {model} />{/key}
      <ResumePreview {model} />
    {/if}
  </div>
  <AppFooter icon={model.icon} />
  <div id="toast" role="status"></div>
  <input type="file" id="import-input" accept="application/json" hidden>
  {#key snapshot.revision}{@html model.dialogsHtml}{/key}
{/if}
