import { randomUUID } from "node:crypto"

import { hash } from "argon2"
import request from "supertest"

import { app } from "@/app"
import { prisma } from "@/lib/prisma"

import { makeTeam } from "./make-team"
import { makeUser } from "./make-user"

export async function createTeam() {
  const adminId = randomUUID()
  const memberId = randomUUID()
  const admin = makeUser({ role: "admin", id: adminId })
  const member = makeUser({ role: "member", id: memberId })

  await prisma.user.createMany({
    data: [
      {
        ...admin,
        password: await hash(admin.password),
      },
      {
        ...member,
        password: await hash(member.password),
      },
    ],
  })

  const team = makeTeam()

  const { id: teamId } = await prisma.team.create({
    data: {
      ...team,
      teamMembers: {
        createMany: {
          data: [{ userId: adminId }, { userId: memberId }],
        },
      },
    },
  })

  const adminResponse = await request(app).post("/sessions/login").send({
    email: admin.email,
    password: admin.password,
  })

  const adminToken = adminResponse.body.token as string

  const memberResponse = await request(app).post("/sessions/login").send({
    email: member.email,
    password: member.password,
  })

  const memberToken = memberResponse.body.token as string

  return {
    token: adminToken,
    adminToken,
    memberToken,
    teamId,
    adminId,
    memberId,
  }
}
