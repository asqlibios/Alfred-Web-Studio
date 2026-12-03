import { HOST } from "./_release.js";

const publicPaths = new Set(["/share", "/og-preview.jpg", "/favicon.ico", "/favicon.svg", "/robots.txt", "/invite.js"]);
const encoder = new TextEncoder();
function response(body,status,headers) {
  return new Response(body,{status,headers});
}
const tokenPattern=/^[A-Za-z0-9_-]{43}$/;
const cookieName="__Host-preview";
function b64(bytes) {
  return btoa(String.fromCharCode(...new Uint8Array(bytes))).replaceAll("+","-").replaceAll("/","_").replace(/=+$/,"");
}
function gate(env) {
  try {
    const config=JSON.parse(env.PREVIEW_GATE);
    if (!tokenPattern.test(config.digest)||!tokenPattern.test(config.key)) return null;
    if (!Number.isFinite(Date.parse(config.expires))) return null;
    return config;
  } catch { return null; }
}
function matches(a,b) {
  if(a.length!==b.length)return false;
  let diff=0;
  for(let i=0;i<a.length;i++) diff|=a.charCodeAt(i)^b.charCodeAt(i);
  return diff===0;
}
async function sign(message,config) {
  const key=await crypto.subtle.importKey("raw",encoder.encode(config.key),{name:"HMAC",hash:"SHA-256"},false,["sign"]);
  return b64(await crypto.subtle.sign("HMAC",key,encoder.encode(HOST+"|"+message)));
}
async function validSession(request,config) {
  const cookies=request.headers.get("Cookie")||"";
  const value=cookies.split(";").map(v=>v.trim()).find(v=>v.startsWith(cookieName+"="))?.slice(cookieName.length+1)||"";
  const match=/^([0-9]{10})[.]([A-Za-z0-9_-]{22})[.]([A-Za-z0-9_-]{43})$/.exec(value);
  if(!match || Number(match[1])*1000<=Date.now() || Number(match[1])*1000>Date.parse(config.expires))return false;
  return matches(await sign(match[1]+"."+match[2],config),match[3]);
}
async function beginSession(request,config,url,headers) {
  if(request.headers.get("Origin")!==url.origin || request.headers.get("Content-Length")!=="43")return response(null,403,headers);
  const token=await request.text();
  if(!tokenPattern.test(token))return response(null,403,headers);
  const digest=b64(await crypto.subtle.digest("SHA-256",encoder.encode(token)));
  if(!matches(digest,config.digest))return response(null,403,headers);
  const expires=Math.floor(Math.min(Date.now()+7*86400000,Date.parse(config.expires))/1000);
  const nonce=b64(crypto.getRandomValues(new Uint8Array(16)));
  const session=expires+"."+nonce;
  headers.set("Set-Cookie",cookieName+"="+session+"."+await sign(session,config)
    +"; Path=/; Secure; HttpOnly; SameSite=Lax; Max-Age="+Math.max(0,expires-Math.floor(Date.now()/1000)));
  return response(null,204,headers);
}

export default { async fetch(request,env) {
  const url=new URL(request.url);
  const headers=new Headers({
    "X-Robots-Tag":"noindex, nofollow, noarchive",
    "Cache-Control":"private, no-store",
    "Referrer-Policy":"no-referrer",
    "X-Content-Type-Options":"nosniff",
    "Vary":"Cookie"
  });
  const head=request.method==="HEAD";
  if(url.hostname!==HOST) return response(null,404,headers);
  const config=gate(env);
  const active=config&&Date.parse(config.expires)>Date.now();
  if(url.pathname==="/session"&&request.method==="POST")
    return active?beginSession(request,config,url,headers):response(null,503,headers);
  if(!head&&request.method!=="GET") return response(null,405,headers);
  if(url.pathname==="/healthz") return response(head?null:(active?"ok":"unavailable"),active?200:503,headers);
  const isPublic=publicPaths.has(url.pathname);
  if(!isPublic){
    if(!active) return response(head?null:"Preview unavailable",503,headers);
    if(!await validSession(request,config))return response(head?null:"Open the private invitation link.",401,headers);
  }
  const clean=new Headers(isPublic?{}:request.headers);
  clean.delete("Authorization");
  clean.delete("Cookie");
  const asset=await env.ASSETS.fetch(new Request(request.url,{method:request.method,headers:clean}));
  // Asset transfer remains behind the gate, including direct byte-range requests.
  const range=!head&&!isPublic&&url.pathname.endsWith(".mp4")
    ? /^bytes=([0-9]*)-([0-9]*)$/.exec(clean.get("Range")||"") : null;
  if(asset.status===200&&range&&(range[1]||range[2])){
    const data=await asset.arrayBuffer();
    const length=data.byteLength;
    const first=range[1]?Number(range[1]):Math.max(0,length-Number(range[2]));
    const last=range[1]&&range[2]?Math.min(length-1,Number(range[2])):length-1;
    headers.set("Accept-Ranges","bytes");
    if(first>last||first>=length){
      headers.set("Content-Range",`bytes */${length}`);
      return response(null,416,headers);
    }
    headers.set("Content-Type","video/mp4");
    headers.set("Content-Range",`bytes ${first}-${last}/${length}`);
    headers.set("Content-Length",String(last-first+1));
    return response(data.slice(first,last+1),206,headers);
  }
  const result=new Response(asset.body,asset);
  headers.forEach((value,key)=>result.headers.set(key,value));
  if(isPublic){
    result.headers.delete("Vary");
    result.headers.set("Cache-Control","public, max-age=300");
  }
  return result;
} };
