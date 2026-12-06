import { z } from "zod";

export const createUserSchema = z.object({
    email: z.string().min(1).max(200), 
    name: z.string().min(1).max(500), 
    password: z.string().min(5)
}).strict(); 

export const updateMetadataSchema = z.object({
  field: z.string().min(1).max(100).regex(
    /^[A-Za-z_][A-Za-z0-9_-]*$/,
    'Invalid metadata field name'
  ),
  value: z.union([
    z.string(),
    z.number(),
    z.boolean(),
    z.null(),
    z.array(z.any()),
    z.record(z.string(), z.any())
  ])
}).strict();