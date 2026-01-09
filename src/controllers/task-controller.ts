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
import { getHistoryTaskSchema } from "@/schemas/get-history-task-schema"
import {
  getTasksParamsSchema,
  getTasksQuerySchema,
} from "@/schemas/get-tasks-schema"
import {
  updateTaskBodySchema,
  updateTaskParamsSchema,
} from "@/schemas/update-task-schema"
import {
  updateTaskStatusBodySchema,
  updateTaskStatusParamsSchema,
} from "@/schemas/update-task-status-schema"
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
        taskHistories: {
          create: {
            changedById: id,
            newStatus: "pending",
            oldStatus: "pending",
          },
        },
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

    const { id, role } = request.getCurrentUser

    const { assignedId } = request.body

    if (role === "member" && assignedId !== id) {
      throw new AppError("You are not allowed to assign tasks to other members")
    }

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

  async updateStatus(
    request: Request<
      z.infer<typeof updateTaskStatusParamsSchema>,
      object,
      z.infer<typeof updateTaskStatusBodySchema>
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

    if (!task.assignedId) {
      throw new AppError("You cannot change task status without assigner")
    }

    if (task.status === "completed") {
      throw new AppError("Completed tasks cannot be updated")
    }

    const { id, role } = request.getCurrentUser

    if (role === "member" && task.assignedId !== id) {
      throw new AppError("You are not allowed to change this task status")
    }

    const { status } = request.body

    if (task.status === status) {
      return response.sendStatus(204)
    }

    await prisma.task.update({
      where: {
        id: taskId,
        teamId,
      },
      data: {
        status,
        taskHistories: {
          create: {
            changedById: request.user!.id,
            newStatus: status,
            oldStatus: task.status,
          },
        },
      },
    })

    return response.sendStatus(204)
  }

  async history(
    request: Request<z.infer<typeof getHistoryTaskSchema>>,
    response: Response,
  ) {
    const { taskId, teamId } = request.params

    const task = await prisma.task.findUnique({
      where: {
        id: taskId,
        teamId,
      },
      include: {
        taskHistories: {
          orderBy: {
            createdAt: "asc",
          },
          select: {
            id: true,
            oldStatus: true,
            newStatus: true,
            createdAt: true,
          },
        },
        assignedTo: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    })

    if (!task) {
      throw new AppError("Task not found", 404)
    }

    return response.json({ task })
  }
}
