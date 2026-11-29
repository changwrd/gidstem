"use client";
import { useNetwork } from "@/lib/NetworkContext";
import { NETWORKS } from "@/lib/chain";

export default function EmployerPage() {
  const { network, address } = useNetwork();
  const cfg = NETWORKS[network];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold">Employer Dashboard</h1>
        <p className="text-sm text-gray-600">
          Network: <strong>{cfg.name}</strong> · Payroll:{" "}
          <code className="text-xs">{cfg.payroll || "not configured"}</code>
        </p>
      </div>

      {!address ? (
        <p className="text-gray-600">Connect your wallet to continue.</p>
      ) : (
        <div className="border rounded bg-white p-5 space-y-3">
          <p className="text-sm text-gray-600">
            Connected as <code className="text-xs">{address}</code>
          </p>
          <p className="text-sm text-gray-500">
            Step 9B adds the create-stream form and active-streams table here.
          </p>
        </div>
      )}
    </div>
  );
}
