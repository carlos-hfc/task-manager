import request from "supertest"

import { app } from "@/app"
import { makeUser } from "@/tests/factories/make-user"

describe("Session controller", async () => {
  const user = makeUser()

  beforeEach(async () => {
    await request(app).post("/users").send({
      name: user.name,
      email: user.email,
      password: user.password,
    })
  })

  it("should be able to authenticate an user", async () => {
    const response = await request(app).post("/sessions/login").send({
      email: user.email,
      password: user.password,
    })

    expect(response.status).toBe(200)
    expect(response.body).toHaveProperty("token")
    expect(response.body.token).toEqual(expect.any(String))
  })

  it("should not be able to authenticate an user with wrong password", async () => {
    const response = await request(app).post("/sessions/login").send({
      email: user.email,
      password: "123",
    })

    expect(response.status).toBe(400)
    expect(response.body).toHaveProperty("message")
    expect(response.body.message).toBe("Invalid credentials")
  })

  it("should not be able to authenticate an user with wrong e-mail", async () => {
    const response = await request(app).post("/sessions/login").send({
      email: "user.email@email.com",
      password: "123456",
    })

    expect(response.status).toBe(400)
    expect(response.body).toHaveProperty("message")
    expect(response.body.message).toBe("Invalid credentials")
  })
})
