import "dotenv/config";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const db = new PrismaClient();

const people = [
  {
    name: "Aarav Sharma", email: "aarav@example.test", title: "Full-Stack Web Developer",
    bio: "5 years building React/Node products. I love clean APIs and fast UIs.",
    city: "Bengaluru", rate: 1200, type: "PROFESSIONAL", exp: 60,
    cats: ["Web Development"], skills: [["Frontend Development", "EXPERT"], ["Backend Development", "ADVANCED"], ["API Development", "ADVANCED"]],
    tools: [["React", "EXPERT"], ["Node.js", "ADVANCED"], ["Next.js", "ADVANCED"]],
    socials: [{ platform: "GitHub", url: "https://github.com/aarav", visibility: "PUBLIC" }],
  },
  {
    name: "Priya Nair", email: "priya@example.test", title: "Video Editor & Colorist",
    bio: "YouTube, reels and brand films. 3+ years, 200+ edits delivered.",
    city: "Kochi", rate: 600, type: "FREELANCER", exp: 40,
    cats: ["Video Editing"], skills: [["Color Grading", "EXPERT"], ["Motion Graphics", "INTERMEDIATE"]],
    tools: [["Premiere Pro", "EXPERT"], ["After Effects", "ADVANCED"], ["DaVinci Resolve", "ADVANCED"]],
    socials: [{ platform: "Instagram", url: "https://instagram.com/priyaedits", visibility: "PUBLIC" }],
  },
  {
    name: "Rohan Mehta", email: "rohan@example.test", title: "UI/UX Designer",
    bio: "Product designer for startups. Figma, design systems, user research.",
    city: "Pune", rate: 900, type: "PROFESSIONAL", exp: 48,
    cats: ["UI/UX", "Graphic Design"], skills: [["Prototyping", "EXPERT"]],
    tools: [["Figma", "EXPERT"], ["Photoshop", "ADVANCED"]],
    socials: [{ platform: "LinkedIn", url: "https://linkedin.com/in/rohanmehta", visibility: "PUBLIC" }],
  },
  {
    name: "Sneha Iyer", email: "sneha@example.test", title: "React Native Developer",
    bio: "CS student building mobile apps. Expo, Firebase, clean code.",
    city: "Chennai", rate: 400, type: "STUDENT", exp: 12,
    cats: ["Mobile Development"], skills: [["Frontend Development", "INTERMEDIATE"]],
    tools: [["React Native", "ADVANCED"], ["React", "INTERMEDIATE"], ["Node.js", "BEGINNER"]],
  },
  {
    name: "Kabir Singh", email: "kabir@example.test", title: "Data Analyst & Dashboard Expert",
    bio: "Turning spreadsheets into decisions. Power BI, SQL, Python.",
    city: "Delhi", rate: 800, type: "FREELANCER", exp: 30,
    cats: ["Data Analytics"], skills: [["Data Visualization", "EXPERT"]],
    tools: [["Power BI", "EXPERT"], ["Python", "ADVANCED"]],
  },
  {
    name: "Ananya Rao", email: "ananya@example.test", title: "Content Writer & Copywriter",
    bio: "Blogs, landing pages and brand voice. SEO-friendly, on deadline.",
    city: "Hyderabad", rate: 300, type: "FREELANCER", exp: 24,
    cats: ["Content Writing"], skills: [["Copywriting", "EXPERT"]],
    tools: [["n8n", "BEGINNER"]],
  },
  {
    name: "Vikram Joshi", email: "vikram@example.test", title: "3D Artist & Blender Specialist",
    bio: "Product renders, animations and AR/VR scenes.",
    city: "Mumbai", rate: 1500, type: "PROFESSIONAL", exp: 72,
    cats: ["3D Design"], skills: [],
    tools: [["Blender", "EXPERT"]],
  },
  {
    name: "Meera Krishnan", email: "meera@example.test", title: "AI Automation Engineer",
    bio: "n8n workflows, chatbots and LLM integrations for small businesses.",
    city: "Bengaluru", rate: 1100, type: "FREELANCER", exp: 18,
    cats: ["AI & Automation", "Web Development"], skills: [["Backend Development", "ADVANCED"]],
    tools: [["n8n", "EXPERT"], ["Python", "ADVANCED"], ["Node.js", "ADVANCED"]],
  },
];

const availabilities = ["AVAILABLE", "AVAILABLE", "BUSY", "AVAILABLE", "UNAVAILABLE", "AVAILABLE", "BUSY", "AVAILABLE"];

try {
  const passwordHash = await bcrypt.hash("DemoPassword123!", 12);
  const meta = {
    categories: Object.fromEntries((await db.category.findMany()).map((c) => [c.name, c.id])),
    skills: Object.fromEntries((await db.skill.findMany()).map((s) => [s.name, s.id])),
    tools: Object.fromEntries((await db.tool.findMany()).map((t) => [t.name, t.id])),
  };

  for (let i = 0; i < people.length; i++) {
    const p = people[i];
    const user = await db.user.upsert({
      where: { email: p.email },
      update: {},
      create: { name: p.name, email: p.email, passwordHash, roles: ["CLIENT", "FREELANCER"] },
    });
    await db.profile.upsert({
      where: { userId: user.id },
      update: {},
      create: {
        userId: user.id,
        title: p.title,
        bio: p.bio,
        city: p.city,
        country: "India",
        professionalType: p.type,
        experienceMonths: p.exp,
        hourlyRate: p.rate,
        availability: availabilities[i],
        published: true,
        categories: { create: p.cats.map((name) => ({ categoryId: meta.categories[name] })) },
        skills: { create: p.skills.map(([name, prof]) => ({ skillId: meta.skills[name], proficiency: prof })) },
        tools: { create: p.tools.map(([name, prof]) => ({ toolId: meta.tools[name], proficiency: prof })) },
        contacts: {
          create: [
            { kind: "EMAIL", value: p.email, visibility: "PUBLIC" },
            { kind: "WEBSITE", value: `https://${p.email.split("@")[0]}.dev`, visibility: "AUTHENTICATED" },
          ],
        },
        socials: { create: p.socials || [] },
        portfolios: {
          create: [
            { title: "Sample project", description: "Demo portfolio item.", imageUrl: "", projectUrl: "" },
          ],
        },
      },
    });
    console.log("seeded", p.email);
  }
  console.log("Done. All demo logins use password: DemoPassword123!");
} finally {
  await db.$disconnect();
}
