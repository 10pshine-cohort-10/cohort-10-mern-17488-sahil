import crypto from 'node:crypto';
import pinoHttp from 'pino-http';
import logger from '../utils/logger.js';

const requestLogger = pinoHttp({
  logger,
  genReqId: (req, res) => {
    const requestId = crypto.randomUUID();
    res.setHeader('X-Request-Id', requestId);
    return requestId;
  },
  serializers: {
    req: (req) => ({
      id: req.id,
      method: req.method,
      path: req.url ? req.url.split('?')[0] : '',
    }),
    res: (res) => ({
      statusCode: res.statusCode,
    }),
  },
});

export default requestLogger;
