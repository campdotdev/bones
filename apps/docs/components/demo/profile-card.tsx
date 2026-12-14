"use client";

import { useEffect, useState } from "react";
import styles from "./profile-card.module.css";

const user = { name: "Olivia Martin", role: "Product designer", photo: "/profile.webp" };

function ProfileCard({ profile }: { profile?: typeof user }) {
  const [photo, setPhoto] = useState<"pending" | "ready" | "failed">("pending");
  useEffect(() => {
    if (!profile) return;
    const image = new Image();
    let current = true;
    image.src = profile.photo;
    image.decode().then(
      () => {
        if (current) setPhoto("ready");
      },
      () => {
        if (current) setPhoto("failed");
      },
    );
    return () => {
      current = false;
    };
  }, [profile]);
  return (
    <article className={styles.card} data-bones aria-busy={!profile}>
      <div className={styles.avatar} data-bone="block" data-bones aria-busy={photo === "pending"}>
        {photo === "failed" && "OM"}
        {photo === "ready" && profile && <img src={profile.photo} alt="" width={72} height={72} />}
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
      <ProfileCard key={loading ? "empty" : user.photo} profile={loading ? undefined : user} />
      <button type="button" onClick={() => setLoading(!loading)}>
        {loading ? "Show profile" : "Show skeleton"}
      </button>
    </div>
  );
}
