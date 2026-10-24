import { Router, type IRouter } from "express";
import { and, asc, count, eq } from "drizzle-orm";
import { db, registrationsTable, teamsTable } from "@workspace/db";
import {
  CreateRegistrationBody,
  CreateRegistrationResponse,
  CreateTeamBody,
  CreateTeamResponse,
  DeleteTeamBody,
  ListTeamsResponse,
  ManageTeamBody,
  ManageTeamResponse,
  RemoveTeamMemberBody,
  UpdateTeamBody,
  UpdateTeamResponse,
} from "@workspace/api-zod";
import { randomInt } from "node:crypto";

const router: IRouter = Router();
const GOOGLE_APPS_SCRIPT_URL = process.env.GOOGLE_APPS_SCRIPT_URL;

router.post("/registrations", async (req, res): Promise<void> => {
  const parsed = CreateRegistrationBody.safeParse(req.body);
  if (!parsed.success) {
    req.log.warn({ errors: parsed.error.flatten() }, "Invalid registration submission");
    res.status(400).json({ error: "Please check the highlighted registration fields." });
    return;
  }
  if (parsed.data.teamId === null) {
    res.status(400).json({ error: "Choose a team before submitting your registration." });
    return;
  }

  try {
    let registeredTeam: { id: number; name: string; maxMembers: number; deletionPin: string } | undefined;
    await db.transaction(async (tx) => {
      const [team] = await tx
        .select({ id: teamsTable.id, name: teamsTable.name, maxMembers: teamsTable.maxMembers, deletionPin: teamsTable.deletionPin })
        .from(teamsTable)
        .where(eq(teamsTable.id, parsed.data.teamId as number))
        .for("update");
      if (!team) {
        throw Object.assign(new Error("Team not found."), { statusCode: 404 });
      }
      const [{ memberCount }] = await tx
        .select({ memberCount: count() })
        .from(registrationsTable)
        .where(eq(registrationsTable.teamId, team.id));
      if (Number(memberCount) >= team.maxMembers) {
        throw Object.assign(new Error("That team is already full."), { statusCode: 409 });
      }
      registeredTeam = team;
      await tx.insert(registrationsTable).values({
        name: parsed.data.name,
        email: parsed.data.email,
        school: parsed.data.school,
        teamId: team.id,
        experience: parsed.data.experience,
        tShirtSize: parsed.data.tShirtSize,
        dietaryNeeds: parsed.data.dietaryNeeds ?? null,
      });
    });

    if (!GOOGLE_APPS_SCRIPT_URL) {
      if (process.env.NODE_ENV === "production") {
        req.log.error("GOOGLE_APPS_SCRIPT_URL is not configured");
        res.status(503).json({ error: "Registration was saved, but Google Sheets delivery is not configured. Please contact the organizers." });
        return;
      }
      req.log.warn("GOOGLE_APPS_SCRIPT_URL is not configured; registration was saved only to Postgres");
    } else {
      const sheetResponse = await fetch(GOOGLE_APPS_SCRIPT_URL, {
        method: "POST",
        headers: { "content-type": "application/json" },
        signal: AbortSignal.timeout(10000),
        body: JSON.stringify({
          school: parsed.data.school,
          name: parsed.data.name,
          email: parsed.data.email,
          teamName: registeredTeam?.name ?? "",
          teamSize: registeredTeam?.maxMembers ?? 1,
          teamCode: registeredTeam?.deletionPin ?? "",
          experience: parsed.data.experience,
          tShirtSize: parsed.data.tShirtSize,
          dietaryNeeds: parsed.data.dietaryNeeds ?? "",
        }),
      });
      const responseText = await sheetResponse.text();
      let responseBody: { success?: boolean } = {};
      try {
        responseBody = responseText ? JSON.parse(responseText) : {};
      } catch {
        // Apps Script commonly returns an HTML success page; HTTP 2xx is sufficient.
      }
      if (!sheetResponse.ok || responseBody.success === false) {
        req.log.error({ status: sheetResponse.status }, "Google Sheets registration delivery failed");
        res.status(502).json({ error: "Registration was saved, but Google Sheets delivery failed. Please contact the organizers before submitting again." });
        return;
      }
    }

    res.status(201).json(CreateRegistrationResponse.parse({
      success: true,
      message: "Registration submitted successfully and sent to the event organizers.",
    }));
  } catch (error) {
    const statusCode = typeof error === "object" && error && "statusCode" in error && typeof error.statusCode === "number" ? error.statusCode : 500;
    if (statusCode >= 500) req.log.error({ error }, "Registration database request failed");
    res.status(statusCode).json({ error: statusCode === 500 ? "Registration could not be saved right now. Please try again in a moment." : error instanceof Error ? error.message : "Registration could not be completed." });
  }
});

