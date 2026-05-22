"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ShareGateway = void 0;
const websockets_1 = require("@nestjs/websockets");
const socket_io_1 = require("socket.io");
const rooms_service_1 = require("../rooms/rooms.service");
let ShareGateway = class ShareGateway {
    constructor(roomsService) {
        this.roomsService = roomsService;
    }
    createRoom(socket) {
        const response = this.roomsService.createRoom(socket.id);
        if (response.ok) {
            socket.join(response.room.roomId);
        }
        return response;
    }
    resumeHost(body, socket) {
        const response = this.roomsService.resumeHost(body.roomId, body.hostKey, socket.id);
        if (response.ok) {
            socket.join(response.room.roomId);
        }
        return response;
    }
    joinRoom(body, socket) {
        const response = this.roomsService.joinRoom(body.roomId, socket.id);
        if (response.ok) {
            socket.join(response.room.roomId);
            this.broadcastMeta(this.roomsService.getRoom(response.room.roomId));
        }
        return response;
    }
    updateHostState(body, socket) {
        const response = this.roomsService.updateHostState(body.roomId, socket.id, body.state);
        const updatedRoom = response.room;
        if (!response.ok || !updatedRoom) {
            return response;
        }
        socket.to(updatedRoom.roomId).emit('viewer-state', updatedRoom.state);
        return { ok: true };
    }
    handleDisconnect(socket) {
        const changedRooms = this.roomsService.disconnect(socket.id);
        changedRooms.forEach((room) => this.broadcastMeta(room));
    }
    broadcastMeta(room) {
        if (!room) {
            return;
        }
        this.server.to(room.roomId).emit('room-meta', {
            guestCount: room.guests.size,
            maxGuests: this.roomsService.getPublicRoom(room).maxGuests,
        });
    }
};
exports.ShareGateway = ShareGateway;
__decorate([
    (0, websockets_1.WebSocketServer)(),
    __metadata("design:type", socket_io_1.Server)
], ShareGateway.prototype, "server", void 0);
__decorate([
    (0, websockets_1.SubscribeMessage)('create-room'),
    __param(0, (0, websockets_1.ConnectedSocket)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [socket_io_1.Socket]),
    __metadata("design:returntype", void 0)
], ShareGateway.prototype, "createRoom", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('resume-host'),
    __param(0, (0, websockets_1.MessageBody)()),
    __param(1, (0, websockets_1.ConnectedSocket)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, socket_io_1.Socket]),
    __metadata("design:returntype", void 0)
], ShareGateway.prototype, "resumeHost", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('join-room'),
    __param(0, (0, websockets_1.MessageBody)()),
    __param(1, (0, websockets_1.ConnectedSocket)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, socket_io_1.Socket]),
    __metadata("design:returntype", void 0)
], ShareGateway.prototype, "joinRoom", null);
__decorate([
    (0, websockets_1.SubscribeMessage)('host-state'),
    __param(0, (0, websockets_1.MessageBody)()),
    __param(1, (0, websockets_1.ConnectedSocket)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, socket_io_1.Socket]),
    __metadata("design:returntype", void 0)
], ShareGateway.prototype, "updateHostState", null);
exports.ShareGateway = ShareGateway = __decorate([
    (0, websockets_1.WebSocketGateway)({
        cors: {
            origin: true,
            credentials: true,
        },
    }),
    __metadata("design:paramtypes", [rooms_service_1.RoomsService])
], ShareGateway);
