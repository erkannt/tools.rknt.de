<script lang="ts">
  import { adventName } from "./lib/events";
  import { parseRoute } from "./lib/route";
  import { openAdvent } from "./lib/stores.svelte";
  import Landing from "./views/Landing.svelte";
  import Advent from "./views/Advent.svelte";

  let hash = $state(location.hash);
  const route = $derived(parseRoute(hash));
  const name = $derived(
    route.view === "landing" ? null : adventName(openAdvent(route.id).shared.events),
  );
  const title = $derived(name ? `${name} – Advent of Gains` : "Advent of Gains");
</script>

<svelte:head>
  <title>{title}</title>
</svelte:head>

<svelte:window onhashchange={() => (hash = location.hash)} />

<header>
  <h1>{title}</h1>
</header>

<main class="stack-l">
  {#if route.view === "landing"}
    <Landing />
  {:else}
    {#key route.id}
      <Advent id={route.id} day={route.view === "day" ? route.day : null} />
    {/key}
  {/if}
</main>

<style>
  h1 {
    text-align: center;
  }

  main {
    max-inline-size: 60rem;
    margin-inline: auto;
    padding-inline: var(--space-2xs-l);
    padding-block-end: var(--space-2xl);
  }
</style>