router.get("/teams", async (_req, res): Promise<void> => {
  const teams = await db
    .select({
      id: teamsTable.id,
      name: teamsTable.name,
      maxMembers: teamsTable.maxMembers,
      memberCount: count(registrationsTable.id),
    })
    .from(teamsTable)
    .leftJoin(registrationsTable, eq(registrationsTable.teamId, teamsTable.id))
    .groupBy(teamsTable.id)
    .orderBy(teamsTable.name);
  res.json(ListTeamsResponse.parse(teams.map((team) => ({
    ...team,
    memberCount: Number(team.memberCount),
    available: Number(team.memberCount) < team.maxMembers,
  }))));
});

router.post("/teams", async (req, res): Promise<void> => {
  const parsed = CreateTeamBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Team names must be 3–25 characters and use only letters, numbers, spaces, and hyphens. Choose a capacity from 1 to 4." });
    return;
  }
  const name = parsed.data.name.replace(/\s+/g, " ").trim();
  if (!/^[A-Za-z0-9 -]{3,25}$/.test(name)) {
    res.status(400).json({ error: "Team names must be 3–25 characters and use only letters, numbers, spaces, and hyphens." });
    return;
  }
  try {
    const [team] = await db.insert(teamsTable).values({
      name,
      maxMembers: parsed.data.maxMembers,
      deletionPin: String(randomInt(0, 10000)).padStart(4, "0"),
    }).returning();
    res.status(201).json(CreateTeamResponse.parse({
      id: team.id,
      name: team.name,
      maxMembers: team.maxMembers,
      memberCount: 0,
      available: true,
      deletionPin: team.deletionPin,
    }));
  } catch (error) {
    if (typeof error === "object" && error && "code" in error && error.code === "23505") {
      res.status(409).json({ error: "That team name is already taken. Choose another name." });
      return;
    }
    req.log.error({ error }, "Team creation failed");
    res.status(500).json({ error: "We could not create that team right now. Please try again." });
  }
});

router.post("/teams/:id/manage", async (req, res): Promise<void> => {
  const teamId = Number(req.params.id);
  const parsed = ManageTeamBody.safeParse(req.body);
  if (!Number.isInteger(teamId) || teamId <= 0 || !parsed.success) {
    res.status(400).json({ error: "Select a team and enter its four-digit PIN." });
    return;
  }
  const [team] = await db
    .select({ id: teamsTable.id, name: teamsTable.name, maxMembers: teamsTable.maxMembers, deletionPin: teamsTable.deletionPin })
    .from(teamsTable)
    .where(eq(teamsTable.id, teamId));
  if (!team) {
    res.status(404).json({ error: "Team not found." });
    return;
  }
  if (team.deletionPin !== parsed.data.deletionPin) {
    res.status(401).json({ error: "That team PIN is incorrect." });
    return;
  }
  const members = await db
    .select({ registrationId: registrationsTable.id, name: registrationsTable.name, school: registrationsTable.school })
    .from(registrationsTable)
    .where(eq(registrationsTable.teamId, team.id))
    .orderBy(asc(registrationsTable.id));
  res.json(ManageTeamResponse.parse({
    id: team.id,
    name: team.name,
    maxMembers: team.maxMembers,
    members,
  }));
});

