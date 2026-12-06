import z from "zod";

const dueDateSchema = z.string().refine((value) => {
    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        const date = new Date(`${value}T00:00:00.000Z`);
        return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
    }

    return !Number.isNaN(new Date(value).getTime());
}, 'Invalid due date').transform((value) => {
    if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return `${value}T00:00:00.000Z`;
    }
    return new Date(value).toISOString();
});

export const addOrUpdateTask = z.object({
    task_id: z.coerce.number().optional(),
    status: z.string().min(1),
    duedate: dueDateSchema.optional(),
    title: z.string().min(1).max(255),
    actual_minutes: z.coerce.number().optional(),
    description: z.string().max(10000).optional(),
    priority: z.number().optional(),
    estimated_minutes: z.coerce.number().optional(),
    notes: z.object({
        create: z.array(z.object({
            title: z.string().min(1).max(255),
            content: z.string().min(1).max(10000)
        })).optional(),
        update: z.array(z.object({
            note_id: z.coerce.number().min(1),
            title: z.string().min(1).max(255).optional(),
            content: z.string().min(1).max(10000).optional()
        })).optional(),
        delete: z.array(z.coerce.number().min(1)).optional()
    }).optional()
}).superRefine((data, ctx) => {
    if (!data.task_id && !data.duedate) {
        ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: 'duedate is required when creating a task',
            path: ['duedate']
        });
    }
});

export const getTaskSchema = z.object({
    id: z.coerce.number().min(1)
});

export const getTasksSchema = z.object({
    page: z.coerce.number().int().min(1).default(1),
    limit: z.coerce.number().int().min(1).max(100).default(20),
    fromDate: z.coerce.date().optional(),
    toDate: z.coerce.date().optional()
}).refine((data) => {
    if (!data.fromDate || !data.toDate) return true;
    return data.fromDate.getTime() <= data.toDate.getTime();
}, {
    message: 'fromDate must be before or equal to toDate',
    path: ['toDate']
});

export const deleteTask = z.object({
    id: z.coerce.number().min(1)
});

export default {
    addOrUpdateTask,
    getTaskSchema,
    getTasksSchema,
    deleteTask
}
