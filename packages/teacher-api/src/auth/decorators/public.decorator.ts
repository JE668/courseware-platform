import { SetMetadata } from '@nestjs/common';

export const IS_PUBLIC_KEY = 'isPublic';

/**
 * 标记一个接口无需 JWT 鉴权（匿名可访问）。
 * 用于学生端入房：学生没有账号，不能要求 Bearer token。
 */
export const Public = () => SetMetadata(IS_PUBLIC_KEY, true);
