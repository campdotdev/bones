"use client";

import { QueryClient, QueryClientProvider, useIsFetching } from "@tanstack/react-query";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ProjectPanel } from "@/examples/queries/project-overview";
import styles from "./field-demo.module.css";

export function QueryDemo() {
  const [client] = useState(() => new QueryClient());
  const fetching = useIsFetching({ queryKey: ["project"] }, client);

  return (
    <QueryClientProvider client={client}>
      <section aria-label="Project overview" className={`not-prose ${styles.preview}`}>
        <div className={styles.header}>
          Project overview
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={fetching > 0}
            onClick={() => client.invalidateQueries({ queryKey: ["project"] })}
          >
            Refresh
          </Button>
        </div>
        <div className={`mx-auto max-w-md ${styles.stage}`}>
          <ProjectPanel />
        </div>
      </section>
    </QueryClientProvider>
  );
}
