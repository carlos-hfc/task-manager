import { randomUUID } from "node:crypto"

import request from "supertest"

import { app } from "@/app"
import { prisma } from "@/lib/prisma"
import { createAndAuthUser } from "@/tests/factories/create-and-auth-user"
import { createTeam } from "@/tests/factories/create-team"
import { makeTask } from "@/tests/factories/make-task"

describe("Task controller - create task [POST]", async () => {
  it("should be able to create a new task", async () => {
    const { token, teamId } = await createTeam()

    const response = await request(app)
      .post(`/teams/${teamId}/tasks`)
      .set("Authorization", `Bearer ${token}`)
      .send(makeTask())

    expect(response.status).toBe(201)
    expect(response.body).toHaveProperty("taskId", expect.any(String))
  })

  it("should not be able to create a new task with inexistent team", async () => {
    const { token } = await createTeam()

    const response = await request(app)
      .post(`/teams/${randomUUID()}/tasks`)
      .set("Authorization", `Bearer ${token}`)
      .send(makeTask())

    expect(response.status).toBe(404)
    expect(response.body).toHaveProperty("message", "Team not found")
  })
})

describe("Task controller - list tasks [GET]", async () => {
  it("should be able to list tasks", async () => {
    const { token, teamId } = await createTeam()

    await request(app)
      .post(`/teams/${teamId}/tasks`)
      .set("Authorization", `Bearer ${token}`)
      .send(makeTask())

    const response = await request(app)
      .get(`/teams/${teamId}/tasks`)
      .set("Authorization", `Bearer ${token}`)
      .send()

    expect(response.status).toBe(200)
    expect(response.body).toHaveLength(1)
    expect(response.body).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: expect.any(String),
          teamId,
        }),
      ]),
    )
  })

  it("should be able to list tasks filtering by status", async () => {
    const { token, teamId } = await createTeam()

    await Promise.all([
      request(app)
        .post(`/teams/${teamId}/tasks`)
        .set("Authorization", `Bearer ${token}`)
        .send(makeTask()),
      request(app)
        .post(`/teams/${teamId}/tasks`)
        .set("Authorization", `Bearer ${token}`)
        .send(makeTask()),
    ])

    const response = await request(app)
      .get(`/teams/${teamId}/tasks`)
      .set("Authorization", `Bearer ${token}`)
      .query({ status: "pending" })

    expect(response.status).toBe(200)
    expect(response.body).toHaveLength(2)
    expect(response.body).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: expect.any(String),
          teamId,
          status: "pending",
        }),
      ]),
    )
  })

  it("should be able to list tasks filtering by priority", async () => {
    const { token, teamId } = await createTeam()

    await Promise.all([
      request(app)
        .post(`/teams/${teamId}/tasks`)
        .set("Authorization", `Bearer ${token}`)
        .send(makeTask({ priority: "high" })),
      request(app)
        .post(`/teams/${teamId}/tasks`)
        .set("Authorization", `Bearer ${token}`)
        .send(makeTask()),
    ])

    const response = await request(app)
      .get(`/teams/${teamId}/tasks`)
      .set("Authorization", `Bearer ${token}`)
      .query({ priority: "high" })

    expect(response.status).toBe(200)
    expect(response.body).toHaveLength(1)
    expect(response.body).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: expect.any(String),
          teamId,
          priority: "high",
        }),
      ]),
    )
  })
})

describe("Task controller - update tasks [PUT]", async () => {
  it("should be able to update task", async () => {
    const { token, teamId } = await createTeam()

    const taskResponse = await request(app)
      .post(`/teams/${teamId}/tasks`)
      .set("Authorization", `Bearer ${token}`)
      .send(makeTask())

    const { taskId } = taskResponse.body

    const response = await request(app)
      .put(`/teams/${teamId}/tasks/${taskId}`)
      .set("Authorization", `Bearer ${token}`)
      .send({ priority: "high" })

    expect(response.status).toBe(204)
  })

  it("should not be able to update inexistent task", async () => {
    const { token, teamId } = await createTeam()

    await request(app)
      .post(`/teams/${teamId}/tasks`)
      .set("Authorization", `Bearer ${token}`)
      .send(makeTask())

    const response = await request(app)
      .put(`/teams/${teamId}/tasks/${randomUUID()}`)
      .set("Authorization", `Bearer ${token}`)
      .send({ priority: "high" })

    expect(response.status).toBe(404)
    expect(response.body).toHaveProperty("message", "Task not found")
  })

  it("should not be able to update completed task", async () => {
    const { token, teamId } = await createTeam()

    const { id: taskId } = await prisma.task.create({
      data: {
        teamId,
        ...makeTask({ status: "completed" }),
      },
    })

    const response = await request(app)
      .put(`/teams/${teamId}/tasks/${taskId}`)
      .set("Authorization", `Bearer ${token}`)
      .send({ priority: "high" })

    expect(response.status).toBe(400)
    expect(response.body).toHaveProperty(
      "message",
      "Completed tasks cannot be updated",
    )
  })
})

