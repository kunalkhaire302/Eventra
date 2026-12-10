import { env } from "cloudflare:workers";
import { httpServerHandler } from "cloudflare:node";
import { createApp, type AppBindings } from "./app.js";

const app = createApp(() => env as unknown as AppBindings);
app.listen(3000);

export default httpServerHandler({ port: 3000 });
