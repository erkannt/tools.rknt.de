<script lang="ts">
  import type { Snippet } from "svelte";
  import { details, participants } from "../lib/events";
  import type { SharedLog } from "../lib/stores.svelte";

  let {
    shared,
    participantId = null,
    children,
  }: {
    shared: SharedLog;
    /** This device's participant, if any, marked as current in the list. */
    participantId?: string | null;
    /** Rendered below the list, e.g. links for this device's participant. */
    children?: Snippet;
  } = $props();

  const everyone = $derived(
    participants(shared.events).map((p) => ({
      ...p,
      exercises: details(shared.events, p.participantId)?.exercises ?? null,
    })),
  );
</script>

<section aria-labelledby="participants-heading" class="stack-s">
  <h2 id="participants-heading">Participants</h2>
  <ul>
    {#each everyone as participant (participant.participantId)}
      <li aria-current={participant.participantId === participantId ? "true" : undefined}>
        <span class="participant-name">{participant.name}</span>{#if participant.exercises}:
          {participant.exercises.map((e) => `${e.name} ${e.max}`).join(", ")}
        {/if}
      </li>
    {/each}
  </ul>
  {@render children?.()}
</section>

<style>
  .participant-name {
    font-weight: 700;
  }
</style>
