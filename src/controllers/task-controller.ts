import { Request, Response } from "express"
import z from "zod"

import { prisma } from "@/lib/prisma"
import {
  createTaskBodySchema,
  createTaskParamsSchema,
} from "@/schemas/create-task-schema"
import { AppError } from "@/utils/app-error"

export class TaskController {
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

    const { id: taskId } = await prisma.task.create({
      data: {
        description,
        priority,
        teamId,
        title,
      },
    })

    return response.status(201).json({ taskId })
  }
}
