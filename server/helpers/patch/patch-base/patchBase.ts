import * as os from "os";

export abstract class PatchBase {
    /**补丁名称 */
    abstract readonly patchName: string;
    /**生效版本 */
    abstract readonly effectiveVersion: string;
    /**概要信息 */
    abstract readonly description: string;
}
