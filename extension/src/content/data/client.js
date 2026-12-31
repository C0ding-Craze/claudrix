(() => {
  'use strict';
  const TM = globalThis.TM;
  let organizations = null;

  async function getJson(path) {
    try {
      const response = await fetch(location.origin + path, { credentials: 'include' });
      return response.ok ? await response.json() : null;
    } catch (_) {
      return null;
    }
  }

  async function loadOrganizations() {
    if (!organizations) {
      const list = await getJson('/api/organizations');
      if (Array.isArray(list)) organizations = list;
    }
    return organizations || [];
  }

  const cookieOrg = () => {
    const match = document.cookie.match(/(?:^|;\s*)lastActiveOrg=([^;]+)/);
    return match ? decodeURIComponent(match[1]) : null;
  };

  const getOrg = async () => cookieOrg() || (await loadOrganizations())[0]?.uuid || null;

  TM.client = { getJson, loadOrganizations, getOrg };
})();
