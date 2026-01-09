import z from "zod"

const envSchema = z.object({
  PORT: z.coerce.number().default(3333),
  DATABASE_URL: z.url(),
  JWT_SECRET: z.string(),
  NODE_ENV: z.enum(["dev", "test"]).default("dev"),
})

export const env = envSchema.parse(process.env)
