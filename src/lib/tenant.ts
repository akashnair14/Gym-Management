import { headers } from "next/headers";
import { eq } from "drizzle-orm";
import { auth } from "@/lib/auth";
import { db } from "@/db";
import {
  organizationMembers,
  organizations,
  branches,
} from "@/db/schema";

export type TenantRole =
  | "SUPER_ADMIN"
  | "OWNER"
  | "MANAGER"
  | "FRONT_DESK"
  | "TRAINER"
  | "MEMBER";

export async function getTenantContext() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session?.user) {
    return null;
  }

  const membership = await db
    .select({
      memberId: organizationMembers.id,
      role: organizationMembers.role,
      qrToken: organizationMembers.qrToken,
      organizationId: organizations.id,
      organizationName: organizations.name,
      saasPlan: organizations.saasPlan,
      branchId: branches.id,
      branchName: branches.name,
      timezone: branches.timezone,
    })
    .from(organizationMembers)
    .innerJoin(
      organizations,
      eq(organizationMembers.organizationId, organizations.id)
    )
    .leftJoin(branches, eq(organizationMembers.branchId, branches.id))
    .where(eq(organizationMembers.userId, session.user.id))
    .limit(1);

  if (!membership[0]) {
    return null;
  }

  return {
    user: session.user,
    ...membership[0],
  };
}

export function hasRole(
  userRole: TenantRole,
  allowedRoles: TenantRole[]
): boolean {
  return allowedRoles.includes(userRole);
}
