import Link from "next/link";
import { PokemonHero } from "@/components/pokemon-hero/pokemon-hero";
import { BaseStatsCard } from "@/components/base-stats-card/base-stats-card";
import { TypeDefenseCard } from "@/components/type-defense-card/type-defense-card";
import { InfoCard } from "@/components/info-card/info-card";
import { EvolutionChainCard } from "@/components/evolution-chain-card/evolution-chain-card";
import { DetailTabs } from "@/components/detail-tabs/detail-tabs";
import { LocationsPanel } from "@/components/locations-panel/locations-panel";
import { MovesPanel } from "@/components/moves-panel/moves-panel";
import { DexEntriesPanel } from "@/components/dex-entries-panel/dex-entries-panel";
import styles from "@/app/pokemon/[id]/page.module.css";

/**
 * Skeleton-only mirror of the Pokemon detail page.
 * Used by the Compare Bones devtool overlay—renders the same component
 * tree with aria-busy and no data so every component shows its skeleton.
 * No data fetching, no API calls, instant render.
 */
export default function ComparePokemonPage() {
  return (
    <main>
      <div className={styles.detailNav}>
        <Link href="/" className={styles.backLink}>
          ← Back to Pokédex
        </Link>
      </div>

      <PokemonHero data-bones aria-busy="true" />

      <div className={styles.bentoGrid}>
        <div className={styles.bentoRow1}>
          <BaseStatsCard data-bones aria-busy="true" />
          <TypeDefenseCard data-bones aria-busy="true" />
        </div>

        <div className={styles.bentoRow2}>
          <InfoCard
            title="Training"
            labels={["EV Yield", "Catch Rate", "Base Exp", "Growth"]}
            data-bones
            aria-busy="true"
          />
          <InfoCard
            title="Breeding"
            labels={["Egg Groups", "Gender", "Egg Cycles", "Friendship"]}
            data-bones
            aria-busy="true"
          />
          <InfoCard
            title="Pokedex Data"
            labels={["Species", "Generation", "Habitat", "Shape"]}
            data-bones
            aria-busy="true"
          />
        </div>

        <EvolutionChainCard currentName="" data-bones aria-busy="true" />
      </div>

      <DetailTabs
        tabs={[
          {
            id: "moves",
            label: "Moves",
            content: <MovesPanel />,
          },
          {
            id: "dex-entries",
            label: "Dex Entries",
            content: <DexEntriesPanel data-bones aria-busy="true" inert />,
          },
          {
            id: "locations",
            label: "Locations",
            content: <LocationsPanel />,
          },
        ]}
      />
    </main>
  );
}
