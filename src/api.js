const API = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

export async function request(path, options = {}) {
  const { token, headers: customHeaders, ...fetchOptions } = options;
  // Public GETs may use the browser cache (the server answers with an ETag, so unchanged data costs a tiny 304); anything signed-in or that writes is never cached.
  const readOnly = !token && (!fetchOptions.method || fetchOptions.method.toUpperCase() === "GET");
  const login = path === "/learn/auth/login" || path === "/learn/auth/register";
  const student = typeof token === "string" && token.startsWith("csrf:");
  if (student && !/^\/(learn|assistant)\//.test(path)) throw Error("Unexpected student API path.");
  const proxy = student || login;
  const response = await fetch(`${proxy ? "/student-api" : API}${path}`, {
    cache: readOnly ? "default" : "no-store",
    ...fetchOptions,
    ...(proxy ? { credentials: "same-origin", redirect: "error" } : {}),
    headers: {
      // A GET without custom headers is a "simple" cross-origin request: no extra OPTIONS round trip before every call.
      ...(fetchOptions.body ? { "Content-Type": "application/json" } : {}),
      ...(login ? { "X-PG-Login": "1" } : {}),
      ...(student ? { "X-PG-CSRF": token.slice(5) } : token ? { Authorization: `Bearer ${token}` } : {}),
      ...customHeaders,
    },
  });

  const data = await response.json().catch(() => ({}));
  if (response.status === 401 && token && typeof window !== "undefined") window.dispatchEvent(new CustomEvent("pg-session-check", { detail: token })); // lets SessionGuard tell a deleted/blocked user why
  if (!response.ok) {
    throw Object.assign(new Error(data.message || "Request failed. Please try again."), { data });
  }
  // Compatibility handle for existing components. This is only a CSRF nonce.
  if (proxy && typeof data?.csrf === "string") data.token = "csrf:" + data.csrf;
  return data;
}

/** POST a JSON body with real upload progress (fetch cannot report it). onProgress receives 0..1 while the body is being sent. */
export function uploadJson(path, payload, { token, onProgress } = {}) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", `${API}${path}`);
    xhr.setRequestHeader("Content-Type", "application/json");
    if (token) xhr.setRequestHeader("Authorization", `Bearer ${token}`);
    xhr.upload.onprogress = event => { if (event.lengthComputable) onProgress?.(event.loaded / event.total); };
    xhr.onload = () => {
      let data = {};
      try { data = JSON.parse(xhr.responseText); } catch { /* not JSON */ }
      if (xhr.status >= 200 && xhr.status < 300) resolve(data);
      else reject(new Error(data.message || "Request failed. Please try again."));
    };
    xhr.onerror = () => reject(new Error("Network error. Please check your connection and try again."));
    xhr.onabort = () => reject(new Error("Upload cancelled."));
    xhr.send(JSON.stringify(payload));
  });
}
const toBase64 = file => new Promise((resolve, reject) => {
  const reader = new FileReader();
  reader.onload = () => resolve(String(reader.result).split(",")[1] || "");
  reader.onerror = () => reject(new Error("Could not read the file."));
  reader.readAsDataURL(file);
});

export function uploadBinary(file,{token,type=file.type,onProgress,course=false}={}){
 return new Promise((resolve,reject)=>{
 const xhr=new XMLHttpRequest()
 xhr.open("POST",API+"/admin/uploads/"+(course?"class":"file"))
 xhr.setRequestHeader("Authorization","Bearer "+token)
 xhr.setRequestHeader("Content-Type",type)
 xhr.upload.onprogress=e=>{if(e.lengthComputable)onProgress?.(e.loaded/e.total)}
 xhr.onload=()=>{
 let data={}
 try{data=JSON.parse(xhr.responseText)}catch{}
 if(xhr.status>=200&&xhr.status<300&&(course?data.public_id:data.url))return resolve(data)
 if(xhr.status===401)window.dispatchEvent(new CustomEvent("pg-session-check",{detail:token}))
 reject(Error(data.message||(xhr.status===413?"File too large for the API or proxy.":"Upload failed.")))
 }
 xhr.onerror=()=>reject(Error("Network error during upload."))
 xhr.onabort=()=>reject(Error("Upload cancelled."))
 xhr.send(file)
 })
}

/** Direct binary uploads for VPS. Cloudinary uploads go straight to Cloudinary
 *  (works on Vercel, any file size up to the limits); otherwise it falls back to the old base64 upload through the API.
 *  Resolves to { url, kind }. onProgress receives 0..1. */
export async function uploadFile(file, { token, type = file.type, onProgress } = {}) {
  const sign = await request("/admin/uploads/sign", { method: "POST", token, body: JSON.stringify({ type, size: file.size }) });
  if (sign.mode === "vps") return uploadBinary(file,{token,type,onProgress});
  if (sign.mode !== "cloudinary") return uploadJson("/admin/uploads", { name: file.name, type, base64: await toBase64(file) }, { token, onProgress });
  return new Promise((resolve, reject) => {
    const form = new FormData();
    Object.entries(sign.fields).forEach(([key, value]) => form.append(key, value));
    form.append("file", file);
    const xhr = new XMLHttpRequest();
    xhr.open("POST", sign.url);
    xhr.upload.onprogress = event => { if (event.lengthComputable) onProgress?.(event.loaded / event.total); };
    xhr.onload = () => {
      let data = {};
      try { data = JSON.parse(xhr.responseText); } catch { /* not JSON */ }
      if (xhr.status >= 200 && xhr.status < 300 && data.secure_url) resolve({ url: data.secure_url, kind: sign.kind });
      else reject(new Error(data?.error?.message || "Upload failed. Please try again."));
    };
    xhr.onerror = () => reject(new Error("Network error. Please check your connection and try again."));
    xhr.onabort = () => reject(new Error("Upload cancelled."));
    xhr.send(form);
  });
}