router.patch("/teams/:id", async (req, res): Promise<void> => {
  const teamId = Number(req.params.id);
  const parsed = UpdateTeamBody.safeParse(req.body);
  if (!Number.isInteger(teamId) || teamId <= 0 || !parsed.success) {
    res.status(400).json({ error: "Enter a valid team update and its four-digit PIN." });
    return;
  }
  const name = parsed.data.name?.replace(/\s+/g, " ").trim();
  if (name !== undefined && !/^[A-Za-z0-9 -]{3,25}$/.test(name)) {
    res.status(400).json({ error: "Team names must be 3–25 characters and use only letters, numbers, spaces, and hyphens." });
    return;
  }
  if (name === undefined && parsed.data.maxMembers === undefined) {
    res.status(400).json({ error: "Choose a new team name or member capacity." });
    return;
  }
  try {
    const updatedTeam = await db.transaction(async (tx) => {
      const [team] = await tx
        .select({ id: teamsTable.id, name: teamsTable.name, maxMembers: teamsTable.maxMembers, deletionPin: teamsTable.deletionPin })
        .from(teamsTable)
        .where(eq(teamsTable.id, teamId))
        .for("update");
      if (!team) throw Object.assign(new Error("Team not found."), { statusCode: 404 });
      if (team.deletionPin !== parsed.data.deletionPin) throw Object.assign(new Error("That team PIN is incorrect."), { statusCode: 401 });

      const [{ memberCount }] = await tx
        .select({ memberCount: count() })
        .from(registrationsTable)
        .where(eq(registrationsTable.teamId, teamId));
      if (parsed.data.maxMembers !== undefined && parsed.data.maxMembers < Number(memberCount)) {
        throw Object.assign(new Error("Capacity cannot be lower than the current number of team members."), { statusCode: 409 });
      }
      const [updated] = await tx.update(teamsTable).set({
        ...(name !== undefined ? { name } : {}),
        ...(parsed.data.maxMembers !== undefined ? { maxMembers: parsed.data.maxMembers } : {}),
      }).where(eq(teamsTable.id, teamId)).returning({
        id: teamsTable.id,
        name: teamsTable.name,
        maxMembers: teamsTable.maxMembers,
      });
      return {
        ...updated,
        memberCount: Number(memberCount),
        available: Number(memberCount) < updated.maxMembers,
      };
    });
    res.json(UpdateTeamResponse.parse(updatedTeam));
  } catch (error) {
    if (typeof error === "object" && error && "code" in error && error.code === "23505") {
      res.status(409).json({ error: "That team name is already taken. Choose another name." });
      return;
    }
    const statusCode = typeof error === "object" && error && "statusCode" in error && typeof error.statusCode === "number" ? error.statusCode : 500;
    if (statusCode >= 500) req.log.error({ error }, "Team update failed");
    res.status(statusCode).json({ error: error instanceof Error ? error.message : "We could not update that team." });
  }
});

router.delete("/teams/:id/members/:registrationId", async (req, res): Promise<void> => {
  const teamId = Number(req.params.id);
  const registrationId = Number(req.params.registrationId);
  const parsed = RemoveTeamMemberBody.safeParse(req.body);
  if (!Number.isInteger(teamId) || teamId <= 0 || !Number.isInteger(registrationId) || registrationId <= 0 || !parsed.success) {
    res.status(400).json({ error: "Select a team member and enter the team's four-digit PIN." });
    return;
  }
  try {
    const teamWasDeleted = await db.transaction(async (tx) => {
      const [team] = await tx
        .select({ id: teamsTable.id, deletionPin: teamsTable.deletionPin })
        .from(teamsTable)
        .where(eq(teamsTable.id, teamId))
        .for("update");
      if (!team) throw Object.assign(new Error("Team not found."), { statusCode: 404 });
      if (team.deletionPin !== parsed.data.deletionPin) throw Object.assign(new Error("That team PIN is incorrect."), { statusCode: 401 });
      const [removed] = await tx.update(registrationsTable)
        .set({ teamId: null })
        .where(and(eq(registrationsTable.id, registrationId), eq(registrationsTable.teamId, teamId)))
        .returning({ id: registrationsTable.id });
      if (!removed) throw Object.assign(new Error("That registration is not on this team."), { statusCode: 404 });
      const [{ memberCount }] = await tx
        .select({ memberCount: count() })
        .from(registrationsTable)
        .where(eq(registrationsTable.teamId, teamId));
      if (Number(memberCount) > 0) return false;
      await tx.delete(teamsTable).where(eq(teamsTable.id, teamId));
      return true;
    });
    req.log.info({ teamId, teamWasDeleted }, "Team member removed");
    res.status(204).send();
  } catch (error) {
    const statusCode = typeof error === "object" && error && "statusCode" in error && typeof error.statusCode === "number" ? error.statusCode : 500;
    if (statusCode >= 500) req.log.error({ error }, "Team member removal failed");
    res.status(statusCode).json({ error: error instanceof Error ? error.message : "We could not remove that registration." });
  }
});

router.delete("/teams/:id", async (req, res): Promise<void> => {
  const teamId = Number(req.params.id);
  const parsed = DeleteTeamBody.safeParse(req.body);
  if (!Number.isInteger(teamId) || !parsed.success) {
    res.status(400).json({ error: "Enter the team's four-digit deletion PIN." });
    return;
  }
  const [team] = await db.select({ id: teamsTable.id, deletionPin: teamsTable.deletionPin }).from(teamsTable).where(eq(teamsTable.id, teamId));
  if (!team) {
    res.status(404).json({ error: "Team not found." });
    return;
  }
  if (team.deletionPin !== parsed.data.deletionPin) {
    res.status(401).json({ error: "That deletion PIN is incorrect." });
    return;
  }
  await db.delete(teamsTable).where(eq(teamsTable.id, teamId));
  res.status(204).send();
});

export default router;
