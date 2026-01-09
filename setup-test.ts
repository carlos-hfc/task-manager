import { beforeAll } from "vitest"

import { prisma } from "@/lib/prisma"

beforeAll(async () => {
  await prisma.$transaction([
    prisma.taskHistory.deleteMany(),
    prisma.task.deleteMany(),
    prisma.teamMembers.deleteMany(),
    prisma.team.deleteMany(),
    prisma.user.deleteMany(),
  ])
})
