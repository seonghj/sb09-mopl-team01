import http from 'k6/http';
import { check } from 'k6';

// 총 100,000명의 유저를 생성하기 위해 가상 유저 50명이 각각 2000번씩 요청하도록 설정
export const options = {
  scenarios: {
    setup: {
      executor: 'per-vu-iterations',
      vus: 50,
      iterations: 2000,
      maxDuration: '1h', // 10만 건이 모두 들어갈 때까지 넉넉하게 1시간으로 제한시간 연장
    },
  },
};

export default function () {
  const baseUrl = 'http://localhost:8080';
  
  // 1. CSRF 토큰 발급 받기 (Spring Security의 403 Forbidden 방지)
  const csrfRes = http.get(`${baseUrl}/api/auth/csrf-token`);
  let csrfToken = '';
  if (csrfRes.cookies['XSRF-TOKEN'] && csrfRes.cookies['XSRF-TOKEN'].length > 0) {
    csrfToken = csrfRes.cookies['XSRF-TOKEN'][0].value;
  }
  
  // 2. 고유 데이터 생성
  const uniqueId = `${__VU}_${__ITER}_${new Date().getTime()}`;
  const payload = JSON.stringify({
    email: `loadtest_${uniqueId}@test.com`,
    password: 'Password123!',
    name: `User${__VU}${__ITER}`.substring(0, 10),
  });

  // 3. POST 요청 시 Header에 X-XSRF-TOKEN 추가
  const params = {
    headers: {
      'Content-Type': 'application/json',
      'X-XSRF-TOKEN': csrfToken,
    },
  };

  const res = http.post(`${baseUrl}/api/users`, payload, params);

  check(res, {
    'created status 201': (r) => r.status === 201,
  });
}
