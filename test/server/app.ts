import assert from "assert";
import { describe, it } from "mocha";
import axios from "axios";
const http = axios.create({
    baseURL: "http://localhost:3000/api",
});

describe("App", () => {
    describe("#basic CORS support", () => {
        it("should login CORS request success", done => {
            const otherDomainUrl = "http://other.domain.com";
            const data = { username: "ysl", password: "a665a45920422f9d417e4867efdc4fb8a04a1f3fff1fa07e998e86f7f7a27ae3" };
            http.post("/login", data, {
                headers: {
                    Origin: otherDomainUrl,
                },
            })
                .then(res => {
                    const headers = res.headers;
                    const origin = headers["access-control-allow-origin"];

                    if (origin === otherDomainUrl) {
                        done();
                    } else {
                        done("CORS not supported");
                    }
                })
                .catch(e => done(e));
        });
    });
});
