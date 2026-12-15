export function digest(data:unknown):Promise<string>;
export function releaseIsLive(release:string,attempt:number,request?:typeof fetch):Promise<boolean>;
