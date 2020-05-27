import { Response, get, post, put, del } from "request";
import * as fs from "fs";
import * as path from "path";
const tokenPath = path.join(process.cwd(), "./token");
const host = "http://127.0.0.1:3000";
let token = "";
if (fs.existsSync(tokenPath)) {
    token = fs.readFileSync(tokenPath).toString();
    get(host, { headers: { cookie: token } }, (error: any, response: Response, body: any) => {
        console.log(body);
        if (response.statusCode === 200 && token) {
            mainPage();
            return;
        }
        login();
    });
} else {
    login();
}

function login() {
    post(
        host + "/api/login",
        { form: { username: "ysl", password: "a665a45920422f9d417e4867efdc4fb8a04a1f3fff1fa07e998e86f7f7a27ae3" } },
        (error: any, response: Response, body: any) => {
            body = JSON.parse(body);
            if (body.data.status !== 1) {
                return;
            }
            const cookie = response.headers["set-cookie"];
            if (cookie) {
                token = cookie[0];
                fs.writeFileSync(tokenPath, token);
                console.log(token);
            }
            mainPage();
        }
    );
}

function mainPage() {
    get(host + "/api/version", { headers: { cookie: token } }, (error: any, response: Response, body: any) => {
        console.log(body);
    });
    // post(
    //     host + "/api/admin/nodeInfo",
    //     { headers: { cookie: token }, form: { data: [{ ip: "192.168.0.2", secrets: ["aa2 fuckyou"] }] } },
    //     (error: any, response: Response, body: any) => {
    //         console.log(body);
    //     }
    // );
    // get(host + "/api/admin/nodeInfo", { headers: { cookie: token } }, (error: any, response: Response, body: any) => {
    //     console.log(body);
    // });
    // put(
    //     host + "/api/admin/nodeInfo",
    //     { headers: { cookie: token }, form: { ip: "192.168.0.2", newInfo: { $set: { ip: "192.168.0.2", secrets: ["aaxxx fuckyou"] } } } },
    //     (error: any, response: Response, body: any) => {
    //         console.log(body);
    //     }
    // );
    // del(host + "/api/admin/nodeInfo", { headers: { cookie: token }, form: { ip: "192.168.0.2" } }, (error: any, response: Response, body: any) => {
    //     console.log(body);
    // });
    // const ws = fs.createWriteStream("./fuck.zip");
    // get(
    //     host + "/api/package",
    //     { headers: { cookie: token }, qs: { use: 1, version: "0.0.1", fileName: "grpcClient.zip", os: "win32" } },
    //     (error: any, response: Response, body: any) => {}
    // ).pipe(ws);
}
