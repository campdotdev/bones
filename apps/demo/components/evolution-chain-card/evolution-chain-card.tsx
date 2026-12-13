import Image from "next/image";
import type { ComponentProps } from "react";
import type { EvolutionChain } from "@/lib/pokeapi";
import styles from "./styles.module.css";

export function EvolutionChainCard({
  chain,
  currentName,
  ...rest
}: { chain?: EvolutionChain; currentName?: string } & ComponentProps<"div">) {
  const branches = chain?.stages ?? [undefined];

  return (
    <div className={styles.card} data-compare="Evolution chain" {...rest}>
      <div className={styles.label}>
        Evolution Chain
        {branches.length > 1 && <span>{branches.length} paths</span>}
      </div>
      <div
        className={styles.chains}
        role="region"
        aria-label="Evolution paths"
        tabIndex={chain ? 0 : undefined}
      >
        {branches.map((branch, bi) => (
          <div key={bi} className={styles.branch}>
            {(branch ?? Array.from({ length: 3 })).map((item, si) => (
              <div key={item?.name ?? si} className={styles.stageGroup}>
                {si > 0 && (
                  <div className={styles.arrow}>
                    <span>→</span>
                    <span className={styles.trigger}>{item?.trigger}</span>
                  </div>
                )}
                <div
                  className={styles.stage}
                  data-current={item?.name === currentName ? "true" : undefined}
                >
                  <div className={styles.sprite} data-bone="block">
                    {item && <Image src={item.spriteUrl} alt={item.name} width={96} height={96} />}
                  </div>
                  <span className={styles.stageName}>{item?.name}</span>
                </div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}
