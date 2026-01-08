import z from "zod"

export const removeTeamMemberParamsSchema = z.strictObject({
  teamId: z.uuid(),
})

export const removeTeamMemberBodySchema = z.strictObject({
  userId: z.uuid(),
})
