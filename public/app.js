(function () {
    const {useEffect, useMemo, useRef, useState} = React;
    const socket = io();
    const hostStorageKey = 'socket-web-app-demo-host';
    const params = new URLSearchParams(window.location.search);
    const roomFromUrl = params.get('room');

    const sampleImages = [
        'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?auto=format&fit=crop&w=1400&q=80',
        'https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1400&q=80',
        'https://images.unsplash.com/photo-1503676260728-1c00da094a0b?auto=format&fit=crop&w=1400&q=80',
    ];

    const readStoredHost = () => {
        try {
            return JSON.parse(localStorage.getItem(hostStorageKey) || 'null');
        } catch (error) {
            return null;
        }
    };

    const storeHost = (roomId, hostKey) => {
        localStorage.setItem(hostStorageKey, JSON.stringify({roomId, hostKey}));
    };

    function App() {
        const [role, setRole] = useState(null);
        const [room, setRoom] = useState(null);
        const [state, setState] = useState(null);
        const [message, setMessage] = useState('');
        const [meta, setMeta] = useState({guestCount: 0, maxGuests: 6});
        const [audioReady, setAudioReady] = useState(false);
        const audioRef = useRef(null);
        const roleRef = useRef(null);
        const roomRef = useRef(null);

        useEffect(() => {
            roleRef.current = role;
            roomRef.current = room;
        }, [role, room]);

        const shareUrl = useMemo(() => {
            if (!room) {
                return '';
            }

            return `${window.location.origin}/?room=${room.roomId}`;
        }, [room]);

        const applyRoomResponse = (response) => {
            if (!response.ok) {
                setMessage(response.message || '요청을 처리할 수 없습니다.');
                return;
            }

            setRole(response.role);
            setRoom(response.room);
            setState(response.room.state);
            setMeta({
                guestCount: response.room.guestCount,
                maxGuests: response.room.maxGuests,
            });
        };

        const createRoom = () => {
            socket.emit('create-room', (response) => {
                if (response.ok) {
                    storeHost(response.room.roomId, response.hostKey);
                    window.history.replaceState(null, '', '/');
                }

                applyRoomResponse(response);
            });
        };

        const emitHostState = (nextState) => {
            if (!room || role !== 'host') {
                return;
            }

            socket.emit('host-state', {
                roomId: room.roomId,
                state: nextState,
            }, (response) => {
                if (response && !response.ok) {
                    setMessage(response.message || 'Host 상태를 전달할 수 없습니다.');
                }
            });
        };

        const updateHostState = (patch) => {
            setState((prev) => {
                const next = Object.assign({}, prev, patch, {
                    audio: Object.assign({}, prev.audio, patch.audio || {}),
                });

                emitHostState(next);
                return next;
            });
        };

        const copyShareUrl = () => {
            if (navigator.clipboard) {
                navigator.clipboard.writeText(shareUrl).then(() => {
                    setMessage('공유 링크를 복사했습니다.');
                }).catch(() => {
                    window.prompt('공유 링크', shareUrl);
                });
                return;
            }

            window.prompt('공유 링크', shareUrl);
        };

        const setPageImage = (page) => {
            const imageUrl = sampleImages[(page - 1) % sampleImages.length];
            updateHostState({page, imageUrl});
        };

        const playAudio = () => {
            const currentTime = audioRef.current ? audioRef.current.currentTime : state.audio.currentTime;
            updateHostState({
                audio: {
                    playing: true,
                    currentTime,
                    updatedAt: Date.now(),
                },
            });
        };

        const pauseAudio = () => {
            const currentTime = audioRef.current ? audioRef.current.currentTime : state.audio.currentTime;
            updateHostState({
                audio: {
                    playing: false,
                    currentTime,
                    updatedAt: Date.now(),
                },
            });
        };

        useEffect(() => {
            socket.on('viewer-state', setState);
            socket.on('room-meta', setMeta);

            const identify = () => {
                const storedHost = readStoredHost();
                const currentRole = roleRef.current;
                const currentRoom = roomRef.current;

                if (roomFromUrl) {
                    socket.emit('join-room', {roomId: roomFromUrl}, applyRoomResponse);
                    return;
                }

                if (storedHost && (!currentRoom || currentRole === 'host')) {
                    socket.emit('resume-host', storedHost, applyRoomResponse);
                    return;
                }

                if (currentRole === 'guest' && currentRoom) {
                    socket.emit('join-room', {roomId: currentRoom.roomId}, applyRoomResponse);
                }
            };

            socket.on('connect', identify);
            identify();

            return () => {
                socket.off('viewer-state');
                socket.off('room-meta');
                socket.off('connect', identify);
            };
        }, []);

        useEffect(() => {
            if (role !== 'host' || !room) {
                return;
            }

            let ticking = false;

            const handleScroll = () => {
                if (ticking) {
                    return;
                }

                ticking = true;
                window.requestAnimationFrame(() => {
                    ticking = false;
                    updateHostState({scrollY: window.scrollY});
                });
            };

            window.addEventListener('scroll', handleScroll, {passive: true});

            return () => window.removeEventListener('scroll', handleScroll);
        }, [role, room]);

        useEffect(() => {
            if (role !== 'guest' || !state) {
                return;
            }

            window.scrollTo({top: state.scrollY || 0, behavior: 'smooth'});
        }, [role, state && state.scrollY]);

        useEffect(() => {
            const audio = audioRef.current;

            if (!audio || !state) {
                return;
            }

            if (Math.abs(audio.currentTime - state.audio.currentTime) > 1.5) {
                audio.currentTime = state.audio.currentTime || 0;
            }

            if (role === 'guest' && state.audio.playing && audioReady) {
                audio.play().catch(() => {
                    setMessage('브라우저가 자동 재생을 막았습니다. 오디오 허용 버튼을 눌러주세요.');
                });
            }

            if (role === 'guest' && !state.audio.playing) {
                audio.pause();
            }
        }, [state && state.audio, role, audioReady]);

        if (!role && !roomFromUrl) {
            return (
                <main className="start">
                    <section className="start-box">
                        <h1>Socket Web App Demo</h1>
                        <p>Host가 방을 만들고 링크를 공유하면 Guest는 같은 화면 상태를 view-only로 확인합니다.</p>
                        <button onClick={createRoom}>방 생성</button>
                    </section>
                </main>
            );
        }

        if (!role || !state) {
            return (
                <main className="start">
                    <section className="start-box">
                        <h1>Socket Web App Demo</h1>
                        <p>{message || '방에 연결하는 중입니다.'}</p>
                    </section>
                </main>
            );
        }

        return (
            <main>
                <header className="topbar">
                    <div className="brand">
                        <strong>{role === 'host' ? 'Host Console' : 'Guest Viewer'}</strong>
                        <span className="muted">Room {room.roomId} · Guest {meta.guestCount}/{meta.maxGuests}</span>
                    </div>
                    <div className="toolbar">
                        {role === 'host' && <button className="secondary" onClick={copyShareUrl}>공유 링크 복사</button>}
                        {role === 'guest' && <button className="secondary" onClick={() => setAudioReady(true)}>오디오 허용</button>}
                    </div>
                </header>

                {message && <div className="notice">{message}</div>}

                <section className={`layout ${role === 'guest' ? 'guest' : ''}`}>
                    {role === 'host' && (
                        <HostPanel
                            state={state}
                            shareUrl={shareUrl}
                            updateHostState={updateHostState}
                            setPageImage={setPageImage}
                        />
                    )}
                    <Stage
                        role={role}
                        state={state}
                        audioRef={audioRef}
                        playAudio={playAudio}
                        pauseAudio={pauseAudio}
                        setAudioReady={setAudioReady}
                    />
                </section>
            </main>
        );
    }

    function HostPanel({state, shareUrl, updateHostState, setPageImage}) {
        return (
            <aside className="panel">
                <div className="field">
                    <label>Guest 공유 링크</label>
                    <input value={shareUrl} readOnly />
                </div>
                <div className="field">
                    <label>제목</label>
                    <input
                        value={state.title}
                        onChange={(event) => updateHostState({title: event.target.value})}
                    />
                </div>
                <div className="field">
                    <label>Host Script</label>
                    <textarea
                        value={state.script}
                        onChange={(event) => updateHostState({script: event.target.value})}
                    />
                </div>
                <div className="field">
                    <label>Guest Image URL</label>
                    <input
                        value={state.imageUrl}
                        onChange={(event) => updateHostState({imageUrl: event.target.value})}
                    />
                </div>
                <div className="field">
                    <label>Audio URL</label>
                    <input
                        value={state.audio.src}
                        onChange={(event) => updateHostState({audio: {src: event.target.value, currentTime: 0}})}
                    />
                </div>
                <div className="toolbar">
                    <button className="secondary" onClick={() => setPageImage(Math.max(1, state.page - 1))}>이전</button>
                    <button onClick={() => setPageImage(state.page + 1)}>다음</button>
                </div>
            </aside>
        );
    }

    function Stage({role, state, audioRef, playAudio, pauseAudio, setAudioReady}) {
        return (
            <section className="stage">
                <div className="stage-head">
                    <div>
                        <h1>{state.title}</h1>
                        <span className="muted">Page {state.page}</span>
                    </div>
                    {role === 'host' && (
                        <div className="toolbar">
                            <button onClick={playAudio}>재생</button>
                            <button className="secondary" onClick={pauseAudio}>정지</button>
                        </div>
                    )}
                </div>

                <div className="image-wrap">
                    <img src={state.imageUrl} alt="Viewer content" />
                </div>

                {role === 'host' ? (
                    <div className="role-section">
                        <h2>Host Script</h2>
                        <p>{state.script}</p>
                    </div>
                ) : (
                    <div className="role-section">
                        <h2>Viewer Image</h2>
                        <p>Guest는 Host의 script 없이 이미지 중심 화면만 확인합니다.</p>
                    </div>
                )}

                <div className="audio-row">
                    {role === 'guest' && <button onClick={() => setAudioReady(true)}>오디오 허용</button>}
                    <audio
                        ref={audioRef}
                        src={state.audio.src}
                        controls
                        onPlay={role === 'host' ? playAudio : undefined}
                        onPause={role === 'host' ? pauseAudio : undefined}
                    />
                </div>
            </section>
        );
    }

    ReactDOM.createRoot(document.getElementById('root')).render(<App />);
})();
