import { NextRequest, NextResponse } from "next/server";
import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import { organizations, branches, organizationMembers } from "@/db/schema";

export async function POST(req: NextRequest) {
  try {
    const session = await auth.api.getSession({
      headers: await headers(),
    });

    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { gymName, branchName, timezone = "UTC" } = body;

    if (!gymName || !branchName) {
      return NextResponse.json(
        { error: "Gym name and branch name are required" },
        { status: 400 }
      );
    }

    const slug = `${gymName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "")}-${Math.random().toString(36).slice(2, 6)}`;

    const [org] = await db
      .insert(organizations)
      .values({
        name: gymName,
        slug,
        saasPlan: "STARTER",
        saasStatus: "TRIALING",
      })
      .returning();

    const [branch] = await db
      .insert(branches)
      .values({
        organizationId: org.id,
        name: branchName,
        timezone,
      })
      .returning();

    await db.insert(organizationMembers).values({
      organizationId: org.id,
      branchId: branch.id,
      userId: session.user.id,
      role: "OWNER",
    });

    return NextResponse.json({ organization: org, branch }, { status: 201 });
  } catch (error) {
    console.error("Onboarding error:", error);
    return NextResponse.json(
      { error: "Failed to complete onboarding" },
      { status: 500 }
    );
  }
}
