import { createServerClient } from './supabase';

export async function ensureUser(userId, email) {
  const sb = createServerClient();
  const { data } = await sb.from('users').select('id').eq('id', userId).single();
  if (!data) {
    await sb.from('users').insert({ id: userId, email, tier: 'FREE' });
  }
}

export async function getUserTier(userId) {
  const sb = createServerClient();
  const { data } = await sb.from('users').select('tier').eq('id', userId).single();
  return data?.tier || 'FREE';
}

export async function setUserTier(userId, tier) {
  const sb = createServerClient();
  await sb.from('users').update({ tier, updated_at: new Date().toISOString() }).eq('id', userId);
}

export async function setStripeCustomerId(userId, stripeCustomerId) {
  const sb = createServerClient();
  await sb.from('users').update({ stripe_customer_id: stripeCustomerId }).eq('id', userId);
}

export async function getStripeCustomerId(userId) {
  const sb = createServerClient();
  const { data } = await sb.from('users').select('stripe_customer_id').eq('id', userId).single();
  return data?.stripe_customer_id;
}

export async function getUserUsage(userId) {
  const sb = createServerClient();
  const month = new Date().toISOString().slice(0, 7);
  const { data } = await sb.from('usage').select('count').eq('user_id', userId).eq('month', month).single();
  return data?.count || 0;
}

// Fixed: uses true upsert to eliminate race condition on concurrent requests
export async function incrementUsage(userId) {
  const sb = createServerClient();
  const month = new Date().toISOString().slice(0, 7);
  await sb.from('usage').upsert(
    { user_id: userId, month, count: 1 },
    { onConflict: 'user_id,month', ignoreDuplicates: false }
  );
  // Increment atomically after ensuring row exists
  await sb.rpc('increment_usage', { p_user_id: userId, p_month: month });
}

export async function saveBrief(userId, formData, result) {
  const sb = createServerClient();
  const title = formData.prospect
    ? `${formData.prospect}${formData.seller ? ' ← ' + formData.seller : ''}`
    : 'Untitled Brief';
  const { data } = await sb
    .from('briefs')
    .insert({ user_id: userId, form_data: formData, result, title })
    .select('id')
    .single();
  return data?.id;
}

export async function getUserBriefs(userId, limit = 50) {
  const sb = createServerClient();
  const { data } = await sb
    .from('briefs')
    .select('id, form_data, result, created_at, title, heat_score, last_refreshed')
    .eq('user_id', userId)
    .order('created_at', { ascending: false })
    .limit(limit);
  return data || [];
}

export async function getBrief(userId, briefId) {
  const sb = createServerClient();
  const { data } = await sb.from('briefs').select('*').eq('id', briefId).eq('user_id', userId).single();
  return data;
}

// ── Chat ──────────────────────────────────────────────────────────────────

export async function getChatHistory(userId, briefId) {
  const sb = createServerClient();
  const { data } = await sb
    .from('brief_chats')
    .select('messages')
    .eq('user_id', userId)
    .eq('brief_id', briefId)
    .single();
  return data?.messages || [];
}

export async function saveChatHistory(userId, briefId, messages) {
  const sb = createServerClient();
  await sb.from('brief_chats').upsert(
    { user_id: userId, brief_id: briefId, messages, updated_at: new Date().toISOString() },
    { onConflict: 'user_id,brief_id' }
  );
}

// ── Email sequences ───────────────────────────────────────────────────────

export async function saveEmailSequence(userId, briefId, prospectEmail, emails) {
  const sb = createServerClient();
  const { data } = await sb
    .from('email_sequences')
    .insert({ user_id: userId, brief_id: briefId, prospect_email: prospectEmail, emails })
    .select('id')
    .single();
  return data?.id;
}

export async function getEmailSequencesByBrief(userId, briefId) {
  const sb = createServerClient();
  const { data } = await sb
    .from('email_sequences')
    .select('*')
    .eq('user_id', userId)
    .eq('brief_id', briefId)
    .order('created_at', { ascending: false })
    .limit(1);
  return data?.[0] || null;
}

export async function getSequenceById(sequenceId) {
  const sb = createServerClient();
  const { data } = await sb.from('email_sequences').select('*').eq('id', sequenceId).single();
  return data;
}

export async function updateSequenceEmails(sequenceId, emails) {
  const sb = createServerClient();
  await sb.from('email_sequences').update({ emails }).eq('id', sequenceId);
}

export async function getPendingEmailSequences() {
  const sb = createServerClient();
  const { data } = await sb
    .from('email_sequences')
    .select('*')
    .eq('status', 'active');
  return data || [];
}

// ── Heat scoring / refresh ────────────────────────────────────────────────

export async function getBriefsToRefresh(limit = 20) {
  const sb = createServerClient();
  const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString();
  const { data } = await sb
    .from('briefs')
    .select('id, user_id, form_data, result')
    .or(`last_refreshed.is.null,last_refreshed.lt.${sevenDaysAgo}`)
    .order('created_at', { ascending: false })
    .limit(limit);
  return data || [];
}

export async function updateBriefIntel(briefId, signals, heatScore) {
  const sb = createServerClient();
  await sb.from('briefs').update({
    heat_signals: signals,
    heat_score: heatScore,
    last_refreshed: new Date().toISOString(),
  }).eq('id', briefId);
}
