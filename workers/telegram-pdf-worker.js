// EXAM JUNCTION Telegram PDF Worker — development only.
// PDF bytes remain in Telegram. Do not deploy until secrets and webhook are configured.
const MAX = 20 * 1024 * 1024;
const CORS = {"Access-Control-Allow-Origin":"*","Access-Control-Allow-Headers":"authorization,content-type","Access-Control-Allow-Methods":"GET,POST,OPTIONS"};
export default { async fetch(req,env) {
 const u=new URL(req.url);
 if(req.method==="OPTIONS")return new Response(null,{headers:CORS});
 if(u.pathname==="/telegram-webhook"&&req.method==="POST"){
  if(!env.TELEGRAM_WEBHOOK_SECRET||req.headers.get("X-Telegram-Bot-Api-Secret-Token")!==env.TELEGRAM_WEBHOOK_SECRET)return new Response("Unauthorized",{status:401});
  return ingest(req,env);
 }
 if(u.pathname.startsWith("/pdf/")&&req.method==="GET")return pdf(req,env,u.pathname.slice(5),u.searchParams.get("download")==="1");
 return new Response("EXAM JUNCTION Telegram PDF service",{headers:{...CORS,"Content-Type":"text/plain"}});
}};
async function rest(env,path,opts={}){const key=env.SUPABASE_SERVICE_ROLE_KEY;return fetch(env.SUPABASE_URL.replace(/\/$/,"")+"/rest/v1/"+path,{...opts,headers:{apikey:key,Authorization:"Bearer "+key,"Content-Type":"application/json",...(opts.headers||{})}})}
async function ingest(req,env){
 let update;try{update=await req.json()}catch{return new Response("Invalid JSON",{status:400})}
 const m=update.message||update.channel_post,d=m?.document;
 if(!m||String(m.chat?.id)!==String(env.TELEGRAM_CHAT_ID)||!d)return new Response("Ignored");
 const filename=String(d.file_name||"");const size=Number(d.file_size||0);
 if(!filename.toLowerCase().endsWith(".pdf")||(d.mime_type&&d.mime_type!=="application/pdf")||size<1||size>MAX)return new Response("PDF rejected: max 20 MB");
 const dup=await rest(env,"telegram_pdf_sources?telegram_file_unique_id=eq."+encodeURIComponent(d.file_unique_id)+"&select=file_id");
 if(!dup.ok)return new Response("Metadata lookup failed",{status:502});
 if((await dup.json()).length)return new Response("Duplicate");
 const created=await rest(env,"telegram_pdf_files",{method:"POST",headers:{Prefer:"return=representation"},body:JSON.stringify({original_filename:filename,display_name:filename.replace(/\.pdf$/i,""),mime_type:"application/pdf",file_size_bytes:size,is_published:false})});
 if(!created.ok)return new Response("Metadata create failed",{status:502});
 const id=(await created.json())[0]?.id;if(!id)return new Response("No file ID",{status:502});
 const saved=await rest(env,"telegram_pdf_sources",{method:"POST",body:JSON.stringify({file_id:id,telegram_file_id:d.file_id,telegram_file_unique_id:d.file_unique_id,telegram_chat_id:m.chat.id,telegram_message_id:m.message_id})});
 if(!saved.ok)return new Response("Source metadata failed",{status:502});
 return new Response("PDF metadata saved; file remains in Telegram");
}
async function pdf(req,env,id,download){
 if(!/^[0-9a-f-]{36}$/i.test(id))return new Response("Not found",{status:404,headers:CORS});
 const auth=req.headers.get("Authorization")||"";
 const mr=await rest(env,"telegram_pdf_files?id=eq."+id+"&is_published=eq.true&select=id,display_name,file_size_bytes");
 if(!mr.ok)return new Response("Service unavailable",{status:502,headers:CORS});
 const meta=(await mr.json())[0];if(!meta)return new Response("Not found",{status:404,headers:CORS});
 const br=await rest(env,"telegram_pdf_batches?file_id=eq."+id+"&select=batch_id,batches(access_type,is_published)");
 if(!br.ok)return new Response("Service unavailable",{status:502,headers:CORS});
 const maps=await br.json();let permitted=maps.some(x=>x.batches?.is_published&&x.batches?.access_type==="free");
 if(!permitted&&auth.startsWith("Bearer ")){
  const user=await fetch(env.SUPABASE_URL.replace(/\/$/,"")+"/auth/v1/user",{headers:{apikey:env.SUPABASE_SERVICE_ROLE_KEY,Authorization:auth}});
  if(user.ok){const who=await user.json();for(const x of maps){if(!x.batches?.is_published)continue;
   const ar=await rest(env,"batch_access?student_id=eq."+encodeURIComponent(who.id)+"&batch_id=eq."+encodeURIComponent(x.batch_id)+"&select=batch_id");
   if(ar.ok&&(await ar.json()).length){permitted=true;break}
  }}
 }
 if(!permitted)return new Response("Forbidden",{status:403,headers:CORS});
 const sr=await rest(env,"telegram_pdf_sources?file_id=eq."+id+"&select=telegram_file_id");
 if(!sr.ok)return new Response("Service unavailable",{status:502,headers:CORS});
 const source=(await sr.json())[0];if(!source)return new Response("Not found",{status:404,headers:CORS});
 const info=await fetch("https://api.telegram.org/bot"+env.TELEGRAM_BOT_TOKEN+"/getFile?file_id="+encodeURIComponent(source.telegram_file_id));
 const data=await info.json();if(!data.ok||!data.result?.file_path)return new Response("Telegram file unavailable",{status:502,headers:CORS});
 const remote=await fetch("https://api.telegram.org/file/bot"+env.TELEGRAM_BOT_TOKEN+"/"+data.result.file_path);
 if(!remote.ok||!remote.body)return new Response("Telegram file unavailable",{status:502,headers:CORS});
 const name=String(meta.display_name||"document").replace(/[\\/:*?"<>|\r\n]/g,"_")+".pdf";
 return new Response(remote.body,{headers:{...CORS,"Content-Type":"application/pdf","Content-Disposition":(download?"attachment":"inline")+'; filename="'+name+'"',"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff"}});
}