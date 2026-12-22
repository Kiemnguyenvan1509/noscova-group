import { getPayload } from "payload";
import config from "@payload-config";
import { seedLegal } from "./legal";

const payload = await getPayload({ config });
const done = await seedLegal(payload, Boolean(process.env.SEED_FORCE));
payload.logger.info(done ? "Legal pages seeded." : "Legal pages already have content — skipping (SEED_FORCE=1 to overwrite).");
process.exit(0);
