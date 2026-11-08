export type FlowIcon =
  | 'site'
  | 'contacts'
  | 'automation'
  | 'package'
  | 'team'
  | 'search'
  | 'target'
  | 'document'
  | 'chat'
  | 'cart'
  | 'check'
  | 'truck'
  | 'finance'
  | 'mail'
  | 'archive'
  | 'edit'
  | 'eye'
  | 'upload'
  | 'pin'
  | 'route'
  | 'folder'
  | 'approval'
  | 'trigger'
  | 'shield'
  | 'globe'
  | 'dns'
  | 'server'
  | 'lock';
const paths: Record<FlowIcon, string> = {
  site: '<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 9h18M7 13h4v4H7zM14 13h3m-3 4h3"/><circle cx="7" cy="6.5" r=".7" fill="currentColor" stroke="none"/>',
  contacts:
    '<circle cx="9" cy="8" r="3"/><path d="M3 20v-2a6 6 0 0 1 12 0v2M16 5a3 3 0 0 1 0 6m2 3a5 5 0 0 1 3 4v2"/>',
  automation:
    '<circle cx="5" cy="12" r="2.5"/><circle cx="18" cy="5" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M7.5 12h3a3 3 0 0 0 3-3V8a3 3 0 0 1 2-3m-8 7h3a3 3 0 0 1 3 3v1a3 3 0 0 0 2 3"/>',
  package:
    '<path d="m12 3 9 5v9l-9 5-9-5V8l9-5Zm0 10 9-5M12 13 3 8m9 5v9M7.5 5.5l9 5v4"/>',
  team: '<circle cx="12" cy="8" r="3"/><path d="M6 21v-2a6 6 0 0 1 12 0v2M4.5 5.5a2.5 2.5 0 0 0 0 5M3 14a4 4 0 0 0-1 3v2M19.5 5.5a2.5 2.5 0 0 1 0 5M21 14a4 4 0 0 1 1 3v2"/>',
  search:
    '<circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5M8 10.5h5m-2.5-2.5v5"/>',
  target:
    '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1" fill="currentColor"/>',
  document:
    '<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9l-6-6Zm0 0v6h6M8 13h8m-8 4h5"/>',
  chat: '<path d="M5 4h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-6 4V6a2 2 0 0 1 2-2ZM7 9h10m-10 4h6"/>',
  cart: '<path d="M2 3h3l3 13h11l3-9H6M9 7V3m4 4V3"/><circle cx="9" cy="21" r="1.5"/><circle cx="19" cy="21" r="1.5"/>',
  check:
    '<rect x="3" y="3" width="18" height="18" rx="5"/><path d="m7 12 3 3 7-7"/>',
  truck:
    '<path d="M2 5h12v13H2V5Zm12 5h4l4 5v3h-8m0-8v5h8"/><circle cx="6" cy="19" r="2.5"/><circle cx="18" cy="19" r="2.5"/>',
  finance:
    '<rect x="3" y="5" width="18" height="15" rx="3"/><path d="M3 10h18m-8 5h4M7 5V3h10"/>',
  mail: '<rect x="2" y="4" width="20" height="16" rx="3"/><path d="m3 6 9 7 9-7"/>',
  archive:
    '<rect x="3" y="3" width="18" height="5" rx="1.5"/><path d="M5 8v13h14V8m-10 5h6"/>',
  edit: '<path d="m15 4 5 5M4 20l5-1L21 7a2 2 0 0 0-5-5L4 14l-1 7 7-1"/>',
  eye: '<path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/>',
  upload: '<path d="M4 16v5h16v-5M12 3v13m-5-8 5-5 5 5"/>',
  pin: '<path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 0 1 14 0Z"/><circle cx="12" cy="10" r="2.5"/>',
  route:
    '<circle cx="5" cy="5" r="2.5"/><circle cx="19" cy="19" r="2.5"/><path d="M8 5h8a4 4 0 0 1 0 8H8a3 3 0 0 0 0 6h8"/>',
  folder:
    '<path d="M3 7V5a2 2 0 0 1 2-2h5l3 4h6a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z"/>',
  approval: '<path d="M8 3h8v4H8zM8 5H5v16h14V5h-3m-8 9 3 3 5-6"/>',
  trigger: '<path d="m14 2-9 12h6l-1 8 9-12h-6l1-8Z"/>',
  shield: '<path d="m12 2 9 4v6c0 5-9 10-9 10S3 17 3 12V6l9-4Zm-4 9 3 3 5-6"/>',
  globe:
    '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3a17 17 0 0 1 0 18 17 17 0 0 1 0-18Z"/>',
  dns: '<rect x="7" y="2" width="10" height="6" rx="2"/><rect x="1" y="16" width="8" height="6" rx="2"/><rect x="15" y="16" width="8" height="6" rx="2"/><path d="M12 8v4m-7 4v-4h14v4"/>',
  server:
    '<rect x="3" y="3" width="18" height="7" rx="2"/><rect x="3" y="14" width="18" height="7" rx="2"/><path d="M7 6.5h.01M7 17.5h.01m5-11h5m-5 11h5"/>',
  lock: '<rect x="5" y="10" width="14" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3m-4 5v2"/>',
};
export function flowIconMarkup(icon: FlowIcon): string {
  return paths[icon];
}
export const topicIcons: Record<string, readonly FlowIcon[]> = {
  overview: ['site', 'contacts', 'automation', 'package', 'team'],
  crm: ['contacts', 'search', 'target', 'document', 'chat'],
  commerce: ['cart', 'check', 'package', 'truck', 'chat'],
  erp: ['document', 'package', 'finance', 'team', 'check'],
  mail: ['mail', 'folder', 'chat', 'archive', 'route'],
  cms: ['target', 'edit', 'eye', 'check', 'upload'],
  tms: ['pin', 'route', 'truck', 'eye', 'check'],
  engineering: ['document', 'folder', 'search', 'approval', 'archive'],
  automation: ['trigger', 'shield', 'automation', 'team', 'archive'],
  infrastructure: ['globe', 'dns', 'server', 'lock', 'check'],
};
