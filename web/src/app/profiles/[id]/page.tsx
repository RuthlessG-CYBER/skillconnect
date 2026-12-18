import Nav from "@/components/nav";
import { Suspense } from "react";
import RequireAuth from "@/components/auth-gate";
import DetailClient from "./detail-client";

async function ProfileInner({ params }: { params: PageProps<"/profiles/[id]">["params"] }) {
  const { id } = await params;
  return (
    <RequireAuth>
      <DetailClient id={id} />
    </RequireAuth>
  );
}

export default function ProfilePage({ params }: PageProps<"/profiles/[id]">) {
  return (
    <Suspense fallback={null}>
      <Nav><ProfileInner params={params} /></Nav>
    </Suspense>
  );
}
