import fleet from '../../../../fleet.config.json';

const INDEXABLE_STATUSES = new Set(['verified', 'live', 'redirected-hosts']);

const found = fleet.sites.find((s) => s.id === 'windows-homes');
if (!found) throw new Error('windows-homes missing from fleet.config.json');

export const siteConfig = found;
export const indexable = INDEXABLE_STATUSES.has(found.deploy.domainStatus);
