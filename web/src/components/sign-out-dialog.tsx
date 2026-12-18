"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { LogOut } from "lucide-react";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import {
  Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle,
} from "@/components/ui/dialog";

const SignOutContext = createContext<() => void>(() => {});
export const useConfirmSignOut = () => useContext(SignOutContext);

export function SignOutDialog({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const { signOut } = useAuth();
  const router = useRouter();

  function confirm() {
    setOpen(false);
    signOut();
    router.replace("/login");
  }

  return (
    <SignOutContext.Provider value={() => setOpen(true)}>
      {children}
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="gap-5">
          <DialogHeader className="px-1 pt-1">
            <DialogTitle className="flex items-center gap-2 text-lg font-semibold">
              <LogOut size={19} /> Sign out?
            </DialogTitle>
            <DialogDescription>
              You’ll be signed out on this device. Any unsaved changes will be lost.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="flex-row justify-end">
            <DialogClose render={<Button variant="outline" className="h-11 px-5" />}>Cancel</DialogClose>
            <Button className="h-11 px-5" onClick={confirm}>Sign out</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </SignOutContext.Provider>
  );
}
