<script lang="ts">
  import { parseRoute } from "./lib/route";
  import Landing from "./views/Landing.svelte";
  import Advent from "./views/Advent.svelte";

  let hash = $state(location.hash);
  const route = $derived(parseRoute(hash));
</script>

<svelte:window onhashchange={() => (hash = location.hash)} />

<header>
  <h1>Advent of Gains</h1>
</header>

<main>
  {#if route.view === "landing"}
    <Landing />
  {:else}
    {#key route.id}
      <Advent id={route.id} day={route.view === "day" ? route.day : null} />
    {/key}
  {/if}
</main>
