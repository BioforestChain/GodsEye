import { UpdateQuery } from "mongoose";
import { HTTP_METHODS, ROLE } from "../common";

export interface IInterface {
    interfaceName:string,
    method: HTTP_METHODS,
    path: string,
    auth: number | UpdateQuery<IInterface>,
    canModify: boolean,
    mean: string,
    type: number,
}