"use client";

import { createContext } from "react";
import type { Conversation } from "@/lib/types";

export const InboxContext = createContext<{
  active?: Conversation;
  refresh: () => void;
}>({ refresh: () => {} });
