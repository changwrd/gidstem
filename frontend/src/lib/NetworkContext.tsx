"use client";
import { createContext, useContext, useState, ReactNode } from "react";
import { NetworkKey } from "./chain";

type Ctx = {
  network: NetworkKey;
  setNetwork: (n: NetworkKey) => void;
  address: string;
  setAddress: (a: string) => void;
};

const NetworkCtx = createContext<Ctx | null>(null);

export function NetworkProvider({ children }: { children: ReactNode }) {
  const [network, setNetwork] = useState<NetworkKey>("testnet");
  const [address, setAddress] = useState<string>("");
  return (
    <NetworkCtx.Provider value={{ network, setNetwork, address, setAddress }}>
      {children}
    </NetworkCtx.Provider>
  );
}

export function useNetwork() {
  const ctx = useContext(NetworkCtx);
  if (!ctx) throw new Error("useNetwork must be inside NetworkProvider");
  return ctx;
}
