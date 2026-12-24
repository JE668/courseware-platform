/**
 * 反爬虫/频率限制模块
 * 基于 rate-limiter-flexible
 */

import type { NextFunction, Request, Response } from 'express';
import type { RateLimiterRes } from 'rate-limiter-flexible';
import { RateLimiterMemory } from 'rate-limiter-flexible';

const ENABLED = process.env.ANTI_SCRAPE_ENABLED === 'true';
const MAX_REQUESTS = parseInt(process.env.ANTI_SCRAPE_MAX_REQUESTS || '100', 10);
const WINDOW_MS = parseInt(process.env.ANTI_SCRAPE_WINDOW_MS || '60000', 10);

// 通用API限流器
export const apiLimiter = new RateLimiterMemory({
  points: MAX_REQUESTS,
  duration: WINDOW_MS / 1000,
});

// 严格限流器（用于敏感接口：登录、注册、导出）
export const strictLimiter = new RateLimiterMemory({
  points: 10,
  duration: 60, // 1分钟10次
});

// WebSocket连接限流
export const wsConnectionLimiter = new RateLimiterMemory({
  points: 5,
  duration: 60, // 1分钟5个新连接
});

// 离线包导出限流（重操作）
export const exportLimiter = new RateLimiterMemory({
  points: 3,
  duration: 3600, // 1小时3次
});

export interface RateLimitInfo {
  limited: boolean;
  remaining: number;
  resetTime: Date;
  total: number;
}

export async function consumeLimiter(
  limiter: RateLimiterMemory,
  key: string,
  points = 1
): Promise<RateLimitInfo> {
  if (!ENABLED) {
    return {
      limited: false,
      remaining: MAX_REQUESTS,
      resetTime: new Date(Date.now() + WINDOW_MS),
      total: MAX_REQUESTS,
    };
  }
  try {
    const res: RateLimiterRes = await limiter.consume(key, points);
    return {
      limited: false,
      remaining: res.remainingPoints,
      resetTime: new Date(Date.now() + res.msBeforeNext),
      total: MAX_REQUESTS,
    };
  } catch (rejRes) {
    const res = rejRes as RateLimiterRes;
    return {
      limited: true,
      remaining: 0,
      resetTime: new Date(Date.now() + res.msBeforeNext),
      total: MAX_REQUESTS,
    };
  }
}

export function createRateLimitMiddleware(
  limiter: RateLimiterMemory,
  keyGenerator?: (req: Request) => string
) {
  return async (req: Request, res: Response, next: NextFunction) => {
    if (!ENABLED) {
      return next();
    }
    const key = keyGenerator ? keyGenerator(req) : req.ip || 'anonymous';
    const result = await consumeLimiter(limiter, key);

    res.setHeader('X-RateLimit-Limit', result.total);
    res.setHeader('X-RateLimit-Remaining', result.remaining);
    res.setHeader('X-RateLimit-Reset', Math.ceil(result.resetTime.getTime() / 1000));

    if (result.limited) {
      res.setHeader('Retry-After', Math.ceil((result.resetTime.getTime() - Date.now()) / 1000));
      return res.status(429).json({
        error: 'Too Many Requests',
        message: '请求过于频繁，请稍后再试',
        retryAfter: Math.ceil((result.resetTime.getTime() - Date.now()) / 1000),
      });
    }
    next();
  };
}

// 预设中间件
export const apiRateLimit = createRateLimitMiddleware(apiLimiter);
export const strictRateLimit = createRateLimitMiddleware(strictLimiter);
export const exportRateLimit = createRateLimitMiddleware(exportLimiter);
export const wsRateLimit = createRateLimitMiddleware(
  wsConnectionLimiter,
  (req) => req.ip || 'anonymous'
);

// 重置限流（用于测试或管理员操作）
export async function resetLimiter(limiter: RateLimiterMemory, key: string): Promise<void> {
  await limiter.delete(key);
}

export async function resetAllLimiters(): Promise<void> {
  // RateLimiterMemory没有直接清空所有的方法，重新实例化
  // 实际生产建议使用Redis存储
}
