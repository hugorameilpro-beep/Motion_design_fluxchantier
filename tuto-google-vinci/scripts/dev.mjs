// `npm run dev`: preview server with the timeline scrubber.
import { serve } from "./serve.mjs";

const port = Number(process.env.PORT || 5177);
await serve(port);
console.log(`16:9     : http://localhost:${port}/src/index.html?format=horizontal`);
console.log(`Vertical : http://localhost:${port}/src/index.html?format=vertical`);
console.log("Espace = lecture/pause · curseur = navigation · &t=12.5 pour ouvrir à un instant");
