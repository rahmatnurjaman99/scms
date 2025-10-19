<script lang="ts">
    import { enhance } from '$app/forms';
    import { browser } from '$app/environment';
    import { fade } from 'svelte/transition';

    let { form } = $props();
    let isSubmitting = $state(false);
    let errorMessage = $state(form?.error ? form.message : null);

    $effect(() => {
        errorMessage = form?.error ? form.message : null;
    });

    const handleSubmit = browser
        ? (element: HTMLElement) => {
              if (!(element instanceof HTMLFormElement)) {
                  return;
              }

              return enhance(element, () => {
                  isSubmitting = true;
                  errorMessage = null;

                  return async ({ update }) => {
                      await update();
                      isSubmitting = false;
                  };
              });
          }
        : () => undefined;
    const dismissAlert = () => {
        errorMessage = null;
    };
</script>

<div class="min-h-screen bg-base-200 flex items-center justify-center p-6">
    <div class="card lg:card-side bg-base-100 shadow-xl max-w-4xl w-full">
        <figure class="lg:w-1/2 h-64 lg:h-auto bg-base-200">
            <img
                src="https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=800&q=80"
                alt="Illustration of people collaborating"
                class="h-full w-full object-cover"
                loading="lazy"
            />
        </figure>
        <div class="card-body lg:w-1/2">
            <h2 class="card-title text-3xl font-bold">Assalaamualaikum</h2>
            <p class="text-base-content/70">Sign in to manage.</p>

            <button type="button" class="btn btn-outline gap-2">
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    class="w-5 h-5"
                >
                    <path
                        d="M21.8 10.25h-9.55v3.58h5.47c-.24 1.39-.97 2.57-2.07 3.36v2.76h3.35c1.96-1.8 3.1-4.46 3.1-7.59 0-.69-.06-1.36-.3-2.11Z"
                        fill="#4285F4"
                    />
                    <path
                        d="M12.25 22c2.7 0 4.97-.89 6.63-2.41l-3.35-2.76c-.89.6-2.02.95-3.28.95-2.53 0-4.68-1.7-5.45-3.99H3.36v2.86C5 20.27 8.35 22 12.25 22Z"
                        fill="#34A853"
                    />
                    <path
                        d="M6.8 13.79c-.2-.6-.3-1.25-.3-1.9 0-.66.12-1.3.3-1.9V7.12H3.36A9.81 9.81 0 0 0 2.25 12c0 1.56.36 3.04 1.11 4.88L6.8 13.8Z"
                        fill="#FBBC05"
                    />
                    <path
                        d="M12.25 6.2c1.49 0 2.83.51 3.89 1.51l2.9-2.9C17.2 2.65 14.9 2 12.25 2 8.35 2 5 3.73 3.36 7.12l3.44 2.86c.78-2.3 2.92-3.78 5.45-3.78Z"
                        fill="#EA4335"
                    />
                </svg>
                Continue with Google
            </button>

            <div class="divider divider-primary">or sign in with email</div>

            {#if errorMessage}
                <div transition:fade role="alert" class="alert alert-error">
                    <button
                        type="button"
                        class="btn btn-ghost btn-xs btn-circle shrink-0"
                        onclick={dismissAlert}
                        aria-label="Dismiss error"
                    >
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            class="h-4 w-4 stroke-current"
                            fill="none"
                            viewBox="0 0 24 24"
                        >
                            <path
                                stroke-linecap="round"
                                stroke-linejoin="round"
                                stroke-width="2"
                                d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z"
                            />
                        </svg>
                    </button>
                    <span>{errorMessage}</span>
                </div>
            {/if}

            <form
                method="post"
                use:handleSubmit
                class="space-y-4 flex flex-col"
            >
                <label class="form-control w-full">
                    <div class="label">
                        <span class="label-text font-medium">Email</span>
                    </div>
                    <input
                        type="email"
                        name="email"
                        placeholder="you@example.com"
                        class="input w-full"
                        class:input-error={Boolean(errorMessage)}
                        required
                    />
                </label>

                <label class="form-control w-full">
                    <div class="label">
                        <span class="label-text font-medium">Password</span>
                    </div>
                    <input
                        type="password"
                        name="password"
                        placeholder="••••••••"
                        class="input w-full"
                        class:input-error={Boolean(errorMessage)}
                        required
                    />
                    <div class="flex justify-end">
                        <a
                            href="##"
                            class="label-text-alt link link-hover items-right"
                            >Forgot password?</a
                        >
                    </div></label
                >

                <label class="label cursor-pointer justify-start gap-3">
                    <input type="checkbox" class="checkbox checkbox-primary" />
                    <span class="label-text">Keep me signed in</span>
                </label>

                <button
                    type="submit"
                    class="btn btn-primary w-full justify-center"
                    disabled={isSubmitting}
                >
                    <span class="flex items-center gap-2">
                        {#if isSubmitting}
                            <svg
                                class="h-5 w-5 animate-spin"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                stroke-width="1.5"
                                aria-hidden="true"
                            >
                                <circle
                                    class="opacity-25"
                                    cx="12"
                                    cy="12"
                                    r="9"
                                    stroke="currentColor"
                                />
                                <path
                                    class="opacity-75"
                                    d="M21 12a9 9 0 0 1-9 9"
                                    stroke-linecap="round"
                                />
                            </svg>
                        {/if}
                        <span>{isSubmitting ? 'Signing in...' : 'Sign in'}</span
                        >
                    </span>
                </button>
            </form>
        </div>
    </div>
</div>
