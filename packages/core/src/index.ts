/**
 * @courseware/core - 核心共享库（浏览器兼容版）
 * 仅导出浏览器兼容的模块：types, sim-core
 * 服务端专用模块请使用子路径导入：@courseware/core/auth, @courseware/core/rbac, @courseware/core/anti-scrape, @courseware/core/zod
 */

// 类型定义（浏览器兼容）
export * from '@courseware/core/types';

// 仿真内核实现（浏览器兼容）
export * from './sim-core';

// 版本信息
export const VERSION = '1.0.0';
export const PLATFORM_NAME = 'courseware-platform';
