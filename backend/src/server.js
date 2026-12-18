import dotenv from "dotenv";
dotenv.config({ path: ".env" });
import { createCaptchas } from "./captcha.js";
import express from "express";
import cors from "cors";
import helmet from "helmet";
import rateLimit from "express-rate-limit";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";
import pkg from "@prisma/client";
const { PrismaClient } = pkg;
import { createServer } from "node:http";
import { Server } from "socket.io";
const db = new PrismaClient(),
  app = express(),
  server = createServer(app);
app.set("trust proxy", 1);
const secret = process.env.JWT_SECRET;
if (!secret || secret.length < 32 || secret.startsWith("replace-"))
  throw Error("Set a strong JWT_SECRET");
const origins = (process.env.CORS_ORIGINS || "http://localhost:8081").split(
  ",",
);
const corsOptions = {
  origin: (origin, cb) => cb(null, !origin || origins.includes(origin)),
};
const io = new Server(server, { cors: corsOptions });
app.use(helmet());
app.use(cors(corsOptions));
app.use(express.json({ limit: "1mb" }));
app.use(rateLimit({ windowMs: 60000, limit: 180 }));
const fail = (status, message) => Object.assign(new Error(message), { status });
const wrap = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);
const route = (method, path, fn) => app[method]("/api/v1" + path, wrap(fn));
const publicUser = { id: true, name: true, roles: true };
const token = (u) =>
  jwt.sign({ sub: u.id }, secret, { expiresIn: "12h", algorithm: "HS256" });
