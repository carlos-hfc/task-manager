import { randomUUID } from "node:crypto"

import request from "supertest"

import { app } from "@/app"
import { prisma } from "@/lib/prisma"
import { createAndAuthUser } from "@/tests/factories/create-and-auth-user"
import { makeTeam } from "@/tests/factories/make-team"

describe("Team controller - create team [POST]", async () => {
  it("should be able to create a new team", async () => {
    const { token } = await createAndAuthUser({
      role: "admin",
    })

    const response = await request(app)
      .post("/teams")
      .set("Authorization", `Bearer ${token}`)
      .send(makeTeam())

    expect(response.status).toBe(201)
    expect(response.body).toHaveProperty("teamId")
    expect(response.body.teamId).toEqual(expect.any(String))
  })

  it("should not be able to create a new team as member", async () => {
    const { token } = await createAndAuthUser({
      role: "member",
    })

    const response = await request(app)
      .post("/teams")
      .set("Authorization", `Bearer ${token}`)
      .send(makeTeam())

    expect(response.status).toBe(401)
    expect(response.body).toHaveProperty("message", "Unauthorized")
  })
})

describe("Team controller - list teams [GET]", async () => {
  it("should be able to list teams", async () => {
    const { token } = await createAndAuthUser({
      role: "admin",
    })

    const team = makeTeam()

    await request(app)
      .post("/teams")
      .set("Authorization", `Bearer ${token}`)
      .send(team)

    const response = await request(app)
      .get("/teams")
      .set("Authorization", `Bearer ${token}`)
      .send()

    expect(response.status).toBe(200)
    expect(response.body).toHaveLength(1)
    expect(response.body).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          name: team.name,
          description: team.description,
        }),
      ]),
    )
  })
})

describe("Team controller - get one team [GET]", async () => {
  it("should be able to get one team by id", async () => {
    const { token } = await createAndAuthUser({
      role: "admin",
    })

    const team = makeTeam()

    const teamResponse = await request(app)
      .post("/teams")
      .set("Authorization", `Bearer ${token}`)
      .send(team)

    const response = await request(app)
      .get(`/teams/${teamResponse.body.teamId}`)
      .set("Authorization", `Bearer ${token}`)
      .send()

    expect(response.status).toBe(200)
    expect(response.body).toEqual(
      expect.objectContaining({
        id: teamResponse.body.teamId,
        name: team.name,
        description: team.description,
        members: expect.toBeOneOf([
          [],
          expect.arrayContaining([
            expect.objectContaining({
              id: expect.any(String),
            }),
          ]),
        ]),
      }),
    )
  })

  it("should not be able to get inexistent team", async () => {
    const { token } = await createAndAuthUser({
      role: "admin",
    })

    const response = await request(app)
      .get(`/teams/${randomUUID()}`)
      .set("Authorization", `Bearer ${token}`)
      .send()

    expect(response.status).toBe(404)
    expect(response.body).toHaveProperty("message", "Team not found")
  })
})

describe("Team controller - update team [PUT]", async () => {
  it("should be able to update team", async () => {
    const { token } = await createAndAuthUser({
      role: "admin",
    })

    const team = makeTeam()

    const teamResponse = await request(app)
      .post("/teams")
      .set("Authorization", `Bearer ${token}`)
      .send(team)

    const response = await request(app)
      .put(`/teams/${teamResponse.body.teamId}`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        name: "teste",
      })

    expect(response.status).toBe(204)
  })

  it("should not be able to update inexistent team", async () => {
    const { token } = await createAndAuthUser({
      role: "admin",
    })

    const response = await request(app)
      .put(`/teams/${randomUUID()}`)
      .set("Authorization", `Bearer ${token}`)
      .send({
        name: "test",
      })

    expect(response.status).toBe(404)
    expect(response.body).toHaveProperty("message", "Team not found")
  })
})

describe("Team controller - delete team [DELETE]", async () => {
  it("should be able to delete team", async () => {
    const { token } = await createAndAuthUser({
      role: "admin",
    })

    const team = makeTeam()

    const teamResponse = await request(app)
      .post("/teams")
      .set("Authorization", `Bearer ${token}`)
      .send(team)

    const response = await request(app)
      .delete(`/teams/${teamResponse.body.teamId}`)
      .set("Authorization", `Bearer ${token}`)
      .send()

    expect(response.status).toBe(204)
  })

  it("should not be able to delete inexistent team", async () => {
    const { token } = await createAndAuthUser({
      role: "admin",
    })

    const response = await request(app)
      .delete(`/teams/${randomUUID()}`)
      .set("Authorization", `Bearer ${token}`)
      .send()

    expect(response.status).toBe(404)
    expect(response.body).toHaveProperty("message", "Team not found")
  })
})