describe("Task controller - delete tasks [DELETE]", async () => {
  it("should be able to delete task", async () => {
    const { token, teamId } = await createTeam()

    const taskResponse = await request(app)
      .post(`/teams/${teamId}/tasks`)
      .set("Authorization", `Bearer ${token}`)
      .send(makeTask())

    const { taskId } = taskResponse.body

    const response = await request(app)
      .delete(`/teams/${teamId}/tasks/${taskId}`)
      .set("Authorization", `Bearer ${token}`)
      .send()

    expect(response.status).toBe(204)
  })

  it("should not be able to update inexistent task", async () => {
    const { token, teamId } = await createTeam()

    await request(app)
      .post(`/teams/${teamId}/tasks`)
      .set("Authorization", `Bearer ${token}`)
      .send(makeTask())

    const response = await request(app)
      .delete(`/teams/${teamId}/tasks/${randomUUID()}`)
      .set("Authorization", `Bearer ${token}`)
      .send()

    expect(response.status).toBe(404)
    expect(response.body).toHaveProperty("message", "Task not found")
  })
})

describe("Task controller - toggle assign tasks [PATCH]", async () => {
  it("should be able to assign task", async () => {
    const { token, teamId, memberId } = await createTeam()

    const taskResponse = await request(app)
      .post(`/teams/${teamId}/tasks`)
      .set("Authorization", `Bearer ${token}`)
      .send(makeTask())

    const { taskId } = taskResponse.body

    const response = await request(app)
      .patch(`/teams/${teamId}/tasks/${taskId}/assign`)
      .set("Authorization", `Bearer ${token}`)
      .send({ assignedId: memberId })

    expect(response.status).toBe(204)
  })

  it("should be able to unassign task", async () => {
    const { token, teamId, memberId } = await createTeam()

    const taskResponse = await request(app)
      .post(`/teams/${teamId}/tasks`)
      .set("Authorization", `Bearer ${token}`)
      .send(makeTask())

    const { taskId } = taskResponse.body

    await request(app)
      .patch(`/teams/${teamId}/tasks/${taskId}/assign`)
      .set("Authorization", `Bearer ${token}`)
      .send({ assignedId: memberId })

    const response = await request(app)
      .patch(`/teams/${teamId}/tasks/${taskId}/assign`)
      .set("Authorization", `Bearer ${token}`)
      .send({ assignedId: null })

    expect(response.status).toBe(204)
  })

  it("should not be able to assign inexistent task", async () => {
    const { token, teamId, memberId } = await createTeam()

    await request(app)
      .post(`/teams/${teamId}/tasks`)
      .set("Authorization", `Bearer ${token}`)
      .send(makeTask())

    const response = await request(app)
      .patch(`/teams/${teamId}/tasks/${randomUUID()}/assign`)
      .set("Authorization", `Bearer ${token}`)
      .send({ assignedId: memberId })

    expect(response.status).toBe(404)
    expect(response.body).toHaveProperty("message", "Task not found")
  })

  it("should not be able to assign completed task", async () => {
    const { token, teamId } = await createTeam()

    const { id: taskId } = await prisma.task.create({
      data: {
        teamId,
        ...makeTask({ status: "completed" }),
      },
    })

    const response = await request(app)
      .patch(`/teams/${teamId}/tasks/${taskId}/assign`)
      .set("Authorization", `Bearer ${token}`)
      .send({ assignedId: null })

    expect(response.status).toBe(400)
    expect(response.body).toHaveProperty(
      "message",
      "Completed tasks cannot be updated",
    )
  })

  it("should not be able to assign completed task", async () => {
    const { memberToken: token, teamId } = await createTeam()

    const { id: taskId } = await prisma.task.create({
      data: {
        teamId,
        ...makeTask(),
      },
    })

    const response = await request(app)
      .patch(`/teams/${teamId}/tasks/${taskId}/assign`)
      .set("Authorization", `Bearer ${token}`)
      .send({ assignedId: randomUUID() })

    expect(response.status).toBe(400)
    expect(response.body).toHaveProperty(
      "message",
      "You are not allowed to assign tasks to other members",
    )
  })
})

