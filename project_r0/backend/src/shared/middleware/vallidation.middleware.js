export const validate = (schema, source = "body") => {
    return (req, res, next) => {
        const result = schema.safeParse(req[source]);

        if (!result.success) {
            return res.status(400).json({
                success: false,
                code: "VALIDATION_ERROR",
                errors: result.error.flatten()
            });
        }

        req.validated = req.validated || {};
        req.validated[source] = result.data;

        next();
    };
};