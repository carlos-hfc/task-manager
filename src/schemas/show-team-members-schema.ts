import z from "zod"

export const showTeamMembersSchema = z.strictObject({
  teamId: z.uuid(),
})