describe("Task controller - update task status [PATCH]", async () => {
  it("should be able to update task status", async () => {
    const { token, teamId, memberId } = await createTeam()

    const taskResponse = await request(app)
      .post(`/teams/${teamId}/tasks`)
      .set("Authorization", `Bearer ${token}`)
      .send(makeTask())

    const { taskId } = taskResponse.body

    await request(app)
      .patch(`/teams/${teamId}/tasks/${taskId}/assign`)
      .set("Authorization", `Bearer ${token}`)
      .send({ assignedId: memberId })

    const response = await request(app)
      .patch(`/teams/${teamId}/tasks/${taskId}/status`)
      .set("Authorization", `Bearer ${token}`)
      .send({ status: "in_progress" })

    expect(response.status).toBe(204)
  })

  it("should not be able to update status of an inexistent task", async () => {
    const { token, teamId } = await createTeam()

    const response = await request(app)
      .patch(`/teams/${teamId}/tasks/${randomUUID()}/status`)
      .set("Authorization", `Bearer ${token}`)
      .send({ status: "in_progress" })

    expect(response.status).toBe(404)
    expect(response.body).toHaveProperty("message", "Task not found")
  })

  it("should not be able to update status task without assigned member", async () => {
    const { token, teamId } = await createTeam()

    const taskResponse = await request(app)
      .post(`/teams/${teamId}/tasks`)
      .set("Authorization", `Bearer ${token}`)
      .send(makeTask())

    const { taskId } = taskResponse.body

    const response = await request(app)
      .patch(`/teams/${teamId}/tasks/${taskId}/status`)
      .set("Authorization", `Bearer ${token}`)
      .send({ status: "in_progress" })

    expect(response.status).toBe(400)
    expect(response.body).toHaveProperty(
      "message",
      "You cannot change task status without assigner",
    )
  })

  it("should not be able to update status of a completed task", async () => {
    const { token, teamId, memberId } = await createTeam()

    const taskResponse = await request(app)
      .post(`/teams/${teamId}/tasks`)
      .set("Authorization", `Bearer ${token}`)
      .send(makeTask())

    const { taskId } = taskResponse.body

    await request(app)
      .patch(`/teams/${teamId}/tasks/${taskId}/assign`)
      .set("Authorization", `Bearer ${token}`)
      .send({ assignedId: memberId })

    await request(app)
      .patch(`/teams/${teamId}/tasks/${taskId}/status`)
      .set("Authorization", `Bearer ${token}`)
      .send({ status: "completed" })

    const response = await request(app)
      .patch(`/teams/${teamId}/tasks/${taskId}/status`)
      .set("Authorization", `Bearer ${token}`)
      .send({ status: "in_progress" })

    expect(response.status).toBe(400)
    expect(response.body).toHaveProperty(
      "message",
      "Completed tasks cannot be updated",
    )
  })

  it("should not be able to update status task of other member", async () => {
    const { token, teamId, memberId } = await createTeam()

    const taskResponse = await request(app)
      .post(`/teams/${teamId}/tasks`)
      .set("Authorization", `Bearer ${token}`)
      .send(makeTask())

    const { taskId } = taskResponse.body

    await request(app)
      .patch(`/teams/${teamId}/tasks/${taskId}/assign`)
      .set("Authorization", `Bearer ${token}`)
      .send({ assignedId: memberId })

    const { token: memberToken } = await createAndAuthUser({
      role: "member",
      email: "member@email.com",
    })

    await request(app)
      .patch(`/teams/${teamId}/add-member`)
      .set("Authorization", `Bearer ${token}`)
      .send({ email: "member@email.com" })

    const response = await request(app)
      .patch(`/teams/${teamId}/tasks/${taskId}/status`)
      .set("Authorization", `Bearer ${memberToken}`)
      .send({ status: "in_progress" })

    expect(response.status).toBe(400)
    expect(response.body).toHaveProperty(
      "message",
      "You are not allowed to change this task status",
    )
  })
})

describe("Task controller - list task history [GET]", async () => {
  it("should be able to list task history", async () => {
    const { token, teamId } = await createTeam()

    const taskResponse = await request(app)
      .post(`/teams/${teamId}/tasks`)
      .set("Authorization", `Bearer ${token}`)
      .send(makeTask())

    const { taskId } = taskResponse.body

    const response = await request(app)
      .get(`/teams/${teamId}/tasks/${taskId}/history`)
      .set("Authorization", `Bearer ${token}`)
      .send()

    expect(response.status).toBe(200)
    expect(response.body).toHaveProperty("task")
    expect(response.body).toEqual({
      task: expect.objectContaining({
        id: taskId,
        teamId,
      }),
    })
  })

  it("should not be able to list inexistent task", async () => {
    const { token, teamId } = await createTeam()

    await request(app)
      .post(`/teams/${teamId}/tasks`)
      .set("Authorization", `Bearer ${token}`)
      .send(makeTask())

    const response = await request(app)
      .get(`/teams/${teamId}/tasks/${randomUUID()}/history`)
      .set("Authorization", `Bearer ${token}`)
      .send()

    expect(response.status).toBe(404)
    expect(response.body).toHaveProperty("message", "Task not found")
  })
})
