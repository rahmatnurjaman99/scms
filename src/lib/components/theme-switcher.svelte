<script lang="ts">
    import { onMount } from "svelte";
    import { browser } from "$app/environment";

    const themes = [
        "light",
        "cupcake",
        "bumblebee",
        "emerald",
        "forest",
        "dracula",
        "business",
        "coffee",
        "halloween",
    ];
    let activeTheme = "light";

    const applyTheme = (theme: string) => {
        activeTheme = theme;
        if (browser) {
            document.documentElement.setAttribute("data-theme", theme);
            localStorage.setItem("preferred-theme", theme);
        }
    };

    const cycleTheme = () => {
        const nextIndex = (themes.indexOf(activeTheme) + 1) % themes.length;
        applyTheme(themes[nextIndex]);
    };

    onMount(() => {
        if (!browser) return;
        const storedTheme = localStorage.getItem("preferred-theme");
        const initialTheme =
            storedTheme && themes.includes(storedTheme)
                ? storedTheme
                : activeTheme;
        applyTheme(initialTheme);
    });
</script>

<button
    type="button"
    class="btn btn-ghost btn-sm btn-circle"
    onclick={cycleTheme}
    title={`Theme: ${activeTheme}`}
    aria-label="Change theme"
>
    <svg
        xmlns="http://www.w3.org/2000/svg"
        fill="none"
        viewBox="0 0 24 24"
        class="h-5 w-5 stroke-current"
    >
        <path
            stroke-linecap="round"
            stroke-linejoin="round"
            stroke-width="1.5"
            d="m7.5 2.5 1.5 3m6.5 0 1.5-3m-14 9h3m13 0h3m-8 8.5-1.5-3m-6.5 0L4 21.5m8-16c2.623 0 4.75 2.127 4.75 4.75s-2.127 4.75-4.75 4.75S7.25 12.873 7.25 10.25 9.377 5.5 12 5.5Z"
        />
    </svg>
</button>
