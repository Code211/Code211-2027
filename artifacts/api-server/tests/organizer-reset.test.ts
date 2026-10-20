import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import type { AddressInfo } from "node:net";
import type { Server } from "node:http";
import { after, before, test } from "node:test";
import express from "express";

const originalEnvironment = {
  DATABASE_URL: process.env.DATABASE_URL,
  DATABASE_SOURCE: process.env.DATABASE_SOURCE,
  NODE_ENV: process.env.NODE_ENV,
  ORGANIZER_RESET_SECRET: process.env.ORGANIZER_RESET_SECRET,
};

function readDedicatedTestDatabaseUrl(): URL {
  const rawUrl = process.env.ORGANIZER_RESET_TEST_DATABASE_URL;
  if (!rawUrl) {
    throw new Error(
      "Set ORGANIZER_RESET_TEST_DATABASE_URL to a dedicated PostgreSQL database whose name ends in _test.",
    );
  }

  let url: URL;
  try {
    url = new URL(rawUrl);
  } catch {
    throw new Error("ORGANIZER_RESET_TEST_DATABASE_URL must be a valid PostgreSQL URL.");
  }

  if (url.protocol !== "postgres:" && url.protocol !== "postgresql:") {
    throw new Error("ORGANIZER_RESET_TEST_DATABASE_URL must use PostgreSQL.");
  }

  const databaseName = decodeURIComponent(url.pathname.replace(/^\/+/, ""));
  if (!databaseName.endsWith("_test")) {
    throw new Error("The organizer reset test database name must end in _test.");
  }

  for (const configuredUrl of [process.env.DATABASE_URL, process.env.RAILWAY_DATABASE_URL]) {
    if (!configuredUrl) continue;

    try {
      const configured = new URL(configuredUrl);
      if (
        configured.hostname === url.hostname &&
        configured.port === url.port &&
        decodeURIComponent(configured.pathname.replace(/^\/+/, "")) === databaseName
      ) {
        throw new Error(
          "The organizer reset test database must be different from DATABASE_URL and RAILWAY_DATABASE_URL.",
        );
      }
    } catch (error) {
      if (error instanceof Error && error.message.startsWith("The organizer reset test database")) {
        throw error;
      }
      // Ignore unrelated invalid application URLs; only the explicit test URL is used.
    }
  }

  return url;
}

const testDatabaseUrl = readDedicatedTestDatabaseUrl();
const schemaName = `org_reset_${process.pid}_${randomUUID().slice(0, 8).replaceAll("-", "")}`;
const quotedSchema = `"${schemaName}"`;
const resetSecret = "organizer-reset-test-secret-never-use-in-production";

type DbPackage = typeof import("@workspace/db");
let database: DbPackage["db"];
let databasePool: DbPackage["pool"];
let server: Server | undefined;
let baseUrl: string;

async function snapshotCounts() {
  const { announcementsTable, registrationsTable, scheduleItemsTable, teamsTable } = await import("@workspace/db");
  const [teams, registrations, announcements, scheduleItems] = await Promise.all([
    database.select({ id: teamsTable.id }).from(teamsTable),
    database.select({ id: registrationsTable.id }).from(registrationsTable),
    database.select({ id: announcementsTable.id }).from(announcementsTable),
    database.select({ id: scheduleItemsTable.id }).from(scheduleItemsTable),
  ]);

  return {
    teams: teams.length,
    registrations: registrations.length,
    announcements: announcements.length,
    scheduleItems: scheduleItems.length,
  };
}

