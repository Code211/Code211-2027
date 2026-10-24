import { timingSafeEqual } from "node:crypto";
import { Router, type IRouter } from "express";
import { db, registrationsTable, teamsTable } from "@workspace/db";
import {
  ResetOrganizerDataBody,
  ResetOrganizerDataHeader,
  ResetOrganizerDataResponse,
} from "@workspace/api-zod";

const router: IRouter = Router();

router.post("/organizer/reset", async (req, res): Promise<void> => {
  if (process.env.NODE_ENV !== "production") {
    res.status(403).json({ error: "The organizer reset is available only on the published production site." });
    return;
  }

  const configuredKey = process.env.ORGANIZER_RESET_SECRET;
  if (!configuredKey || Buffer.byteLength(configuredKey, "utf8") < 32) {
    req.log.error("ORGANIZER_RESET_SECRET is missing or shorter than 32 characters");
    res.status(503).json({ error: "The organizer reset key is missing or shorter than 32 characters in this deployment. Check Replit Secrets and republish." });
    return;
  }

  const parsedHeader = ResetOrganizerDataHeader.safeParse(req.headers);
  const providedKey = parsedHeader.success ? parsedHeader.data["x-organizer-reset-key"] : "";
  const expectedBytes = Buffer.from(configuredKey, "utf8");
  const providedBytes = Buffer.from(providedKey, "utf8");
  if (providedBytes.length !== expectedBytes.length || !timingSafeEqual(providedBytes, expectedBytes)) {
    res.status(401).json({ error: "Organizer access required." });
    return;
  }

  const parsedBody = ResetOrganizerDataBody.safeParse(req.body);
  if (!parsedBody.success) {
    res.status(400).json({ error: 'Type "DELETE ALL" to confirm this permanent reset.' });
    return;
  }

  try {
    const result = await db.transaction(async (tx) => {
      const deletedRegistrations = await tx
        .delete(registrationsTable)
        .returning({ id: registrationsTable.id });
      const deletedTeams = await tx
        .delete(teamsTable)
        .returning({ id: teamsTable.id });

      return {
        deletedTeams: deletedTeams.length,
        deletedRegistrations: deletedRegistrations.length,
      };
    });

    res.json(ResetOrganizerDataResponse.parse(result));
  } catch (error) {
    req.log.error({ error }, "Organizer production data reset failed");
    res.status(500).json({ error: "The production reset failed. No changes were confirmed; contact the site administrator." });
  }
});

export default router;
