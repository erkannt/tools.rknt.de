<script lang="ts">
  import { adventHref } from "../lib/route";
  import { openAdvent } from "../lib/stores.svelte";

  function create(event: SubmitEvent & { currentTarget: HTMLFormElement }) {
    event.preventDefault();
    const name = String(new FormData(event.currentTarget).get("name")).trim();
    if (!name) return;
    const id = crypto.randomUUID();
    openAdvent(id).shared.append({ type: "AdventCreated", name });
    location.hash = adventHref(id);
  }
</script>

<form onsubmit={create}>
  <label>
    Name
    <input name="name" required autocomplete="off" />
  </label>
  <button>Create</button>
</form>
