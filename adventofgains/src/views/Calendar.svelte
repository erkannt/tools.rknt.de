<script lang="ts">
  import {
    completedDays,
    completionsForDay,
    details,
    nextDay,
    participants,
    type Details,
  } from "../lib/events";
  import { DAYS, planDay } from "../lib/program";
  import { dayHref } from "../lib/route";
  import type { SharedLog } from "../lib/stores.svelte";

  let {
    adventId,
    shared,
    me,
  }: { adventId: string; shared: SharedLog; me: Details } = $props();

  const done = $derived(completedDays(shared.events, me.participantId));
  const next = $derived(nextDay(shared.events, me.participantId));
  const days = Array.from({ length: DAYS }, (_, i) => i + 1);

  let preview = $state(false);

  const everyone = $derived(
    participants(shared.events).map((p) => ({
      ...p,
      exercises: details(shared.events, p.participantId)?.exercises ?? null,
    })),
  );

  /** The live plan for a day not yet completed. */
  function plan(day: number): { exercise: string; sets: number[] } {
    const { exercise, sets } = planDay(day, me.exercises);
    return { exercise: me.exercises[exercise].name, sets };
  }


  function adjust(event: SubmitEvent & { currentTarget: HTMLFormElement }) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    for (const exercise of [0, 1] as const) {
      const max = Math.max(1, Math.round(Number(data.get(`max-${exercise}`))));
      if (max === me.exercises[exercise].max) continue;
      shared.append({ type: "MaxAdjusted", participantId: me.participantId, exercise, max });
    }
  }
</script>

<section class="stack-s" aria-label="Calendar">
  <ol class="days">
    {#each days as day (day)}
      {@const status = done.has(day) ? "completed" : day === next ? "next" : "locked"}
      <li>
        {#if status === "locked"}
          <div class="day" data-status={status} aria-disabled="true">
            <span class="day-number">Day {day}</span>
            {#if preview}
              {@render planned(day)}
            {/if}
          </div>
        {:else}
          <a
            class="day"
            data-status={status}
            href={dayHref(adventId, day)}
            aria-current={status === "next" ? "step" : undefined}
          >
            <span class="day-number">Day {day}</span>
            {#if status === "completed"}
              <ul class="names" aria-label="Completed by">
                {#each completionsForDay(shared.events, day) as completion (completion.id)}
                  <li>
                    <span>{completion.name} <span class="check" aria-hidden="true">✓</span></span>
                    <span class="detail">{completion.exercise} {completion.sets.join("-")}</span>
                  </li>
                {/each}
              </ul>
            {:else}
              {@render planned(day)}
            {/if}
          </a>
        {/if}
      </li>
    {/each}
  </ol>
  <label>
    <input class="secondary" type="checkbox" bind:checked={preview} />
    Preview all remaining days
  </label>
</section>

{#snippet planned(day: number)}
  {@const { exercise, sets } = plan(day)}
  <span>{exercise}</span>
  <span class="sets">{sets.join("-")}</span>
{/snippet}

<section aria-labelledby="participants-heading" class="stack-s">
  <h2 id="participants-heading">Participants</h2>
  <p>Who is making the gains, their exercises and their max reps:</p>
  <ul class="participants">
    {#each everyone as participant (participant.participantId)}
      <li aria-current={participant.participantId === me.participantId ? "true" : undefined}>
        <span class="participant-name">{participant.name}</span>{#if participant.exercises}:
          {participant.exercises.map((e) => `${e.name} ${e.max}`).join(", ")}
        {/if}
      </li>
    {/each}
  </ul>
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

  .participant-name {
    font-weight: 700;
  }

  .days {
    list-style: none;
    padding: 0;
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(min(100%, 9rem), 1fr));
    gap: var(--space-2xs);
  }

  .day {
    display: flex;
    flex-direction: column;
    gap: var(--space-3xs);
    block-size: 100%;
    min-block-size: 6rem;
    padding: var(--space-2xs) var(--space-xs);
    border: 1px solid var(--color-border);
    border-radius: 2px;
    color: inherit;
    text-decoration: none;
    font-size: var(--step--1);
    line-height: 1.3;
  }

  .day-number {
    font-weight: 700;
    font-size: var(--step-0);
  }

  .sets {
    font-variant-numeric: tabular-nums;
  }

  .names {
    list-style: none;
    padding: 0;
    margin: 0;
    display: flex;
    flex-direction: column;
    gap: var(--space-3xs);
  }

  .names li {
    display: flex;
    flex-direction: column;
  }

  .check {
    font-weight: 700;
  }

  .detail {
    font-size: var(--step--2);
    font-variant-numeric: tabular-nums;
    line-height: 1.2;
  }

  .day[data-status="completed"] {
    background: var(--color-primary-light);
  }

  .day[data-status="next"] {
    background: var(--color-secondary-light);
  }

  .day[data-status="locked"] {
    color: var(--color-secondary);
  }

  /* Bolder border on hover/focus, drawn inset so the layout doesn't shift. */
  a.day:hover,
  a.day:focus-visible {
    border-color: currentColor;
    box-shadow: inset 0 0 0 1px currentColor;
    outline: none;
  }
</style>
