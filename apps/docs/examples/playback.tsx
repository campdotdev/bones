import { useState } from "react";
import access from "@/public/data/access.json";
import inbox from "@/public/data/inbox.json";
import members from "@/public/data/members.json";
import project from "@/public/data/project.json";
import details from "@/public/data/project-details.json";
import quote from "@/public/data/quote.json";
import reports from "@/public/data/reports.json";
import stay from "@/public/data/stay.json";
import { responses } from "./data";
import { examples } from "./index";
import { requests } from "./queries/requests";
import type { State } from "./shared";

function NestedPlayback({ state }: { state: State }) {
  const [pending, setPending] = useState(state === "Loading");
  return (
    <examples.Nested
      organization={state !== "Loading" ? responses.organization : undefined}
      usage={state === "Loaded" || state === "Refreshing" ? responses.usage : undefined}
      count={pending ? undefined : responses.membership.count}
      pending={pending}
      onReload={() => setPending(!pending)}
      actionLabel={pending ? "Resolve members" : "Load again"}
    />
  );
}

// Keep the timeline deterministic even when responses and images are cached.
export function Playback({
  name,
  state,
  step = 1,
}: {
  name: keyof typeof examples;
  state: State;
  step?: number;
}) {
  const started = state !== "Loading";
  const complete = state === "Loaded" || state === "Refreshing";
  switch (name) {
    case "Nested":
      return <NestedPlayback state={state} />;
    case "FlexSizing":
      return (
        <examples.FlexSizing
          inbox={started ? inbox : undefined}
          reports={complete ? reports : undefined}
        />
      );
    case "ProjectOverview":
      return (
        <examples.ProjectOverview
          project={started ? project : undefined}
          details={complete ? details : undefined}
        />
      );
    case "StayDetails": {
      const listing = complete ? stay : { ...stay, cover: undefined };
      return (
        <examples.StayDetails
          stay={started ? listing : undefined}
          quote={complete || (started && step >= 2) ? quote : undefined}
        />
      );
    }
    case "TeamMembers": {
      const team =
        complete || step >= 2
          ? members
          : members.map((member) => ({ ...member, avatar: undefined }));
      return (
        <examples.TeamMembers
          members={started ? team : undefined}
          access={complete ? access : undefined}
        />
      );
    }
  }

  // Some previews resolve individual images or rows within a single response.
  if (state === "Partial") {
    switch (name) {
      case "ProductShelf":
        return (
          <examples.ProductShelf
            arrivals={responses.arrivals.map((item, i) => ({
              ...item,
              photo: step >= 2 && i === 0 ? item.photo : undefined,
            }))}
          />
        );
      case "RestaurantAvailability":
        return (
          <examples.RestaurantAvailability
            restaurants={responses.restaurants}
            availability={step >= 2 ? { olive: responses.availability.olive } : undefined}
          />
        );
      case "Feed":
        return <examples.Feed post={{ ...responses.post, photo: undefined }} />;
      case "Media":
        return <examples.Media gallery={{ cover: responses.gallery.cover }} />;
      case "Avatars":
        return (
          <examples.Avatars
            contributors={responses.contributors.map((person, i) => ({
              ...person,
              avatar: i === 0 ? person.avatar : undefined,
            }))}
          />
        );
      case "Badges":
        return (
          <examples.Badges
            issue={{
              labels: responses.issue.labels.map((label, i) => (i < 2 ? label : undefined)),
            }}
          />
        );
      case "ProjectChecklist":
        return <examples.ProjectChecklist tasks={[responses.tasks[0], undefined, undefined]} />;
    }
  }

  const Component = examples[name];
  const resources = requests[name];
  const keys = complete ? resources : resources.slice(0, started ? step : 0);
  const data = Object.fromEntries(keys.map((key) => [key, responses[key]]));
  return <Component {...data} />;
}
