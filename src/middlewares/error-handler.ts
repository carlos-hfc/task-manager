import { NextFunction, Request, Response } from "express"
import z from "zod"

import { AppError } from "@/utils/app-error"

export function errorHandler(
  error: any,
  request: Request,
  response: Response,
  next: NextFunction,
) {
  if (error instanceof AppError) {
    return response.status(error.statusCode).json(error)
  }

  if (error instanceof z.ZodError) {
    return response.status(400).json({
      message: "Validation error",
      statusCode: 400,
      issues: z.flattenError(error).fieldErrors,
    })
  }

  return response.status(500).json({ message: error.message })
}
