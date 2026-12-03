<script lang="ts">
  import { completedDays, completionsForDay, nextDay, type Details } from "../lib/events";
  import { DAYS, planDay } from "../lib/program";
  import { adventHref, maxHref } from "../lib/route";
  import type { LocalLog, SharedLog } from "../lib/stores.svelte";
  import Participants from "./Participants.svelte";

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

  /** The live plan for a day not yet completed. */
  function plan(day: number): { exercise: string; sets: number[] } {
    const { exercise, sets } = planDay(day, me.exercises);
    return { exercise: me.exercises[exercise].name, sets };
  }

  function complete(day: number) {
    const { exercise, sets } = plan(day);
    shared.append({ type: "DayCompleted", participantId: me.participantId, day, exercise, sets });
  }
</script>

<section class="stack-s" aria-label="Calendar">
  <ol class="days">
    {#each days as day (day)}
      {@const status = done.has(day) ? "completed" : day === next ? "next" : "locked"}
      <li class="day" data-status={status} aria-current={status === "next" ? "step" : undefined}>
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
        {:else if status === "next"}
          {@render planned(day)}
          <button type="button" class="done" onclick={() => complete(day)}>Done</button>
        {:else if preview}
          {@render planned(day)}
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

<Participants {shared} participantId={me.participantId}>
  <p><a href={maxHref(adventId)}>adjust your max reps</a></p>
  <!-- Forgetting who this device is shows the join page, at the same address. -->
  <p><a href={adventHref(adventId)} onclick={() => local.clear()}>Log out from this device</a></p>
</Participants>

<style>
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
    min-block-size: 6rem;
    padding: var(--space-2xs) var(--space-xs);
    border: 1px solid var(--color-border);
    border-radius: 2px;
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

  .day[data-status="locked"] {
    color: var(--color-secondary);
  }

  /* Pinned to the bottom of the card. */
  .done {
    margin-block-start: auto;
  }
</style>
