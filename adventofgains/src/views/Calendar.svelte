<script lang="ts">
  import { completedDays, nextDay, type Details } from "../lib/events";
  import { DAYS, planDay } from "../lib/program";
  import { dayHref } from "../lib/route";
  import type { LocalLog, SharedLog } from "../lib/stores.svelte";

  let {
    adventId,
    shared,
    local,
    me,
  }: { adventId: string; shared: SharedLog; local: LocalLog; me: Details } = $props();

  const done = $derived(completedDays(shared.events, me.participantId));
  const next = $derived(nextDay(shared.events, me.participantId));
  const days = Array.from({ length: DAYS }, (_, i) => i + 1);

  let preview = $state(false);

  /** A completed day shows what was recorded; any other day the live plan. */
  function summary(day: number): { exercise: string; sets: number[] } {
    const completion = done.get(day);
    if (completion) return completion;
    const plan = planDay(day, me.exercises);
    return { exercise: me.exercises[plan.exercise].name, sets: plan.sets };
  }

  function adjust(event: SubmitEvent & { currentTarget: HTMLFormElement }) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    for (const exercise of [0, 1] as const) {
      const max = Math.max(1, Math.round(Number(data.get(`max-${exercise}`))));
      if (max !== me.exercises[exercise].max) local.append({ type: "MaxAdjusted", exercise, max });
    }
  }
</script>

<section class="stack-s" aria-label="Calendar">
  <ol>
    {#each days as day (day)}
      {@const status = done.has(day) ? "completed" : day === next ? "next" : "locked"}
      <li data-status={status}>
        {#if status === "locked"}
          <span aria-disabled="true">Day {day}</span>
        {:else}
          <a href={dayHref(adventId, day)} aria-current={status === "next" ? "step" : undefined}>
            Day {day}
          </a>
        {/if}
        {#if preview}
          {@const { exercise, sets } = summary(day)}
          <span>{exercise}</span>
          <span>{sets.join("-")}</span>
        {/if}
      </li>
    {/each}
  </ol>
  <label>
    <input class="secondary" type="checkbox" bind:checked={preview} />
    Preview all days
  </label>
</section>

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
    <button class="secondary">Submit new max</button>
  </form>
</section>

<style>
  .explainer {
    font-size: var(--step--1)
  }

  ol {
    list-style: none;
    padding: 0;
  }
</style>
