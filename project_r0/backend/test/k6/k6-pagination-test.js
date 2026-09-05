import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
    scenarios: {
        pagination_load_test: {
            executor: 'ramping-vus',
            startVUs: 1,

            stages: [
                { duration: '30s', target: 10 },
                { duration: '1m', target: 20 },
                { duration: '30s', target: 0 }
            ],

            gracefulRampDown: '10s'
        }
    },

    thresholds: {
        http_req_failed: ['rate<0.01'],
        http_req_duration: ['p(95)<500']
    }
    //     vus: 1,
    // duration: '10s'
};

const BASE_URL = __ENV.BASE_URL || 'http://localhost:5000';

export default function () {

    const page = Math.floor(Math.random() * 5) + 1;

    const limit = 10;

    const url =
        `${BASE_URL}/api/task/getTasks?page=${page}&limit=${limit}`;

    const params = {
        headers: {
            Authorization: `Bearer ${__ENV.TOKEN}`,
            'Content-Type': 'application/json'
        }
    };

    const response = http.get(url, params);
    console.log(
        `URL=${url} | STATUS=${response.status}`
    );


    check(response, {
        'status is 200': (res) => res.status === 200,

        'response is successful': (res) => {
            try {
                return res.json('success') === true;
            } catch {
                return false;
            }
        },

        'response contains data': (res) => {
            try {
                return Array.isArray(res.json('data'));
            } catch {
                return false;
            }
        },

        'response time below 500ms': (res) =>
            res.timings.duration < 500
    });

    sleep(1);
}