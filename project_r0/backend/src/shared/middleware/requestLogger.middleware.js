import crypto from "node:crypto";
import pinoHttp from "pino-http";
import logger from "../utils/logger.js";

const requestLogger = pinoHttp({
  logger,

  genReqId: (req) => {
    return req.headers["x-request-id"] || crypto.randomUUID();
  },
  redact: {
      paths: [
          "req.headers.authorization",
          "req.headers.cookie"
      ],
      censor: "[REDACTED]"
  },
  customLogLevel: (req, res, error) => {
    if (error || res.statusCode >= 500) return "error";
    if (res.statusCode >= 400) return "info"; // not warn
    return "info";
  },
  customProps: (req) => {
    return {
        body: {
        userId: req.body?.userId,
        task_id: req.body?.task_id
        }
    };
 },
 autoLogging: {
  ignore: (req) => req.url === "/health"
 },
  serializers: {
    req(req) {
      return {
        id: req.id,
        method: req.method,
        url: req.url,
      };
    },
    res(res) {
      return {
        statusCode: res.statusCode
      };
    }
  }
});

export default requestLogger;