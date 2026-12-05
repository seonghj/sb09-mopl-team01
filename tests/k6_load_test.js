import http from 'k6/http';
import { check, sleep } from 'k6';

// 1. 테스트 설정 (가상 유저 수, 테스트 시간 등)
export const options = {
  stages: [
    { duration: '10s', target: 10 }, // 10초 동안 가상 유저를 10명까지 늘림
    { duration: '30s', target: 10 }, // 30초 동안 10명의 유저 유지
    { duration: '10s', target: 0 },  // 10초 동안 유저를 0명으로 줄임
  ],
};

// 2. 환경 변수 및 설정
const BASE_URL = 'http://localhost:8080/api/users';
// 주의: /api/users는 관리자 권한이 필요하므로 유효한 토큰을 입력해주세요.
// 포스트맨이나 브라우저에서 로그인 후 얻은 Authorization 헤더나 쿠키 값을 사용합니다.
const ADMIN_TOKEN = 'Bearer eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJhZG1pbkBhZG1pbi5jb20iLCJleHAiOjE3OTAxMjY4MTksImlhdCI6MTc5MDEyMzIxOSwidXNlcklkIjoiZGRhZDM5MmUtNzdhNi00YzE1LWJjM2ItM2Y5MmJhNzEwNzA0IiwianRpIjoiZjQzNWU4MzUtYzdiOS00NDhlLWE5ZjktOWVkMGUzNzYyMTAyIiwiYXV0aG9yaXRpZXMiOlsiUk9MRV9BRE1JTiJdfQ.Bd_DSdniIKb0saScpYnKtGkJRIBHO78e7UAax86BDe8';

export default function () {
  // 3. 요청 헤더
  const params = {
    headers: {
      'Authorization': ADMIN_TOKEN,
      'Content-Type': 'application/json',
    },
  };

  // 4. API 호출
  // 매 요청마다 캐시 히트를 피하고 DB Full Scan을 유도하기 위해 랜덤 키워드로 텍스트 검색 수행
  const randomVu = Math.floor(Math.random() * 50) + 1; // 1~50 (k6_data_setup.js의 vus와 동일)
  const searchTerm = `User${randomVu}`; // 예: User25 (이름이나 이메일에 User25가 포함된 유저 검색)
  const url = `${BASE_URL}?limit=20&sortBy=createdAt&sortDirection=DESCENDING&emailLike=${searchTerm}`;
  const res = http.get(url, params);

  // 5. 검증 (응답 상태 및 속도 등)
  check(res, {
    'is status 200': (r) => r.status === 200,
    'response time < 200ms': (r) => r.timings.duration < 200,
  });

  // 6. 다음 요청 전 대기 시간
  sleep(1);
}