describe("Team controller - add member [PATCH]", async () => {
  it("should be able to add member to the team", async () => {
    const email = "john@email.com"
    const { token } = await createAndAuthUser({
      role: "admin",
    })
    await createAndAuthUser({
      role: "member",
      email,
    })

    const team = makeTeam()

    const teamResponse = await request(app)
      .post("/teams")
      .set("Authorization", `Bearer ${token}`)
      .send(team)

    const response = await request(app)
      .patch(`/teams/${teamResponse.body.teamId}/add-member`)
      .set("Authorization", `Bearer ${token}`)
      .send({ email })

    expect(response.status).toBe(200)
  })

  it("should not be able to add member to the inexistent team", async () => {
    const { token } = await createAndAuthUser({
      role: "admin",
    })

    const response = await request(app)
      .patch(`/teams/${randomUUID()}/add-member`)
      .set("Authorization", `Bearer ${token}`)
      .send({ email: "email@email.com" })

    expect(response.status).toBe(404)
    expect(response.body).toHaveProperty("message", "Team not found")
  })

  it("should not be able to add inexistent member", async () => {
    const { token } = await createAndAuthUser({
      role: "admin",
    })

    const team = makeTeam()

    const teamResponse = await request(app)
      .post("/teams")
      .set("Authorization", `Bearer ${token}`)
      .send(team)

    const response = await request(app)
      .patch(`/teams/${teamResponse.body.teamId}/add-member`)
      .set("Authorization", `Bearer ${token}`)
      .send({ email: "email@email.com" })

    expect(response.status).toBe(404)
    expect(response.body).toHaveProperty("message", "User not found")
  })

  it("should not be able to add member who is already part of a team", async () => {
    const email = "jane@email.com"
    const { token } = await createAndAuthUser({
      role: "admin",
    })
    await createAndAuthUser({
      role: "member",
      email,
    })

    const team = makeTeam()

    const teamResponse = await request(app)
      .post("/teams")
      .set("Authorization", `Bearer ${token}`)
      .send(team)

    await request(app)
      .patch(`/teams/${teamResponse.body.teamId}/add-member`)
      .set("Authorization", `Bearer ${token}`)
      .send({ email })

    const response = await request(app)
      .patch(`/teams/${teamResponse.body.teamId}/add-member`)
      .set("Authorization", `Bearer ${token}`)
      .send({ email })

    expect(response.status).toBe(400)
    expect(response.body).toHaveProperty(
      "message",
      "This user is already part of the team",
    )
  })
})

describe("Team controller - remove member [PATCH]", async () => {
  it("should be able to remove member to the team", async () => {
    const userId = randomUUID()
    const email = "any@email.com"
    const { token } = await createAndAuthUser({
      role: "admin",
    })
    await createAndAuthUser({
      role: "member",
      email,
      id: userId,
    })

    const team = makeTeam()

    const teamResponse = await request(app)
      .post("/teams")
      .set("Authorization", `Bearer ${token}`)
      .send(team)

    await request(app)
      .patch(`/teams/${teamResponse.body.teamId}/add-member`)
      .set("Authorization", `Bearer ${token}`)
      .send({ email })

    const response = await request(app)
      .patch(`/teams/${teamResponse.body.teamId}/remove-member`)
      .set("Authorization", `Bearer ${token}`)
      .send({ userId })

    expect(response.status).toBe(204)
  })

  it("should not be able to remove member to the inexistent team", async () => {
    const { token } = await createAndAuthUser({
      role: "admin",
    })

    const response = await request(app)
      .patch(`/teams/${randomUUID()}/remove-member`)
      .set("Authorization", `Bearer ${token}`)
      .send({ userId: randomUUID() })

    expect(response.status).toBe(404)
    expect(response.body).toHaveProperty("message", "Team not found")
  })

  it("should not be able to remove inexistent member", async () => {
    const { token } = await createAndAuthUser({
      role: "admin",
    })

    const team = makeTeam()

    const teamResponse = await request(app)
      .post("/teams")
      .set("Authorization", `Bearer ${token}`)
      .send(team)

    const response = await request(app)
      .patch(`/teams/${teamResponse.body.teamId}/remove-member`)
      .set("Authorization", `Bearer ${token}`)
      .send({ userId: randomUUID() })

    expect(response.status).toBe(404)
    expect(response.body).toHaveProperty("message", "User not found")
  })

  it("should not be able to remove member who is not part of the team", async () => {
    const userId = randomUUID()
    const email = "user@email.com"
    const { token } = await createAndAuthUser({
      role: "admin",
    })
    await createAndAuthUser({
      role: "member",
      email,
      id: userId,
    })

    const team = makeTeam()

    const [teamResponse1, teamResponse2] = await Promise.all([
      request(app)
        .post("/teams")
        .set("Authorization", `Bearer ${token}`)
        .send(team),
      request(app)
        .post("/teams")
        .set("Authorization", `Bearer ${token}`)
        .send(team),
    ])

    await request(app)
      .patch(`/teams/${teamResponse1.body.teamId}/add-member`)
      .set("Authorization", `Bearer ${token}`)
      .send({ email })

    const response = await request(app)
      .patch(`/teams/${teamResponse2.body.teamId}/remove-member`)
      .set("Authorization", `Bearer ${token}`)
      .send({ userId })

    expect(response.status).toBe(400)
    expect(response.body).toHaveProperty(
      "message",
      "This user is not part of the team",
    )
  })

  it("should not be able to remove member with assigned task", async () => {
    const userId = randomUUID()
    const email = "jay@email.com"
    const { token } = await createAndAuthUser({
      role: "admin",
    })
    await createAndAuthUser({
      role: "member",
      email,
      id: userId,
    })

    const team = makeTeam()

    const teamResponse = await request(app)
      .post("/teams")
      .set("Authorization", `Bearer ${token}`)
      .send(team)

    await request(app)
      .patch(`/teams/${teamResponse.body.teamId}/add-member`)
      .set("Authorization", `Bearer ${token}`)
      .send({ email })

    await prisma.task.create({
      data: {
        description: "any",
        title: "any",
        assignedId: userId,
        teamId: teamResponse.body.teamId,
      },
    })

    const response = await request(app)
      .patch(`/teams/${teamResponse.body.teamId}/remove-member`)
      .set("Authorization", `Bearer ${token}`)
      .send({ userId })

    expect(response.status).toBe(400)
    expect(response.body).toHaveProperty(
      "message",
      "You cannot remove a member with assigned tasks",
    )
  })
})
