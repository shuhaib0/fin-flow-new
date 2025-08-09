
'use client';

import { AiChat } from "@/components/ai/ai-chat";
import withAuth from "@/components/auth/withAuth";

function AiAssistantPage() {
  return (
    <div className="flex flex-col h-full">
      <div className="mb-4">
        <h1 className="text-3xl font-bold tracking-tight">AI Assistant</h1>
        <p className="text-muted-foreground">
          Ask questions or perform actions using natural language.
        </p>
      </div>
      <AiChat />
    </div>
  );
}

export default withAuth(AiAssistantPage);
