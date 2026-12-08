import { useEffect, useState, type FormEvent } from 'react';
import type { Session } from '@supabase/supabase-js';
import { signIn, signOut, signUp, supabase } from '../lib/supabase';

export default function AccountPanel({ onSession }: { onSession: (session: Session | null) => void }) {
  const [session, setSession] = useState<Session | null>(null);
  const [open, setOpen] = useState(false);
  const [registering, setRegistering] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [busy, setBusy] = useState(false);
  const [resetRequested, setResetRequested] = useState(false);
  const [recovering, setRecovering] = useState(false);
  const [confirmationNeeded, setConfirmationNeeded] = useState(false);
  const [resendAfter, setResendAfter] = useState(0);

  useEffect(() => {
    if (!supabase) return;
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, next) => {
      setSession(next);
      onSession(next);
      if (next) { setResetRequested(false); setConfirmationNeeded(false); }
      if (event === 'PASSWORD_RECOVERY') { setRecovering(true); setOpen(true); }
      if (event === 'SIGNED_OUT') setRecovering(false);
    });
    return () => subscription.unsubscribe();
  }, [onSession]);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage('');
    try {
      const result = registering ? await signUp(email.trim(), password) : await signIn(email.trim(), password);
      if (result.error) {
        if (result.error.code === 'email_not_confirmed') setConfirmationNeeded(true);
        throw result.error;
      }
      setPassword('');
      setConfirmationNeeded(registering && !result.data.session);
      setMessage(registering && !result.data.session ? 'Check your email for a confirmation link before signing in.' : 'Signed in successfully.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Unable to sign in. Please try again.');
    } finally { setBusy(false); }
  }

  async function resendConfirmation(event: FormEvent) {
    event.preventDefault();
    if (!supabase) return;
    if (Date.now() < resendAfter) { setMessage('Please wait a minute before requesting another confirmation email.'); return; }
    setBusy(true);
    setMessage('');
    try {
      const { error } = await supabase.auth.resend({ type: 'signup', email: email.trim(), options: { emailRedirectTo: window.location.origin + window.location.pathname } });
      if (error) throw error;
      setResendAfter(Date.now() + 60_000);
      setMessage('If this account is awaiting confirmation, a new link has been sent. Check your inbox and spam folder. Please wait a minute before requesting another.');
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Unable to resend confirmation.'); }
    finally { setBusy(false); }
  }

  async function resetPassword(event: FormEvent) {
    event.preventDefault();
    setBusy(true);
    setMessage('');
    try {
      if (!supabase) throw new Error('Supabase is not configured.');
      const result = recovering
        ? await supabase.auth.updateUser({ password })
        : await supabase.auth.resetPasswordForEmail(email.trim(), { redirectTo: window.location.origin + window.location.pathname });
      if (result.error) throw result.error;
      setPassword('');
      if (recovering) { setRecovering(false); setMessage('Password updated successfully.'); }
      else setMessage('If an account exists for this email, a password reset link has been sent.');
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Unable to reset password.'); }
    finally { setBusy(false); }
  }

  async function logout() {
    setBusy(true);
    try {
      const { error } = await signOut();
      if (error) throw error;
      setMessage('Signed out.');
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Unable to sign out.'); }
    finally { setBusy(false); }
  }

  return <section className="border-b border-slate-200 bg-white" aria-label="Account">
    <div className="mx-auto max-w-7xl px-4 py-3 sm:px-6 lg:px-8">
      <div className="flex flex-wrap items-center justify-between gap-3 text-sm">
        <span>{session ? `Signed in as ${session.user.email ?? 'user'}` : 'Sign in to your SafeCampus account'}</span>
        <button type="button" onClick={() => setOpen(!open)} className="rounded-lg border border-slate-300 px-3 py-1.5 font-semibold text-blue-700" aria-expanded={open}>{open ? 'Close' : 'Account'}</button>
      </div>
      {open && <div className="mt-3 max-w-md space-y-3">
        {!supabase ? <p role="status">Supabase is not configured. Check the local environment settings.</p> : recovering || resetRequested ? <form onSubmit={resetPassword} className="space-y-3">
          {recovering ? <label className="block text-sm">New password<input className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2" type="password" autoComplete="new-password" required minLength={6} value={password} onChange={e => setPassword(e.target.value)} /></label> : <label className="block text-sm">Email<input className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2" type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} /></label>}
          <div className="flex items-center gap-3"><button disabled={busy} className="rounded-lg bg-blue-700 px-4 py-2 font-semibold text-white">{busy ? 'Please wait…' : recovering ? 'Update password' : 'Send reset link'}</button>{!recovering && <button type="button" className="text-sm text-blue-700 underline" onClick={() => { setResetRequested(false); setMessage(''); }}>Back to sign in</button>}</div>
        </form> : session ? <button disabled={busy} onClick={logout} className="rounded-lg bg-slate-900 px-4 py-2 font-semibold text-white">Sign out</button> :
          <form onSubmit={submit} className="space-y-3">
            <label className="block text-sm">Email<input className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2" type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} /></label>
            <label className="block text-sm">Password<input className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2" type="password" autoComplete={registering ? 'new-password' : 'current-password'} required minLength={6} value={password} onChange={e => setPassword(e.target.value)} /></label>
            <div className="flex items-center gap-3"><button disabled={busy} className="rounded-lg bg-blue-700 px-4 py-2 font-semibold text-white">{busy ? 'Please wait…' : registering ? 'Create account' : 'Sign in'}</button><button type="button" className="text-sm text-blue-700 underline" onClick={() => { setRegistering(!registering); setMessage(''); }}>{registering ? 'Already have an account?' : 'Create an account'}</button></div>
            {!registering && <button type="button" className="text-sm text-blue-700 underline" onClick={() => { setResetRequested(true); setMessage(''); }}>Forgot password?</button>}
          </form>}
        {supabase && !session && confirmationNeeded && <form onSubmit={resendConfirmation} className="space-y-2">
          <p className="text-sm">Confirm your email before signing in. Open the link from Supabase in your inbox.</p>
          <label className="block text-sm">Confirmation email<input type="email" autoComplete="email" required value={email} onChange={e => setEmail(e.target.value)} className="mt-1 w-full rounded-lg border border-slate-300 px-3 py-2" /></label>
          <button disabled={busy} className="text-sm text-blue-700 underline">Resend confirmation email</button>
        </form>}
        <p className="text-xs text-slate-600">When signed in, new checks, quiz scores and university numbers are saved to your account. Import existing browser history from the dashboard.</p>
        {message && <p role="status" className="text-sm text-slate-700">{message}</p>}
      </div>}
    </div>
  </section>;
}
