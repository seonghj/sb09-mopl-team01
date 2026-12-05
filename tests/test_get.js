import http from 'k6/http';

export default function () {
  const url = 'http://localhost:8080/api/users?limit=20&sortBy=createdAt&sortDirection=DESC';
  const params = {
    headers: {
      'Authorization': 'Bearer eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJhZG1pbkBhZG1pbi5jb20iLCJleHAiOjE3OTAwNjkzNTQsImlhdCI6MTc5MDA2NTc1NCwidXNlcklkIjoiNjYxZWI2MmUtYzVjNy00MGRkLWIxMDMtYjNjMDk3NTEwMDA5IiwianRpIjoiMGE0Nzk5ZDctYWQ3Zi00MDFhLWFhZDctYTM1Y2JkZGJlYTQ1IiwiYXV0aG9yaXRpZXMiOlsiUk9MRV9BRE1JTiJdfQ._0vWTD0Q_IKB3PXM0NF2SL96Y4Nu9mX0D578ESOxTlE',
      'Content-Type': 'application/json',
    },
  };
  const res = http.get(url, params);
  console.log('Status: ' + res.status);
  console.log('Body: ' + res.body);
}
