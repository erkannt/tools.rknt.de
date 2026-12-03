<script lang="ts">
  import { details, identity } from "../lib/events";
  import { openAdvent } from "../lib/stores.svelte";
  import Setup from "./Setup.svelte";
  import Calendar from "./Calendar.svelte";
  import AdjustMax from "./AdjustMax.svelte";

  let { id, view }: { id: string; view: "advent" | "max" } = $props();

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
{:else if view === "max"}
  <AdjustMax adventId={id} {shared} {me} />
{:else}
  <Calendar adventId={id} {shared} {local} {me} />
{/if}
