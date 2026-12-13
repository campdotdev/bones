"use client";

import { useState } from "react";
import Image from "next/image";
import styles from "./pokemon-card.module.css";

interface Pokemon {
  name: string;
  sprite: string;
  types: string[];
}

const MOCK_POKEMON: Pokemon = {
  name: "cubone",
  sprite:
    "https://raw.githubusercontent.com/PokeAPI/sprites/master/sprites/pokemon/other/official-artwork/104.png",
  types: ["ground"],
};

function PokemonCard({ pokemon }: { pokemon?: Pokemon }) {
  return (
    <div className={styles.card}>
      <div className={styles.cardImage} data-bone="block">
        {pokemon && <Image src={pokemon.sprite} alt={pokemon.name} width={120} height={120} />}
      </div>
      <h3 className={styles.cardName}>{pokemon?.name}</h3>
      <div className={styles.cardTypes}>
        {(pokemon?.types ?? Array.from({ length: 2 })).map((type, i) => (
          <span key={type ?? i} className={`${styles.badge}${type ? ` ${styles[type]}` : ""}`}>
            {type}
          </span>
        ))}
      </div>
    </div>
  );
}

export function DemoPokemonCard() {
  const [blend, setBlend] = useState(0);

  return (
    <div>
      <div className={styles.cardStack}>
        <div style={{ opacity: 1 - blend }}>
          <PokemonCard pokemon={MOCK_POKEMON} />
        </div>
        <div className={styles.cardOverlay} aria-busy="true" data-bones style={{ opacity: blend }}>
          <PokemonCard />
        </div>
      </div>
      <div className={styles.sliderRow}>
        <span className={styles.sliderLabel}>Loaded</span>
        <input
          type="range"
          aria-label="Skeleton preview opacity"
          min={0}
          max={1}
          step={0.01}
          value={blend}
          onChange={(e) => setBlend(Number(e.target.value))}
          className={styles.slider}
        />
        <span className={styles.sliderLabel}>Skeleton</span>
      </div>
    </div>
  );
}
