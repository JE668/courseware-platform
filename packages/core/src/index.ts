/**
 * @courseware/core - 核心共享库
 * 类型定义、认证、权限、反爬、验证、仿真内核
 */

// 类型定义
export * from '@courseware/core/types';

// 认证授权
export * from '@courseware/core/auth';

// 权限控制
export * from '@courseware/core/rbac';

// 反爬虫
export * from '@courseware/core/anti-scrape';

// 仿真内核实现
export * from '@courseware/core/sim-core';

// 版本信息
export const VERSION = '1.0.0';
export const PLATFORM_NAME = 'courseware-platform';

export * from './zod';

// Zod Schema 验证 - 单独从 @courseware/core/zod 导入