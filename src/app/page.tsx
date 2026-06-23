"use client";

import { ChatContainer } from "@/components/chat/ChatContainer";

export default function Home() {
  return (
    <main className="h-full w-full overflow-hidden flex flex-col">
      <ChatContainer />
    </main>
  );
}
