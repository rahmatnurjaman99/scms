<script lang="ts">
    export let form:
        | {
              error?: boolean;
              message?: string;
          }
        | undefined;
</script>

<div>
    <h1>Welcome to the Dashboard</h1>

    {#if form?.error}
        <p>{form.message}</p>
    {/if}

    <form method="POST" action="?/logout">
        <button type="submit">Logout</button>
    </form>
</div>
