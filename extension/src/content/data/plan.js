(() => {
  'use strict';
  const TM = globalThis.TM;
  const { loadOrganizations, getOrg } = TM.client;

  function planLabel(org) {
    const tier = String(org.rate_limit_tier || '').toLowerCase();
    const caps = (org.capabilities || []).map((c) => String(c).toLowerCase());
    const multiplier = tier.match(/max_?(\d+x)/);
    if (multiplier) return 'Max ' + multiplier[1];
    if (caps.includes('claude_max') || tier.includes('max')) return 'Max';
    if (caps.includes('raven') || /team|enterprise|raven/.test(tier)) {
      return `${org.raven_type} ${tier}`.includes('enterprise') ? 'Enterprise' : 'Team';
    }
    if (caps.includes('claude_pro') || tier.includes('pro')) return 'Pro';
    return 'Free';
  }

  async function fetchPlan() {
    const org = await getOrg();
    const match = (await loadOrganizations()).find((o) => o.uuid === org);
    TM.state.plan = match ? planLabel(match) : null;
  }

  TM.fetchPlan = fetchPlan;
})();
