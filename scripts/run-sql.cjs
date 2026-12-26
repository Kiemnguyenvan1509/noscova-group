/* eslint-disable @typescript-eslint/no-require-imports -- plain Node script, runs without a build */
// Runs one SQL file against DATABASE_URI. On the VPS, from the project folder:
//   docker run --rm --network host --env-file .env -v "$PWD/scripts:/scripts:ro" noscova-web:latest node /scripts/run-sql.cjs /scripts/sql/<file>.sql
const fs = require("node:fs");
const { Client } = require("/app/node_modules/pg");

(async () => {
  const client = new Client({ connectionString: process.env.DATABASE_URI });
  await client.connect();
  const tables = async () => (await client.query("select tablename from pg_tables where schemaname = 'noscova'")).rows.map((r) => r.tablename);
  const before = await tables();
  await client.query(fs.readFileSync(process.argv[2], "utf8")); // the file wraps itself in BEGIN … COMMIT
  const after = await tables();
  console.log(`SQL=OK before=${before.length} after=${after.length} new=${after.filter((t) => !before.includes(t)).join(",")}`);
  await client.end();
})().catch((e) => { console.error(`SQL=FAILED ${e.message}`); process.exit(1); });
