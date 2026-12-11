import { createContext, useContext } from "react";
import type { HeaderState } from "./useHeader";

export const HeaderContext = createContext<HeaderState | null>(null);

export const useHeaderContext = () => {
  const ctx = useContext(HeaderContext);
  if (!ctx) throw new Error("useHeaderContext must be used inside <Header>");
  return ctx;
};
