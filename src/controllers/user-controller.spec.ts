import request from "supertest"

import { app } from "@/app"
import { prisma } from "@/lib/prisma"

describe("User controller", () => {
  const user = {
    name: "John",
    email: "john@email.com",
    password: "123456",
  }

  beforeAll(async () => {
    await prisma.$connect()
  })

  afterAll(async () => {
    await prisma.user.delete({
      where: { email: user.email },
    })

    await prisma.$disconnect()
  })

  it("should be able to create a new user", async () => {
    const response = await request(app).post("/users").send(user)

    expect(response.status).toBe(201)
    expect(response.body).toHaveProperty("userId")
  })

  it("should not be able to create a new user with invalid e-mail already exists", async () => {
    const response = await request(app).post("/users").send(user)

    expect(response.status).toBe(400)
    expect(response.body).toHaveProperty("message")
    expect(response.body.message).toBe("User already exists")
  })

  it("should not be able to create a new user with invalid e-mail", async () => {
    const response = await request(app)
      .post("/users")
      .send({ ...user, email: "email" })

    expect(response.status).toBe(400)
    expect(response.body).toHaveProperty("message")
    expect(response.body.message).toBe("Validation error")
  })
})
