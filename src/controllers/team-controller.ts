import { Request, Response } from "express"
import z from "zod"

import { prisma } from "@/lib/prisma"
import {
  addTeamMemberBodySchema,
  addTeamMemberParamsSchema,
} from "@/schemas/add-member-team-schema"
import { createTeamSchema } from "@/schemas/create-team-schema"
import { deleteTeamSchema } from "@/schemas/delete-team-schema"
import {
  removeTeamMemberBodySchema,
  removeTeamMemberParamsSchema,
} from "@/schemas/remove-member-team-schema"
import { showTeamMembersSchema } from "@/schemas/show-team-members-schema"
import {
  updateTeamBodySchema,
  updateTeamParamsSchema,
} from "@/schemas/update-team-schema"
import { AppError } from "@/utils/app-error"

export class TeamController {
  async index(request: Request, response: Response) {
    const teams = await prisma.team.findMany({
      where: {
        teamMembers: {
          some: {
            userId: request.user!.id,
          },
        },
      },
    })

    return response.json(teams)
  }

  async show(
    request: Request<z.infer<typeof showTeamMembersSchema>>,
    response: Response,
  ) {
    const { teamId } = request.params

    const team = await prisma.team.findUnique({
      where: {
        id: teamId,
        teamMembers: {
          some: {
            userId: request.user!.id,
          },
        },
      },
      include: {
        teamMembers: {
          include: {
            user: {
              select: {
                name: true,
                email: true,
                role: true,
              },
            },
          },
        },
      },
    })

    if (!team) {
      throw new AppError("Team not found", 404)
    }

    return response.json({
      id: team.id,
      name: team.name,
      description: team.description,
      createdAt: team.createdAt,
      updatedAt: team.updatedAt,
      members: team.teamMembers.map(item => ({
        id: item.id,
        teamId: item.teamId,
        memberId: item.userId,
        memberName: item.user.name,
        memberEmail: item.user.email,
        memberRole: item.user.role,
      })),
    })
  }

  async create(
    request: Request<object, object, z.infer<typeof createTeamSchema>>,
    response: Response,
  ) {
    const { description, name } = request.body

    const { id: teamId } = await prisma.team.create({
      data: {
        name,
        description,
        teamMembers: {
          create: {
            userId: request.user!.id,
          },
        },
      },
    })

    return response.status(201).json({ teamId })
  }

  async update(
    request: Request<
      z.infer<typeof updateTeamParamsSchema>,
      object,
      z.infer<typeof updateTeamBodySchema>
    >,
    response: Response,
  ) {
    const { teamId } = request.params

    const team = await prisma.team.findUnique({
      where: {
        id: teamId,
        teamMembers: {
          some: {
            userId: request.user!.id,
          },
        },
      },
    })

    if (!team) {
      throw new AppError("Team not found", 404)
    }

    const { description, name } = request.body

    await prisma.team.update({
      where: {
        id: teamId,
        teamMembers: {
          some: {
            userId: request.user!.id,
          },
        },
      },
      data: {
        name,
        description,
      },
    })

    return response.sendStatus(204)
  }

  async remove(
    request: Request<z.infer<typeof deleteTeamSchema>>,
    response: Response,
  ) {
    const { teamId } = request.params

    const team = await prisma.team.findUnique({
      where: {
        id: teamId,
        teamMembers: {
          some: {
            userId: request.user!.id,
          },
        },
      },
    })

    if (!team) {
      throw new AppError("Team not found", 404)
    }

    await prisma.teamMembers.deleteMany({
      where: { teamId },
    })
    await prisma.team.delete({
      where: {
        id: teamId,
      },
    })

    return response.sendStatus(204)
  }

  async addMember(
    request: Request<
      z.infer<typeof addTeamMemberParamsSchema>,
      object,
      z.infer<typeof addTeamMemberBodySchema>
    >,
    response: Response,
  ) {
    const { teamId } = request.params

    const team = await prisma.team.findUnique({
      where: {
        id: teamId,
        teamMembers: {
          some: {
            userId: request.user!.id,
          },
        },
      },
      include: {
        teamMembers: true,
      },
    })

    if (!team) {
      throw new AppError("Team not found", 404)
    }

    const { email } = request.body

    const user = await prisma.user.findUnique({
      where: {
        email,
        role: "member",
      },
    })

    if (!user) {
      throw new AppError("User not found", 404)
    }

    if (team.teamMembers.some(item => item.userId === user.id)) {
      throw new AppError("This user is already part of the team")
    }

    await prisma.team.update({
      where: {
        id: teamId,
      },
      data: {
        teamMembers: {
          create: {
            userId: user.id,
          },
        },
      },
    })

    return response.json()
  }

  async removeMember(
    request: Request<
      z.infer<typeof removeTeamMemberParamsSchema>,
      object,
      z.infer<typeof removeTeamMemberBodySchema>
    >,
    response: Response,
  ) {
    const { teamId } = request.params

    const team = await prisma.team.findUnique({
      where: {
        id: teamId,
        teamMembers: {
          some: {
            userId: request.user!.id,
          },
        },
      },
      include: {
        teamMembers: true,
        tasks: true,
      },
    })

    if (!team) {
      throw new AppError("Team not found", 404)
    }

    const { userId } = request.body

    const user = await prisma.user.findUnique({
      where: {
        id: userId,
      },
    })

    if (!user) {
      throw new AppError("User not found", 404)
    }

    if (team.teamMembers.every(item => item.userId !== user.id)) {
      throw new AppError("This user is not part of the team")
    }

    if (
      team.tasks.some(
        item => item.assignedId === user.id && item.status !== "completed",
      )
    ) {
      throw new AppError("You cannot remove a member with assigned tasks")
    }

    await prisma.teamMembers.deleteMany({
      where: {
        userId,
        teamId,
      },
    })

    return response.sendStatus(204)
  }
}
