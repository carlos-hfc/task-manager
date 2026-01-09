import { hash } from "argon2"
import request from "supertest"

import { app } from "@/app"
import { Prisma } from "@/generated/prisma/client"
import { prisma } from "@/lib/prisma"

import { makeUser } from "./make-user"

export async function createAndAuthUser(
  override: Partial<Prisma.UserCreateInput> = {},
) {
  const user = makeUser(override)

  await prisma.user.create({
    data: {
      ...user,
      password: await hash(user.password),
    },
  })

  const response = await request(app).post("/sessions/login").send({
    email: user.email,
    password: user.password,
  })

  const token = response.body.token as string

  return { token }
}
