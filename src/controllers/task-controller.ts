import { Request, Response } from "express"
import z from "zod"

import { prisma } from "@/lib/prisma"
import {
  assignTaskBodySchema,
  assignTaskParamsSchema,
} from "@/schemas/assign-task-schema"
import {
  createTaskBodySchema,
  createTaskParamsSchema,
} from "@/schemas/create-task-schema"
import { deleteTaskSchema } from "@/schemas/delete-task-schema"
import {
  getTasksParamsSchema,
  getTasksQuerySchema,
} from "@/schemas/get-tasks-schema"
import {
  updateTaskBodySchema,
  updateTaskParamsSchema,
} from "@/schemas/update-task-schema"
import { AppError } from "@/utils/app-error"

export class TaskController {
  async index(
    request: Request<
      z.infer<typeof getTasksParamsSchema>,
      object,
      object,
      z.infer<typeof getTasksQuerySchema>
    >,
    response: Response,
  ) {
    const { teamId } = request.params
    const { priority, status } = request.query

    const tasks = await prisma.task.findMany({
      where: { teamId, priority, status },
    })

    return response.json(tasks)
  }

  async create(
    request: Request<
      z.infer<typeof createTaskParamsSchema>,
      object,
      z.infer<typeof createTaskBodySchema>
    >,
    response: Response,
  ) {
    const { teamId } = request.params

    const team = await prisma.team.findUnique({
      where: {
        id: teamId,
      },
    })

    if (!team) {
      throw new AppError("Team not found", 404)
    }

    const { description, priority, title } = request.body
    const { id, role } = request.getCurrentUser

    const { id: taskId } = await prisma.task.create({
      data: {
        description,
        priority,
        teamId,
        title,
        assignedId: role === "member" ? id : undefined,
      },
    })

    return response.status(201).json({ taskId })
  }

  async update(
    request: Request<
      z.infer<typeof updateTaskParamsSchema>,
      object,
      z.infer<typeof updateTaskBodySchema>
    >,
    response: Response,
  ) {
    const { teamId, taskId } = request.params

    const task = await prisma.task.findUnique({
      where: {
        id: taskId,
        teamId,
      },
    })

    if (!task) {
      throw new AppError("Task not found", 404)
    }

    if (task.status === "completed") {
      throw new AppError("Completed tasks cannot be updated")
    }

    const { description, priority, title } = request.body

    await prisma.task.update({
      where: {
        id: taskId,
        teamId,
      },
      data: {
        description,
        priority,
        title,
      },
    })

    return response.sendStatus(204)
  }

  async remove(
    request: Request<z.infer<typeof deleteTaskSchema>>,
    response: Response,
  ) {
    const { teamId, taskId } = request.params

    const task = await prisma.task.findUnique({
      where: {
        id: taskId,
        teamId,
      },
    })

    if (!task) {
      throw new AppError("Task not found", 404)
    }

    await prisma.taskHistory.deleteMany({
      where: { taskId },
    })
    await prisma.task.delete({
      where: {
        id: taskId,
      },
    })

    return response.sendStatus(204)
  }

  async toggleAssign(
    request: Request<
      z.infer<typeof assignTaskParamsSchema>,
      object,
      z.infer<typeof assignTaskBodySchema>
    >,
    response: Response,
  ) {
    const { taskId, teamId } = request.params

    const task = await prisma.task.findUnique({
      where: {
        id: taskId,
        teamId,
      },
    })

    if (!task) {
      throw new AppError("Task not found", 404)
    }

    if (task.status === "completed") {
      throw new AppError("Completed tasks cannot be updated")
    }

    const { assignedId } = request.body

    await prisma.task.update({
      where: {
        id: taskId,
        teamId,
      },
      data: {
        assignedId,
      },
    })

    return response.sendStatus(204)
  }
}
