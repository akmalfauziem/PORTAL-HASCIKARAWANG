const SUPABASE_URL = 'https://zsaldwmkltqqukivceyu.supabase.co';
const SUPABASE_ANON_KEY = 'sb_publishable_8BX0k2FS0DzVr8_HNMyXaA_FFqdarmN';

const sb = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

// Cek sesi login & pastikan role sesuai halaman
async function guardRole(allowedRoles) {
  const { data: { session } } = await sb.auth.getSession();
  if (!session) {
    window.location.href = 'index.html';
    return null;
  }

  const { data: member, error } = await sb
    .from('members')
    .select('id, nra_code, full_name, jabatan_chapter, role_system, photo_url')
    .eq('auth_user_id', session.user.id)
    .single();

  if (error || !member || !allowedRoles.includes(member.role_system)) {
    alert('Akses ditolak atau role tidak sesuai!');
    await sb.auth.signOut();
    window.location.href = 'index.html';
    return null;
  }
  return member;
}

async function logoutUser() {
  await sb.auth.signOut();
  window.location.href = 'index.html';
}