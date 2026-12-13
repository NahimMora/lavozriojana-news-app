'use client';

import { useEffect, useState } from 'react';

type Stats = {
  posts: number;
  publishedPosts: number;
  totalViews: number;
  pendingComments: number;
  activeBanners: number;
  phoneLeads: number;
};

export function AdminLiteClient({sessions=false}: {sessions?:boolean}) {
  const [identity,setIdentity]=useState('');
  const [pending,setPending]=useState<{externalId:string;title:string}[]>([]);
  const [role,setRole] = useState('moderator');
  const [externalId,setExternalId] = useState('');
  const [draft,setDraft] = useState<null | {v2?:boolean;title:string;content:string;decision:string;
    revision:number;fingerprint:string;sources:{name:string;url:string}[];
    metadata:{externalId:string;editorialV1:{method:string;limits:string;dataset:string}}}>(null);

  async function action(body:object) {
    const result = await fetch('/api/admin-lite',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify(body),cache:'no-store'});
    if (!result.ok) throw new Error('Acceso o revisión no válidos');
    return (await result.json()).data;
  }

  function clearData() {
    setStats(null);setPosts([]);setComments([]);setDraft(null);setMessage(null);setApiKey('');setPending([]);
  }

  async function vote(decision:'approved'|'rejected') {
    if (!draft || !window.confirm(decision==='approved' ? '¿Aprobar y publicar en el CMS esta revisión?' : '¿Rechazar esta revisión?')) return;
    try {
      const result = await action({action:draft.v2?'vote2':'vote',vote:{externalId:draft.metadata.externalId,
        [draft.v2?'digest':'fingerprint']:draft.fingerprint,revision:draft.revision,decision}});
      setDraft(null);setMessage('Estado registrado en el CMS · '+result.status);
    } catch { setDraft(null);setMessage('Verificá la revisión antes de volver a decidir.'); }
  }

  const [apiKey, setApiKey] = useState('');
  const [stats, setStats] = useState<Stats | null>(null);
  const [comments, setComments] = useState<any[]>([]);
  const [posts, setPosts] = useState<any[]>([]);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    try { window.localStorage.removeItem('lvr_api_key'); } catch { /* Almacenamiento deshabilitado. */ }
  }, []);

  async function loadData() {
    setMessage(null);
    try {
      if (sessions) {
        if (apiKey) {
          await action({action:'login',id:identity,role,secret:apiKey});
          setApiKey('');
        }
        if (role!=='moderator') {
          setDraft(null);
          if(!externalId){setPending(await action({action:'list'}));return;}
          setDraft(await action({action:'preview',externalId}));
        } else {
          const overview = await action({action:'overview'});
          setPosts(overview.posts);setStats(overview.stats);setComments(overview.comments);
        }
        return;
      }
    } catch {
      clearData();setMessage('Revisá el acceso y los datos de la consulta.');
    }
  }

  async function moderateComment(id: number, status: 'approved' | 'rejected') {
    try {
      if (sessions) {
        await action({action:'moderate',id,status:status.toUpperCase()});
        await loadData();
        return;
      }
    } catch {
      setMessage('No se pudo moderar el comentario.');
    }
  }

  if(!sessions)return <p>Panel privado deshabilitado.</p>;
  return (
    <div>
      <div className="form-panel" style={{ marginBottom: 20 }}>
        <label>
          Cuenta<input value={identity} onChange={e=>{clearData();setIdentity(e.target.value);}}/>
          Credencial personal
          <input value={apiKey} onChange={(event) => setApiKey(event.target.value)} type="password" />
        </label>
        {sessions && <>
          <label>Rol<select value={role} onChange={e=>{clearData();setRole(e.target.value);}}>
            <option value="reader">Lectura</option><option value="editor">Edición</option><option value="moderator">Moderación</option><option value="reviewer">Revisión editorial</option>
          </select></label>
          {role!=='moderator' && <label>ID del borrador<input value={externalId} onChange={e=>{setDraft(null);setExternalId(e.target.value);}} /></label>}
          <button type="button" className="share-button" onClick={async()=>{
            clearData();try {await action({action:'logout'});} catch {setMessage('Cierre de sesión sin confirmar.');}
          }}>Cerrar sesión</button>
        </>}
        <button className="button" onClick={loadData} type="button" style={{ marginTop: 12 }}>
          Cargar administración
        </button>
        {message && <p>{message}</p>}
      </div>

      {pending.map(row=><button type="button" key={row.externalId} className="share-button"
          onClick={()=>{setDraft(null);setExternalId(row.externalId);}}>{row.title}</button>)}
      {draft && <section aria-label="Revisión del borrador">
        <h2>{draft.title}</h2><p>{draft.content}</p>
        <h3>{draft.metadata.editorialV1.dataset}</h3>
        <p>{draft.metadata.editorialV1.method}</p><p>{draft.metadata.editorialV1.limits}</p>
        {draft.sources.map((s,i)=><p key={i}><a href={s.url} target="_blank" rel="noopener noreferrer">{s.name}</a></p>)}
        <p>Revisión {draft.revision} · {draft.decision}</p>
        {role==='editor'&&draft.v2&&<form onSubmit={async event=>{
          event.preventDefault();
          const values=new FormData(event.currentTarget);
          try {await action({action:'edit',externalId,revision:draft.revision,digest:draft.fingerprint,
            title:values.get('title'),reason:values.get('reason')});await loadData();}
          catch{setDraft(null);setMessage('No se confirmó la edición. Recargá la revisión.');}
        }}>
          <label>Título<input name="title" defaultValue={draft.title} required/></label>
          <label>Motivo<input name="reason" minLength={5} required/></label>
          <button type="submit">Guardar otra revisión sin publicar</button>
        </form>}
        {role==='reviewer' && draft.decision==='pending' && <>
          <button type="button" className="button" onClick={()=>vote('approved')}>Aprobar y publicar</button>
          <button type="button" className="share-button" onClick={()=>vote('rejected')}>Rechazar</button>
        </>}
      </section>}
      {stats && (
        <div className="admin-grid">
          {Object.entries(stats).map(([key, value]) => (
            <div className="admin-card" key={key}>
              <span className="kicker">{key}</span>
              <strong style={{ display: 'block', fontSize: '2rem' }}>{String(value)}</strong>
            </div>
          ))}
        </div>
      )}

      <div className="section">
        <h2 className="section-title">Comentarios pendientes</h2>
        <div className="comment-list">
          {comments.length === 0 && <p className="muted">No hay comentarios pendientes cargados.</p>}
          {comments.map((comment) => (
            <div className="comment-item" key={comment.id}>
              <strong>{comment.authorName}</strong>
              <p>{comment.body}</p>
              <div className="form-row">
                <button className="button" type="button" onClick={() => moderateComment(comment.id, 'approved')}>
                  Aprobar
                </button>
                <button className="share-button" type="button" onClick={() => moderateComment(comment.id, 'rejected')}>
                  Rechazar
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="section">
        <h2 className="section-title">Posts recientes</h2>
        <div className="comment-list">
          {posts.map((post) => (
            <div className="comment-item" key={post.id}>
              <strong>{post.title}</strong>
              <p className="muted">
                {post.status} · {post.slug}
              </p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
