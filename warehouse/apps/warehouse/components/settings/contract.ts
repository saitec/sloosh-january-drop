import { z } from "zod";

// The wire shapes of /api/people (app/api/people/*). Shared by the route handlers and the
// settings screens; pure zod, safe on both sides.

export const PersonRoleSchema = z.enum(["owner", "member"]);
export type PersonRole = z.infer<typeof PersonRoleSchema>;

export const PersonSchema = z.object({
  /** The user id for a member, the invitation id for an invite. */
  id: z.string().min(1),
  kind: z.enum(["member", "invite"]),
  name: z.string().nullable(),
  email: z.string(),
  role: PersonRoleSchema,
  /** The signed-in person. */
  you: z.boolean(),
  /** The signed-in person may change this row (role, resend, cancel or remove). */
  canEdit: z.boolean(),
});
export type Person = z.infer<typeof PersonSchema>;

export const PeopleSchema = z.object({
  viewer: z.object({
    userId: z.string(),
    role: PersonRoleSchema,
    /** Owner on the site: may invite and change people. */
    canManage: z.boolean(),
  }),
  people: z.array(PersonSchema),
});
export type People = z.infer<typeof PeopleSchema>;

export const EMAIL_MAX = 254;
export const InviteInputSchema = z.strictObject({
  email: z.string().trim().toLowerCase().pipe(z.email().max(EMAIL_MAX)),
  role: PersonRoleSchema,
});
export type InviteInput = z.infer<typeof InviteInputSchema>;

export const InvitedSchema = z.object({
  id: z.string().min(1),
  email: z.string(),
  role: PersonRoleSchema,
});
export type Invited = z.infer<typeof InvitedSchema>;

export const RoleInputSchema = z.strictObject({ role: PersonRoleSchema });
export const ResendInputSchema = z.strictObject({
  role: PersonRoleSchema.optional(),
});

export const BRAND_NAME_MAX = 100;
export const BrandInputSchema = z.strictObject({
  name: z.string().trim().min(1).max(BRAND_NAME_MAX),
});
export const BrandSchema = z.object({ name: z.string() });

// ---- /api/mcp (lib/server/control-proxy.ts) ----
// What the settings screens read from the control answers. The proxy checks the full shapes
// server-side; these keep only the fields the screens use.

export const PolicySchema = z.object({
  /** False until this person sets a limit in this brand; until then the apps cannot spend. */
  configured: z.boolean(),
  dailyLimitUnits: z.number().int().min(0),
  confirmationThresholdUnits: z.number().int().min(0),
});
export type Policy = z.infer<typeof PolicySchema>;
export interface PolicyInput {
  dailyLimitUnits: number;
  confirmationThresholdUnits: number;
}

export const ConnectionSchema = z.object({
  id: z.string().min(1),
  /** The verified OAuth client id (a metadata URL or an opaque id); names the app's row. */
  clientId: z.string().nullable().optional(),
  /** The app's own name, saved when it connected; null or missing for older connections. */
  clientName: z.string().nullable().optional(),
  createdAt: z.string(),
  revokedAt: z.string().nullable(),
});
export type Connection = z.infer<typeof ConnectionSchema>;

export const ConnectionsSchema = z.object({
  connections: z.array(ConnectionSchema),
});
