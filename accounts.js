'use strict';

const accountSite = 'https://quebec-road-ready-accounts.finechord4096.chatgpt.site';
const cloud = {
  enabled:!!document.querySelector('meta[name="road-ready-accounts"]'),
  loading:false, signedIn:false, authMode:'login', profiles:[], canImportPrevious:false,
  active:null, busy:false, dirty:false, saving:null, conflict:null, error:''
};
const selectionKey = 'road-ready-profile';
const draftKey = (id) => 'road-ready-pending-' + id;

function sessionValue(key, value) {
  try {
    if (arguments.length === 1) return sessionStorage.getItem(key);
    if (value === null) sessionStorage.removeItem(key);
    else sessionStorage.setItem(key, value);
  } catch {
    // Cloud saves continue if session storage is unavailable.
  }
}

async function requestJSON(path, method = 'GET', body) {
  const payload = body ? JSON.stringify(body) : undefined;
  const response = await fetch(path, {
    method, cache:'no-store', body:payload,
    headers:payload ? {'Content-Type':'application/json'} : {},
    keepalive:!!payload && new TextEncoder().encode(payload).length < 60000
  });
  const result = await response.json();
  if (!response.ok && !(response.status === 409 && result.profile)) {
    const error = new Error(result.error || 'Could not reach profile storage.');
    error.status = response.status;
    throw error;
  }
  return result;
}

function accountRequest(path, method = 'GET', body) {
  return requestJSON('/api/profiles' + path,method,body);
}

function accountHeader() {
  const link = document.querySelector('#header-profile');
  link.textContent = cloud.active ? cloud.active.name : cloud.signedIn ? 'Profiles' : 'Sign in';
  link.title = cloud.active
    ? (cloud.conflict ? 'Resolve a progress conflict' : cloud.error ? 'Progress needs syncing' : cloud.saving ? 'Saving progress' : 'Your learner profile')
    : 'Learner profiles';
  const notice = document.querySelector('#account-sync-notice');
  const problem = cloud.active && location.hash !== '#profiles' && (cloud.error || cloud.conflict);
  notice.hidden = !problem;
  if (problem) notice.querySelector('span').textContent = cloud.error || 'Review a progress conflict.';
}

function accountPage() {
  const heading = title('Learner profiles', 'Choose who is practising so each learner can resume their own progress.');
  const guest = '<section class="panel"><h2>Guest progress</h2><p>Guest study progress stays in this browser. Download it to bring an existing record into a new learner profile.</p><div class="round-actions">' +
    (cloud.active ? '<button class="button secondary" data-account-action="guest">Switch to guest</button>' : '<a class="button secondary" href="#dashboard">Continue as guest</a>') +
    '<button class="button secondary" data-account-action="download">Download guest progress</button></div></section>';
  const error = cloud.error ? '<p class="storage-warning" role="alert">' + safe(cloud.error) + '</p>' : '';
  if (cloud.loading) return heading + '<p role="status">Checking your sign-in…</p>';
  if (!cloud.signedIn) {
    const register = cloud.authMode === 'register';
    const content = cloud.enabled
      ? '<form id="credentials-form"><label>Username<input name="username" type="text" autocomplete="username" autocapitalize="none" spellcheck="false" minlength="3" maxlength="24" required></label>' +
        '<label>Password<input name="password" type="password" autocomplete="' + (register ? 'new-password' : 'current-password') + '"' + (register ? ' minlength="12"' : '') + ' maxlength="128" required></label>' +
        (register ? '<label>Confirm password<input name="confirmation" type="password" autocomplete="new-password" minlength="12" maxlength="128" required></label><small>Use at least 12 characters. Keep your password somewhere safe. There is no email reset.</small><label class="check-row"><input name="guest" type="checkbox"> Copy guest progress from this browser</label>' : '') +
        '<button type="submit" class="button primary">' + (register ? 'Create account' : 'Sign in') + '</button></form><div class="round-actions"><button class="button secondary" data-account-action="auth-mode">' + (register ? 'I already have an account' : 'Create an account') + '</button></div>'
      : '<div class="round-actions"><a class="button primary" href="' + accountSite + '/#profiles">Open Road Ready sign-in</a></div>';
    return heading + error + '<div class="practice-layout"><section class="panel"><h2>' + (register ? 'Create a Road Ready account' : 'Sign in to Road Ready') +
      '</h2><p>Use your Road Ready username and password to resume on any device.</p>' + content + '</section>' + guest + '</div>';
  }
  const conflict = cloud.conflict
    ? '<section class="panel section"><h2>Progress changed on another device</h2><p>Choose which version to keep for ' + safe(cloud.active.name) + '.</p><div class="round-actions"><button class="button primary" data-account-action="use-cloud">Use synced progress</button><button class="button secondary" data-account-action="use-local">Save this device’s progress</button></div></section>'
    : cloud.dirty ? '<section class="panel section"><h2>Sync progress</h2><p>Your latest changes are waiting to be saved.</p><button class="button secondary" data-account-action="retry">Retry sync</button></section>' : '';
  const learnerCards = cloud.profiles.length
    ? '<ul class="profile-list">' + cloud.profiles.map(({id,name}) =>
      '<li><strong>' + safe(name) + '</strong>' +
      (cloud.active?.id === id ? '<a class="button small secondary" href="#dashboard">Continue</a>'
        : '<button class="button small secondary" data-profile="' + safe(id) + '">Select<span class="sr-only"> ' + safe(name) + '</span></button>') + '</li>').join('') + '</ul>'
    : '<p>Create your first profile to start syncing your practice.</p>';
  return heading + error + '<div class="practice-layout"><section class="panel"><h2>Your profiles</h2>' + learnerCards +
    '<div class="round-actions"><button class="button secondary" data-account-action="signout">Sign out</button>' +
    (cloud.canImportPrevious ? '<button class="button secondary" data-account-action="import-previous">Import previous profiles</button>' : '') + '</div></section>' +
    '<section class="panel"><h2>Create a learner profile</h2><form id="profile-form"><label>Profile name<input name="name" maxlength="40" autocomplete="off" required></label><label class="check-row"><input name="guest" type="checkbox"> Copy guest progress from this browser</label><label>Or import a guest progress file<input name="backup" type="file" accept=".json,application/json"></label><button type="submit" class="button primary">Create profile</button></form></section></div>' + conflict + '<div class="section">' + guest + '</div>';
}

