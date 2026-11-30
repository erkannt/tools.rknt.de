<script lang="ts">
  import { adventName, details } from "../lib/events";
  import { openAdvent } from "../lib/stores.svelte";
  import Setup from "./Setup.svelte";
  import Calendar from "./Calendar.svelte";
  import Day from "./Day.svelte";

  let { id, day }: { id: string; day: number | null } = $props();

  // Remounted per advent id via {#key} in App.
  // svelte-ignore state_referenced_locally
  const { shared, local } = openAdvent(id);
  const name = $derived(adventName(shared.events));
  const me = $derived(details(local.events));
</script>

<article>
  <header>
    <h2>{name ?? ""}</h2>
  </header>

  {#if !me}
    <Setup {shared} {local} />
  {:else if day === null}
    <Calendar adventId={id} {shared} {local} {me} />
  {:else}
    <Day adventId={id} {day} {shared} {me} />
  {/if}
</article>
