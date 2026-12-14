import { createContext } from "react";
import type { NexoraContextValue } from "./storeTypes";

export const NexoraContext = createContext<NexoraContextValue | null>(null);
