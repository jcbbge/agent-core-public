import { execFileSync } from 'node:child_process';
import { copyFile, mkdir, rm, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const gateway = 'primitives/mcp/skill-gateway';
const repo = fileURLToPath(new URL('../', import.meta.url));
const prefix = { skills: '', commands: 'command-', tools: 'tool-', mcp: 'mcp-' };

// The deployed app reader accepts UTF-8. The pinned gateway supplies binary files.
export async function exportApp(index, revision, destination, framework) {
  if (!/^\d+\.\d+\.\d+(?:-[a-zA-Z0-9.-]+)?$/.test(framework)) throw Error('Expected an exact apps framework version');
  let count = 0;
  let size = 0;
  const paths = new Set();
  async function put(path, content) {
    if (paths.has(path)) throw Error(`Duplicate app file: ${path}`);
    paths.add(path);
    size += Buffer.byteLength(content);
    if (++count > 4096 || size > 16 * 1024 * 1024) throw Error('App source exceeds Executor limits');
    const target = join(destination, path);
    await mkdir(dirname(target), { recursive: true });
    await writeFile(target, content, { flag: 'wx' });
  }
  await put('package.json', JSON.stringify({ name: 'agent-core', private: true, dependencies: { apps: framework } }, null, 2));
  await put('index.ts', `import { defineApp } from "apps";\n\nexport default defineApp({}, {});\n`);
  for (const { kind, id, entry, summary, files } of index.values()) {
    const name = prefix[kind] + id;
    if (name.length > 64) throw Error(`Skill name too long: ${name}`);
    const directory = `skills/${name}`;
    const description = Array.from(summary).slice(0, 1024).join('');
    const original = files.get(entry).bytes.toString('utf8');
    const body = original.replace(/^---\r?\n[\s\S]*?\r?\n---\r?\n/, '');
    const fields = original.slice(0, original.length - body.length).match(/^(?:license|metadata|compatibility|allowed-tools):.*(?:\r?\n[ \t]+.*)*/gm) ?? [];
    const header = ['---', `name: ${name}`, `description: ${JSON.stringify(description)}`, ...fields, '---', ''].join('\n');
    const binaries = [];
    for (const file of files.values()) {
      if (file.name === entry) continue;
      if (file.encoding === 'base64') {
        binaries.push({ file: file.name, sha256: file.sha256 });
      } else {
        await put(`${directory}/${file.name}`, file.bytes);
      }
    }
    let instructions = header + body;
    if (binaries.length) {
      instructions += '\n\nFor binary assets, use Executor readPrimitive with the arguments in binary-assets.json and the exact file name.\n';
      await put(`${directory}/binary-assets.json`, JSON.stringify({ kind, id, revision, binaries }, null, 2));
    }
    await put(`${directory}/SKILL.md`, instructions);
  }
  return { skills: index.size, count, size };
}

export async function stage(revision, destination, framework) {
  if (!/^[a-f0-9]{40}$/.test(revision)) throw Error('Supply a full Git commit and a new destination directory');
  await mkdir(destination, { mode: 0o700 });
  try {
    const release = join(destination, 'gateway');
    const snapshot = join(release, 'snapshot');
    await mkdir(snapshot, { recursive: true });
    const archive = execFileSync('git', ['archive', revision, 'primitives'], { cwd: repo, maxBuffer: 64 * 1024 * 1024 });
    execFileSync('tar', ['-xf', '-', '-C', snapshot], { input: archive });
    await writeFile(join(snapshot, 'REVISION'), revision + '\n');
    for (const file of ['gateway.mjs', 'catalog.mjs', 'openapi.json']) {
      await copyFile(join(snapshot, gateway, file), join(release, file));
    }
    const { indexPrimitives } = await import(pathToFileURL(join(release, 'catalog.mjs')));
    const index = await indexPrimitives(pathToFileURL(snapshot + '/'));
    const app = framework && await exportApp(index, revision, join(destination, 'app'), framework);
    return { revision, primitives: index.size, app };
  } catch (error) {
    await rm(destination, { recursive: true, force: true });
    throw error;
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [, , revision, output, framework] = process.argv;
  if (!output) throw Error('Usage: node scripts/stage-executor.mjs COMMIT NEW_DIRECTORY [APPS_VERSION]');
  console.log(await stage(revision, resolve(output), framework));
}
