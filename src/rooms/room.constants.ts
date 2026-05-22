export const MAX_GUESTS = 6;
export const ROOM_TTL_MS = 1000 * 60 * 60 * 6;

export const defaultState = {
    title: 'Sample Lesson',
    script: 'Host에게만 보이는 스크립트입니다. 내용을 수정하면 Guest 화면에는 이미지 상태만 반영됩니다.',
    imageUrl: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1400&q=80',
    page: 1,
    scrollY: 0,
    audio: {
        src: 'https://www.soundhelix.com/examples/mp3/SoundHelix-Song-1.mp3',
        playing: false,
        currentTime: 0,
        updatedAt: Date.now(),
    },
};
