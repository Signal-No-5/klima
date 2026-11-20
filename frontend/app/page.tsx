"use client";

import { useEffect, useState } from "react";
import { HazardPanel } from "@/components/HazardPanel";
import { ReportPanel } from "@/components/ReportPanel";
import { RiskPanel } from "@/components/RiskPanel";
import { SafeZonePanel } from "@/components/SafeZonePanel";
import {
  getHealth,
  getLatestHazards,
  getReports,
  getRisk,
  getSafeZones,
  type ApiResult,
} from "@/lib/api";
import { getApiBaseUrl } from "@/lib/config";
import type { HazardOut, ReportOut, RiskOut, SafeZoneOut } from "@/lib/types";

const DEFAULT_BARANGAY = "iba-este";

export default function HomePage() {
  const [baseUrl, setBaseUrl] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(true);
  const [health, setHealth] = useState<ApiResult<{ status: string }> | null>(null);
  const [hazards, setHazards] = useState<ApiResult<HazardOut[]> | null>(null);
  const [reports, setReports] = useState<ApiResult<ReportOut[]> | null>(null);
  const [safeZones, setSafeZones] = useState<ApiResult<SafeZoneOut[]> | null>(null);
  const [risk, setRisk] = useState<ApiResult<RiskOut> | null>(null);

  useEffect(() => {
    const url = getApiBaseUrl();
    setBaseUrl(url);

    async function loadData() {
      setLoading(true);
      const [h, haz, rep, sz, r] = await Promise.all([
        getHealth(),
        getLatestHazards(),
        getReports(),
        getSafeZones(),
        getRisk(DEFAULT_BARANGAY),
      ]);
      setHealth(h);
      setHazards(haz);
      setReports(rep);
      setSafeZones(sz);
      setRisk(r);
      setLoading(false);
    }

    void loadData();
  }, []);

  const liveOk = health?.ok ?? false;
  const anyDataOk =
    (hazards?.ok ?? false) ||
    (reports?.ok ?? false) ||
    (safeZones?.ok ?? false) ||
    (risk?.ok ?? false);

  return (
    <main className="app-shell">
      <header className="brand-row">
        <div>
          <h1 className="brand">
            Klima <span>LGU</span>
          </h1>
          <p className="tagline">
            Hazard feed, incoming reports, safe-zone occupancy, and barangay
            risk — fetched from the live backend (no fabricated demo payload).
          </p>
        </div>
        <div className="meta">
          <div>
            API base: <strong>{baseUrl || "..."}</strong>
          </div>
          <div>
            Env: <code>NEXT_PUBLIC_KLIMA_API_URL</code>
          </div>
        </div>
      </header>

      {loading ? (
        <div className="banner" role="status">
          Connecting to Klima API at <code>{baseUrl || "..."}</code>...
        </div>
      ) : health && health.ok ? (
        <div className="banner ok" role="status">
          Backend health OK ({health.data.status}). Views below use real{" "}
          <code>GET</code> responses from this base URL.
        </div>
      ) : (
        <div className="banner error" role="alert">
          <strong>Backend unreachable.</strong> {health?.error.message || "Could not reach API"}
          {!anyDataOk
            ? " All dashboard panels show explicit error states — data is not faked."
            : null}
        </div>
      )}

      <div className="grid">
        <HazardPanel
          result={
            hazards ?? {
              ok: false,
              error: { name: "ApiError", baseUrl, message: "Loading..." },
            }
          }
        />
        <ReportPanel
          result={
            reports ?? {
              ok: false,
              error: { name: "ApiError", baseUrl, message: "Loading..." },
            }
          }
        />
        <RiskPanel
          barangayId={DEFAULT_BARANGAY}
          result={
            risk ?? {
              ok: false,
              error: { name: "ApiError", baseUrl, message: "Loading..." },
            }
          }
        />
        <SafeZonePanel
          result={
            safeZones ?? {
              ok: false,
              error: { name: "ApiError", baseUrl, message: "Loading..." },
            }
          }
        />
      </div>

      <p className="footer-note">
        Types in <code>lib/types.ts</code> mirror{" "}
        <code>schema/exported/*.schema.json</code>. Endpoints match{" "}
        <code>backend/app/api/v1/endpoints/klima.py</code> (also mounted at
        root). Map UI, triage actions, and auth are out of scope for this MVP.
      </p>
    </main>
  );
}
