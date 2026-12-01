// `npm run dev`: preview server with the timeline scrubber.
import { serve } from "./serve.mjs";

const port = Number(process.env.PORT || 5176);
await serve(port);
for (const v of ["chutes", "fixe", "roulant"]) console.log(`${v.padEnd(8)} : http://localhost:${port}/src/index.html?video=${v}`);
console.log("Espace = lecture/pause · curseur = navigation · &t=12.5 pour ouvrir à un instant · &lang=en pour une autre langue");
