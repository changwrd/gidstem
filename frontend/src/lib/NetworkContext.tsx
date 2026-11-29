"use client";
import { createContext, useContext, useState, ReactNode } from "react";
import { BrowserProvider } from "ethers";
import { NetworkKey } from "./chain";

type Ctx = {
  network: NetworkKey;
  setNetwork: (n: NetworkKey) => void;
  address: string;
  setAddress: (a: string) => void;
  provider: BrowserProvider | null;
  setProvider: (p: BrowserProvider | null) => void;
};

const NetworkCtx = createContext<Ctx | null>(null);

export function NetworkProvider({ children }: { children: ReactNode }) {
  const [network, setNetwork] = useState<NetworkKey>("testnet");
  const [address, setAddress] = useState<string>("");
  const [provider, setProvider] = useState<BrowserProvider | null>(null);
  return (
    <NetworkCtx.Provider
      value={{
        network,
        setNetwork,
        address,
        setAddress,
        provider,
        setProvider,
      }}
    >
      {children}
    </NetworkCtx.Provider>
  );
}

export function useNetwork() {
  const ctx = useContext(NetworkCtx);
  if (!ctx) throw new Error("useNetwork must be inside NetworkProvider");
  return ctx;
}
