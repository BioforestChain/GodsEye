class Result {
    code: number;
    message?: string;
    data?: any;
    constructor(code: number, message?: string, data?: any) {
        this.code = code;
        this.message = message;
        this.data = data;
    }
}

export const wrapResult = (code: number, message?: string, data?: any) => {
    return new Result(code, message, data);
};
