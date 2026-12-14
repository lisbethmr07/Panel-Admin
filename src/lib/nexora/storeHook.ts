import { useContext } from "react";
import { NexoraContext } from "./storeContext";
import type { NexoraContextValue } from "./storeTypes";

export function useNexora(): NexoraContextValue {
  const ctx = useContext(NexoraContext);
  if (!ctx) throw new Error("useNexora debe usarse dentro de NexoraProvider");
  return ctx;
}