async function initAccount() {
  if (!cloud.enabled) return;
  cloud.loading = true;
  if (location.hash === '#profiles') render();
  try {
    const session = await requestJSON('/api/session');
    if (!session.username) return;
    const profiles = await refreshProfiles();
    const last = sessionValue(selectionKey);
    if (profiles.some(({id}) => id === last)) await selectProfile(last, false);
    else if (location.hash === '#round' && !round) location.hash = 'profiles';
  } catch (error) {
    if (error.status !== 401) cloud.error = error.message;
  } finally {
    cloud.loading = false;
    render();
  }
}

async function refreshProfiles() {
  const {profiles,canImportPrevious} = await accountRequest('');
  cloud.signedIn = true;
  cloud.profiles = profiles;
  cloud.canImportPrevious = canImportPrevious;
  return profiles;
}

async function submitCredentials(form) {
  const data = new FormData(form);
  const register = cloud.authMode === 'register';
  if (register && data.get('password') !== data.get('confirmation')) throw new Error('The passwords do not match.');
  const session = await requestJSON('/api/session/' + (register ? 'register' : 'login'), 'POST', {
    username:data.get('username'), password:data.get('password')
  });
  form.reset();
  cloud.error = '';
  const profiles = await refreshProfiles();
  const selected = session.profileId || (profiles.length === 1 ? profiles[0].id : null);
  if (selected) {
    await selectProfile(selected);
    if (register && data.has('guest') && cloud.active?.id === selected) {
      loadProgress(guestProgress);
      save();
    }
  }
  render();
}

function applyProfile(profile) {
  cloud.active = {id:profile.id, name:profile.name, revision:profile.revision};
  cloud.error = '';
  cloud.conflict = null;
  cloud.dirty = false;
  const stored = sessionValue(draftKey(profile.id));
  if (stored) {
    try {
      const {revision, progress} = JSON.parse(stored);
      if (revision !== profile.revision && JSON.stringify(progress) !== JSON.stringify(profile.progress)) {
        cloud.conflict = profile;
      }
      if (JSON.stringify(progress) !== JSON.stringify(profile.progress)) {
        cloud.dirty = true;
        loadProgress(progress);
      } else {
        loadProgress(profile.progress);
        sessionValue(draftKey(profile.id), null);
      }
    } catch {
      loadProgress(profile.progress);
    }
  } else {
    loadProgress(profile.progress);
  }
  sessionValue(selectionKey, profile.id);
  if (cloud.dirty && !cloud.conflict) syncProfile();
}

