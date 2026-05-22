"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.RoomsService = void 0;
const common_1 = require("@nestjs/common");
const crypto_1 = require("crypto");
const room_constants_1 = require("./room.constants");
let RoomsService = class RoomsService {
    constructor() {
        this.rooms = new Map();
    }
    createRoom(hostSocketId) {
        this.removeExpiredRooms();
        const now = Date.now();
        const room = {
            roomId: this.makeToken(4),
            hostKey: this.makeToken(16),
            hostSocketId,
            guests: new Set(),
            state: this.cloneState(room_constants_1.defaultState),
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
    resumeHost(roomId, hostKey, hostSocketId) {
        const room = this.rooms.get(roomId);
        if (!room || room.hostKey !== hostKey) {
            return { ok: false, message: 'Host 권한을 복구할 수 없습니다.' };
        }
        room.hostSocketId = hostSocketId;
        room.updatedAt = Date.now();
        return {
            ok: true,
            role: 'host',
            room: this.getPublicRoom(room),
        };
    }
    joinRoom(roomId, guestSocketId) {
        const room = this.rooms.get(roomId);
        if (!room) {
            return { ok: false, message: '존재하지 않거나 만료된 방입니다.' };
        }
        if (room.guests.size >= room_constants_1.MAX_GUESTS) {
            return { ok: false, message: 'Guest 정원이 가득 찼습니다.' };
        }
        room.guests.add(guestSocketId);
        room.updatedAt = Date.now();
        return {
            ok: true,
            role: 'guest',
            room: this.getPublicRoom(room),
        };
    }
    updateHostState(roomId, hostSocketId, state) {
        const room = this.rooms.get(roomId);
        if (!room || room.hostSocketId !== hostSocketId) {
            return { ok: false, message: 'Host만 화면을 변경할 수 있습니다.' };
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
        return { ok: true, room };
    }
    disconnect(socketId) {
        const changedRooms = [];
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
    getRoom(roomId) {
        return this.rooms.get(roomId) || null;
    }
    getPublicRoom(room) {
        return {
            roomId: room.roomId,
            guestCount: room.guests.size,
            maxGuests: room_constants_1.MAX_GUESTS,
            state: room.state,
        };
    }
    removeExpiredRooms() {
        const now = Date.now();
        this.rooms.forEach((room, roomId) => {
            if (now - room.updatedAt > room_constants_1.ROOM_TTL_MS) {
                this.rooms.delete(roomId);
            }
        });
    }
    makeToken(bytes) {
        return (0, crypto_1.randomBytes)(bytes).toString('hex');
    }
    cloneState(state) {
        return JSON.parse(JSON.stringify(state));
    }
};
exports.RoomsService = RoomsService;
exports.RoomsService = RoomsService = __decorate([
    (0, common_1.Injectable)()
], RoomsService);
