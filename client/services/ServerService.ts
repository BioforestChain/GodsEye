import { Injectable } from '@angular/core'

export interface Server {
    name:string;
    ip:string;
    port:number;
}
export interface IServerService {
    getServers(): Server[]
}
@Injectable()
export class ServerService implements IServerService{
    _servers: Server[] = []
    getServers() {
        return this._servers
    }
}
