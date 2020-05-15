import { BCF_NET_TYPE } from "./dict";
/**
 * 节点信息
 */
export interface Node {
    ip: string;
    secrets: string[];
    netType: BCF_NET_TYPE;
}