async function syncProfile() {
  if (!cloud.active || cloud.conflict) return false;
  if (cloud.saving) return cloud.saving;
  const profile = cloud.active;
  cloud.saving = (async () => {
    while (cloud.dirty) {
      cloud.dirty = false;
      try {
        const result = await accountRequest('/' + profile.id, 'PUT', {revision:profile.revision, progress:currentProgress()});
        if (result.profile) {
          cloud.dirty = true;
          cloud.conflict = result.profile;
          cloud.error = 'Another device saved newer progress. Resolve this in Learner profiles.';
          return false;
        }
        profile.revision = result.revision;
        cloud.error = '';
        sessionValue(draftKey(profile.id), cloud.dirty ? JSON.stringify({revision:profile.revision, progress:currentProgress()}) : null);
      } catch (error) {
        cloud.dirty = true;
        cloud.error = error.message || 'Sync failed. Your changes are pending in this browser tab.';
        return false;
      }
    }
    return true;
  })();
  accountHeader();
  try {
    return await cloud.saving;
  } finally {
    cloud.saving = null;
    accountHeader();
    if (cloud.error && location.hash === '#profiles') render();
  }
}

function queueProfileSave(progress) {
  cloud.dirty = true;
  sessionValue(draftKey(cloud.active.id), JSON.stringify({revision:cloud.active.revision, progress}));
  syncProfile();
}

async function selectProfile(id, goHome = true) {
  if (cloud.busy) return;
  cloud.busy = true;
  try {
    if (cloud.active && !await syncProfile()) return render();
    const profile = await accountRequest('/' + id);
    applyProfile(profile);
    if (goHome) location.hash = 'dashboard';
    else if (location.hash === '#round' && !round) location.hash = 'dashboard';
    render();
  } finally {
    cloud.busy = false;
  }
}

function backupGuest() {
  const blob = new Blob([JSON.stringify({format:'road-ready-progress-v1', progress:guestProgress})], {type:'application/json'});
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = 'road-ready-progress.json';
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

async function createProfile(form) {
  if (cloud.active && !await syncProfile()) return;
  const data = new FormData(form);
  const name = data.get('name').trim();
  if (!name) throw new Error('Enter a profile name.');
  const backup = data.get('backup');
  let progress = data.has('guest') ? guestProgress : {...empty, savedRound:null};
  if (backup?.size) {
    if (backup.size > 240 * 1024) throw new Error('This progress file is too large to import.');
    let file;
    try { file = JSON.parse(await backup.text()); } catch { throw new Error('Choose a Road Ready progress file.'); }
    if (file.format !== 'road-ready-progress-v1' || !file.progress) throw new Error('Choose a Road Ready progress file.');
    progress = normalizedProgress(file.progress);
  }
  const id = form.dataset.requestId || crypto.randomUUID();
  form.dataset.requestId = id;
  const profile = await accountRequest('', 'POST', {id, name, progress});
  if (!cloud.profiles.some((item) => item.id === id)) cloud.profiles.push({id, name:profile.name});
  applyProfile(profile);
  location.hash = 'dashboard';
  render();
}

function showAccountError(error) {
  cloud.error = error?.message || 'Profile storage is temporarily unavailable.';
  const form = document.querySelector('#credentials-form, #profile-form');
  if (form) {
    let notice = form.querySelector('[role="alert"]');
    if (!notice) {
      notice = document.createElement('p');
      notice.setAttribute('role','alert');
      notice.className = 'storage-warning';
      form.prepend(notice);
    }
    notice.textContent = cloud.error;
  } else render();
}

async function accountAction(action) {
  if (action === 'download') return backupGuest();
  if (action === 'auth-mode') {
    cloud.authMode = cloud.authMode === 'login' ? 'register' : 'login';
    cloud.error = '';
  } else if (action === 'signout') {
    if (cloud.active && !await syncProfile()) return render();
    await requestJSON('/api/session/logout','POST',{});
    cloud.active = null;
    cloud.signedIn = false;
    cloud.profiles = [];
    cloud.canImportPrevious = false;
    cloud.authMode = 'login';
    cloud.error = '';
    sessionValue(selectionKey,null);
    loadProgress(guestProgress);
    location.hash = 'profiles';
  } else if (action === 'import-previous') {
    await accountRequest('/import','POST',{});
    await refreshProfiles();
  } else if (action === 'retry') {
    await syncProfile();
  } else if (action === 'guest') {
    if (!await syncProfile()) return render();
    cloud.active = null;
    sessionValue(selectionKey, null);
    loadProgress(guestProgress);
    location.hash = 'dashboard';
  } else if (action === 'use-cloud' && cloud.conflict) {
    sessionValue(draftKey(cloud.active.id), null);
    applyProfile(cloud.conflict);
  } else if (action === 'use-local' && cloud.conflict) {
    cloud.active.revision = cloud.conflict.revision;
    cloud.conflict = null;
    await syncProfile();
  }
  render();
}
