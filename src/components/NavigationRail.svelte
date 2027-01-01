<script lang="ts">
  import type { AppShellModel } from '../app-shell-types';
  let { model }: { model: AppShellModel } = $props();
  const sections = [
    ['content', 'file', 'Content'],
    ['design', 'sliders', 'Design'],
    ['templates', 'grid', 'Templates'],
    ['resumes', 'folder', 'My Resumes'],
  ];
</script>

<aside class="rail">
  <div class="rail-main">
    {#each sections as [id, glyph, label] (id)}
      <button class={["rail-button", model.tab === id && "active"]} data-tab={id}>
        {@html model.icon(glyph, 22)}<span>{label}</span>
      </button>
    {/each}
  </div>
  <div class="rail-secondary">
    <button class={["rail-button", model.tab === 'information' && "active"]} data-tab="information">
      {@html model.icon('info', 21)}<span>Information</span>
    </button>
    <button class="rail-button" id="help">{@html model.icon('help', 21)}<span>Help</span></button>
  </div>
</aside>
