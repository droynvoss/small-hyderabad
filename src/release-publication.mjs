// Both the Vercel build and the internal Convex action hash the same data.
/** @param {unknown} data */
export async function digest(data){
  const bytes=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(JSON.stringify(data)));
  return Array.from(new Uint8Array(bytes),byte=>byte.toString(16).padStart(2,'0')).join('');
}

/** @param {string} release @param {number} attempt @param {typeof fetch} request */
export async function releaseIsLive(release,attempt,request=fetch){
  if(!/^[a-f0-9-]{36}\.[a-f0-9]{64}$/.test(release))return false;
  try{
    const result=await request('https://smallhyd.com/release.txt?check='+release+'.'+attempt);
    return result.ok&&(await result.text())===release;
  }catch{
    // The production alias can still be switching.
    return false;
  }
}
