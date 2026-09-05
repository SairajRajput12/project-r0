

// import http from 'k6/http';
// import { check, sleep } from 'k6';

// // Load pattern (gradually break your system)
// export const options = {
//   stages: [
//     { duration: '30s', target: 50 },   // ramp up
//     { duration: '30s', target: 100 },
//     { duration: '30s', target: 200 },
//     { duration: '30s', target: 300 },  // push hard
//     { duration: '30s', target: 0 },    // ramp down
//   ],
//   thresholds: {
//     http_req_duration: ['p(95)<800'], // 95% requests < 800ms
//     http_req_failed: ['rate<0.1'],    // <10% failures allowed
//   },
// };

// const url = 'http://localhost:5000/api/auth/login';

// // fake users pool (don’t spam same user only)
// const users = [
//   { name: 'hamza',email: 'hamzaalimazari1@gmail.com', password: 'ryuk' },
//   { name: 'reze',email: 'reze@godigit.com', password: 'reze123' },
//   { name: 'makima',email: 'makima@godigit.com', password: 'makima123' },
//   { name: 'dhanush',email: 'dhanush@gmail.com', password: 'dhanush123' },
// ];

// export default function () {
//   const user = users[Math.floor(Math.random() * users.length)];

//   const payload = JSON.stringify({
//     name: user.name, 
//     email: user.email,
//     password: user.password,
//   });

//   const params = {
//     headers: { 'Content-Type': 'application/json' },
//   };

//   const res = http.post(url, payload, params);

//   // REAL validation
//   check(res, {
//     'status is 200': (r) => r.status === 200,
//     'response < 500ms': (r) => r.timings.duration < 500,
//   });

//   // simulate real user think time
//   sleep(1);
// }


// testing k6 for focus session

import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  stages: [
    { duration: '10s', target: 50 },  // Ramp-up to 50 users over 10 seconds
    { duration: '30s', target: 100 }, // Ramp-up to 100 concurrent users over 30 seconds
    { duration: '10s', target: 0 },   // Ramp-down to 0 users over 10 seconds
  ],
  thresholds: {
    http_req_duration: ['p(95)<500'], // 95% of requests should be below 500ms
    http_req_failed: ['rate<0.01'],   // Error rate should be less than 1%
  },
};

const BASE_URL = 'http://localhost:5000/api/focus/stop';
const TOKEN = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOjEsImVtYWlsIjoic2FpcmFqQGdtYWlsLmNvbSIsImlhdCI6MTc4NjI3NTQ0NCwiZXhwIjoxNzg2Mjc5MDQ0fQ.Pq9pwKON0cYK53h3x1--8POalgjlhvBO5hSMJyV--eg"';

export default function () {
  // const payload = JSON.stringify({
  //   userId: 1,
  //   taskId: 1,
  // });

  const params = {
    headers: {
      'Authorization': `Bearer ${TOKEN}`,
      'Content-Type': 'application/json',
    },
  };

  const res = http.post(BASE_URL, params);

  check(res, {
  'status is 200 or expected': (r) =>
    r.status === 200 || r.status === 201 || r.status === 409,
});

  sleep(1); // Brief pause between iterations
}