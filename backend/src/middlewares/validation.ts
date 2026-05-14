import { z } from "zod";
import { Request, Response, NextFunction } from "express";

export const repositorySchema = z.object({
  url: z
    .string()
    .url("Must be a valid URL")
    .regex(
      /^https:\/\/github\.com\/[^\/]+\/[^\/]+(?:\.git)?$/,
      "Must be a valid GitHub repository URL"
    ),
  branch: z.string().optional().default("main"),
});

export const sessionSchema = z.object({
  repositoryUrl: z
    .string()
    .url("Must be a valid URL")
    .regex(
      /^https:\/\/github\.com\/[^\/]+\/[^\/]+(?:\.git)?$/,
      "Must be a valid GitHub repository URL"
    ),
});

export const querySchema = z.object({
  sessionId: z.string().min(1, "Session ID is required"),
  query: z
    .string()
    .min(1, "Query cannot be empty")
    .max(1000, "Query must be less than 1000 characters"),
  k: z
    .number()
    .int("K must be an integer")
    .min(1, "K must be at least 1")
    .max(20, "K must be at most 20")
    .optional()
    .default(5),
});

export const processRepositorySchema = z.object({
  url: z
    .string()
    .url("Must be a valid URL")
    .regex(
      /^https:\/\/github\.com\/[^\/]+\/[^\/]+(?:\.git)?$/,
      "Must be a valid GitHub repository URL"
    ),
  sessionId: z.string().min(1, "Session ID is required"),
  branch: z.string().optional().default("main"),
});

export const validate = (schema: z.ZodSchema) => {
  return (req: Request, res: Response, next: NextFunction) => {
    try {
      const result = schema.parse(req.body);
      req.body = result;
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({
          status: "error",
          message: "Validation failed",
          errors: error.errors.map((err) => ({
            field: err.path.join("."),
            message: err.message,
          })),
        });
      }

      return res.status(400).json({
        status: "error",
        message: "Invalid request data",
      });
    }
  };
};
