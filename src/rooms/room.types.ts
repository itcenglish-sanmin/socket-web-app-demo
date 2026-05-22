export type RoomState = {
    title: string;
    script: string;
    imageUrl: string;
    page: number;
    scrollY: number;
    audio: {
        src: string;
        playing: boolean;
        currentTime: number;
        updatedAt: number;
    };
};

export type Room = {
    roomId: string;
    hostKey: string;
    hostSocketId: string | null;
    guests: Set<string>;
    state: RoomState;
    createdAt: number;
    updatedAt: number;
};

export type PublicRoom = {
    roomId: string;
    guestCount: number;
    maxGuests: number;
    state: RoomState;
};

export type SocketResponse =
    | {ok: true; role: 'host' | 'guest'; room: PublicRoom; hostKey?: string}
    | {ok: false; message: string};
