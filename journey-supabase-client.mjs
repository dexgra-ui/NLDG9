// Public publishable key only. Never use a service-role key in browser code.
import { createClient, navigatorLock } from 'https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.58.0/+esm';
// Preserve exclusive browser locks, but allow the background refresh tick
// a bounded opportunity to acquire a temporarily busy lock.
const authLock = (name, timeout, fn) =>
  navigatorLock(name, timeout === 0 ? 1000 : timeout, fn);
export const journeyClient = createClient(
  'https://hdzogotikjhrowkepvye.supabase.co',
  'sb_publishable_TIvG9nP0LY8jDOgwhGemrA_nZoPgRNL',
  {auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,flowType:'implicit',...(typeof navigator !== 'undefined' && navigator.locks ? {lock:authLock} : {})}}
);
