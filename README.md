# Socket Web App Demo

DB 없이 React + NestJS + Socket.IO로 만든 화면 공유 프로토타입입니다.

## 기능

- Host가 방 생성
- 공유 링크로 Guest 입장
- Guest 최대 6명
- Host만 화면 상태 변경 가능
- Host/Guest 화면 일부 다르게 렌더링
- 스크롤, 페이지 이미지, 오디오 재생 상태 동기화
- Host 새로고침 시 `localStorage`의 `hostKey`로 권한 복구

## 실행

```bash
npm install
npm run dev
```

브라우저에서 `http://localhost:3000`으로 접속합니다.

운영용 실행은 먼저 빌드합니다.

```bash
npm run build
npm start
```

## 데모 시연

1. 첫 번째 브라우저에서 `방 생성`을 누릅니다.
2. `공유 링크 복사`를 누릅니다.
3. 다른 PC 또는 다른 브라우저에서 공유 링크를 엽니다.
4. Host에서 제목, 이미지, 페이지, 스크롤, 오디오 상태를 변경합니다.

## 프로토타입 한계

- 방 정보는 서버 메모리에만 저장됩니다.
- 서버를 재시작하면 모든 방이 사라집니다.
- React는 빠른 시연을 위해 CDN과 Babel standalone을 사용합니다.
- 서버는 NestJS Controller와 WebSocket Gateway로 구성되어 있습니다.
- 무료 배포 플랫폼은 Node.js WebSocket을 지원하는 곳을 사용해야 합니다.
