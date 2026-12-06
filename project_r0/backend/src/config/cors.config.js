const allowedOrigins = [
    "http://localhost:4200",
    "http://localhost:5173"
];

export const corsOptions = {
    origin: (origin, callback) => {
        if (!origin) {
            return callback(null, true);
        }

        if (allowedOrigins.includes(origin)) {
            return callback(null, true);
        }

        return callback(new Error("CORS origin not allowed"));
    },

    credentials: true, 

    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],

    allowedHeaders: [
        "Authorization",
        "Content-Type",
        "X-Request-ID"
    ]
};