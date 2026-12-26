"use client";

import { useQuery } from "@tanstack/react-query";
import { ProjectOverview } from "../shadcn";
import { getJson } from "./api";

export function ProjectPanel() {
  const project = useQuery({
    queryKey: ["project"],
    queryFn: ({ signal }) => getJson("project", signal),
  });
  const details = useQuery({
    queryKey: ["project", "details"],
    queryFn: ({ signal }) => getJson("project-details", signal),
  });

  if (project.isLoadingError || details.isLoadingError) {
    return <p role="alert">Could not load the project.</p>;
  }

  return (
    <div data-bones aria-busy={project.isFetching || details.isFetching}>
      <ProjectOverview project={project.data} details={details.data} />
    </div>
  );
}
