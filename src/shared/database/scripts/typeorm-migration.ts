#!/usr/bin/env ts-node
import { execSync } from 'child_process';
import { config } from 'dotenv';
import { existsSync, readdirSync } from 'fs';
import { join } from 'path';
import 'tsconfig-paths/register';

config({ path: process.env.NODE_ENV === 'test' ? '.env.test' : '.env', quiet: true });
const args = process.argv.slice(2);
const command = args[0];
const name = args[1]; // Migration name if needed

// Detect if we're in development or production environment
const isProduction = process.env.NODE_ENV === 'production' || !existsSync('src');
const migrationsPath = isProduction ? 'dist/shared/database/migrations' : 'src/shared/database/migrations';
const dataSourcePath = isProduction
  ? 'dist/shared/database/datasource/data-source'
  : 'src/shared/database/datasource/data-source';
const entitiesPath = isProduction ? 'dist/shared/database/entities' : 'src/shared/database/entities';

if (!command) {
  console.error('Please provide a command: create | generate | run | revert | show');
  process.exit(1);
}

// Pre-check for entities if generating a migration
if (command === 'generate') {
  let entityFiles: string[] = [];
  try {
    entityFiles = readdirSync(join(process.cwd(), entitiesPath)).filter((f) => f.endsWith('.ts') || f.endsWith('.js'));
  } catch {
    console.error(`⚠️  Entities folder not found: ${entitiesPath}`);
    process.exit(1);
  }

  if (entityFiles.length === 0 || (entityFiles.length === 1 && entityFiles[0] === 'base.entity.ts')) {
    console.error(`⚠️  No entity files found in ${entitiesPath}. Migration generation will fail.`);
    process.exit(1);
  }
}

// Use different command prefix based on environment
const prefixCliCmd = isProduction
  ? 'node ./node_modules/typeorm/cli.js'
  : 'npx ts-node -P ./tsconfig.json -r tsconfig-paths/register ./node_modules/typeorm/cli.js';

let cliCmd = '';

switch (command) {
  case 'create':
    if (!name) {
      console.error("Migration name required for 'create'");
      process.exit(1);
    }
    cliCmd = `${prefixCliCmd} migration:create ${migrationsPath}/${name}`;
    break;

  case 'generate':
    if (!name) {
      console.error("Migration name required for 'generate'");
      process.exit(1);
    }
    cliCmd = `${prefixCliCmd} -d ${dataSourcePath} migration:generate ${migrationsPath}/${name}`;
    break;

  case 'run':
    cliCmd = `${prefixCliCmd} -d ${dataSourcePath} migration:run`;
    break;

  case 'revert':
    cliCmd = `${prefixCliCmd} -d ${dataSourcePath} migration:revert`;
    break;

  case 'show':
    cliCmd = `${prefixCliCmd} -d ${dataSourcePath} migration:show`;
    break;

  default:
    console.error('Unknown command. Use: create | generate | run | revert');
    process.exit(1);
}

try {
  console.log(`Executing: ${cliCmd}`);
  execSync(cliCmd, { stdio: 'inherit' });
} catch (err: unknown) {
  console.error('Failed to execute TypeORM command:', (err as Error).message || err);
  process.exit(1);
}
