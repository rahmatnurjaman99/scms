<script lang="ts">
    import { browser } from "$app/environment";

    type Theme = "light" | "dark";

    let theme = $state<Theme>("light");

    const toggleTheme = () => {
        theme = theme === "dark" ? "light" : "dark";
    };

    $effect.root(() => {
        if (!browser) return;
        const storedTheme = localStorage.getItem("theme") as Theme | null;
        if (storedTheme) {
            theme = storedTheme;
        } else if (window.matchMedia("(prefers-color-scheme: dark)").matches) {
            theme = "dark";
        }
    });

    $effect(() => {
        if (!browser) return;
        document.documentElement.setAttribute("data-theme", theme);
        localStorage.setItem("theme", theme);
    });
</script>

<button
    type="button"
    class="btn btn-ghost btn-sm btn-circle"
    aria-label={theme === "dark" ? "Activate light mode" : "Activate dark mode"}
    aria-pressed={theme === "dark"}
    onclick={toggleTheme}
>
    <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 24 24"
        class="h-5 w-5"
        fill="none"
        stroke="currentColor"
        stroke-width="1.5"
        stroke-linecap="round"
        stroke-linejoin="round"
    >
        {#if theme === "dark"}
            <path d="M21 12.79A9 9 0 1 1 11.21 3a7 7 0 0 0 9.79 9.79Z" />
        {:else}
            <circle cx="12" cy="12" r="4" />
            <path
                d="M12 2v2m0 16v2m10-10h-2M6 12H4m15.07 6.07-1.41-1.41M7.34 7.34 5.93 5.93m12.73 0-1.41 1.41M7.34 16.66l-1.41 1.41"
            />
        {/if}
    </svg>
</button>
