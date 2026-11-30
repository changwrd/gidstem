"use client";
import { createContext, useContext, useState } from "react";
import type { ReactNode } from "react";
import type { BrowserProvider } from "ethers";

type Ctx = {
  address: string;
  setAddress: (a: string) => void;
  provider: BrowserProvider | null;
  setProvider: (p: BrowserProvider | null) => void;
};

const NetworkCtx = createContext<Ctx | null>(null);

export function NetworkProvider({ children }: { children: ReactNode }) {
  const [address, setAddress] = useState<string>("");
  const [provider, setProvider] = useState<BrowserProvider | null>(null);
  return (
    <NetworkCtx.Provider value={{ address, setAddress, provider, setProvider }}>
      {children}
    </NetworkCtx.Provider>
  );
}

export function useNetwork() {
  const ctx = useContext(NetworkCtx);
  if (!ctx) throw new Error("useNetwork must be inside NetworkProvider");
  return ctx;
}
