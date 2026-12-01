<script lang="ts">
  import { completedDays, completionsForDay, nextDay, type Details } from "../lib/events";
  import { planDay } from "../lib/program";
  import { adventHref } from "../lib/route";
  import type { SharedLog } from "../lib/stores.svelte";

  let {
    adventId,
    day,
    shared,
    me,
  }: { adventId: string; day: number; shared: SharedLog; me: Details } = $props();

  const mine = $derived(completedDays(shared.events, me.participantId).get(day));
  const isNext = $derived(nextDay(shared.events, me.participantId) === day);
  const plan = $derived(planDay(day, me.exercises));
  const everyone = $derived(completionsForDay(shared.events, day));

  // What to show as "today's sets": the recorded completion, or the live plan.
  const exercise = $derived(mine?.exercise ?? me.exercises[plan.exercise].name);
  const sets = $derived(mine?.sets ?? plan.sets);

  function complete() {
    shared.append({
      type: "DayCompleted",
      participantId: me.participantId,
      day,
      exercise,
      sets: plan.sets,
    });
  }
</script>

<nav>
  <a href={adventHref(adventId)}><span aria-hidden="true">←</span> Calendar</a>
</nav>

{#if mine || isNext}
  <section aria-labelledby="day-heading">
    <h2 id="day-heading">Day {day}</h2>
    <p>{exercise}</p>
    <ol>
      {#each sets as reps, i (i)}
        <li>{reps}</li>
      {/each}
    </ol>
    {#if !mine}
      <button type="button" onclick={complete}>Mark as completed</button>
    {/if}
  </section>

  {#if everyone.length > 0}
    <section aria-labelledby="everyone-heading">
      <h2 id="everyone-heading">Completed</h2>
      <ol>
        {#each everyone as completion (completion.id)}
          <li aria-current={completion.participantId === me.participantId ? "true" : undefined}>
            <span>{completion.name}</span>
            <span>{completion.exercise}</span>
            <span>{completion.sets.join("-")}</span>
            <time datetime={new Date(completion.at).toISOString()}>
              {new Date(completion.at).toLocaleString()}
            </time>
          </li>
        {/each}
      </ol>
    </section>
  {/if}
{/if}
