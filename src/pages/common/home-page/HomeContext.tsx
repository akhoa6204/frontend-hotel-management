import { createContext, useContext } from "react";
import type { HomeState } from "./useHome";

export const HomeContext = createContext<HomeState | null>(null);

export const useHomeContext = () => {
  const ctx = useContext(HomeContext);
  if (!ctx) throw new Error("useHomeContext must be used inside <HomePage>");
  return ctx;
};
