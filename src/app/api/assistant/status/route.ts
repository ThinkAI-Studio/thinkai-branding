import { NextRequest, NextResponse } from "next/server";
import { isAdminAuthorized } from "@/lib/admin-auth";
import { readStudioStore } from "@/lib/studio-store";
import { getEnvUpstreamStatus, getThinkAiTelemetry } from "@/lib/thinkai-knowledge";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  try {
    const scope = req.nextUrl.searchParams.get("scope");
    const store = await readStudioStore();
    const envStatus = getEnvUpstreamStatus();

    if (scope === "admin") {
      if (!isAdminAuthorized(req)) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
      }
      return NextResponse.json(
        {
          config: store.assistant,
          env: envStatus,
          telemetry: getThinkAiTelemetry(),
        },
        { status: 200 }
      );
    }

    return NextResponse.json(
      {
        enabled: store.assistant.enabled,
        assistantName: store.assistant.assistantName,
        modelAlias: store.assistant.modelAlias,
        welcomeEn: store.assistant.welcomeEn,
        welcomeVi: store.assistant.welcomeVi,
        status: store.assistant.enabled
          ? envStatus.wrapperConfigured || envStatus.googleKeyConfigured
            ? "online"
            : "grounded-local"
          : "paused",
      },
      { status: 200 }
    );
  } catch {
    return NextResponse.json({ error: "Failed to load assistant status." }, { status: 500 });
  }
}
