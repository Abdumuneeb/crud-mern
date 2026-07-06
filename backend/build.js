import fs from "fs/promises";
import path from "path";
import { spawn } from "child_process";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const srcDir = path.join(__dirname, "src");

const files = [];

const walk = async (dir) => {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      await walk(fullPath);
    } else if (entry.isFile() && fullPath.endsWith(".js")) {
      files.push(fullPath);
    }
  }
};

const runCheck = async (file) => {
  return new Promise((resolve, reject) => {
    const child = spawn(process.execPath, ["--check", file], {
      stdio: "inherit",
    });

    child.on("exit", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`Syntax check failed: ${file}`));
    });
  });
};

try {
  await walk(srcDir);
  if (files.length === 0) {
    console.log("No JavaScript files found under src/");
    process.exit(0);
  }

  for (const file of files) {
    console.log(`Checking ${file}`);
    await runCheck(file);
  }

  console.log("Build check passed.");
  process.exit(0);
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
