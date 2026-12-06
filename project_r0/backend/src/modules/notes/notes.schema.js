import z from "zod";

export const getNoteSchema = z.object({
    task_id: z.coerce.number().min(1),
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

export const getNoteDetailsSchema = z.object({
    task_id: z.coerce.number().min(1)
}); 

export const addOrUpdateNote = z.object({
    id: z.number().int().positive().optional(),
    task_id: z.number(), 
    title: z.string().min(1).max(255), 
    content: z.string().min(1).max(10000)
})

export const deleteNote = z.object({
    id: z.coerce.number().min(1)
});