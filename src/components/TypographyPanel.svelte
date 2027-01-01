<script lang="ts">
  import type { TypographyModel } from '../app-shell-types';
  let { model }: { model: TypographyModel } = $props();
</script>

<div class="segmented design-tabs">
  {#each ['layout', 'typography', 'color'] as tab (tab)}
    <button class={tab === 'typography' ? 'selected' : ''} data-design={tab}>{tab[0].toUpperCase() + tab.slice(1)}</button>
  {/each}
</div>
<div class="panel-body">
  <section class="control-section">
    <h2>Typography</h2>
    <label class="field">Font family
      <select id="font-select" value={model.font}>
        {#each model.fontGroups as [group, families] (group)}
          <optgroup label={group}>
            {#each families as font (font)}
              <option value={font}>{font}</option>
            {/each}
          </optgroup>
        {/each}
      </select>
    </label>
    {@html model.rangeHtml}
    {@html model.advancedHtml}
    <p class="field-hint">Sets the base size. Advanced typography can override names and headings.</p>
    <label class="field">Date format
      <select data-date-format value={model.dateFormat}>
        {#each model.dateFormats as [value, label] (value)}
          <option {value}>{label}</option>
        {/each}
      </select>
    </label>
    <p class="field-hint">Applies across the resume. Dates with no month stay year-only.</p>
    <p class="font-sample" style:font-family={'"' + model.font + '"'} style:font-size={model.size * 2.8 + 'px'}>Good design tells<br>a clear story.</p>
  </section>
</div>
