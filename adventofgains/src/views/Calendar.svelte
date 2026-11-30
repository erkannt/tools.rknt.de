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

<section aria-labelledby="calendar-heading">
  <h3 id="calendar-heading">Calendar</h3>
  <label>
    <input type="checkbox" bind:checked={preview} />
    Preview
  </label>
  <ol>
    {#each days as day (day)}
      {@const status = done.has(day) ? "completed" : day === next ? "next" : "locked"}
      <li data-status={status}>
        {#if status === "locked"}
          <span aria-disabled="true">{day}</span>
        {:else}
          <a href={dayHref(adventId, day)} aria-current={status === "next" ? "step" : undefined}>
            {day}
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
</section>

<section aria-labelledby="max-heading">
  <h3 id="max-heading">Max reps</h3>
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
    <button>Save</button>
  </form>
</section>
