import { Suspense } from "react";
import Nav from "@/components/nav";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return <Suspense><Nav>{children}</Nav></Suspense>;
}
