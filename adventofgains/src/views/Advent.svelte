<script lang="ts">
  import { details, identity } from "../lib/events";
  import { openAdvent } from "../lib/stores.svelte";
  import Setup from "./Setup.svelte";
  import Calendar from "./Calendar.svelte";
  import Day from "./Day.svelte";

  let { id, day }: { id: string; day: number | null } = $props();

  // Remounted per advent id via {#key} in App.
  // svelte-ignore state_referenced_locally
  const { shared, local } = openAdvent(id);
  const participantId = $derived(identity(local.events));
  const me = $derived(participantId ? details(shared.events, participantId) : null);
</script>

{#if !participantId}
  <Setup {shared} {local} />
{:else if !me}
  <!-- Joined, but their details haven't loaded from IndexedDB or the sync server yet. -->
  <p>Loading…</p>
{:else if day === null}
  <Calendar adventId={id} {shared} {me} />
{:else}
  <Day adventId={id} {day} {shared} {me} />
{/if}
