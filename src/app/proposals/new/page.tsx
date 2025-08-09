
'use client';

import withAuth from "@/components/auth/withAuth";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";

function NewProposalPage() {
  return (
    <div className="flex flex-col gap-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Create New Proposal</h1>
          <p className="text-muted-foreground">This feature is under construction.</p>
        </div>
        <Button variant="ghost" asChild>
          <Link href="/proposals">&larr; Back to Proposals</Link>
        </Button>
      </div>
      <Card>
        <CardHeader>
          <CardTitle>Proposal Form</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-muted-foreground">
            The form for creating a new proposal will be implemented here.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

export default withAuth(NewProposalPage);
