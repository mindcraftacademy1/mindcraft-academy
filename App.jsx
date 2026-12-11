import { useEffect, useState } from 'react'
import { supabase, supabaseReady } from './supabase'

const courses = [
  { title: 'People & Influence Mastery', subtitle: 'Understand behavior, influence, and social dynamics.', lessons: ['Protect Yourself and Your Position','Understanding Human Behavior','Psychology of Persuasion','Power Dynamics and Social Influence','Reading People and Behavioral Patterns','Manipulation and Psychological Defense','Emotional Intelligence and Social Awareness','Applying Human Psychology in Real Life'] },
  { title: 'Mindset & Strategic Thinking', subtitle: 'Build clearer thinking and stronger decision habits.', lessons: ['Thinking Clearly','Decision-Making','Mental Models','Self-Discipline'] },
  { title: 'Attraction & Relationship Psychology', subtitle: 'Explore connection, communication, and relationship patterns.', lessons: ['Understanding Attraction','Communication Patterns','Boundaries and Respect','Healthy Relationship Dynamics'] }
]

export default function App() {
  const [mode, setMode] = useState('home')
  const [session, setSession] = useState(null)
  const [profile, setProfile] = useState(null)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [fullName, setFullName] = useState('')
  const [message, setMessage] = useState('')
  const [selectedCourse, setSelectedCourse] = useState(0)
  const [selectedLesson, setSelectedLesson] = useState(0)
  const [registrations, setRegistrations] = useState([])

  useEffect(() => {
    if (!supabaseReady) return
    supabase.auth.getSession().then(({ data }) => setSession(data.session))
    const { data: listener } = supabase.auth.onAuthStateChange((_event, next) => setSession(next))
    return () => listener.subscription.unsubscribe()
  }, [])

  useEffect(() => {
    async function loadProfile() {
      if (!session?.user) { setProfile(null); return }
      const { data } = await supabase.from('profiles').select('*').eq('id', session.user.id).maybeSingle()
      setProfile(data)
    }
    if (supabaseReady) loadProfile()
  }, [session])

  async function signUp(e) {
    e.preventDefault(); setMessage('')
    if (!supabaseReady) { setMessage('The cloud database is not connected yet. Complete the Supabase setup before accepting real student registrations.'); return }
    const { data, error } = await supabase.auth.signUp({ email, password, options: { data: { full_name: fullName } } })
    if (error) setMessage(error.message)
    else {
      if (data.user) await supabase.from('profiles').upsert({ id: data.user.id, full_name: fullName, email, role: 'student', status: 'pending' })
      setMessage('Registration submitted. Your account is pending admin approval.')
      setMode('login')
    }
  }

  async function signIn(e) {
    e.preventDefault(); setMessage('')
    if (!supabaseReady) { setMessage('Supabase is not connected yet. Sign-in is not available until setup is complete.'); return }
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) setMessage(error.message)
  }

  async function signOut() { if (supabaseReady) await supabase.auth.signOut(); setMode('home'); setMessage('') }

  async function loadRegistrations() {
    if (!supabaseReady) return
    const { data, error } = await supabase.from('profiles').select('id,full_name,email,status,created_at').eq('role','student').order('created_at',{ascending:false})
    if (error) setMessage(error.message); else setRegistrations(data || [])
  }

  async function updateStatus(id, status) {
    const { error } = await supabase.from('profiles').update({ status }).eq('id', id)
    if (error) setMessage(error.message); else loadRegistrations()
  }

  const isAdmin = profile?.role === 'admin'
  const isApproved = profile?.status === 'approved'

  return <div className="app">
    <header className="topbar"><a className="brand" onClick={() => setMode('home')}><span className="mark">M</span><span>MINDCRAFT <small>ACADEMY</small></span></a><div className="nav">{session ? <button className="textbtn" onClick={signOut}>Sign out</button> : <><button className="textbtn" onClick={() => setMode('login')}>Log in</button><button className="goldbtn small" onClick={() => setMode('signup')}>Enroll</button></>}</div></header>
    <main>
      {!session && mode === 'home' && <section className="hero"><div className="eyebrow">SELF-PACED ONLINE LEARNING</div><h1>Understand people.<br/><em>Think with clarity.</em></h1><p>Practical learning in human behavior, psychology, influence, and strategic thinking.</p><div className="actions"><button className="goldbtn" onClick={() => setMode('signup')}>Explore enrollment</button><button className="outlinebtn" onClick={() => setMode('login')}>Student login</button></div><div className="herofoot">LEARN AT YOUR OWN PACE <span>•</span> BUILD PRACTICAL UNDERSTANDING</div></section>}
      {!session && mode !== 'home' && <section className="auth panel"><div className="eyebrow">{mode === 'signup' ? 'JOIN THE ACADEMY' : 'WELCOME BACK'}</div><h2>{mode === 'signup' ? 'Create your account' : 'Student sign in'}</h2><p className="muted">Your learning journey, at your own pace.</p><form onSubmit={mode === 'signup' ? signUp : signIn}>{mode === 'signup' && <label>Full name<input value={fullName} onChange={e=>setFullName(e.target.value)} required placeholder="Your full name"/></label>}<label>Email address<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required placeholder="you@example.com"/></label><label>Password<input type="password" value={password} onChange={e=>setPassword(e.target.value)} required minLength="6" placeholder="At least 6 characters"/></label><button className="goldbtn full">{mode === 'signup' ? 'Submit registration' : 'Sign in'}</button></form><p className="switch">{mode === 'signup' ? 'Already registered?' : 'New to Mindcraft?'} <button onClick={()=>{setMode(mode === 'signup'?'login':'signup');setMessage('')}}>{mode === 'signup'?'Log in':'Create an account'}</button></p></section>}
      {session && !isAdmin && !isApproved && <section className="panel status"><div className="eyebrow">REGISTRATION STATUS</div><h2>Pending approval</h2><p>Your registration has been received. The academy admin must approve your account before course access is enabled.</p><button className="outlinebtn" onClick={signOut}>Sign out</button></section>}
      {session && isApproved && !isAdmin && <section><div className="eyebrow">STUDENT PORTAL</div><h1 className="pageTitle">Your learning space.</h1><p className="muted">Choose a course to continue learning.</p><div className="coursegrid">{courses.map((c,i)=><article className="course panel" key={c.title}><div className="courseNo">PROGRAM 0{i+1}</div><h3>{c.title}</h3><p>{c.subtitle}</p><button className="outlinebtn" onClick={()=>{setSelectedCourse(i);setSelectedLesson(0);setMode('lesson')}}>View lessons</button></article>)}</div>{mode==='lesson' && <div className="panel lesson"><h2>{courses[selectedCourse].title}</h2><div className="lessonlayout"><aside>{courses[selectedCourse].lessons.map((l,i)=><button className={selectedLesson===i?'lessonactive':'lessonitem'} onClick={()=>setSelectedLesson(i)}>{i+1}. {l}</button>)}</aside><div><div className="eyebrow">LESSON {selectedLesson+1}</div><h3>{courses[selectedCourse].lessons[selectedLesson]}</h3><p className="muted">Your lesson PDF or learning material will appear here after the admin uploads it.</p></div></div></div>}</section>}
      {session && isAdmin && <section><div className="eyebrow">ADMIN PORTAL</div><h1 className="pageTitle">Academy overview.</h1><p className="muted">Manage student access and registrations.</p><div className="panel"><div className="rowhead"><h2>Student registrations</h2><button className="outlinebtn" onClick={loadRegistrations}>Refresh</button></div>{registrations.length===0?<p className="muted">No registrations loaded. Tap Refresh.</p>:registrations.map(r=><div className="registration" key={r.id}><div><strong>{r.full_name || 'Student'}</strong><div className="muted">{r.email} · {r.status}</div></div><div className="actions">{r.status!=='approved'&&<button className="goldbtn small" onClick={()=>updateStatus(r.id,'approved')}>Approve</button>}<button className="outlinebtn small" onClick={()=>updateStatus(r.id,'rejected')}>Reject</button></div></div>)}</div></section>}
      {session && !isAdmin && isApproved && mode==='lesson' && null}
      {message && <div className="notice">{message}</div>}
      {!supabaseReady && <div className="setupnote"><strong>Setup status: not connected yet.</strong><br/>This is the website starter. Real accounts, approvals, and shared progress become active only after Supabase is configured and its security policies are installed.</div>}
    </main>
    <footer>© 2026 MINDCRAFT ACADEMY <span>LEARN • UNDERSTAND • APPLY</span></footer>
  </div>
}
