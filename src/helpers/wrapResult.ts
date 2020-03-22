class Result {
    code: number;
    msg?: string;
    data?: any;
    constructor(code: number, msg?: string, data?: any) {
        this.code = code;
        this.msg = msg;
        this.data = data;
    }
};

export const wrapResult = (code: number, msg?: string, data?: any) => {
    return new Result(code, msg, data);
};
