import { DemoSection } from "@/components/demo-section/demo-section";
import { PokemonCard } from "@/components/pokemon-card/pokemon-card";
import styles from "./styles.module.css";

export function AnimationsDemo() {
  return (
    <DemoSection
      title="Animations"
      description={
        <>
          Use <code>--bone-animation</code> to choose <code>bone-shimmer</code>,{" "}
          <code>bone-pulse</code> or <code>none</code> on a field or any parent.
        </>
      }
    >
      <div className={styles.animationDemos}>
        <div className={styles.animationDemo} style={{ "--bone-animation": "none" }}>
          <h3>Static</h3>
          <PokemonCard data-bones aria-busy="true" />
        </div>
        <div className={styles.animationDemo} style={{ "--bone-animation": "bone-shimmer" }}>
          <h3>Shimmer</h3>
          <PokemonCard data-bones aria-busy="true" />
        </div>
        <div className={styles.animationDemo} style={{ "--bone-animation": "bone-pulse" }}>
          <h3>Pulse</h3>
          <PokemonCard data-bones aria-busy="true" />
        </div>
      </div>
    </DemoSection>
  );
}
