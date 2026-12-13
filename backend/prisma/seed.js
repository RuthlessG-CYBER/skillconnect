import 'dotenv/config';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
const db=new PrismaClient();
try {
 for(const [model,names] of [['category',['Video Editing','Web Development','Mobile Development','Graphic Design','UI/UX','Data Analytics','AI & Automation','Content Writing','3D Design']],['skill',['Color Grading','Motion Graphics','Frontend Development','Backend Development','API Development','Logo Design','Prototyping','Data Visualization','Copywriting']],['tool',['Premiere Pro','After Effects','DaVinci Resolve','CapCut','React','Node.js','Next.js','React Native','Flutter','Figma','Photoshop','Python','Power BI','Blender','n8n']]]) for(const name of names) await db[model].upsert({where:{name},update:{},create:{name}});
 if(process.env.SEED_DEMO==='true') {
 const passwordHash=await bcrypt.hash('DemoPassword123!',12);
 const user=await db.user.upsert({where:{email:'editor@example.test'},update:{},create:{name:'Demo Video Editor',email:'editor@example.test',passwordHash,roles:['CLIENT','FREELANCER']}});
 const category=await db.category.findUnique({where:{name:'Video Editing'}});const tool=await db.tool.findUnique({where:{name:'After Effects'}});const skill=await db.skill.findUnique({where:{name:'Motion Graphics'}});
 await db.profile.upsert({where:{userId:user.id},update:{},create:{userId:user.id,title:'Video Editor & Motion Designer',bio:'Demo profile for local testing.',city:'Kolkata',hourlyRate:500,published:true,categories:{create:{categoryId:category.id}},tools:{create:{toolId:tool.id,proficiency:'ADVANCED'}},skills:{create:{skillId:skill.id,proficiency:'ADVANCED'}}}});
 await db.user.upsert({where:{email:'client@example.test'},update:{},create:{name:'Demo Client',email:'client@example.test',passwordHash}});
 }
} finally {await db.$disconnect()}
