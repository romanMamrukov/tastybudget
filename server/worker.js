// Public, read-only consumer endpoint. Only the importer has D1 write credentials.
export default {
  async fetch(request,env) {
    const headers={'Access-Control-Allow-Origin':'*','Content-Type':'application/json; charset=utf-8',
      'X-Content-Type-Options':'nosniff','Cache-Control':'no-store'};
    const fail=(status,error)=>Response.json({error},{status,headers});
    if (new URL(request.url).pathname!=='/v1/lv/prices')return fail(404,'unknown endpoint');
    if (!['GET','HEAD'].includes(request.method))return fail(405,'read only');
    try {
      const rows=await env.DB.prepare(
        'SELECT a.version,a.chunks,p.seq,p.body FROM active a JOIN parts p ON a.version=p.version WHERE a.id=1 ORDER BY p.seq'
      ).raw({columnNames:false});
      if(!rows.length || rows.length!==rows[0][1] || rows.some((r,i)=>r[2]!==i))
        return fail(503,'no complete import');
      headers.ETag='"'+rows[0][0]+'"';
      headers['Cache-Control']='public, max-age=120, must-revalidate';
      if(request.headers.get('If-None-Match')===headers.ETag)return new Response(null,{status:304,headers});
      const body=request.method==='HEAD'?null:rows.map(row=>row[3]).join('');
      return new Response(body,{headers});
    }catch{return fail(503,'price data temporarily unavailable')}
  }
};
