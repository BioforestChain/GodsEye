import { AUTHORITY } from "./dict";
/**
 * 用户信息
 */
export interface User {
    user: string;
    password: string;
    name: string;
    authority: AUTHORITY;
}
