import z from "zod";

export const startFocusSession = z.object({
    taskId: z.coerce.number().int().min(1), 
    mode: z.coerce.string().optional().default("custom")
});

export const getSessionViaTaskId = z.object({
    taskId: z.coerce.number().int().min(1),
});

export const getSessionsByUserSchema = z.object({
    page: z.coerce.number().int().min(1).optional().default(1),
    limit: z.coerce.number().int().min(1).max(100).optional().default(20),
    fromDate: z.coerce.date().optional(),
    toDate: z.coerce.date().optional()
}).refine((data) => {
    if (!data.fromDate || !data.toDate) return true;
    return data.fromDate.getTime() <= data.toDate.getTime();
}, {
    message: 'fromDate must be before or equal to toDate',
    path: ['toDate']
});

export const getSessionsByTaskIdSchema = z.object({
    taskId: z.coerce.number().int().min(1),
    page: z.coerce.number().int().min(1).optional().default(1),
    limit: z.coerce.number().int().min(1).max(100).optional().default(20),
    fromDate: z.coerce.date().optional(),
    toDate: z.coerce.date().optional()
}).refine((data) => {
    if (!data.fromDate || !data.toDate) return true;
    return data.fromDate.getTime() <= data.toDate.getTime();
}, {
    message: 'fromDate must be before or equal to toDate',
    path: ['toDate']
});