async function identity(t) {
  let id;
  try {
    id = jwt.verify(t, secret, { algorithms: ["HS256"] }).sub;
  } catch {
    throw fail(401, "Invalid or expired session");
  }
  const u = await db.user.findUnique({
    where: { id },
    select: { ...publicUser, active: true },
  });
  if (!u?.active) throw fail(401, "Account unavailable");
  return u;
}
const credentials = z.object({
  email: z
    .string()
    .email()
    .max(255)
    .transform((v) => v.toLowerCase()),
  password: z.string().min(8).max(72),
});
const captchas = createCaptchas();
app.get("/api/v1/captcha", rateLimit({ windowMs: 60000, limit: 30 }), (_, res) => {
  res.set("Cache-Control", "no-store").json(captchas.issue());
});
const authLimit = rateLimit({ windowMs: 60000, limit: 15 });
app.use("/api/v1/auth", authLimit);
route("get", "/health", async (_, res) => {
  await db.$queryRaw`SELECT 1`;
  res.json({
    message: "Welcome to SkillConnect API",
    ok: true,
  });
});
route("post", "/auth/register", async (req, res) => {
  const v = credentials
    .extend({ name: z.string().trim().min(2).max(150) })
    .parse(req.body);
  const u = await db.user.create({
    data: {
      name: v.name,
      email: v.email,
      passwordHash: await bcrypt.hash(v.password, 12),
    },
    select: publicUser,
  });
  res.status(201).json({ user: u, token: token(u) });
});
route("post", "/auth/login", async (req, res) => {
  if (!captchas.consume(req.body?.captchaId, req.body?.captchaCode))
    throw fail(400, "Incorrect or expired security code. Enter the new code.");
  const v = credentials.parse(req.body);
  const u = await db.user.findUnique({ where: { email: v.email } });
  if (!u?.active || !(await bcrypt.compare(v.password, u.passwordHash)))
    throw fail(401, "Invalid credentials");
  res.json({
    user: { id: u.id, name: u.name, roles: u.roles },
    token: token(u),
  });
});
app.use(
  "/api/v1",
  wrap(async (req, res, next) => {
    req.user = await identity(
      req.headers.authorization?.replace(/^Bearer /, ""),
    );
    next();
  }),
);
route("get", "/me", async (req, res) => res.json(req.user));
const include = {
  user: { select: publicUser },
  categories: { include: { category: true } },
  skills: { include: { skill: true } },
  tools: { include: { tool: true } },
  contacts: true,
  socials: true,
  portfolios: true,
};
const visible = (p) => ({
  ...p,
  user: { id: p.user.id, name: p.user.name },
  contacts: p.contacts.filter((c) => c.visibility !== "PRIVATE"),
  socials: p.socials.filter((c) => c.visibility !== "PRIVATE"),
});
const url = z
  .string()
  .max(2000)
  .refine((v) => !v || /^https?:\/\//i.test(v), "Use an HTTP(S) URL");
const visibility = z.enum(["PUBLIC", "AUTHENTICATED", "PRIVATE"]);
const proficiency = z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED", "EXPERT"]);
const expertise = z
  .array(z.object({ id: z.string().uuid(), proficiency }))
  .max(50)
  .refine(
    (a) => new Set(a.map((x) => x.id)).size === a.length,
    "Duplicate expertise",
  );
const profileInput = z.object({
  title: z.string().trim().min(2).max(200),
  bio: z.string().max(5000),
  avatarUrl: url,
  city: z.string().max(100),
  country: z.string().max(100),
  professionalType: z.enum(["STUDENT", "FREELANCER", "PROFESSIONAL"]),
  experienceMonths: z.number().int().min(0).max(720),
  hourlyRate: z.number().int().min(0).max(10000000).nullable(),
  availability: z.enum(["AVAILABLE", "BUSY", "UNAVAILABLE"]),
  published: z.boolean(),
  categoryIds: z
    .array(z.string().uuid())
    .max(20)
    .refine((a) => new Set(a).size === a.length),
  skills: expertise,
  tools: expertise,
  contacts: z
    .array(
      z.object({
        kind: z.enum(["EMAIL", "PHONE", "WEBSITE"]),
        value: z.string().min(1).max(300),
        visibility,
      }),
    )
    .max(10),
  socials: z
    .array(
      z.object({
        platform: z.string().min(1).max(40),
        url: url.refine(Boolean),
        visibility,
      }),
    )
    .max(15),
  portfolios: z
    .array(
      z.object({
        title: z.string().min(1).max(200),
        description: z.string().max(3000),
        imageUrl: url,
        projectUrl: url,
      }),
    )
    .max(30),
});
route("get", "/metadata", async (_, res) =>
  res.json({
    categories: await db.category.findMany({ orderBy: { name: "asc" } }),
    skills: await db.skill.findMany({ orderBy: { name: "asc" } }),
    tools: await db.tool.findMany({ orderBy: { name: "asc" } }),
  }),
);
route("get", "/profile/me", async (req, res) =>
  res.json(
    await db.profile.findUnique({ where: { userId: req.user.id }, include }),
  ),
);
route("put", "/profile/me", async (req, res) => {
  const { categoryIds, skills, tools, contacts, socials, portfolios, ...data } =
    profileInput.parse(req.body);
  if (
    data.published &&
    (!categoryIds.length || (!skills.length && !tools.length))
  )
    throw fail(400, "Select a category and at least one skill or tool");
  const p = await db.$transaction(async (tx) => {
    const p = await tx.profile.upsert({
      where: { userId: req.user.id },
      create: { ...data, userId: req.user.id },
      update: data,
    });
    for (const model of [
      "profileCategory",
      "profileSkill",
      "profileTool",
      "contact",
      "social",
      "portfolio",
    ])
      await tx[model].deleteMany({ where: { profileId: p.id } });
    for (const [model, rows] of [
      ["profileCategory", categoryIds.map((categoryId) => ({ categoryId }))],
      [
        "profileSkill",
        skills.map((x) => ({ skillId: x.id, proficiency: x.proficiency })),
      ],
      [
        "profileTool",
        tools.map((x) => ({ toolId: x.id, proficiency: x.proficiency })),
      ],
      ["contact", contacts],
      ["social", socials],
      ["portfolio", portfolios],
    ])
      if (rows.length)
        await tx[model].createMany({
          data: rows.map((x) => ({ ...x, profileId: p.id })),
        });
    await tx.user.update({
      where: { id: req.user.id },
      data: { roles: [...new Set([...req.user.roles, "FREELANCER"])] },
    });
    return tx.profile.findUnique({ where: { id: p.id }, include });
  });
  res.json(p);
});
route("get", "/client/me", async (req, res) =>
  res.json(
    await db.clientProfile.findUnique({ where: { userId: req.user.id } }),
  ),
);
route("put", "/client/me", async (req, res) => {
  const v = z
    .object({
      company: z.string().max(200),
      description: z.string().max(3000),
      website: url,
    })
    .parse(req.body);
  res.json(
    await db.clientProfile.upsert({
      where: { userId: req.user.id },
      update: v,
      create: { ...v, userId: req.user.id },
    }),
  );
});
async function blockedIds(id) {
  const rows = await db.block.findMany({
    where: { OR: [{ blockerId: id }, { blockedId: id }] },
  });
  return rows.map((r) => (r.blockerId === id ? r.blockedId : r.blockerId));
}
const searchable = async (id) => ({
  published: true,
  user: { active: true },
  userId: { notIn: await blockedIds(id) },
});
route("get", "/profiles", async (req, res) => {
  const v = z
    .object({
      q: z.string().max(150).default(""),
      category: z.string().uuid().optional(),
      tool: z.string().uuid().optional(),
      skill: z.string().uuid().optional(),
      availability: z.enum(["AVAILABLE", "BUSY", "UNAVAILABLE"]).optional(),
      maxRate: z.coerce.number().int().min(0).optional(),
      page: z.coerce.number().int().min(1).max(10000).default(1),
    })
    .parse(req.query);
  const where = await searchable(req.user.id);
  if (v.q)
    where.AND = v.q
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .map((q) => {
        const c = { contains: q, mode: "insensitive" };
        return {
          OR: [
            { title: c },
            { bio: c },
            { city: c },
            { user: { name: c } },
            { categories: { some: { category: { name: c } } } },
            { skills: { some: { skill: { name: c } } } },
            { tools: { some: { tool: { name: c } } } },
          ],
        };
      });
  if (v.category) where.categories = { some: { categoryId: v.category } };
  if (v.tool) where.tools = { some: { toolId: v.tool } };
  if (v.skill) where.skills = { some: { skillId: v.skill } };
  if (v.availability) where.availability = v.availability;
  if (v.maxRate !== undefined) where.hourlyRate = { lte: v.maxRate };
  const [rows, total] = await Promise.all([
    db.profile.findMany({
      where,
      include,
      orderBy: [{ updatedAt: "desc" }, { id: "asc" }],
      skip: (v.page - 1) * 20,
      take: 20,
    }),
    db.profile.count({ where }),
  ]);
  res.json({ items: rows.map(visible), total, page: v.page });
});
route("get", "/profiles/:id", async (req, res) => {
  const p = await db.profile.findFirst({
    where: { id: req.params.id, ...(await searchable(req.user.id)) },
    include,
  });
  if (!p) throw fail(404, "Profile not found");
  res.json(visible(p));
});
route("get", "/bookmarks", async (req, res) => {
  const rows = await db.bookmark.findMany({
    where: { userId: req.user.id, profile: await searchable(req.user.id) },
    include: { profile: { include } },
  });
  res.json(rows.map((r) => visible(r.profile)));
});
route("put", "/bookmarks/:id", async (req, res) => {
  const p = await db.profile.findFirst({
    where: { id: req.params.id, ...(await searchable(req.user.id)) },
  });
  if (!p) throw fail(404, "Profile not found");
  await db.bookmark.upsert({
    where: { userId_profileId: { userId: req.user.id, profileId: p.id } },
    update: {},
    create: { userId: req.user.id, profileId: p.id },
  });
  res.json({ ok: true });
});
route("delete", "/bookmarks/:id", async (req, res) => {
  await db.bookmark.deleteMany({
    where: { userId: req.user.id, profileId: req.params.id },
  });
  res.json({ ok: true });
});
async function membership(id, userId) {
  const c = await db.conversation.findFirst({
    where: { id, members: { some: { userId } } },
    include: {
      members: {
        include: { user: { select: { id: true, name: true, active: true } } },
      },
    },
  });
  if (!c) throw fail(404, "Conversation not found");
  return c;
}
async function canSend(c, id) {
  const other = c.members.find((m) => m.userId !== id);
  if (!other?.user.active || (await blockedIds(id)).includes(other.userId))
    throw fail(403, "Messaging unavailable");
}
route("post", "/conversations", async (req, res) => {
  const { userId } = z.object({ userId: z.string().uuid() }).parse(req.body);
  if (userId === req.user.id) throw fail(400, "Cannot message yourself");
  const target = await db.user.findFirst({
    where: { id: userId, active: true, profile: { published: true } },
  });
  if (!target || (await blockedIds(req.user.id)).includes(userId))
    throw fail(404, "Recipient unavailable");
  const directKey = [userId, req.user.id].sort().join(":");
  let c;
  try {
    c = await db.conversation.upsert({
      where: { directKey },
      update: {},
      create: {
        directKey,
        members: { create: [{ userId }, { userId: req.user.id }] },
      },
    });
  } catch (e) {
    if (e.code !== "P2002") throw e;
    c = await db.conversation.findUnique({ where: { directKey } });
  }
  res.json(c);
});
route("get", "/conversations", async (req, res) => {
  const rows = await db.conversation.findMany({
    where: { members: { some: { userId: req.user.id } } },
    include: {
      members: { include: { user: { select: publicUser } } },
      messages: { orderBy: { createdAt: "desc" }, take: 1 },
    },
    orderBy: { updatedAt: "desc" },
    take: 100,
  });
  // Match discovery visibility before including profile details in the inbox.
  const userIds = [...new Set(rows.flatMap((c) => c.members.map((m) => m.userId)))];
  const profiles = userIds.length
    ? await db.profile.findMany({
        where: { AND: [await searchable(req.user.id), { userId: { in: userIds } }] },
        select: { userId: true, avatarUrl: true, title: true },
      })
    : [];
  const byUser = new Map(profiles.map((p) => [p.userId, p]));
  for (const row of rows) {
    for (const member of row.members) {
      const profile = byUser.get(member.userId);
      if (profile) {
        member.user.avatarUrl = profile.avatarUrl;
        member.user.title = profile.title;
      }
    }
  }
  res.json(rows);
});
route("get", "/conversations/:id/messages", async (req, res) => {
  await membership(req.params.id, req.user.id);
  const before = req.query.before
    ? z.string().datetime().parse(req.query.before)
    : undefined;
  const messages = await db.message.findMany({
    where: {
      conversationId: req.params.id,
      ...(before ? { createdAt: { lt: new Date(before) } } : {}),
    },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: 50,
  });
  res.json(messages.reverse());
});
const msgInput = z.object({
  clientId: z.string().min(8).max(100),
  content: z.string().trim().min(1).max(5000),
});
async function send(id, userId, body) {
  const v = msgInput.parse(body);
  const c = await membership(id, userId);
  await canSend(c, userId);
  let m;
  try {
    m = await db.$transaction(async (tx) => {
      const m = await tx.message.create({
        data: { ...v, conversationId: id, senderId: userId },
      });
      await tx.conversation.update({
        where: { id },
        data: { updatedAt: new Date() },
      });
      return m;
    });
  } catch (e) {
    if (e.code !== "P2002") throw e;
    m = await db.message.findUnique({
      where: { senderId_clientId: { senderId: userId, clientId: v.clientId } },
    });
    if (!m || m.conversationId !== id || m.content !== v.content)
      throw fail(409, "Message identifier already used");
  }
  for (const member of c.members)
    io.to("user:" + member.userId).emit("message:new", m);
  return m;
}
route("post", "/conversations/:id/messages", async (req, res) =>
  res.status(201).json(await send(req.params.id, req.user.id, req.body)),
);
route("post", "/conversations/:id/read", async (req, res) => {
  await membership(req.params.id, req.user.id);
  await db.member.update({
    where: {
      conversationId_userId: {
        conversationId: req.params.id,
        userId: req.user.id,
      },
    },
    data: { lastReadAt: new Date() },
  });
  res.json({ ok: true });
});
route("put", "/blocks/:id", async (req, res) => {
  if (req.params.id === req.user.id) throw fail(400, "Cannot block yourself");
  await db.block.upsert({
    where: {
      blockerId_blockedId: { blockerId: req.user.id, blockedId: req.params.id },
    },
    update: {},
    create: { blockerId: req.user.id, blockedId: req.params.id },
  });
  res.json({ ok: true });
});
route("delete", "/blocks/:id", async (req, res) => {
  await db.block.deleteMany({
    where: { blockerId: req.user.id, blockedId: req.params.id },
  });
  res.json({ ok: true });
});
route("get", "/blocks", async (req, res) =>
  res.json(
    await db.block.findMany({
      where: { blockerId: req.user.id },
      include: { blocked: { select: publicUser } },
    }),
  ),
);
route("post", "/reports", async (req, res) => {
  const v = z
    .object({
      reportedId: z.string().uuid(),
      reason: z.string().trim().min(3).max(2000),
    })
    .parse(req.body);
  if (v.reportedId === req.user.id) throw fail(400, "Cannot report yourself");
  res
    .status(201)
    .json(await db.report.create({ data: { ...v, reporterId: req.user.id } }));
});
function admin(req) {
  if (!req.user.roles.includes("ADMIN")) throw fail(403, "Admin only");
}
route("get", "/admin/reports", async (req, res) => {
  admin(req);
  res.json(
    await db.report.findMany({ orderBy: { createdAt: "desc" }, take: 100 }),
  );
});
route("patch", "/admin/reports/:id", async (req, res) => {
  admin(req);
  const v = z
    .object({ status: z.enum(["PENDING", "RESOLVED", "REJECTED"]) })
    .parse(req.body);
  res.json(await db.report.update({ where: { id: req.params.id }, data: v }));
});
route("patch", "/admin/users/:id", async (req, res) => {
  admin(req);
  const { active } = z.object({ active: z.boolean() }).parse(req.body);
  if (req.params.id === req.user.id) throw fail(400, "Cannot suspend yourself");
  res.json(
    await db.user.update({
      where: { id: req.params.id },
      data: { active },
      select: publicUser,
    }),
  );
  if (!active) io.in("user:" + req.params.id).disconnectSockets(true);
});
io.use(async (socket, next) => {
  try {
    socket.data.user = await identity(socket.handshake.auth.token);
    next();
  } catch (e) {
    next(new Error(e.message));
  }
});
io.on("connection", (socket) => {
  socket.join("user:" + socket.data.user.id);
  const expiry = setTimeout(
    () => socket.disconnect(true),
    Math.max(
      0,
      jwt.decode(socket.handshake.auth.token).exp * 1000 - Date.now(),
    ),
  );
  socket.on("disconnect", () => clearTimeout(expiry));
});
app.use((req, res) => res.status(404).json({ error: "Not found" }));
app.use((e, req, res, next) => {
  const status =
    e instanceof z.ZodError
      ? 400
      : e.status || { P2002: 409, P2003: 400, P2025: 404 }[e.code] || 500;
  if (status === 500) console.error(e);
  res.status(status).json({
    error:
      status === 500
        ? "Internal server error"
        : e instanceof z.ZodError
          ? e.issues.map((x) => x.path.join(".") + ": " + x.message).join("; ")
          : e.code
            ? "Database constraint violation"
            : e.message,
  });
});

server.listen(Number(process.env.PORT || 4000), "0.0.0.0", () =>
  console.log("SkillConnect API listening"),
);
process.on("SIGTERM", () => {
  io.close();
  db.$disconnect().finally(() => process.exit(0));
});
