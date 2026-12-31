import React from "react";
import { Card, CardHeader, CardTitle, CardDescription, CardFooter } from "./generated/card";

export function Profile({ person, busy = false, error = false }) {
  return (
    <Card data-panel="" data-bones="" aria-busy={busy}>
      <CardHeader>
        <div data-field="avatar" data-bone="block">
          {person?.initials}
        </div>
        <CardTitle data-field="name" data-bone="text">
          {person?.name}
        </CardTitle>
        <CardDescription data-field="bio" data-bone-lines="2">
          {person?.bio}
        </CardDescription>
      </CardHeader>
      <CardFooter>
        <strong>Open seats</strong>
        <span data-field="seats">{person?.seats}</span>
      </CardFooter>
      <div role="status" className="px-6">
        {error ? "Request failed" : !busy && !person ? "No member" : ""}
      </div>
    </Card>
  );
}
