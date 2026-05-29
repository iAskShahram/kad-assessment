import { createServer } from "node:http";
import { loadConfig } from "./config.js";
import { loadSeed } from "./seed.js";
import { logger } from "./logger.js";
import { createJobStore } from "./db/job-store.js";
import { createSocketServer, type Emitter } from "./realtime/socket.js";
import { createStateMachine } from "./jobs/state-machine.js";
import { createApp } from "./app.js";

const config = loadConfig();
const seed = loadSeed(config.SEED_PATH);
const store = createJobStore();

// Late-bound emitter breaks the wiring cycle: the state machine is built before
// the Socket.IO server exists, so it emits through this indirection.
let emitter: Emitter = () => {};

const stateMachine = createStateMachine({
  store,
  emit: (userId, payload) => emitter(userId, payload),
  runningSeconds: config.TRANSITION_TO_RUNNING_SECONDS,
  terminalSeconds: config.TRANSITION_TO_TERMINAL_SECONDS,
});

const app = createApp({
  usersByToken: seed.usersByToken,
  assetIds: seed.assetIds,
  store,
  stateMachine,
  corsOrigin: config.CORS_ORIGIN,
  enableRequestLog: true,
});

// Pass `app` as the request handler so Socket.IO can intercept `/socket.io/`
// and delegate every other request to Express.
const httpServer = createServer(app);
const socket = createSocketServer(httpServer, {
  corsOrigin: config.CORS_ORIGIN,
  usersByToken: seed.usersByToken,
});
emitter = socket.emit;

httpServer.listen(config.PORT, () => {
  logger.info({ port: config.PORT }, "server listening");
});
