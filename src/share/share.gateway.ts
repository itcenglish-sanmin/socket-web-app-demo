import {
    ConnectedSocket,
    MessageBody,
    OnGatewayDisconnect,
    SubscribeMessage,
    WebSocketGateway,
    WebSocketServer,
} from '@nestjs/websockets';
import {Server, Socket} from 'socket.io';
import {RoomsService} from '../rooms/rooms.service';
import {Room, RoomState} from '../rooms/room.types';

@WebSocketGateway({
    cors: {
        origin: true,
        credentials: true,
    },
})
export class ShareGateway implements OnGatewayDisconnect {
    @WebSocketServer()
    private server!: Server;

    constructor(private readonly roomsService: RoomsService) {}

    @SubscribeMessage('create-room')
    createRoom(@ConnectedSocket() socket: Socket) {
        const response = this.roomsService.createRoom(socket.id);

        if (response.ok) {
            socket.join(response.room.roomId);
        }

        return response;
    }

    @SubscribeMessage('resume-host')
    resumeHost(
        @MessageBody() body: {roomId: string; hostKey: string},
        @ConnectedSocket() socket: Socket,
    ) {
        const response = this.roomsService.resumeHost(body.roomId, body.hostKey, socket.id);

        if (response.ok) {
            socket.join(response.room.roomId);
        }

        return response;
    }

    @SubscribeMessage('join-room')
    joinRoom(@MessageBody() body: {roomId: string}, @ConnectedSocket() socket: Socket) {
        const response = this.roomsService.joinRoom(body.roomId, socket.id);

        if (response.ok) {
            socket.join(response.room.roomId);
            this.broadcastMeta(this.roomsService.getRoom(response.room.roomId));
        }

        return response;
    }

    @SubscribeMessage('host-state')
    updateHostState(
        @MessageBody() body: {roomId: string; state: Partial<RoomState>},
        @ConnectedSocket() socket: Socket,
    ) {
        const response = this.roomsService.updateHostState(body.roomId, socket.id, body.state);

        const updatedRoom = response.room;

        if (!response.ok || !updatedRoom) {
            return response;
        }

        socket.to(updatedRoom.roomId).emit('viewer-state', updatedRoom.state);

        return {ok: true};
    }

    handleDisconnect(socket: Socket) {
        const changedRooms = this.roomsService.disconnect(socket.id);
        changedRooms.forEach((room) => this.broadcastMeta(room));
    }

    private broadcastMeta(room: Room | null) {
        if (!room) {
            return;
        }

        this.server.to(room.roomId).emit('room-meta', {
            guestCount: room.guests.size,
            maxGuests: this.roomsService.getPublicRoom(room).maxGuests,
        });
    }
}
