/**
 * Global request logger middleware.
 * Logs [METHOD] [PATH] [STATUS] [RESPONSE-TIME ms] on response finish.
 */
function requestLogger(req, res, next) {
  const startNs = process.hrtime.bigint();

  res.on('finish', () => {
    const elapsedMs = Number(process.hrtime.bigint() - startNs) / 1e6;
    const formattedMs = elapsedMs.toFixed(2);
    console.log(`[${req.method}] [${req.originalUrl}] [${res.statusCode}] [${formattedMs} ms]`);
  });

  next();
}

module.exports = requestLogger;
