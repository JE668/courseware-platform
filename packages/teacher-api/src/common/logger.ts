import { Injectable, Scope, type LoggerService } from '@nestjs/common';
import { v4 as uuidv4 } from 'uuid';

export interface LogContext {
  requestId?: string;
  userId?: string;
  roomId?: string;
  action?: string;
  duration?: number;
  [key: string]: any;
}

@Injectable({ scope: Scope.TRANSIENT })
export class StructuredLogger implements LoggerService {
  private context: string;
  private requestId: string;

  setContext(context: string) {
    this.context = context;
  }

  setRequestId(requestId: string) {
    this.requestId = requestId;
  }

  private formatMessage(level: string, message: string, context?: LogContext): string {
    const logEntry = {
      timestamp: new Date().toISOString(),
      level,
      context: this.context,
      requestId: this.requestId || context?.requestId || uuidv4(),
      message,
      ...context,
    };
    return JSON.stringify(logEntry);
  }

  log(message: string, context?: LogContext) {
    console.log(this.formatMessage('info', message, context));
  }

  error(message: string, trace?: string, context?: LogContext) {
    console.error(this.formatMessage('error', message, { ...context, trace }));
  }

  warn(message: string, context?: LogContext) {
    console.warn(this.formatMessage('warn', message, context));
  }

  debug(message: string, context?: LogContext) {
    if (process.env.NODE_ENV !== 'production') {
      console.debug(this.formatMessage('debug', message, context));
    }
  }

  verbose(message: string, context?: LogContext) {
    if (process.env.LOG_LEVEL === 'verbose') {
      console.log(this.formatMessage('verbose', message, context));
    }
  }

  // Performance logging
  perf(operation: string, duration: number, context?: LogContext) {
    this.log(`Performance: ${operation} took ${duration}ms`, {
      ...context,
      action: 'performance',
      duration,
      operation,
    });
  }

  // WebSocket event logging
  wsEvent(event: string, context?: LogContext) {
    this.log(`WebSocket: ${event}`, {
      ...context,
      action: 'websocket',
      wsEvent: event,
    });
  }

  // Sync message logging
  syncMessage(type: string, roomId: string, userId: string, payloadSize: number) {
    this.log(`Sync message: ${type}`, {
      action: 'sync',
      syncType: type,
      roomId,
      userId,
      payloadSize,
    });
  }
}

// Global logger instance for non-injectable contexts
export const globalLogger = new StructuredLogger();
globalLogger.setContext('Global');
