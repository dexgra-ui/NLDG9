import { journeyClient } from './journey-supabase-client.mjs';
const status=document.getElementById('journey-account-status');
const state=document.getElementById('journey-account-state');
const form=document.getElementById('journey-account-form');
const show=(message)=>{status.textContent=message;};
const loginError=(error,step)=>{
  const code=String(error?.code||'').toLowerCase();
  const message=String(error?.message||'').toLowerCase();
  if(code==='otp_expired'||/expired|invalid.*(otp|token)|token.*invalid/.test(message))
    return 'That sign-in code or link is invalid or expired. Request a fresh code and enter the newest six digits on this same preview page.';
  if(code==='over_email_send_rate_limit'||code==='over_request_rate_limit'||error?.status===429)
    return 'Too many code requests were made. Wait a little before requesting another code, and use only the newest email.';
  if(step==='verify')return 'Could not verify that code. Check the newest email and try again, or request another code.';
  return 'Could not send a sign-in code. Check your connection and try again.';
};
async function render(){
  try {
    const {data,error}=await journeyClient.auth.getUser();
    if(error && error.name!=='AuthSessionMissingError') throw error;
    if(data?.user){
      state.replaceChildren();
      const p=document.createElement('p');p.textContent='Signed in as '+(data.user.email||'your account');
      const button=document.createElement('button');button.type='button';button.className='button secondary';button.textContent='Sign out';
      button.addEventListener('click',async()=>{
        if(!window.confirm('Sign out? Your account journal notes will be hidden. Browser-only notes, prayers, reflections, and study progress will remain on this device and may be visible to anyone using its browser profile.'))return;
        document.dispatchEvent(new Event('nldg:account-notes-lock'));
        button.disabled=true;
        try{
          const {error}=await journeyClient.auth.signOut();
          if(error)throw error;
          window.location.reload();
        }catch{
          show('Unable to sign out. Please try again.');
          window.NLDG_ACCOUNT_NOTES?.refresh();
          button.disabled=false;
        }
      });
      form.hidden=true;verifyForm.hidden=true;state.append(p,button);
      show('Account connected. Signed-in journal notes can be saved across devices. Other study progress is still stored in this browser.');
    }else{
      // A sign-out or expired session in another tab must restore the sign-in UI.
      if(form.parentElement!==state)state.replaceChildren(form);
      if(verifyForm.parentElement!==state)form.insertAdjacentElement('afterend',verifyForm);
      form.hidden=false;
      verifyForm.hidden=!pendingEmail;
      if(!pendingEmail)show('Sign in with a fresh email code to access account notes.');
    }
  } catch {show('Account status could not be verified. Check your connection and reload to try again.');}
}
let pendingEmail='';
const verifyForm=document.createElement('form');
verifyForm.hidden=true;
verifyForm.setAttribute('aria-label','Verify email sign-in code');
verifyForm.innerHTML='<label for="journey-account-code">Six-digit email code</label><input id="journey-account-code" name="code" inputmode="numeric" autocomplete="one-time-code" pattern="[0-9]{6}" maxlength="6" required placeholder="123456"><button type="submit" class="button primary">Verify code</button><p>On another device, enter the newest six-digit code here in this preview. Email links may open a different website or browser.</p>';
form?.insertAdjacentElement('afterend',verifyForm);
verifyForm.addEventListener('submit',async event=>{
  event.preventDefault();
  const code=verifyForm.querySelector('input').value.trim();
  if(!pendingEmail||!/^[0-9]{6}$/.test(code)){show('Enter the six-digit code from your email.');return;}
  const button=verifyForm.querySelector('button');button.disabled=true;
  show('Verifying your code…');
  try{
    const {error}=await journeyClient.auth.verifyOtp({email:pendingEmail,token:code,type:'email'});
    if(error)throw error;
    verifyForm.hidden=true;form.hidden=true;pendingEmail='';
    show('Signed in successfully.');await render();
  }catch(error){show(loginError(error,'verify'));}
  finally{button.disabled=false;}
});
form?.addEventListener('submit',async event=>{
  event.preventDefault();
  const email=document.getElementById('journey-account-email').value.trim().toLowerCase();
  const button=form.querySelector('button');button.disabled=true;
  show('Requesting your secure email code…');
  try{
    const {error}=await journeyClient.auth.signInWithOtp({
      email,
      options:{emailRedirectTo:new URL('journey-auth.html',location.href).href,shouldCreateUser:true}
    });
    if(error)throw error;
    pendingEmail=email;verifyForm.hidden=false;verifyForm.querySelector('input').focus();
    show('Check your newest email and enter its six-digit code here in this preview, rather than opening an email link on another site.');
  }catch(error){show(loginError(error,'request'));}
  finally{button.disabled=false;}
});
journeyClient.auth.onAuthStateChange(()=>{setTimeout(render,0);});
render();
