import "server-only";

import { randomUUID } from "node:crypto";
import { mkdir, readFile, rename, writeFile } from "node:fs/promises";
import path from "node:path";
import { z } from "zod";

const publicReference = z.string().trim().max(500).refine((value) => value === "" || /^\/(?!\/)/.test(value) || /^https:\/\//i.test(value), "Use a local path or an HTTPS URL.");
const projectSchema = z.object({
  id: z.string().min(1).max(80), name: z.string().trim().min(1).max(100),
  kind: z.enum(["Backend", "Enterprise", "SaaS", "DevOps"]), status: z.string().trim().min(1).max(60),
  image: publicReference.default(""), description: z.string().trim().min(1).max(1200),
  descriptionAr: z.string().trim().max(1200).default(""), tags: z.array(z.string().trim().min(1).max(40)).max(16),
  href: publicReference.default(""), github: publicReference.default(""), demo: publicReference.default(""),
});
const skillSchema = z.object({ id: z.string().min(1).max(80), title: z.string().trim().min(1).max(100), titleAr: z.string().trim().max(100).default(""), skills: z.array(z.string().trim().min(1).max(60)).max(30) });
export const contentSchema = z.object({ projects: z.array(projectSchema).max(100), skills: z.array(skillSchema).max(60) });
export type Project = z.infer<typeof projectSchema>;
export type SkillGroup = z.infer<typeof skillSchema>;
export type PortfolioContent = z.infer<typeof contentSchema>;

const initialContent: PortfolioContent = {
  projects: [
    { id:"tamyinni", name:"Tamyinni", kind:"SaaS", status:"PROJECT CASE STUDY", image:"/media/tamyinni/overview.png", description:"A multi-tenant nursery operations platform connecting staff workflows with family-facing updates.", descriptionAr:"منصة لإدارة الحضانات متعددة المستأجرين تربط إجراءات الموظفين بالتحديثات الموجهة للأسر.", tags:["ASP.NET Core","SQL Server","Angular"], href:"/projects/tamyinni", github:"", demo:"/media/tamyinni/demo.mp4" },
    { id:"rafiq", name:"Rafiq", kind:"Enterprise", status:"PROJECT CASE STUDY", image:"/media/rafiq/logo.png", description:"Clinic management software spanning patient records, appointments, clinical workflows, and billing.", descriptionAr:"نظام لإدارة العيادات يشمل ملفات المرضى والمواعيد والإجراءات الطبية والفوترة.", tags:["ASP.NET Core 9","SQL Server","Angular"], href:"/projects/rafiq", github:"", demo:"/media/rafiq/demo.mp4" },
  ],
  skills: [
    { id:"backend-engineering", title:"Backend engineering", titleAr:"هندسة الأنظمة الخلفية", skills:["C#","ASP.NET Core","REST APIs","JWT","Identity","SignalR"] },
    { id:"dotnet-ecosystem", title:".NET ecosystem", titleAr:"منظومة .NET", skills:[".NET 8 / 9","Entity Framework Core","LINQ","Clean Architecture","Dependency Injection"] },
    { id:"databases", title:"Databases", titleAr:"قواعد البيانات", skills:["SQL Server","Entity Framework","Migrations","Relational modeling"] },
    { id:"architecture", title:"Architecture", titleAr:"المعمارية", skills:["Domain-driven design","SOLID","Repository pattern","Multi-tenancy","RBAC"] },
    { id:"frontend", title:"Frontend", titleAr:"الواجهات الأمامية", skills:["Angular","TypeScript","JavaScript","HTML / CSS","Bootstrap"] },
    { id:"tools-workflow", title:"Tools & workflow", titleAr:"الأدوات وسير العمل", skills:["Git","GitHub","Swagger / OpenAPI","Postman","Docker","Visual Studio"] },
  ],
};

const dataDirectory = path.join(process.cwd(), "data");
const dataFile = path.join(dataDirectory, "portfolio-content.json");
const blobPath = "portfolio/portfolio-content.json";
let writeQueue = Promise.resolve();

export class PortfolioStorageNotConfiguredError extends Error {
  constructor() { super("Connect a private Vercel Blob store to this project before saving portfolio content."); }
}

function hasBlobCredentials() {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN || (process.env.BLOB_STORE_ID && process.env.VERCEL_OIDC_TOKEN));
}

async function readLocalContent(): Promise<PortfolioContent | null> {
  try { return contentSchema.parse(JSON.parse(await readFile(dataFile, "utf8"))); }
  catch (error) {
    if ((error as NodeJS.ErrnoException).code === "ENOENT") return null;
    throw error;
  }
}

export async function readPortfolioContent(): Promise<PortfolioContent> {
  if (hasBlobCredentials()) {
    const { get } = await import("@vercel/blob");
    const stored = await get(blobPath, { access: "private", useCache: false });
    if (stored?.statusCode === 200) return contentSchema.parse(JSON.parse(await new Response(stored.stream).text()));
    return await readLocalContent() ?? initialContent;
  }
  if (process.env.VERCEL === "1") return initialContent;
  return await readLocalContent() ?? initialContent;
}

export async function savePortfolioContent(input: unknown): Promise<PortfolioContent> {
  const content = contentSchema.parse(input);
  const ids = [...content.projects.map((item) => item.id), ...content.skills.map((item) => item.id)];
  if (new Set(ids).size !== ids.length) throw new Error("IDs must be unique.");

  if (hasBlobCredentials()) {
    const { get, put } = await import("@vercel/blob");
    const current = await get(blobPath, { access: "private", useCache: false });
    await put(blobPath, `${JSON.stringify(content, null, 2)}\n`, {
      access: "private",
      contentType: "application/json; charset=utf-8",
      allowOverwrite: true,
      ...(current?.statusCode === 200 ? { ifMatch: current.blob.etag } : {}),
    });
    return content;
  }

  if (process.env.VERCEL === "1") throw new PortfolioStorageNotConfiguredError();
  const persist = async () => {
    await mkdir(dataDirectory, { recursive: true });
    const tempFile = path.join(dataDirectory, `content-${randomUUID()}.tmp`);
    await writeFile(tempFile, `${JSON.stringify(content, null, 2)}\n`, "utf8");
    await rename(tempFile, dataFile);
  };
  writeQueue = writeQueue.then(persist, persist);
  await writeQueue;
  return content;
}
