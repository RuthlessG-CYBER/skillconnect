import { Suspense } from "react";
import ChatClient from "./chat-client";

async function ChatInner({ params }: { params: PageProps<"/messages/[id]">["params"] }) {
  const { id } = await params;
  return <ChatClient key={id} id={id} />;
}

export default function ChatPage({ params }: PageProps<"/messages/[id]">) {
  return (
    <Suspense fallback={null}>
      <ChatInner params={params} />
    </Suspense>
  );
}
