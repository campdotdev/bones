<script>
  import '@camp.dev/bones/css';
  import '../../../shared/site.css';
  let {data}=$props();
</script>

{#snippet profile({person=null,busy=false,error=false})}
  <section class="panel" data-panel data-bones aria-busy={busy}>
    <div data-bone="block" data-field="avatar">{person?.initials ?? ''}</div>
    <h2 data-field="name">{person?.name ?? ''}</h2>
    <p data-field="bio" data-bone-lines="2">{person?.bio ?? ''}</p>
    <footer><strong>Open seats</strong><span data-field="seats">{person?.seats ?? ''}</span></footer>
    <div role="status">{error?'Request failed':!busy&&!person?'No member':''}</div>
  </section>
{/snippet}
<main>
  <h1>SvelteKit · Streamed member</h1>
  {#await data.result}
    {@render profile({busy:true})}
  {:then result}
    {@render profile(result)}
  {/await}
  <a href="?run=other">Next member</a>
</main>
