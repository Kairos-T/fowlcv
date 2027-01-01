<script lang="ts">
  import type { IconMarkup } from '../app-shell-types';
  let { icon }: { icon: IconMarkup } = $props();
</script>

<footer class="app-footer">
  <span>Your next chapter. We’ll help you get there.</span>
  <span>{@html icon('github', 14)} Open source &amp; free forever <span class="footer-divider">|</span> {@html icon('check', 14)} Your data stays in your browser</span>
</footer>
