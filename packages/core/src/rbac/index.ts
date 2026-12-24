/**
 * Casbin RBAC 权限控制
 * 基于角色的访问控制 + 基于属性的访问控制 (ABAC)
 */

import type { Enforcer } from 'casbin';
import { newEnforcer } from 'casbin';
import * as path from 'path';
import { fileURLToPath } from 'url';

// Get directory using import.meta.url (works in ESM, which is what core uses)
// This file: packages/core/src/rbac/index.ts -> casbin files at packages/
const currentDir = path.dirname(fileURLToPath(import.meta.url));
const projectRoot = path.resolve(currentDir, '../../..');

const MODEL_PATH = process.env.CASBIN_MODEL_PATH || path.join(projectRoot, 'casbin_model.conf');
const POLICY_PATH = process.env.CASBIN_POLICY_PATH || path.join(projectRoot, 'casbin_policy.csv');

let enforcerInstance: Enforcer | null = null;

export async function getEnforcer(): Promise<Enforcer> {
  if (enforcerInstance) return enforcerInstance;
  enforcerInstance = await newEnforcer(MODEL_PATH, POLICY_PATH);
  return enforcerInstance;
}

export async function enforce(
  subject: string,
  object: string,
  action: string,
  ...extra: string[]
): Promise<boolean> {
  const e = await getEnforcer();
  return e.enforce(subject, object, action, ...extra);
}

export async function addPolicy(
  subject: string,
  object: string,
  action: string,
  ...extra: string[]
): Promise<boolean> {
  const e = await getEnforcer();
  const result = await e.addPolicy(subject, object, action, ...extra);
  await e.savePolicy();
  return result;
}

export async function removePolicy(
  subject: string,
  object: string,
  action: string,
  ...extra: string[]
): Promise<boolean> {
  const e = await getEnforcer();
  const result = await e.removePolicy(subject, object, action, ...extra);
  await e.savePolicy();
  return result;
}

export async function getRolesForUser(user: string): Promise<string[]> {
  const e = await getEnforcer();
  return e.getRolesForUser(user);
}

export async function addRoleForUser(user: string, role: string): Promise<boolean> {
  const e = await getEnforcer();
  const result = await e.addRoleForUser(user, role);
  await e.savePolicy();
  return result;
}

export async function deleteRoleForUser(user: string, role: string): Promise<boolean> {
  const e = await getEnforcer();
  const result = await e.deleteRoleForUser(user, role);
  await e.savePolicy();
  return result;
}

export async function getPermissionsForRole(role: string): Promise<string[][]> {
  const e = await getEnforcer();
  // In Casbin, roles are treated as subjects, so we use getPermissionsForUser
  return e.getFilteredPolicy(0, role);
}
