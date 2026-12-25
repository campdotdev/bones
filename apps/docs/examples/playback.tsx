// Scrubbing controls when each response arrives. The same components accept
// live query results in the Setup examples.
import access from "@/public/data/access.json";
import inbox from "@/public/data/inbox.json";
import members from "@/public/data/members.json";
import project from "@/public/data/project.json";
import details from "@/public/data/project-details.json";
import quote from "@/public/data/quote.json";
import reports from "@/public/data/reports.json";
import stay from "@/public/data/stay.json";
import { StayDetails } from "./scenarios";
import { ProjectOverview, TeamMembers } from "./shadcn";
import { fields, type Props } from "./shared";
import { FlexSizing } from "./tailwind";

export const playback = {
  FlexSizing({ state }: Props) {
    const { partial, ready } = fields(state);
    return <FlexSizing inbox={partial ? inbox : undefined} reports={ready ? reports : undefined} />;
  },
  ProjectOverview({ state }: Props) {
    const { partial, ready } = fields(state);
    return (
      <ProjectOverview
        project={partial ? project : undefined}
        details={ready ? details : undefined}
      />
    );
  },
  StayDetails({ state, step = 1 }: Props) {
    const { partial, ready } = fields(state);
    const listing = ready ? stay : { ...stay, cover: undefined };
    return (
      <StayDetails
        stay={partial ? listing : undefined}
        quote={ready || (partial && step >= 2) ? quote : undefined}
      />
    );
  },
  TeamMembers({ state, step = 1 }: Props) {
    const { partial, ready } = fields(state);
    const team =
      ready || step >= 2 ? members : members.map((member) => ({ ...member, avatar: undefined }));
    return <TeamMembers members={partial ? team : undefined} access={ready ? access : undefined} />;
  },
};
