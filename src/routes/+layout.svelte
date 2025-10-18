<script lang="ts">
    import "../app.css";
    import favicon from "$lib/assets/favicon.svg";
    import ThemeSwitcher from "$lib/components/theme-switcher.svelte";
    import ModeSwitcher from "$lib/components/mode-switcher.svelte";
    let { children } = $props();
</script>

<svelte:head>
    <link rel="icon" href={favicon} />
</svelte:head>

<div class="fixed top-4 right-4 z-50">
    <ThemeSwitcher />
    <ModeSwitcher />
</div>

{@render children?.()}
