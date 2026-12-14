"use client";

import { useState } from "react";
import styles from "./profile-card.module.css";

const user = { name: "Olivia Martin", role: "Product designer", photo: "/profile.webp" };

function ProfileCard({ profile }: { profile?: typeof user }) {
  return (
    <article className={styles.card} data-bones aria-busy={!profile}>
      <div className={styles.avatar} data-bone="block">
        {profile && <img src={profile.photo} alt="" width={72} height={72} />}
      </div>
      <h3 data-bone-width="11ch">{profile?.name}</h3>
      <span data-bone-width="14ch">{profile?.role}</span>
    </article>
  );
}

export function DemoProfileCard() {
  const [loading, setLoading] = useState(true);
  return (
    <div className={styles.preview}>
      <ProfileCard profile={loading ? undefined : user} />
      <button type="button" onClick={() => setLoading(!loading)}>
        {loading ? "Show profile" : "Show skeleton"}
      </button>
    </div>
  );
}
