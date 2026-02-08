import { serve } from "bun";
import index from "./index.html";

import {connectDB} from "./server/db/index"
import { adminAuthRoutes } from "./server/routes/adminAuthRoutes";
import { adminCourseRoutes } from "./server/routes/adminCourseRoutes";

async function startServer() {
  await connectDB();

  const server = serve({
    port: 3000,
    routes: {
      "/*": index,
      ...adminAuthRoutes,
      ...adminCourseRoutes
    },
    development: process.env.NODE_ENV !== "production" && {
      hmr: true,
      console: true,
    },
  });

  console.log(`🚀 Server running at ${server.url}`);
}

startServer();
