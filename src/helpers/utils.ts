class Utils {
    /**
     * 把二维数组展开成一维数组
     *
     * @param value 二维数组
     * @return 展开后的一维数组
     */
    flatten<T>(value: T[][]): T[] {
        let returnArr: T[] = [];
        value.map(v => {
            returnArr = returnArr.concat(v);
        });
        return returnArr;
    }
}

export const utils = new Utils();
