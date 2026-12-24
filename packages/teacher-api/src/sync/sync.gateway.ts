import type { SyncMessage } from '@courseware/core/types';
import { Inject } from '@nestjs/common';
import type { JwtService } from '@nestjs/jwt';
import {
  ConnectedSocket,
  MessageBody,
  SubscribeMessage,
  WebSocketGateway,
  WebSocketServer,
  type OnGatewayConnection,
  type OnGatewayDisconnect,
} from '@nestjs/websockets';
import type { PrismaClient } from '@prisma/client';
import type { Server, Socket } from 'socket.io';

interface AuthenticatedSocket extends Socket {
  userId?: string;
  userRole?: 'teacher' | 'student';
  roomId?: string;
}

@WebSocketGateway({
  cors: {
    origin: process.env.CORS_ORIGIN || '*',
    credentials: true,
  },
  namespace: '/ws',
})
export class SyncGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private roomSockets = new Map<string, Set<string>>(); // roomId -> Set<socketId>
  private userSockets = new Map<string, string>(); // userId -> socketId

  constructor(
    @Inject('PRISMA_CLIENT') private prisma: PrismaClient,
    private jwtService: JwtService
  ) {}

  async handleConnection(client: AuthenticatedSocket) {
    try {
      const token =
        client.handshake.auth?.token ||
        client.handshake.headers?.authorization?.replace('Bearer ', '');
      if (!token) {
        client.disconnect();
        return;
      }

      const payload = this.jwtService.verify(token);
      client.userId = payload.sub;
      client.userRole = payload.role || 'teacher';
      this.userSockets.set(payload.sub, client.id);

      console.log(
        `[SyncGateway] Client connected: ${client.id}, user: ${payload.sub}, role: ${client.userRole}`
      );
    } catch (error) {
      console.error('[SyncGateway] Auth error:', error);
      client.disconnect();
    }
  }

  handleDisconnect(client: AuthenticatedSocket) {
    if (client.roomId) {
      this.leaveRoomInternal(client, client.roomId);
    }
    if (client.userId) {
      this.userSockets.delete(client.userId);
    }
    console.log(`[SyncGateway] Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('join-room')
  async handleJoinRoom(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { roomId: string; role: 'teacher' | 'student'; userId: string }
  ) {
    const { roomId, role, userId } = data;

    // Verify room exists and user has access
    const room = await this.prisma.room.findUnique({ where: { id: roomId } });
    if (!room) {
      client.emit('error', { message: 'Room not found', code: 'ROOM_NOT_FOUND' });
      return { success: false, error: 'Room not found' };
    }

    if (role === 'teacher' && room.teacherId !== userId) {
      client.emit('error', {
        message: 'Not authorized as teacher for this room',
        code: 'UNAUTHORIZED',
      });
      return { success: false, error: 'Unauthorized' };
    }

    // Leave previous room if any
    if (client.roomId && client.roomId !== roomId) {
      this.leaveRoomInternal(client, client.roomId);
    }

    // Join room
    client.join(roomId);
    client.roomId = roomId;
    client.userRole = role;

    if (!this.roomSockets.has(roomId)) {
      this.roomSockets.set(roomId, new Set());
    }
    this.roomSockets.get(roomId)!.add(client.id);

    // Notify others in room
    client.to(roomId).emit('user-joined', {
      userId,
      role,
      socketId: client.id,
    });

    // Send current room state to joining user
    const roomState = await this.getRoomState(roomId);
    client.emit('room-state', roomState);

    console.log(`[SyncGateway] User ${userId} (${role}) joined room ${roomId}`);

    return { success: true, roomState };
  }

  @SubscribeMessage('leave-room')
  handleLeaveRoom(@ConnectedSocket() client: AuthenticatedSocket) {
    if (client.roomId) {
      this.leaveRoomInternal(client, client.roomId);
    }
    return { success: true };
  }

  @SubscribeMessage('sync-message')
  handleSyncMessage(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() message: SyncMessage
  ) {
    if (!client.roomId || !client.userId) {
      return { success: false, error: 'Not in a room' };
    }

    // Add sender info
    const enrichedMessage: SyncMessage = {
      ...message,
      senderId: client.userId,
      roomId: client.roomId,
      timestamp: message.timestamp || Date.now(),
    };

    // Broadcast to others in room (excluding sender)
    client.to(client.roomId).emit('sync-message', enrichedMessage);

    // Persist critical messages (params, camera, annotations)
    this.persistMessage(client.roomId, enrichedMessage);

    return { success: true };
  }

  @SubscribeMessage('webrtc-offer')
  handleWebRTCOffer(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { targetId: string; offer: RTCSessionDescriptionInit }
  ) {
    if (!client.roomId || !client.userId) return { success: false };

    const targetSocketId = this.userSockets.get(data.targetId);
    if (targetSocketId) {
      this.server.to(targetSocketId).emit('webrtc-offer', {
        fromId: client.userId,
        offer: data.offer,
      });
    }
    return { success: true };
  }

  @SubscribeMessage('webrtc-answer')
  handleWebRTCAnswer(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { targetId: string; answer: RTCSessionDescriptionInit }
  ) {
    if (!client.roomId || !client.userId) return { success: false };

    const targetSocketId = this.userSockets.get(data.targetId);
    if (targetSocketId) {
      this.server.to(targetSocketId).emit('webrtc-answer', {
        fromId: client.userId,
        answer: data.answer,
      });
    }
    return { success: true };
  }

  @SubscribeMessage('webrtc-ice-candidate')
  handleWebRTCIceCandidate(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { targetId: string; candidate: RTCIceCandidateInit }
  ) {
    if (!client.roomId || !client.userId) return { success: false };

    const targetSocketId = this.userSockets.get(data.targetId);
    if (targetSocketId) {
      this.server.to(targetSocketId).emit('webrtc-ice-candidate', {
        fromId: client.userId,
        candidate: data.candidate,
      });
    }
    return { success: true };
  }

  @SubscribeMessage('request-sync')
  async handleRequestSync(
    @ConnectedSocket() client: AuthenticatedSocket,
    @MessageBody() data: { roomId: string }
  ) {
    if (!client.roomId || client.roomId !== data.roomId) {
      return { success: false, error: 'Not in this room' };
    }

    const roomState = await this.getRoomState(data.roomId);
    client.emit('room-state', roomState);
    return { success: true };
  }

  private leaveRoomInternal(client: AuthenticatedSocket, roomId: string) {
    client.leave(roomId);
    const roomSet = this.roomSockets.get(roomId);
    if (roomSet) {
      roomSet.delete(client.id);
      if (roomSet.size === 0) {
        this.roomSockets.delete(roomId);
      }
    }
    client.to(roomId).emit('user-left', {
      userId: client.userId,
      role: client.userRole,
      socketId: client.id,
    });
    client.roomId = undefined;
    client.userRole = undefined;
  }

  private async getRoomState(roomId: string) {
    const room = await this.prisma.room.findUnique({
      where: { id: roomId },
      include: { courseware: true },
    });
    if (!room) return null;

    return {
      id: room.id,
      coursewareId: room.coursewareId,
      currentParams: room.currentParams,
      cameraState: room.cameraState,
      annotations: room.annotations,
      status: room.status,
      // mode field doesn't exist in Prisma model yet, default to 'follow'
      mode: 'follow',
    };
  }

  private async persistMessage(roomId: string, message: SyncMessage) {
    try {
      const room = await this.prisma.room.findUnique({ where: { id: roomId } });
      if (!room) return;

      const updates: any = {};

      if (message.type === 'params') {
        updates.currentParams = (message.payload as any).params;
      } else if (message.type === 'camera') {
        updates.cameraState = (message.payload as any).camera;
      } else if (message.type === 'annotation') {
        const annotation = (message.payload as any).annotation;
        updates.annotations = [...(room.annotations as any[]), annotation];
      }

      if (Object.keys(updates).length > 0) {
        await this.prisma.room.update({ where: { id: roomId }, data: updates });
      }
    } catch (error) {
      console.error('[SyncGateway] Persist message error:', error);
    }
  }

  // Public method for HTTP controllers to broadcast
  broadcastToRoom(roomId: string, event: string, data: any) {
    this.server.to(roomId).emit(event, data);
  }

  getRoomParticipants(roomId: string): string[] {
    return Array.from(this.roomSockets.get(roomId) || []);
  }
}
