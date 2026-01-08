import z from "zod"

export const createAccountSchema = z.strictObject({
  name: z.string().trim().nonempty(),
  email: z.email(),
  password: z.string().nonempty(),
})
