
import React,{useEffect,useState,createContext,useContext} from 'react';
import {Routes,Route,Link,Navigate,useNavigate,useParams} from 'react-router-dom';
import {Palette,Heart,MessageCircle,Upload,Users,ShieldCheck,LogOut,Menu,Plus,Image as ImageIcon,Flag,Sparkles,Home,UserRound,Eye,EyeOff} from 'lucide-react';
import api from './api';

const Auth=createContext(null);
const useAuth=()=>useContext(Auth);
function App() {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (localStorage.getItem('token')) {
      api.get('/auth/me')
        .then(r => setUser(r.data.user))
        .catch(() => localStorage.removeItem('token'))
        .finally(() => setReady(true));
    } else {
      setReady(true);
    }
  }, []);

  const login = data => {
    localStorage.setItem('token', data.token);
    setUser(data.user);
  };

  const logout = () => {
    localStorage.removeItem('token');
    setUser(null);
  };

  if (!ready) {
    return <div className="loading">Preparing your creative space…</div>;
  }

  return (
    <Auth.Provider value={{ user, login, logout }}>
      <div className="app">
        <Header />

        <main className="container">
          <Routes>
            <Route path="/" element={<Gallery />} />

            {/* Parent login */}
            <Route
              path="/login"
              element={user ? <Navigate to="/" /> : <AuthPage />}
            />

            {/* Admin login */}
            <Route
              path="/admin-login"
              element={
                user
                  ? <Navigate to={user.role === 'admin' ? '/admin' : '/'} />
                  : <AuthPage adminLogin />
              }
            />

            <Route
              path="/register"
              element={user ? <Navigate to="/" /> : <AuthPage register />}
            />

            <Route
              path="/upload"
              element={<Private><UploadPage /></Private>}
            />

            <Route path="/forum" element={<Forum />} />

            <Route
              path="/profile"
              element={<Private><Profile /></Private>}
            />

            <Route path="/artwork/:id" element={<ArtworkDetail />} />

            <Route
              path="/admin"
              element={<Private admin><Admin /></Private>}
            />

            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </main>

        <footer>
          Made with <Heart size={14} fill="currentColor" /> for little creators and the people who cheer them on.
        </footer>
      </div>
    </Auth.Provider>
  );
}
function Header() {
  const { user, logout } = useAuth();
  const [open, setOpen] = useState(false);

  return (
    <header className="topbar">
      <div className="nav container">

        <Link to="/" className="brand">
          <span className="brand-icon">
            <Palette />
          </span>

          <span>
            little<span className="brand-accent">canvas</span>
            <small>CREATE · SHARE · GROW</small>
          </span>
        </Link>

        <button
          className="mobile-menu"
          onClick={() => setOpen(!open)}
        >
          <Menu />
        </button>

        <nav className={open ? 'show' : ''}>

          {(!user || user.role === 'parent') && (
  <>
    <Link to="/">Discover</Link>
    <Link to="/forum">Parent circle</Link>
  </>
)}

          {user && (
  <>
    {user.role === 'parent' && (
      <>
        <Link to="/upload">Share artwork</Link>
        <Link to="/profile">My space</Link>
      </>
    )}

    {user.role === 'admin' && (
      <Link to="/admin">Admin Dashboard</Link>
    )}

    <button className="nav-login" onClick={logout}>
      <LogOut size={16} /> Sign out
    </button>
  </>
)}

{!user && (
  <>
    <Link to="/login">Parent Login</Link>
    <Link to="/admin-login">Admin Login</Link>
    <Link className="button small" to="/register">
      Join the community
    </Link>
  </>
)}

        </nav>
      </div>
    </header>
  );
}function Private({children,admin=false}){const {user}=useAuth();if(!user)return <Navigate to="/login"/>;if(admin&&user.role!=='admin')return <Navigate to="/"/>;return children}
function AuthPage({ register = false, adminLogin = false }) {
  const { login } = useAuth();
  const nav = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    password: ''
  });

  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const submit = async e => {
    e.preventDefault();
    setBusy(true);
    setError('');

    try {
      const r = await api.post(
        `/auth/${register ? 'register' : 'login'}`,
        form
      );

      // Check whether the account has admin access
      if (adminLogin && r.data.user.role !== 'admin') {
        setError('This account does not have admin access.');
        return;
      }

      login(r.data);

      // Redirect based on account type
      nav(adminLogin ? '/admin' : '/');

    } catch (err) {
      setError(
        err.response?.data?.message || 'Something went wrong.'
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-wrap">

      <div className="auth-art">
        <span className="eyebrow">A LITTLE SPACE TO SHINE</span>
        <h1>Every little masterpiece deserves a big cheer.</h1>
        <p>
          A warm, parent-led community celebrating imagination,
          one creation at a time.
        </p>
        <div className="art-doodle">✿　✧　☀　✿</div>
      </div>

      <form className="panel auth-form" onSubmit={submit}>

        <div className="eyebrow">
          {adminLogin
            ? 'ADMINISTRATOR ACCESS'
            : register
              ? 'WELCOME TO THE CIRCLE'
              : 'WELCOME BACK'}
        </div>

        <h2>
          {adminLogin
            ? 'Admin Login'
            : register
              ? 'Create your parent account'
              : 'Log in to your space'}
        </h2>

        <p className="muted">
          {adminLogin
            ? 'Sign in to manage the creative community.'
            : register
              ? 'Join a kind community of creative families.'
              : 'Your creative community is waiting.'}
        </p>

        {register && (
          <label>
            Your name
            <input
              required
              maxLength="80"
              value={form.name}
              onChange={e =>
                setForm({ ...form, name: e.target.value })
              }
              placeholder="Parent or guardian name"
            />
          </label>
        )}

        <label>
          Email address
          <input
            required
            type="email"
            value={form.email}
            onChange={e =>
              setForm({ ...form, email: e.target.value })
            }
            placeholder="you@example.com"
          />
        </label>

        <label>
  Password
  <div style={{ position: 'relative' }}>
    <input
      required
      minLength="8"
      type={showPassword ? "text" : "password"}
      value={form.password}
      onChange={e =>
        setForm({ ...form, password: e.target.value })
      }
      placeholder="At least 8 characters"
      style={{ paddingRight: '45px' }}
    />

    <button
      type="button"
      onClick={() => setShowPassword(!showPassword)}
      aria-label={showPassword ? 'Hide password' : 'Show password'}
      style={{
        position: 'absolute',
        right: '12px',
        top: '50%',
        transform: 'translateY(-50%)',
        border: 'none',
        background: 'transparent',
        cursor: 'pointer',
        padding: '5px',
        color: '#6b625c'
      }}
    >
      {showPassword ? <EyeOff size={19} /> : <Eye size={19} />}
    </button>
  </div>
</label>

        {error && <div className="error">{error}</div>}

        <button className="button full" disabled={busy}>
          {busy
            ? 'Please wait…'
            : adminLogin
              ? 'Admin Login'
              : register
                ? 'Create account'
                : 'Log in'}
        </button>

        <p className="form-foot">
          {adminLogin ? (
            <>
              Parent account? <Link to="/login">Parent Login</Link>
            </>
          ) : register ? (
            <>
              Already part of the circle? <Link to="/login">Log in</Link>
            </>
          ) : (
            <>
              New to littlecanvas? <Link to="/register">Create an account</Link>
            </>
          )}
        </p>

      </form>
    </div>
  );
}

function Gallery(){const {user}=useAuth();const [items,setItems]=useState([]),[category,setCategory]=useState('All'),[loading,setLoading]=useState(true);
 useEffect(()=>{setLoading(true);api.get('/artworks',{params:{category}}).then(r=>setItems(r.data)).catch(()=>setItems([])).finally(()=>setLoading(false))},[category]);
 const shown = items;
 return <><section className="hero"><div className="hero-copy"><span className="eyebrow"><Sparkles size={14}/> A GALLERY OF LITTLE WONDERS</span><h1>Big imagination.<br/><em>Little hands.</em></h1><p>A happy place where young creators shine and families grow together.</p><div className="hero-actions"><Link className="button" to={user?'/upload':'/register'}><Plus size={17}/> Share a creation</Link><Link className="text-link" to="/forum">Meet the parent circle <span>→</span></Link></div><div className="hero-note"><span className="avatars">✿ ☀ ✦</span> A community built on kindness & encouragement</div></div><div className="hero-visual"><div className="sun"></div><div className="paint-card card-one">🎨<small>MAKE</small></div><div className="paint-card card-two">🌈<small>IMAGINE</small></div><div className="paint-card card-three">🌼<small>SHARE</small></div><div className="hero-caption">little minds, colourful worlds</div></div></section><section className="section-head"><div><span className="eyebrow">THE COMMUNITY GALLERY</span><h2>Fresh from the easel <span>✳</span></h2><p className="muted">Every piece tells a story. Leave a little encouragement.</p></div><div className="filters">{['All','Drawing','Painting','Craft','Other'].map(c=><button key={c} className={category===c?'active':''} onClick={()=>setCategory(c)}>{c}</button>)}</div></section>{loading?<div className="loading">Finding colourful creations…</div>:<div className="gallery-grid">{shown.map((a,i)=><ArtworkCard key={a._id} item={a} index={i}/>)}</div>}{!loading&&!shown.length&&<div className="empty"><ImageIcon size={32}/><h3>No creations here yet</h3><p>Be the first to share something wonderful!</p></div>}<section className="community-banner"><div><span className="eyebrow">GROW TOGETHER</span><h2>Behind every little artist<br/>is a cheering grown-up.</h2><p>Swap ideas, share activities and support one another.</p></div><Link className="button light" to="/forum">Visit parent circle <span>→</span></Link></section></>}

function ArtworkCard({item,index}) {
  const {user} = useAuth();
  const [liked,setLiked] = useState(false);
  const [count,setCount] = useState(item.likes?.length || 0);

  const like = async () => {
    if (!user) {
      return alert('Please log in to encourage a creator.');
    }

    try {
      const r = await api.post(`/artworks/${item._id}/like`);
      setLiked(r.data.liked);
      setCount(r.data.likes);
    } catch (error) {
      alert(error.response?.data?.message || 'Unable to like artwork.');
    }
  };

  return (
    <article className="art-card">
      <Link to={`/artwork/${item._id}`} className="art-image">
        <img src={item.image} alt={item.title} />
        <span className="category-tag">{item.category}</span>
      </Link>

      <div className="art-info">
        <div className="art-meta">
          <span>{item.child?.ageGroup} years</span>
          <span>BY {item.parent?.name}</span>
        </div>

        <Link to={`/artwork/${item._id}`}>
          <h3>{item.title}</h3>
        </Link>

        <p>{item.description}</p>

        <div className="art-bottom">
          <span className="creator">
            ✿ {item.child?.displayName}
          </span>

          <button
            className={liked ? 'liked' : 'like-btn'}
            onClick={like}
          >
            <Heart size={17} fill={liked ? 'currentColor' : 'none'} />
            {count}
          </button>
        </div>
      </div>
    </article>
  );
}

function UploadPage() {
  const [children, setChildren] = useState([]);
  const [form, setForm] = useState({
    title: '',
    description: '',
    category: 'Drawing',
    child: ''
  });
  const [file, setFile] = useState(null);
  const [msg, setMsg] = useState('');

  useEffect(() => {
    api.get('/children')
      .then(r => setChildren(r.data))
      .catch(() => {});
  }, []);

  const submit = async e => {
    e.preventDefault();
    setMsg('');

    if (!file) {
      return setMsg('Please choose an image.');
    }

    const data = new FormData();

    Object.entries(form).forEach(([k, v]) => data.append(k, v));
    data.append('image', file);

    try {
      const r = await api.post('/artworks', data);

      setMsg(r.data.message);

      setForm({
        title: '',
        description: '',
        category: 'Drawing',
        child: ''
      });

      setFile(null);
      e.target.reset();

    } catch (err) {
      setMsg(err.response?.data?.message || 'Upload failed.');
    }
  };

  return (
    <div className="page-narrow">
      <span className="eyebrow">SHARE THE JOY</span>

      <h1 className="page-title">
        Add a little masterpiece <span>✿</span>
      </h1>

      <p className="muted">
        Share your child's creativity with the whole community.
        Your artwork will appear in the gallery immediately.
      </p>

      <form className="panel form-grid" onSubmit={submit}>

        <label>
          Artwork title
          <input
            required
            maxLength="100"
            value={form.title}
            onChange={e => setForm({...form, title: e.target.value})}
            placeholder="e.g. My magical garden"
          />
        </label>

        <label>
          Child profile
          <select
            required
            value={form.child}
            onChange={e => setForm({...form, child: e.target.value})}
          >
            <option value="">Choose a profile</option>
            {children.map(c => (
              <option value={c._id} key={c._id}>
                {c.displayName} · {c.ageGroup}
              </option>
            ))}
          </select>
        </label>

        <label>
          Category
          <select
            value={form.category}
            onChange={e => setForm({...form, category: e.target.value})}
          >
            {['Drawing', 'Painting', 'Craft', 'Other'].map(x => (
              <option key={x}>{x}</option>
            ))}
          </select>
        </label>

        <label className="wide">
          A few words about it
          <textarea
            maxLength="500"
            rows="3"
            value={form.description}
            onChange={e => setForm({...form, description: e.target.value})}
            placeholder="Tell us the story behind this creation…"
          />
        </label>

        <label className="wide">
          Artwork image
          <input
            required
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={e => setFile(e.target.files[0])}
          />
          <small className="hint">
            JPG, PNG or WEBP · maximum 5 MB.
            Avoid images containing identifying details.
          </small>
        </label>

        {msg && <div className="notice wide">{msg}</div>}

        <button className="button wide">
          <Upload size={17} /> Share artwork
        </button>

      </form>
    </div>
  );
}
function ChildManager(){const [children,setChildren]=useState([]),[name,setName]=useState(''),[age,setAge]=useState('5–7'),[msg,setMsg]=useState('');const load=()=>api.get('/children').then(r=>setChildren(r.data));useEffect(()=>{load()},[]);const add=async e=>{e.preventDefault();try{await api.post('/children',{displayName:name,ageGroup:age});setName('');setMsg('Child profile added.');load()}catch(err){setMsg(err.response?.data?.message||'Could not add profile.')}};return <div className="panel child-panel"><h3><Users size={18}/> Child profiles</h3><p className="muted">Use a nickname or first name only.</p><form className="inline-form" onSubmit={add}><input required maxLength="40" placeholder="Display name" value={name} onChange={e=>setName(e.target.value)}/><select value={age} onChange={e=>setAge(e.target.value)}>{['Under 5','5–7','8–10','11–13','14–17'].map(x=><option>{x}</option>)}</select><button className="button small"><Plus size={15}/> Add</button></form>{msg&&<p className="notice">{msg}</p>}<div className="child-list">{children.map(c=><span key={c._id}>✿ {c.displayName} <small>{c.ageGroup}</small></span>)}</div></div>}
function Forum(){const {user}=useAuth(),[posts,setPosts]=useState([]),[form,setForm]=useState({title:'',body:'',topic:'Creative Ideas'}),[msg,setMsg]=useState('');const load=()=>api.get('/discussions').then(r=>setPosts(r.data)).catch(()=>{});useEffect(()=>{load()},[]);const submit=async e=>{e.preventDefault();if(!user)return setMsg('Please log in to start a discussion.');try{await api.post('/discussions',form);setForm({title:'',body:'',topic:'Creative Ideas'});setMsg('Your discussion has been posted.');load()}catch(err){setMsg(err.response?.data?.message||'Could not post.')}};return <><div className="page-heading"><span className="eyebrow">A KINDER CORNER OF THE INTERNET</span><h1>Parent circle <span>♡</span></h1><p>Ideas, little wins and helpful conversations — we're better together.</p></div><div className="forum-layout"><form className="panel post-form" onSubmit={submit}><h3>Start a conversation</h3><label>Topic<select value={form.topic} onChange={e=>setForm({...form,topic:e.target.value})}>{['Creative Ideas','Parenting','Activities','Questions'].map(x=><option>{x}</option>)}</select></label><label>Title<input required maxLength="120" value={form.title} onChange={e=>setForm({...form,title:e.target.value})} placeholder="What would you like to talk about?"/></label><label>Your message<textarea required maxLength="2000" rows="5" value={form.body} onChange={e=>setForm({...form,body:e.target.value})} placeholder="Share your thoughts…"/></label>{msg&&<p className="notice">{msg}</p>}<button className="button full">Post discussion</button></form><div className="discussion-list">{posts.length===0&&<div className="empty"><MessageCircle/><h3>Start the first conversation</h3><p>Share an idea or ask the community.</p></div>}{posts.map(p=><article className="panel discussion" key={p._id}><span className="topic-tag">{p.topic}</span><h3>{p.title}</h3><p>{p.body}</p><div className="discussion-foot"><span>By {p.parent?.name||'Parent'} · {new Date(p.createdAt).toLocaleDateString()}</span><span><MessageCircle size={15}/> {p.comments?.length||0}</span></div><CommentBox id={p._id} type="discussions" onDone={load}/></article>)}</div></div></>}
function CommentBox({ id, type, onDone }) {
  const { user } = useAuth();

  const [text, setText] = useState('');
  const [show, setShow] = useState(false);
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState('');

  const loadComments = async () => {
    setLoading(true);

    try {
      const response = await api.get(`/${type}`);

      const post = response.data.find(
        item => item._id === id
      );

      setComments(post?.comments || []);

    } catch (err) {
      setMsg('Unable to load comments.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (show) {
      loadComments();
    }
  }, [show]);

  const submit = async e => {
    e.preventDefault();

    if (!user) {
      return setMsg('Log in to comment.');
    }

    try {
      await api.post(`/${type}/${id}/comments`, { text });

      setText('');
      setMsg('Comment added successfully.');

      await loadComments();
      onDone?.();

    } catch (err) {
      setMsg(
        err.response?.data?.message || 'Could not comment.'
      );
    }
  };

  return (
    <div className="comment-area">

      <button
        className="subtle-btn"
        onClick={() => setShow(!show)}
      >
        <MessageCircle size={15} />
        {show ? 'Hide comments' : 'View comments'}
      </button>

      {show && (
        <div className="comment-list">

          {loading && <p>Loading comments...</p>}

          {!loading && comments.length === 0 && (
            <p>No comments yet.</p>
          )}

          {!loading && comments.map((comment, index) => (
            <div className="comment-item" key={comment._id || index}>
              <strong>
                {comment.user?.name || 'Parent'}
              </strong>

              <p>{comment.text}</p>
            </div>
          ))}

          <form className="comment-form" onSubmit={submit}>
            <input
              value={text}
              onChange={e => setText(e.target.value)}
              maxLength="500"
              placeholder="Write something encouraging..."
              required
            />

            <button className="button small">
              Send
            </button>
          </form>

          {msg && <small>{msg}</small>}

        </div>
      )}

    </div>
  );
}
function ArtworkDetail() {
  const { id } = useParams();
  const { user } = useAuth();

  const [item, setItem] = useState(null);
  const [error, setError] = useState('');
  const [liked, setLiked] = useState(false);
  const [likeCount, setLikeCount] = useState(0);

  const [showReport, setShowReport] = useState(false);
  const [reason, setReason] = useState('');
  const [reportMsg, setReportMsg] = useState('');
  const [reporting, setReporting] = useState(false);

  useEffect(() => {
  setItem(null);
  setError('');

  api.get(`/artworks/${id}`)
    .then(response => {
      const artwork = response.data;

      setItem(artwork);
      setLikeCount(artwork.likes?.length || 0);

      setLiked(
        user
          ? artwork.likes?.some(
              like => String(like) === String(user.id)
            )
          : false
      );
    })
    .catch(err => {
      setError(
        err.response?.data?.message || 'Artwork not found.'
      );
    });

}, [id]);
const likeArtwork = async () => {
  if (!user) {
    return alert('Please log in to encourage a creator.');
  }

  try {
    const response = await api.post(`/artworks/${id}/like`);

    setLiked(response.data.liked);
    setLikeCount(response.data.likes);

  } catch (err) {
    alert(
      err.response?.data?.message || 'Unable to like artwork.'
    );
  }
};
  const submitReport = async (e) => {
    e.preventDefault();

    if (!reason.trim()) {
      return setReportMsg('Please enter a reason.');
    }

    setReporting(true);

    try {
      const response = await api.post(
        `/artworks/${id}/report`,
        { reason }
      );

      setReportMsg(response.data.message);
      setReason('');
      setShowReport(false);

    } catch (err) {
      setReportMsg(
        err.response?.data?.message || 'Unable to submit report.'
      );
    } finally {
      setReporting(false);
    }
  };

  if (error) {
    return <div className="empty">{error}</div>;
  }

  if (!item) {
    return <div className="loading">Loading artwork...</div>;
  }

  return (
    <div className="detail-layout">

      <img src={item.image} alt={item.title} />

      <div>
        <span className="eyebrow">{item.category}</span>

        <h1>{item.title}</h1>

        <p>{item.description}</p>

        <p>
          Created by {item.child?.displayName}
        </p>
        <button
  className={liked ? 'liked' : 'like-btn'}
  onClick={likeArtwork}
>
  <Heart
    size={17}
    fill={liked ? 'currentColor' : 'none'}
  />
  {likeCount}
</button>

        {/* Report Artwork */}
        {user?.role === 'parent' && (
          <div className="panel">

            <button
              className="subtle-btn"
              onClick={() => setShowReport(!showReport)}
            >
              <Flag size={16} />
              {showReport ? 'Cancel Report' : 'Report Artwork'}
            </button>

            {showReport && (
              <form onSubmit={submitReport}>

                <label>
                  Why are you reporting this artwork?

                  <textarea
                    required
                    maxLength={500}
                    rows={4}
                    value={reason}
                    onChange={e => setReason(e.target.value)}
                    placeholder="Please explain your concern..."
                  />
                </label>

                <button
                  className="button small"
                  disabled={reporting}
                >
                  {reporting ? 'Submitting...' : 'Submit Report'}
                </button>

              </form>
            )}

            {reportMsg && (
              <p className="notice">{reportMsg}</p>
            )}

          </div>
        )}

        {/* Comments */}
        <div className="panel">

          <h3>Comments</h3>

          {item.comments?.map((comment, index) => (
            <p key={index}>
              {comment.user?.name || 'Parent'}: {comment.text}
            </p>
          ))}

          <CommentBox
            id={id}
            type="artworks"
            onDone={() =>
              api.get(`/artworks/${id}`)
                .then(response => setItem(response.data))
            }
          />

        </div>
      </div>
    </div>
  );
}
function Profile() {
  const { user } = useAuth();
  const [items, setItems] = useState([]);
  const [children, setChildren] = useState([]);
  const [msg, setMsg] = useState('');

const deleteArtwork = async (id) => {
  const confirmed = window.confirm(
    'Are you sure you want to delete this artwork?'
  );

  if (!confirmed) return;

  try {
    const response = await api.delete(`/artworks/${id}`);

    setItems(current => current.filter(a => a._id !== id));
    setMsg(response.data.message);

  } catch (err) {
    setMsg(
      err.response?.data?.message || 'Unable to delete artwork.'
    );
  }
};

  useEffect(() => {
    api.get('/artworks/mine').then(r => setItems(r.data));
    api.get('/children').then(r => setChildren(r.data));
  }, []);

  return (
    <>
      <div className="page-heading">
        <span className="eyebrow">YOUR LITTLE CORNER</span>
        <h1>Hello, {user.name.split(' ')[0]} <span>✿</span></h1>
        <p>Manage your family profiles and see your shared creations.</p>
      </div>

      <div className="stats-row">
        <div className="panel stat">
          <b>{children.length}</b>
          <span>Child profiles</span>
        </div>

        <div className="panel stat">
          <b>{items.length}</b>
          <span>Shared artworks</span>
        </div>
      </div>

      {/* Child profile management */}
      <ChildManager />

      <h2>Your shared artworks</h2>

      <div className="submission-list">
  {items.map(a => (
    <div className="panel submission" key={a._id}>

      <Link
        to={`/artwork/${a._id}`}
        style={{
          textDecoration: 'none',
          color: 'inherit',
          display: 'flex',
          alignItems: 'center',
          gap: '15px',
          flex: 1
        }}
      >
        <img src={a.image} alt={a.title} />

        <div>
          <b>{a.title}</b>
          <small>{a.category} · {a.child?.displayName}</small>
        </div>
      </Link>

      <button
        className="button small"
        onClick={() => deleteArtwork(a._id)}
      >
        Delete
      </button>

    </div>
  ))}
</div>
    </>
  );
}
function Admin() {
  const [stats, setStats] = useState(null);
  const [items, setItems] = useState([]);
  const [reports, setReports] = useState([]);
  const [tab, setTab] = useState('artworks');
  const [msg, setMsg] = useState('');

  const load = () => {
    api.get('/admin/stats').then(r => setStats(r.data));
    api.get('/admin/artworks').then(r => setItems(r.data));
    api.get('/admin/reports').then(r => setReports(r.data));
  };

  useEffect(() => {
    load();
  }, []);

  const reportStatus = async (id, status) => {
    try {
      await api.patch(`/admin/reports/${id}`, { status });
      setMsg(`Report ${status}.`);
      load();
    } catch (err) {
      setMsg(err.response?.data?.message || 'Unable to update report.');
    }
  };

  return (
    <>
      <div className="page-heading">
        <span className="eyebrow">COMMUNITY MANAGEMENT</span>
        <h1>Admin Dashboard <ShieldCheck /></h1>
        <p>Manage the creative community and help keep it safe.</p>
      </div>

      {/* Dashboard Statistics */}
      {stats && (
        <div className="stats-row">
          {[
            ['Parents', stats.users],
            ['Child profiles', stats.children],
            ['Artworks', stats.artworks],
            ['Discussions', stats.discussions],
            ['Open reports', stats.reports]
          ].map(([label, value]) => (
            <div className="panel stat" key={label}>
              <b>{value}</b>
              <span>{label}</span>
            </div>
          ))}
        </div>
      )}

      {/* Management Tabs */}
      <div className="tabs">
        <button
          className={tab === 'artworks' ? 'active' : ''}
          onClick={() => setTab('artworks')}
        >
          Artwork Management
        </button>

        <button
          className={tab === 'reports' ? 'active' : ''}
          onClick={() => setTab('reports')}
        >
          Reports ({reports.filter(r => r.status === 'open').length})
        </button>
      </div>

      {msg && <p className="notice">{msg}</p>}

      {/* Artwork Management */}
      {tab === 'artworks' && (
        <div className="admin-list">
          {items.length === 0 ? (
            <div className="panel">
              <p>No artworks uploaded yet.</p>
            </div>
          ) : (
            items.map(a => (
              <div className="panel admin-item" key={a._id}>
                <img src={a.image} alt={a.title} />

                <div className="admin-copy">
                  <b>{a.title}</b>

                  <p>{a.description}</p>

                  <small>
                    By {a.parent?.name} · {a.child?.displayName} · {a.category}
                  </small>

                  <p>
                    <small>
                      Uploaded: {new Date(a.createdAt).toLocaleDateString()}
                    </small>
                  </p>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Report Management */}
      {tab === 'reports' && (
        <div className="admin-list">
          {reports.length === 0 ? (
            <div className="panel">
              <p>No reports submitted yet.</p>
            </div>
          ) : (
            reports.map(r => (
              <div className="panel report-item" key={r._id}>
                <div>
                  <b>{r.targetType} report</b>

                  <p>{r.reason}</p>

                  <small>
                    Reported by {r.reporter?.name} · {r.status}
                  </small>

                  {/* View Reported Artwork */}
                  {r.targetType === 'artwork' && (
                    <p>
                      <Link
                        to={`/artwork/${r.target}`}
                        className="button small"
                      >
                        <ImageIcon size={15} />
                        View Artwork
                      </Link>
                    </p>
                  )}
                </div>

                {r.status === 'open' && (
                  <div className="admin-actions">
                    <button
                      className="button small"
                      onClick={() => reportStatus(r._id, 'reviewed')}
                    >
                      Mark Reviewed
                    </button>

                    <button
                      className="button light small"
                      onClick={() => reportStatus(r._id, 'dismissed')}
                    >
                      Dismiss
                    </button>
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </>
  );
}export default App;
