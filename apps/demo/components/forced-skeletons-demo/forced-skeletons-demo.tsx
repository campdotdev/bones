import { fetchPokemonList } from "@/lib/pokeapi";
import { DemoSection } from "@/components/demo-section/demo-section";
import { PokemonGrid } from "@/components/pokemon-grid/pokemon-grid";
import { SkeletonToggle } from "@/components/skeleton-toggle/skeleton-toggle";

export async function ForcedSkeletonsDemo() {
  const pokemon = await fetchPokemonList(12);

  return (
    <DemoSection
      title="Forced Skeletons"
      description="Toggle between a populated grid and the same grid with data-bones, aria-busy and empty fields."
    >
      <SkeletonToggle skeleton={<PokemonGrid data-bones aria-busy="true" />}>
        <PokemonGrid pokemon={pokemon} />
      </SkeletonToggle>
    </DemoSection>
  );
}
