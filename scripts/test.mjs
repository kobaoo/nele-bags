// VS Code на Windows открывает терминал с «c:\» вместо «C:\», и Vitest грузится
// дважды под разными путями. Запускаем его из папки с каноничным именем.
import { spawnSync } from "node:child_process";
import { realpathSync } from "node:fs";
import { join } from "node:path";

const cwd = realpathSync.native(process.cwd());
const bin = join(cwd, "node_modules", "vitest", "vitest.mjs");
const { status } = spawnSync(
  process.execPath,
  [bin, "run", ...process.argv.slice(2)],
  { cwd, stdio: "inherit" },
);
process.exit(status ?? 1);
