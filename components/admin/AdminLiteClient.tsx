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
  const [role,setRole] = useState('moderator');
  const [externalId,setExternalId] = useState('');
  const [draft,setDraft] = useState<null | {title:string;content:string;decision:string;
    revision:number;fingerprint:string;sources:{name:string;url:string}[];
    metadata:{externalId:string;editorialV1:{method:string;limits:string;dataset:string}}}>(null);

  async function action(body:object) {
    const result = await fetch('/api/admin-lite',{method:'POST',headers:{'Content-Type':'application/json'},
      body:JSON.stringify(body),cache:'no-store'});
    if (!result.ok) throw new Error('Acceso o revisión no válidos');
    return (await result.json()).data;
  }

  function clearData() {
    setStats(null);setPosts([]);setComments([]);setDraft(null);setMessage(null);setApiKey('');
  }

  async function vote(decision:'approved'|'rejected') {
    if (!draft || !window.confirm(decision==='approved' ? '¿Aprobar y publicar en el CMS esta revisión?' : '¿Rechazar esta revisión?')) return;
    try {
      const result = await action({action:'vote',vote:{externalId:draft.metadata.externalId,
        fingerprint:draft.fingerprint,revision:draft.revision,decision}});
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

  async function privateFetch(path: string, init?: RequestInit) {
    const response = await fetch(path, {
      ...init,
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        ...(init?.headers || {})
      }
    });
    if (!response.ok) throw new Error('Request privado rechazado.');
    return response.json();
  }

  async function loadData() {
    setMessage(null);
    try {
      if (sessions) {
        if (apiKey) {
          await action({action:'login',role,secret:apiKey});
          setApiKey('');
        }
        if (role==='reviewer') {
          setDraft(null);
          setDraft(await action({action:'preview',externalId}));
        } else {
          const overview = await action({action:'overview'});
          setPosts(overview.posts);setStats(overview.stats);setComments(overview.comments);
        }
        return;
      }
      const [statsResponse, commentsResponse, postsResponse] = await Promise.all([
        privateFetch('/api/private/stats'),
        privateFetch('/api/private/comments?status=pending'),
        privateFetch('/api/private/posts?perPage=8')
      ]);
      setStats(statsResponse.data);
      setComments(commentsResponse.data.items);
      setPosts(postsResponse.data.items);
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
      await privateFetch(`/api/private/comments/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status })
      });
      await loadData();
    } catch {
      setMessage('No se pudo moderar el comentario.');
    }
  }

  return (
    <div>
      <div className="form-panel" style={{ marginBottom: 20 }}>
        <label>
          {sessions ? 'Clave del rol para iniciar sesión' : 'API key privada'}
          <input value={apiKey} onChange={(event) => setApiKey(event.target.value)} type="password" />
        </label>
        {sessions && <>
          <label>Rol<select value={role} onChange={e=>{clearData();setRole(e.target.value);}}>
            <option value="moderator">Moderación</option><option value="reviewer">Revisión editorial</option>
          </select></label>
          {role==='reviewer' && <label>ID del borrador<input value={externalId} onChange={e=>{setDraft(null);setExternalId(e.target.value);}} /></label>}
          <button type="button" className="share-button" onClick={async()=>{
            clearData();try {await action({action:'logout'});} catch {setMessage('Cierre de sesión sin confirmar.');}
          }}>Cerrar sesión</button>
        </>}
        <button className="button" onClick={loadData} type="button" style={{ marginTop: 12 }}>
          Cargar administración
        </button>
        {message && <p>{message}</p>}
      </div>

      {draft && <section aria-label="Revisión del borrador">
        <h2>{draft.title}</h2><p>{draft.content}</p>
        <h3>{draft.metadata.editorialV1.dataset}</h3>
        <p>{draft.metadata.editorialV1.method}</p><p>{draft.metadata.editorialV1.limits}</p>
        {draft.sources.map((s,i)=><p key={i}><a href={s.url} target="_blank" rel="noopener noreferrer">{s.name}</a></p>)}
        <p>Revisión {draft.revision} · {draft.decision}</p>
        {draft.decision==='pending' && <>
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
