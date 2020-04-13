export const dictHelper: any = {};

/**
 *
 * @param {*} dictFile
 * @returns
 */
dictHelper.init = function(dictFile: any) {
    if (this.data) {
        throw new Error("already inited");
    }

    this.data = dictFile;
};
