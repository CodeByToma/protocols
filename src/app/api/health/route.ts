import { NextResponse } from "next/server";

// Healthcheck Docker / reverse-proxy : confirme que l'app répond.
export function GET() {
  return NextResponse.json({ status: "ok" });
}
