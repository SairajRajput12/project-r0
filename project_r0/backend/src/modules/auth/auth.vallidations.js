import { z } from "zod";

export const createUserSchema = z.object({
    email: z.string().min(1).max(200), 
    name: z.string().min(1).max(500), 
    password: z.string().min(5)
}).strict(); 

