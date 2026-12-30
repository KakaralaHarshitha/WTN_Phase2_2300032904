import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, Route, Routes, useParams } from 'react-router-dom';
import { MouseTracker, withCard } from '../components/Patterns';
import { useAuth } from '../context/AuthContext';

function WelcomeCard({ name, topic }) {
  return <><span className="lab-icon">01</span><h3>Hello, {name}</h3><p>This card received <code>name</code> and <code>topic</code> as props: today we are practising {topic}.</p></>;
}
const CardWelcome = withCard(WelcomeCard);

function LabIndex() {
  const { user } = useAuth();
  const [count, setCount] = useState(0);
  const [controlledEmail, setControlledEmail] = useState('');
  const [emailMessage, setEmailMessage] = useState('');
  const [uncontrolledResult, setUncontrolledResult] = useState('');
  const [seconds, setSeconds] = useState(0);
  const inputRef = useRef(null);
  const uncontrolledFormRef = useRef(null);

  useEffect(() => {
    const timerId = window.setInterval(() => setSeconds((value) => value + 1), 1000);
    return () => window.clearInterval(timerId);
  }, []);

  const checkEmail = (event) => {
    event.preventDefault();
    const valid = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(controlledEmail.trim());
    setEmailMessage(valid ? `Looks good — ${controlledEmail.trim()} is valid.` : 'Enter a valid email address (name@example.com).');
  };

  const submitUncontrolled = (event) => {
    event.preventDefault();
    const formData = new FormData(uncontrolledFormRef.current);
    setUncontrolledResult(`Submitted ${formData.get('nickname') || 'no nickname'} without storing each keystroke in React state.`);
    uncontrolledFormRef.current.reset();
  };

  return (
    <>
      <div className="page-title-row"><div><p className="eyebrow">LEARN BY DOING</p><h1>React hands-on labs</h1><p className="subheading">Small, interactive examples. Change something and watch React update the UI.</p></div><span className="lab-count">06 concepts</span></div>
      <div className="lab-layout">
        <aside className="lab-sidebar"><p className="eyebrow">LAB MENU</p>
          <NavLink to="/labs" end>Concept playground</NavLink>
          <NavLink to="/labs/concepts/components">Components &amp; props</NavLink>
          <NavLink to="/labs/concepts/hooks">Hooks &amp; effects</NavLink>
          <NavLink to="/labs/concepts/forms">Forms &amp; refs</NavLink>
          <NavLink to="/labs/concepts/patterns">Patterns &amp; context</NavLink>
          <p className="lab-sidebar-note">These are nested routes under <code>/labs</code>. Try a route above, then open a student profile to see a dynamic route.</p>
        </aside>
        <div className="lab-content">
          <Routes>
            <Route index element={
              <>
                <section className="lab-section"><p className="eyebrow">01 · COMPONENTS, JSX, PROPS</p><h2>Pass data into reusable components</h2><p>JSX describes the UI with JavaScript expressions. A component is a function; props are its read-only inputs.</p><CardWelcome name={user.name} topic="components and props" /><div className="code-sample"><code>&lt;WelcomeCard name="{user.name}" topic="React" /&gt;</code></div></section>
                <section className="lab-section"><p className="eyebrow">02 · STATE AND EVENTS</p><h2>React to user actions</h2><p><code>useState</code> remembers a value between renders. An event handler updates it; React renders the new value.</p><div className="counter-control"><button aria-label="Decrease counter" className="button-secondary" onClick={() => setCount((value) => value - 1)}>−</button><strong aria-live="polite">{count}</strong><button aria-label="Increase counter" onClick={() => setCount((value) => value + 1)}>+</button><button className="text-button" onClick={() => setCount(0)}>Reset</button></div></section>
                <section className="lab-section"><p className="eyebrow">03 · EFFECTS AND CLEANUP</p><h2>Synchronize with a timer</h2><p>This timer starts in <code>useEffect</code> and clears its interval when the component unmounts.</p><div className="timer-readout"><span className="pulse-dot" /> This lab has been open for <strong>{seconds}</strong> second{seconds === 1 ? '' : 's'}.</div></section>
                <section className="lab-section"><p className="eyebrow">04 · CONTROLLED FORM</p><h2>Validate a value in state</h2><p>The input's value comes from React state. Submit validates and reports a useful message.</p><form className="lab-form" onSubmit={checkEmail}><label>Email address<input type="email" required value={controlledEmail} onChange={(event) => { setControlledEmail(event.target.value); setEmailMessage(''); }} placeholder="you@example.com" /></label><button>Validate email</button></form>{emailMessage && <p className={emailMessage.startsWith('Looks') ? 'success-message' : 'error-banner'} role="status">{emailMessage}</p>}</section>
                <section className="lab-section"><p className="eyebrow">05 · UNCONTROLLED FORM AND REF</p><h2>Read a form with a ref</h2><p>Here the browser owns the input value until submit. <code>useRef</code> reads the form and can focus the input without a re-render.</p><form className="lab-form" ref={uncontrolledFormRef} onSubmit={submitUncontrolled}><label>Nickname<input name="nickname" required minLength="2" placeholder="Type a nickname" /></label><button>Read form value</button><button type="button" className="button-secondary" onClick={() => inputRef.current?.focus()}>Focus this input</button></form><input className="ref-target" ref={inputRef} aria-label="Ref focus target" placeholder="Focus target (use the button)" />{uncontrolledResult && <p className="success-message" role="status">{uncontrolledResult}</p>}</section>
                <section className="lab-section"><p className="eyebrow">06 · RENDER PROPS</p><h2>Share behavior, customize the UI</h2><p><code>MouseTracker</code> owns pointer state and calls its child function with the current position.</p><MouseTracker>{({ x, y }) => <p className="mouse-position">Move your pointer here · x: <strong>{x}</strong>, y: <strong>{y}</strong></p>}</MouseTracker></section>
                <section className="lab-section"><p className="eyebrow">CONTEXT API</p><h2>Read shared state without prop drilling</h2><p><code>AuthProvider</code> supplies the authenticated user to this page, header, and route guard through <code>useAuth()</code>.</p><div className="context-preview"><span>useAuth().user</span><strong>{user.name}</strong><span>role: {user.role}</span></div><p className="auth-disclaimer">The Context provider manages UI session state; the capstone gateway separately verifies the JWT on protected API requests.</p></section>
              </>
            } />
            <Route path="concepts/:topic" element={<ConceptDetail />} />
          </Routes>
        </div>
      </div>
    </>
  );
}

function ConceptDetail() {
  const { topic } = useParams();
  const labels = {
    components: ['Components & props', 'Compose small functions that return JSX and send them the data they need as props.'],
    hooks: ['Hooks & effects', 'Use state for values that change the UI; use effects to connect to timers, browser APIs, or network requests. Always clean up subscriptions.'],
    forms: ['Forms & refs', 'Controlled inputs mirror React state. Uncontrolled inputs keep browser state and expose it when submitted, often through a ref.'],
    patterns: ['Patterns & context', 'Higher-order components wrap a component with reusable behavior. Render props pass behavior through a function child. Context shares values across a tree.'],
  };
  const [title, explanation] = labels[topic] || ['React concept', 'This dynamic lab route is selected from the URL.'];
  return <section className="lab-section"><Link className="back-link" to="/labs">← Back to playground</Link><p className="eyebrow">NESTED DYNAMIC ROUTE · /labs/concepts/{topic}</p><h2>{title}</h2><p>{explanation}</p><p>Use the concept playground to try the working examples.</p><Link className="button-link" to="/labs">Open playground →</Link></section>;
}

export default function Labs() {
  return <LabIndex />;
}
