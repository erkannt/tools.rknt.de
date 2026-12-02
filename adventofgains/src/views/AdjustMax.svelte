<script lang="ts">
  import type { Details } from "../lib/events";
  import { adventHref } from "../lib/route";
  import type { SharedLog } from "../lib/stores.svelte";

  let { adventId, shared, me }: { adventId: string; shared: SharedLog; me: Details } = $props();

  function adjust(event: SubmitEvent & { currentTarget: HTMLFormElement }) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    for (const exercise of [0, 1] as const) {
      const max = Math.max(1, Math.round(Number(data.get(`max-${exercise}`))));
      if (max === me.exercises[exercise].max) continue;
      shared.append({ type: "MaxAdjusted", participantId: me.participantId, exercise, max });
    }
    location.hash = adventHref(adventId);
  }
</script>

<nav>
  <a href={adventHref(adventId)}><span aria-hidden="true">←</span> Calendar</a>
</nav>

<section aria-labelledby="max-heading" class="stack-s">
  <h2 id="max-heading">Adjust your max reps</h2>
  <p class="explainer">Changes to your max reps affect only future days.</p>
  <form onsubmit={adjust}>
    {#each me.exercises as exercise, i (i)}
      <label>
        {exercise.name}
        <input
          name="max-{i}"
          type="number"
          inputmode="numeric"
          min="1"
          step="1"
          required
          value={exercise.max}
        />
      </label>
    {/each}
    <button>Submit new max</button>
  </form>
</section>

<style>
  .explainer {
    font-size: var(--step--1);
  }
</style>
