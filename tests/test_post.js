import http from 'k6/http';

export default function () {
  const baseUrl = 'http://localhost:8080';
  
  const csrfRes = http.get(`${baseUrl}/api/auth/csrf-token`);
  let csrfToken = '';
  if (csrfRes.cookies['XSRF-TOKEN'] && csrfRes.cookies['XSRF-TOKEN'].length > 0) {
    csrfToken = csrfRes.cookies['XSRF-TOKEN'][0].value;
  }
  
  const payload = JSON.stringify({
    email: `loadtest_test_csrf@test.com`,
    password: 'Password123!',
    name: `UserTest`,
  });

  const params = {
    headers: {
      'Content-Type': 'application/json',
      'X-XSRF-TOKEN': csrfToken,
    },
  };

  const res = http.post(`${baseUrl}/api/users`, payload, params);
  console.log('Status: ' + res.status);
}
