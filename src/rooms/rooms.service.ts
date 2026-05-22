import {Injectable} from '@nestjs/common';
import {randomBytes} from 'crypto';
import {defaultState, MAX_GUESTS, ROOM_TTL_MS} from './room.constants';
import {PublicRoom, Room, RoomState, SocketResponse} from './room.types';

@Injectable()
export class RoomsService {
    private readonly rooms = new Map<string, Room>();

    createRoom(hostSocketId: string): SocketResponse {
        this.removeExpiredRooms();

        const now = Date.now();
        const room: Room = {
            roomId: this.makeToken(4),
            hostKey: this.makeToken(16),
            hostSocketId,
            guests: new Set(),
            state: this.cloneState(defaultState),
            createdAt: now,
            updatedAt: now,
        };

        this.rooms.set(room.roomId, room);

        return {
            ok: true,
            role: 'host',
            hostKey: room.hostKey,
            room: this.getPublicRoom(room),
        };
    }

    resumeHost(roomId: string, hostKey: string, hostSocketId: string): SocketResponse {
        const room = this.rooms.get(roomId);

        if (!room || room.hostKey !== hostKey) {
            return {ok: false, message: 'Host 권한을 복구할 수 없습니다.'};
        }

        room.hostSocketId = hostSocketId;
        room.updatedAt = Date.now();

        return {
            ok: true,
            role: 'host',
            room: this.getPublicRoom(room),
        };
    }

    joinRoom(roomId: string, guestSocketId: string): SocketResponse {
        const room = this.rooms.get(roomId);

        if (!room) {
            return {ok: false, message: '존재하지 않거나 만료된 방입니다.'};
        }

        if (room.guests.size >= MAX_GUESTS) {
            return {ok: false, message: 'Guest 정원이 가득 찼습니다.'};
        }

        room.guests.add(guestSocketId);
        room.updatedAt = Date.now();

        return {
            ok: true,
            role: 'guest',
            room: this.getPublicRoom(room),
        };
    }

    updateHostState(roomId: string, hostSocketId: string, state: Partial<RoomState>) {
        const room = this.rooms.get(roomId);

        if (!room || room.hostSocketId !== hostSocketId) {
            return {ok: false, message: 'Host만 화면을 변경할 수 있습니다.'};
        }

        room.state = {
            ...room.state,
            ...state,
            audio: {
                ...room.state.audio,
                ...(state.audio || {}),
            },
        };
        room.updatedAt = Date.now();

        return {ok: true, room};
    }

    disconnect(socketId: string) {
        const changedRooms: Room[] = [];

        this.rooms.forEach((room) => {
            if (room.hostSocketId === socketId) {
                room.hostSocketId = null;
            }

            if (room.guests.delete(socketId)) {
                changedRooms.push(room);
            }
        });

        return changedRooms;
    }

    getRoom(roomId: string) {
        return this.rooms.get(roomId) || null;
    }

    getPublicRoom(room: Room): PublicRoom {
        return {
            roomId: room.roomId,
            guestCount: room.guests.size,
            maxGuests: MAX_GUESTS,
            state: room.state,
        };
    }

    private removeExpiredRooms() {
        const now = Date.now();

        this.rooms.forEach((room, roomId) => {
            if (now - room.updatedAt > ROOM_TTL_MS) {
                this.rooms.delete(roomId);
            }
        });
    }

    private makeToken(bytes: number) {
        return randomBytes(bytes).toString('hex');
    }

    private cloneState(state: RoomState): RoomState {
        return JSON.parse(JSON.stringify(state));
    }
}
