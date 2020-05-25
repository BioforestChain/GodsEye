export const dict: {
    biz: {
        name: string;
        code: string;
        errors: { [key: string]: string };
    };
} = {
    biz: {
        name: "upgrade",
        code: "1001",
        errors: {
            "10101": "版本不存在",
            "10102": "版本已存在",
            "10108": "版本号格式错误",
            "10110": "文件不存在",
        },
    },
};
