import { prisma } from '@/lib/prisma';

const include = { project: true } as const;

// Tasks belong to users through their projects.
const ownedBy = (userId: number) => ({ project: { ownerId: userId } });

export async function listTasks(userId: number, page = 1, size = 10) {
  const where = ownedBy(userId);
  const [items, total] = await Promise.all([
    prisma.task.findMany({ where, orderBy: { id: 'asc' }, skip: (page - 1) * size, take: size, include }),
    prisma.task.count({ where }),
  ]);
  return { items, page, size, total, pages: Math.max(1, Math.ceil(total / size)) };
}

export function getTask(userId: number, id: number) {
  return prisma.task.findFirst({ where: { id, ...ownedBy(userId) }, include });
}

export async function createTask(userId: number, data: { projectId: number; title: string; note?: string }) {
  const project = await prisma.project.findFirst({ where: { id: data.projectId, ownerId: userId } });
  if (!project) return null;
  return prisma.task.create({ data });
}

export async function setDone(userId: number, id: number, done: boolean) {
  const result = await prisma.task.updateMany({ where: { id, ...ownedBy(userId) }, data: { done } });
  return result.count > 0;
}
