import z from "zod";

export const getActivitiesByLog = z.object({
    page: z.coerce.number().int().min(1).optional().default(1),
    limit: z.coerce.number().int().min(1).max(100).optional().default(20),
    fromDate: z.coerce.date().optional(),
    toDate: z.coerce.date().optional(),
    activity_type: z.coerce.string().optional()
}).refine((data) => {
    if (!data.fromDate || !data.toDate) return true;
    return data.fromDate.getTime() <= data.toDate.getTime();
}, {
    message: 'fromDate must be before or equal to toDate',
    path: ['toDate']
});