async function sendReset(options: {
  nodeEnv: string;
  key?: string;
  confirmation?: string;
}): Promise<Response> {
  const previousNodeEnv = process.env.NODE_ENV;
  process.env.NODE_ENV = options.nodeEnv;

  try {
    const headers: Record<string, string> = { "content-type": "application/json" };
    if (options.key !== undefined) headers["x-organizer-reset-key"] = options.key;

    return await fetch(`${baseUrl}/organizer/reset`, {
      method: "POST",
      headers,
      body: JSON.stringify({ confirmation: options.confirmation ?? "DELETE ALL" }),
    });
  } finally {
    if (previousNodeEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = previousNodeEnv;
  }
}

before(async () => {
  const scopedUrl = new URL(testDatabaseUrl);
  const existingOptions = scopedUrl.searchParams.get("options");
  scopedUrl.searchParams.set(
    "options",
    [existingOptions, `-c search_path=${schemaName}`].filter(Boolean).join(" "),
  );

  // Import the application DB only after overriding its connection to the dedicated test DB.
  process.env.DATABASE_SOURCE = "replit";
  process.env.DATABASE_URL = scopedUrl.toString();
  process.env.ORGANIZER_RESET_SECRET = resetSecret;

  const dbPackage = await import("@workspace/db");
  database = dbPackage.db;
  databasePool = dbPackage.pool;

  await databasePool.query(`CREATE SCHEMA ${quotedSchema}`);
  await databasePool.query(`
    CREATE TABLE ${quotedSchema}.teams (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      max_members INTEGER NOT NULL,
      deletion_pin TEXT NOT NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE UNIQUE INDEX teams_name_lower_unique
      ON ${quotedSchema}.teams (lower(name));
    CREATE TABLE ${quotedSchema}.registrations (
      id SERIAL PRIMARY KEY,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      school TEXT NOT NULL,
      team_id INTEGER REFERENCES ${quotedSchema}.teams(id) ON DELETE CASCADE,
      experience TEXT NOT NULL,
      t_shirt_size TEXT NOT NULL DEFAULT 'Adult M',
      dietary_needs TEXT,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    );
    CREATE TABLE ${quotedSchema}.announcements (
      id SERIAL PRIMARY KEY,
      title TEXT NOT NULL,
      body TEXT NOT NULL,
      label TEXT NOT NULL DEFAULT 'UPDATE',
      published_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      is_pinned BOOLEAN NOT NULL DEFAULT FALSE
    );
    CREATE TABLE ${quotedSchema}.schedule_items (
      id SERIAL PRIMARY KEY,
      start_time TEXT NOT NULL,
      end_time TEXT NOT NULL,
      title TEXT NOT NULL,
      description TEXT NOT NULL,
      kind TEXT NOT NULL,
      location TEXT NOT NULL
    );
  `);

  const { announcementsTable, registrationsTable, scheduleItemsTable, teamsTable } = dbPackage;
  const [team] = await database
    .insert(teamsTable)
    .values({ name: "Reset Test Team", maxMembers: 3, deletionPin: "1234" })
    .returning({ id: teamsTable.id });

  await database.insert(registrationsTable).values([
    {
      name: "Test Participant One",
      email: "one@example.test",
      school: "Test School",
      teamId: team.id,
      experience: "Beginner",
    },
    {
      name: "Test Participant Two",
      email: "two@example.test",
      school: "Test School",
      teamId: team.id,
      experience: "Intermediate",
    },
  ]);
  await database.insert(announcementsTable).values({
    title: "Announcement survives reset",
    body: "Retained test content",
  });
  await database.insert(scheduleItemsTable).values({
    startTime: "09:00",
    endTime: "09:30",
    title: "Schedule survives reset",
    description: "Retained test content",
    kind: "session",
    location: "Test Room",
  });

  const { default: organizerRouter } = await import("../src/routes/organizer.ts");
  const app = express();
  app.use(express.json());
  app.use(organizerRouter);
  server = app.listen(0, "127.0.0.1");
  await new Promise<void>((resolve, reject) => {
    server?.once("error", reject);
    server?.once("listening", resolve);
  });

  const address = server.address() as AddressInfo;
  baseUrl = `http://127.0.0.1:${address.port}`;
});

after(async () => {
  if (server) {
    await new Promise<void>((resolve, reject) => {
      server?.close((error) => (error ? reject(error) : resolve()));
    });
  }

  if (databasePool) {
    try {
      await databasePool.query(`DROP SCHEMA IF EXISTS ${quotedSchema} CASCADE`);
    } finally {
      await databasePool.end();
    }
  }

  for (const [key, value] of Object.entries(originalEnvironment)) {
    if (value === undefined) delete process.env[key];
    else process.env[key] = value;
  }
});

test("rejects development reset requests without changing any rows", async () => {
  const response = await sendReset({ nodeEnv: "development", key: resetSecret });
  assert.equal(response.status, 403);
  assert.deepEqual(await snapshotCounts(), {
    teams: 1,
    registrations: 2,
    announcements: 1,
    scheduleItems: 1,
  });
});

test("rejects a missing organizer reset key without changing any rows", async () => {
  const response = await sendReset({ nodeEnv: "production" });
  assert.equal(response.status, 401);
  assert.deepEqual(await snapshotCounts(), {
    teams: 1,
    registrations: 2,
    announcements: 1,
    scheduleItems: 1,
  });
});

test("rejects an incorrect organizer reset key without changing any rows", async () => {
  const response = await sendReset({ nodeEnv: "production", key: "incorrect-key" });
  assert.equal(response.status, 401);
  assert.deepEqual(await snapshotCounts(), {
    teams: 1,
    registrations: 2,
    announcements: 1,
    scheduleItems: 1,
  });
});

test("rejects an incorrect confirmation without changing any rows", async () => {
  const response = await sendReset({
    nodeEnv: "production",
    key: resetSecret,
    confirmation: "DELETE",
  });
  assert.equal(response.status, 400);
  assert.deepEqual(await snapshotCounts(), {
    teams: 1,
    registrations: 2,
    announcements: 1,
    scheduleItems: 1,
  });
});

test("a valid production reset deletes only registrations and teams", async () => {
  const response = await sendReset({ nodeEnv: "production", key: resetSecret });
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), { deletedTeams: 1, deletedRegistrations: 2 });
  assert.deepEqual(await snapshotCounts(), {
    teams: 0,
    registrations: 0,
    announcements: 1,
    scheduleItems: 1,
  });

  const { announcementsTable, scheduleItemsTable } = await import("@workspace/db");
  const [announcement] = await database.select().from(announcementsTable);
  const [scheduleItem] = await database.select().from(scheduleItemsTable);
  assert.equal(announcement.title, "Announcement survives reset");
  assert.equal(announcement.body, "Retained test content");
  assert.equal(scheduleItem.title, "Schedule survives reset");
  assert.equal(scheduleItem.description, "Retained test content");
});
