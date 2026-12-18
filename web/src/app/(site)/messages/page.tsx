"use client";

import { useContext } from "react";
import { MessagesSquare } from "lucide-react";
import ChatClient from "./[id]/chat-client";
import { InboxContext } from "./inbox-context";

export default function MessagesPage() {
  const { active } = useContext(InboxContext);
  if (active) return <ChatClient key={active.id} id={active.id} preview />;

  return (
    <div className="flex h-full flex-col items-center justify-center gap-3 p-6 text-center">
      <MessagesSquare className="text-primary" size={36} strokeWidth={1.4} />
      <h2 className="text-xl font-semibold">Select a conversation</h2>
      <p className="text-muted-foreground">Choose a name from the inbox to read and reply.</p>
    </div>
  );
}
