import { Response, get, post } from "request";
import * as fs from "fs";
import * as path from "path";
const tokenPath = path.join(process.cwd(), "./token");
const host = "http://127.0.0.1:3000";
let token = "";
if (fs.existsSync(tokenPath)) {
    token = fs.readFileSync(tokenPath).toString();
}
get(host, { headers: { cookie: `jwt=${token};` } }, (error: any, response: Response, body: any) => {
    console.log(body);
    if (response.statusCode === 200 && token) {
        mainPage();
        return;
    }
    post(
        host + "/api/login",
        { qs: { username: "huangchao", password: "123" } },
        (error: any, response: Response, body: any) => {
            body = JSON.parse(body);
            if (!body.success) {
                return;
            }
            token = body.token;
            fs.writeFileSync(tokenPath, token);
            console.log(token);
            mainPage();
        },
    );
});

function mainPage() {
    get(
        host + "/api/getData",
        { headers: { cookie: `jwt=${token};` } },
        (error: any, response: Response, body: any) => {
            console.log(body);
        },
    );
    post(
        host + "/api/postData",
        { headers: { authorization: `Bearer ${token}` }, qs: { fuckyou: "behappy" } },
        (error: any, response: Response, body: any) => {
            console.log(body);
        },
    );
}
