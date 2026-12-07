import React from "react";
import { Link } from "react-router-dom";
import PageShell from "../components/PageShell";
import { Button, EmptyState } from "../design-system";
import { illustrations } from "../assets";

const NotFound = () => (
  <PageShell>
    <EmptyState
      title="This page wandered off the shelf"
      accent="coral"
      illustration={illustrations.ideaReader}
      action={
        <Button as={Link} to="/" $variant="solid">
          Back home
        </Button>
      }
    />
  </PageShell>
);

export default NotFound;
