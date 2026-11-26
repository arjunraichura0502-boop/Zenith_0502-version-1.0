import { NextRequest, NextResponse } from "next/server";
import { verifyBearerToken } from "@/lib/firebase-admin";
import { syncAuthenticatedUser } from "@/lib/server-users";
import { isStaffRole } from "@/lib/zenith-logic";

export async function requireStaffUser(req: NextRequest) {
  const decoded = await verifyBearerToken(req.headers.get("authorization"));
  if (!decoded) {
    return {
      ok: false as const,
      response: NextResponse.json({ error: "Unauthorized" }, { status: 401 }),
    };
  }

  const user = await syncAuthenticatedUser(decoded, "google");
  if (!isStaffRole(user.role)) {
    return {
      ok: false as const,
      response: NextResponse.json(
        { error: "Forbidden: Owner or Developer access required." },
        { status: 403 }
      ),
    };
  }

  return { ok: true as const, user };
}
