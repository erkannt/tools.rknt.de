<script lang="ts">
  import { details, participants } from "../lib/events";
  import type { LocalLog, SharedLog } from "../lib/stores.svelte";
  import Participants from "./Participants.svelte";

  let { shared, local }: { shared: SharedLog; local: LocalLog } = $props();

  const existing = $derived(participants(shared.events));
  let who = $state("new");
  // Someone re-joining on a new device keeps the exercises they already shared.
  const known = $derived(who !== "new" && details(shared.events, who) !== null);

  function submit(event: SubmitEvent & { currentTarget: HTMLFormElement }) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const text = (key: string) => String(data.get(key) ?? "").trim();
    const reps = (key: string) => Math.max(1, Math.round(Number(data.get(key))));

    let participantId = who;
    if (who === "new") {
      participantId = crypto.randomUUID();
      shared.append({ type: "ParticipantJoined", participantId, name: text("name") });
    }
    if (!known) {
      shared.append({
        type: "DetailsSubmitted",
        participantId,
        exercises: [
          { name: text("exercise-0"), max: reps("max-0") },
          { name: text("exercise-1"), max: reps("max-1") },
        ],
      });
    }
    local.append({ type: "ParticipantSelected", participantId });
  }
</script>

{#if existing.length > 0}
  <Participants {shared} />
{/if}

<form onsubmit={submit}>
  <fieldset>
    <legend>You</legend>
    {#each existing as participant (participant.participantId)}
      <label>
        <input type="radio" name="who" value={participant.participantId} bind:group={who} />
        {participant.name}
      </label>
    {/each}
    {#if existing.length > 0}
      <label>
        <input type="radio" name="who" value="new" bind:group={who} />
        New
      </label>
    {/if}
    {#if who === "new"}
      <label>
        Name
        <input name="name" required autocomplete="nickname" />
      </label>
    {/if}
  </fieldset>

  {#if !known}
    {#each [0, 1] as i (i)}
      <fieldset>
        <legend>Exercise {i + 1}</legend>
        <label>
          Name
          <input name="exercise-{i}" required autocomplete="off" />
        </label>
        <label>
          Max reps
          <input name="max-{i}" type="number" inputmode="numeric" min="1" step="1" required />
        </label>
      </fieldset>
    {/each}
  {/if}

  <button>Join this Advent of Gains</button>
</form>
