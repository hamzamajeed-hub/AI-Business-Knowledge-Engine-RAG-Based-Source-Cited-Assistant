/* Nexus Knowledge Engine — vanilla implementation of the Nexus design.
   Ports the .dc.html component: sidebar + topbar shell, an interactive
   AI Command Center (RAG chat with citations/confidence), a Knowledge Gap
   Detection dashboard, and placeholder module screens. */

const icons = {
  command:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/></svg>',
  search:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="11" cy="11" r="7"/><path d="M21 21l-4-4"/></svg>',
  graph:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="5" cy="6" r="2.5"/><circle cx="19" cy="6" r="2.5"/><circle cx="12" cy="18" r="2.5"/><path d="M7 7l8 9M17 7l-8 9M7 6h10"/></svg>',
  analytics:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/></svg>',
  content:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 8h8M8 12h8M8 16h5"/></svg>',
  training:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="7" cy="7" r="2"/><circle cx="17" cy="17" r="2"/><path d="M9 7h11M4 7h1M4 17h11M19 17h1"/></svg>',
  gaps:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l9 16H3z"/><path d="M12 10v4M12 17v.5"/></svg>',
  executive:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 3l3 6 6 .8-4.5 4.2 1.2 6L12 17l-5.9 3 1.2-6L3 9.8 9 9z"/></svg>',
  bell:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.7 21a2 2 0 0 1-3.4 0"/></svg>',
  spark:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2l1.8 5.5L19 9.3l-5.2 1.8L12 16l-1.8-4.9L5 9.3l5.2-1.8z"/><circle cx="19" cy="18" r="1.6"/><circle cx="5.5" cy="17" r="1.2"/></svg>',
  attach:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 11l-8.5 8.5a4.5 4.5 0 0 1-6.4-6.4L14 5a3 3 0 0 1 4.3 4.3l-8.4 8.4a1.5 1.5 0 0 1-2.1-2.1L15 8"/></svg>',
  send:'<svg viewBox="0 0 24 24" fill="currentColor"><path d="M3 11l18-8-8 18-2.2-7.2z" stroke="#0B1020" stroke-width="1.5" stroke-linejoin="round"/></svg>'
};

const navItems = [
  {id:'command', label:'AI Command Center', icon:'command'},
  {id:'search', label:'Enterprise Search', icon:'search'},
  {id:'graph', label:'Knowledge Graph', icon:'graph'},
  {id:'analytics', label:'Knowledge Analytics', icon:'analytics'},
  {id:'content', label:'Content Management', icon:'content'},
  {id:'training', label:'AI Training & Config', icon:'training'},
  {id:'gaps', label:'Gap Detection', icon:'gaps', badge:'14'},
  {id:'executive', label:'Executive Intel', icon:'executive'}
];

const titles = {
  command:['AI Command Center','Conversational reasoning over your entire knowledge graph'],
  gaps:['Knowledge Gap Detection','AI-surfaced blind spots, risks and unanswered questions'],
  search:['Enterprise Search','Semantic · hybrid · keyword retrieval'],
  graph:['Knowledge Graph','Relationships across documents, teams and processes'],
  analytics:['Knowledge Analytics','Adoption, trends and content quality'],
  content:['Content Management','Ingest, review and govern sources'],
  training:['AI Training & Configuration','Models, retrieval and agent orchestration'],
  executive:['Executive Intelligence','Boardroom-level knowledge health']
};

const related = [
  {title:'Disaster Recovery Plan', meta:'Confluence · Security', dot:'#00E5FF'},
  {title:'Sev-1 Postmortem Archive', meta:'Notion · 28 entries', dot:'#7B61FF'},
  {title:'On-Call Rotation Schedule', meta:'Internal DB · live', dot:'#00FFB2'},
  {title:'Status Page Comms Template', meta:'Drive · Marketing', dot:'#4F7CFF'}
];

const modeDefs = [
  {id:'hybrid', label:'⊕ HYBRID'},
  {id:'semantic', label:'≈ SEMANTIC'},
  {id:'keyword', label:'# KEYWORD'}
];

const suggestedDefs = [
  'Show the latest procurement policy',
  'Summarize discussions on Project Atlas',
  'Which documents discuss SOC 2 compliance?'
];

/* ---- state + config props ---- */
const state = {
  screen: 'command',
  input: '',
  sending: false,
  mode: 'hybrid',
  settingsOpen: false,
  props: { showRightRail: true, confidenceScores: true, reduceMotion: false },
  messages: [
    { role:'user', text:'What is our escalation process for critical incidents?' },
    {
      role:'ai',
      lead:'For a critical Sev-1 incident, Acme follows a four-stage escalation defined in the Incident Response SOP. The on-call engineer owns the page until an Incident Commander formally takes over, and executive notification is mandatory within 15 minutes.',
      steps:[
        {n:'1', label:'Detect & acknowledge', detail:'PagerDuty pages primary on-call; ack required within 5 min or it rolls to secondary.'},
        {n:'2', label:'Declare & assign IC', detail:'Open #incident-bridge, declare Sev-1, an Incident Commander is assigned and owns comms.'},
        {n:'3', label:'Notify stakeholders', detail:'Exec sponsor + affected service owners notified within 15 min per SOC 2 availability control.'},
        {n:'4', label:'Mitigate & retro', detail:'Restore service, then a blameless retro is filed within 48h with action items tracked in Jira.'}
      ],
      confidence: 96,
      sources:[
        {title:'Incident Response SOP v4.2', type:'CONFLUENCE', conf:98, tagColor:'#7CD3FF', tagBg:'rgba(79,124,255,0.16)'},
        {title:'On-Call Runbook — Platform', type:'NOTION', conf:94, tagColor:'#C8C0FF', tagBg:'rgba(123,97,255,0.16)'},
        {title:'SOC 2 Controls — Availability', type:'SHAREPOINT', conf:91, tagColor:'#7CFFD8', tagBg:'rgba(0,255,178,0.14)'}
      ]
    }
  ]
};

/* ---- RAG answer simulation (ported verbatim from the design) ---- */
function answerFor(q){
  const ql = q.toLowerCase();
  if(ql.includes('procurement')){
    return { role:'ai',
      lead:'The current procurement policy (Q3 revision) routes any spend over $25k through a three-tier approval and requires two competitive bids above $100k. Vendor security review is mandatory before contract signature.',
      steps:[
        {n:'1', label:'Request & budget check', detail:'Requestor files a PO; Finance validates against the cost-center budget.'},
        {n:'2', label:'Tiered approval', detail:'Manager → Director → VP sign-off scales with amount; >$250k needs CFO.'},
        {n:'3', label:'Security & legal', detail:'Vendor passes the SOC 2 / DPA review before legal countersigns.'}
      ],
      confidence: 93,
      sources:[
        {title:'Procurement Policy — Q3 2025', type:'SHAREPOINT', conf:97, tagColor:'#7CFFD8', tagBg:'rgba(0,255,178,0.14)'},
        {title:'Vendor Security Checklist', type:'CONFLUENCE', conf:90, tagColor:'#7CD3FF', tagBg:'rgba(79,124,255,0.16)'}
      ]
    };
  }
  if(ql.includes('atlas')){
    return { role:'ai',
      lead:'Project Atlas is the data-platform migration to the new lakehouse, targeted for GA in Q4. Across Slack, Notion and Jira, the active risks are schema drift on legacy connectors and an under-staffed QA window.',
      steps:[
        {n:'1', label:'Current phase', detail:'Phase 3 of 4 — dual-write cutover running in staging since May.'},
        {n:'2', label:'Open risks', detail:'2 P1s on the Salesforce connector; QA coverage flagged at 61%.'},
        {n:'3', label:'Owners', detail:'Eng lead: M. Ortiz · PM: J. Rhee · exec sponsor: CTO.'}
      ],
      confidence: 88,
      sources:[
        {title:'Atlas Migration Plan', type:'NOTION', conf:92, tagColor:'#C8C0FF', tagBg:'rgba(123,97,255,0.16)'},
        {title:'#proj-atlas (last 30d)', type:'SLACK', conf:84, tagColor:'#7CFFD8', tagBg:'rgba(0,255,178,0.14)'},
        {title:'ATLAS board — open P1s', type:'JIRA', conf:86, tagColor:'#7CD3FF', tagBg:'rgba(79,124,255,0.16)'}
      ]
    };
  }
  if(ql.includes('soc') || ql.includes('compliance')){
    return { role:'ai',
      lead:'34 documents reference SOC 2. The Type II audit covers Security, Availability and Confidentiality trust criteria; the latest report is from March 2025 with two minor exceptions, both remediated.',
      steps:[
        {n:'1', label:'Scope', detail:'Security, Availability, Confidentiality — Processing Integrity excluded this cycle.'},
        {n:'2', label:'Evidence', detail:'Access reviews, change-management logs and BCP tests in the evidence vault.'},
        {n:'3', label:'Exceptions', detail:'Both audit exceptions (offboarding lag, log retention) closed in April.'}
      ],
      confidence: 95,
      sources:[
        {title:'SOC 2 Type II Report 2025', type:'SHAREPOINT', conf:98, tagColor:'#7CFFD8', tagBg:'rgba(0,255,178,0.14)'},
        {title:'Security Controls Matrix', type:'CONFLUENCE', conf:93, tagColor:'#7CD3FF', tagBg:'rgba(79,124,255,0.16)'}
      ]
    };
  }
  return { role:'ai',
    lead:'Here is a synthesized answer drawn from across your connected sources. Nexus retrieved and re-ranked the most relevant chunks, then reasoned over them to produce this response with inline citations you can verify.',
    steps:[
      {n:'1', label:'Retrieved context', detail:'Hybrid search surfaced the top documents matching your query intent.'},
      {n:'2', label:'Cross-document reasoning', detail:'Nexus-R1 reconciled overlapping passages and resolved conflicts.'},
      {n:'3', label:'Grounded answer', detail:'Every claim is traceable to a cited source below.'}
    ],
    confidence: 90,
    sources:[
      {title:'Top-ranked source document', type:'CONFLUENCE', conf:92, tagColor:'#7CD3FF', tagBg:'rgba(79,124,255,0.16)'},
      {title:'Supporting reference', type:'NOTION', conf:87, tagColor:'#C8C0FF', tagBg:'rgba(123,97,255,0.16)'}
    ]
  };
}

/* ---- behavior ---- */
function go(id){ state.screen = id; render(); }
function setMode(id){ state.mode = id; render(); }
function toggleSettings(){ state.settingsOpen = !state.settingsOpen; render(); }
function setProp(key, val){ state.props[key] = val; render(); }

function ask(text){
  const t = (text != null ? text : state.input).trim();
  if(!t || state.sending) return;
  state.messages = state.messages.concat([{ role:'user', text:t }]);
  state.input = '';
  state.sending = true;
  render();
  scrollConversation();
  setTimeout(() => {
    state.messages = state.messages.concat([answerFor(t)]);
    state.sending = false;
    render();
    scrollConversation();
  }, 1500);
}

function scrollConversation(){
  requestAnimationFrame(() => {
    const c = document.getElementById('nx-conversation');
    if(c) c.scrollTop = c.scrollHeight;
  });
}

/* ---- small html escaping helper for user-typed text ---- */
function esc(s){
  return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');
}

/* =========================================================================
   RENDER
   ========================================================================= */
function render(){
  const app = document.getElementById('app');
  app.setAttribute('data-rm', state.props.reduceMotion ? '1' : '0');
  const screen = state.screen;
  const t = titles[screen] || ['Nexus','Knowledge Engine'];
  const showRail = state.props.showRightRail !== false;
  const railCol = showRail ? '348px' : '0px';

  app.innerHTML = `
  <div class="nx-shell" style="display:flex;height:100vh;width:100%;overflow:hidden;font-family:'Geist',sans-serif;background:radial-gradient(1100px 560px at 82% -12%, rgba(123,97,255,0.13), transparent 60%), radial-gradient(900px 520px at -8% 112%, rgba(0,229,255,0.08), transparent 55%), #0B1020;color:#F8FAFC;">
    ${sidebar(screen)}
    <main class="nx-main" style="flex:1;min-width:0;display:flex;flex-direction:column;overflow:hidden;">
      ${topbar(t)}
      ${screen === 'command' ? commandCenter(railCol, showRail)
        : screen === 'gaps' ? gapDetection()
        : otherModule(t[0])}
    </main>
  </div>`;

  wire();
}

/* ---- sidebar ---- */
function sidebar(screen){
  const items = navItems.map(it => {
    const cur = it.id === screen;
    const fg = cur ? '#FFFFFF' : '#A1A8B3';
    const fw = cur ? 700 : 500;
    const bg = cur ? 'linear-gradient(135deg,rgba(79,124,255,0.22),rgba(123,97,255,0.14))' : 'transparent';
    const bd = cur ? 'rgba(79,124,255,0.4)' : 'transparent';
    const badge = it.badge ? `<span style="font-family:'Geist Mono',monospace;font-size:9.5px;font-weight:600;color:#0B1020;background:linear-gradient(135deg,#00FFB2,#00E5FF);padding:1px 6px;border-radius:20px;">${it.badge}</span>` : '';
    return `<div class="nx-nav" data-nav="${it.id}" style="display:flex;align-items:center;gap:11px;padding:9px 11px;border-radius:10px;cursor:pointer;position:relative;color:${fg};background:${bg};border:1px solid ${bd};transition:background .15s;">
      <span style="display:flex;width:17px;height:17px;flex:none;">${icons[it.icon]}</span>
      <span style="font-size:13px;font-weight:${fw};flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${it.label}</span>
      ${badge}
    </div>`;
  }).join('');

  const settings = state.settingsOpen ? settingsPanel() : '';

  return `<aside class="nx-sidebar" style="width:250px;flex:none;display:flex;flex-direction:column;background:linear-gradient(180deg,#0E1426,#0B1020);border-right:1px solid rgba(79,124,255,0.12);position:relative;">
    <div style="padding:20px 18px 16px;display:flex;align-items:center;gap:11px;">
      <div style="width:34px;height:34px;border-radius:10px;background:linear-gradient(135deg,#4F7CFF,#7B61FF 55%,#00E5FF);display:flex;align-items:center;justify-content:center;box-shadow:0 0 24px -4px rgba(79,124,255,0.7);">
        <div style="width:13px;height:13px;border:2.5px solid #0B1020;border-radius:4px;transform:rotate(45deg);"></div>
      </div>
      <div style="line-height:1.05;">
        <div style="font-weight:800;font-size:15px;letter-spacing:0.14em;">NEXUS</div>
        <div style="font-family:'Geist Mono',monospace;font-size:9.5px;letter-spacing:0.18em;color:#5d76a8;text-transform:uppercase;">Knowledge Engine</div>
      </div>
    </div>

    <div style="margin:4px 14px 10px;padding:9px 11px;border-radius:11px;background:#10182C;border:1px solid rgba(79,124,255,0.12);display:flex;align-items:center;gap:9px;cursor:pointer;">
      <div style="width:8px;height:8px;border-radius:50%;background:#00FFB2;box-shadow:0 0 10px #00FFB2;animation:nx-pulse 2.4s infinite;flex:none;"></div>
      <div style="flex:1;min-width:0;">
        <div style="font-size:12.5px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">Acme Industries</div>
        <div style="font-family:'Geist Mono',monospace;font-size:9px;color:#5d76a8;">Enterprise · prod</div>
      </div>
      <div style="color:#5d76a8;font-size:11px;">⌄</div>
    </div>

    <nav style="flex:1;overflow-y:auto;padding:6px 12px;display:flex;flex-direction:column;gap:3px;">
      <div style="font-family:'Geist Mono',monospace;font-size:9px;letter-spacing:0.16em;color:#445074;text-transform:uppercase;padding:10px 10px 6px;">Workspace</div>
      ${items}
    </nav>

    <div style="padding:12px 14px;border-top:1px solid rgba(79,124,255,0.1);">
      <div style="padding:10px 11px;border-radius:11px;background:#10182C;border:1px solid rgba(0,229,255,0.14);margin-bottom:10px;">
        <div style="display:flex;align-items:center;justify-content:space-between;margin-bottom:7px;">
          <span style="font-family:'Geist Mono',monospace;font-size:9.5px;letter-spacing:0.1em;color:#7e8aa6;text-transform:uppercase;">Live Index</span>
          <span style="width:6px;height:6px;border-radius:50%;background:#00E5FF;box-shadow:0 0 8px #00E5FF;animation:nx-pulse 1.8s infinite;"></span>
        </div>
        <div style="font-family:'Geist Mono',monospace;font-size:13px;font-weight:700;color:#00E5FF;">1,284,902 <span style="color:#5d76a8;font-size:10px;font-weight:500;">docs</span></div>
        <div style="height:4px;border-radius:4px;background:#1b2438;margin-top:7px;overflow:hidden;"><div style="width:88%;height:100%;background:linear-gradient(90deg,#4F7CFF,#00E5FF);"></div></div>
        <div style="font-family:'Geist Mono',monospace;font-size:8.5px;color:#5d76a8;margin-top:5px;">88% embedded · 14k queued</div>
      </div>
      <div style="display:flex;align-items:center;gap:10px;">
        <div style="width:30px;height:30px;border-radius:9px;background:linear-gradient(135deg,#7B61FF,#4F7CFF);display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;flex:none;">DK</div>
        <div style="flex:1;min-width:0;line-height:1.2;">
          <div style="font-size:12px;font-weight:600;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">Dana Kapoor</div>
          <div style="font-family:'Geist Mono',monospace;font-size:9px;color:#5d76a8;">Knowledge Admin</div>
        </div>
        <div data-action="settings" style="color:#445074;font-size:13px;cursor:pointer;">⚙</div>
      </div>
    </div>
    ${settings}
  </aside>`;
}

function settingsPanel(){
  const row = (key, label) => {
    const on = state.props[key] !== false;
    return `<div data-toggle="${key}" style="display:flex;align-items:center;justify-content:space-between;gap:12px;padding:9px 11px;border-radius:10px;background:#10182C;border:1px solid rgba(79,124,255,0.13);cursor:pointer;">
      <span style="font-size:12.5px;color:#D6DDEA;">${label}</span>
      <span style="width:34px;height:19px;border-radius:20px;flex:none;background:${on ? 'linear-gradient(135deg,#00FFB2,#00E5FF)' : '#1b2438'};position:relative;transition:background .2s;">
        <span style="position:absolute;top:2px;left:${on ? '17px' : '2px'};width:15px;height:15px;border-radius:50%;background:#fff;transition:left .2s;"></span>
      </span>
    </div>`;
  };
  return `<div style="position:absolute;bottom:78px;left:14px;right:14px;z-index:30;padding:13px;border-radius:14px;background:#0E1426;border:1px solid rgba(79,124,255,0.3);box-shadow:0 24px 60px -20px rgba(0,0,0,0.9);display:flex;flex-direction:column;gap:8px;">
    <div style="font-family:'Geist Mono',monospace;font-size:9.5px;letter-spacing:0.12em;color:#5d76a8;text-transform:uppercase;margin-bottom:2px;">Display Settings</div>
    ${row('showRightRail','Right rail')}
    ${row('confidenceScores','Confidence scores')}
    ${row('reduceMotion','Reduce motion')}
  </div>`;
}

/* ---- topbar ---- */
function topbar(t){
  return `<header class="nx-topbar" style="flex:none;height:62px;display:flex;align-items:center;gap:16px;padding:0 22px;border-bottom:1px solid rgba(79,124,255,0.1);background:rgba(11,16,32,0.72);backdrop-filter:blur(14px);">
    <div style="min-width:0;">
      <div style="font-size:15px;font-weight:700;letter-spacing:-0.01em;display:flex;align-items:center;gap:9px;">${t[0]}</div>
      <div style="font-family:'Geist Mono',monospace;font-size:10px;color:#5d76a8;margin-top:1px;">${t[1]}</div>
    </div>
    <div class="nx-topsearch" style="flex:1;display:flex;justify-content:center;max-width:520px;margin:0 auto;">
      <div style="width:100%;display:flex;align-items:center;gap:9px;background:#10182C;border:1px solid rgba(79,124,255,0.14);border-radius:11px;padding:8px 13px;">
        <span style="display:flex;width:15px;height:15px;color:#5d76a8;">${icons.search}</span>
        <span style="font-size:12.5px;color:#5d76a8;flex:1;">Search 1.2M documents, people, processes…</span>
        <span style="font-family:'Geist Mono',monospace;font-size:9.5px;color:#5d76a8;border:1px solid rgba(255,255,255,0.1);border-radius:5px;padding:1px 5px;">⌘K</span>
      </div>
    </div>
    <div style="display:flex;align-items:center;gap:10px;flex:none;">
      <div style="display:flex;align-items:center;gap:8px;background:linear-gradient(135deg,rgba(79,124,255,0.16),rgba(123,97,255,0.16));border:1px solid rgba(123,97,255,0.32);border-radius:10px;padding:7px 11px;cursor:pointer;">
        <span style="width:7px;height:7px;border-radius:50%;background:#7B61FF;box-shadow:0 0 8px #7B61FF;"></span>
        <span style="font-size:12px;font-weight:600;">Nexus-R1</span>
        <span class="nx-hide-sm" style="font-family:'Geist Mono',monospace;font-size:9px;color:#a99bff;background:rgba(123,97,255,0.2);padding:1px 5px;border-radius:5px;">reasoning</span>
        <span style="color:#a99bff;font-size:10px;">⌄</span>
      </div>
      <div style="width:36px;height:36px;border-radius:10px;background:#10182C;border:1px solid rgba(79,124,255,0.14);display:flex;align-items:center;justify-content:center;position:relative;cursor:pointer;">
        <span style="display:flex;width:16px;height:16px;color:#A1A8B3;">${icons.bell}</span>
        <span style="position:absolute;top:8px;right:9px;width:6px;height:6px;border-radius:50%;background:#00FFB2;box-shadow:0 0 7px #00FFB2;"></span>
      </div>
    </div>
  </header>`;
}

/* ---- command center ---- */
function commandCenter(railCol, showRail){
  const messagesHtml = state.messages.map(m =>
    m.role === 'user' ? userMessage(m) : aiMessage(m)
  ).join('');

  const thinking = state.sending ? thinkingBlock() : '';

  const modesHtml = modeDefs.map(m => {
    const cur = m.id === state.mode;
    const fg = cur ? '#00E5FF' : '#7e8aa6';
    const bg = cur ? 'rgba(0,229,255,0.1)' : '#10182C';
    const bd = cur ? 'rgba(0,229,255,0.35)' : 'rgba(79,124,255,0.12)';
    return `<div data-mode="${m.id}" style="font-family:'Geist Mono',monospace;font-size:10.5px;font-weight:600;padding:5px 11px;border-radius:8px;cursor:pointer;color:${fg};background:${bg};border:1px solid ${bd};">${m.label}</div>`;
  }).join('');

  const suggestedHtml = suggestedDefs.map(s =>
    `<div class="nx-suggest" data-ask="${esc(s)}" style="font-size:12px;color:#A1A8B3;background:#10182C;border:1px solid rgba(79,124,255,0.13);border-radius:9px;padding:6px 12px;cursor:pointer;transition:all .15s;">${s}</div>`
  ).join('');

  const hasInput = state.input.trim().length > 0;
  const inputBorder = hasInput ? 'rgba(0,229,255,0.4)' : 'rgba(79,124,255,0.18)';
  const sendBg = hasInput ? 'linear-gradient(135deg,#00FFB2,#00E5FF)' : 'linear-gradient(135deg,#4F7CFF,#7B61FF)';
  const sendGlow = hasInput ? '0 0 22px -4px rgba(0,255,178,0.7)' : '0 0 18px -6px rgba(79,124,255,0.6)';

  return `<section class="nx-cmd" style="flex:1;min-height:0;display:grid;grid-template-columns:1fr ${railCol};overflow:hidden;">
    <div class="nx-cmd-main" style="display:flex;flex-direction:column;min-width:0;overflow:hidden;">
      <div id="nx-conversation" class="nx-conversation" style="flex:1;overflow-y:auto;padding:26px 30px 16px;">
        <div style="max-width:840px;margin:0 auto;display:flex;flex-direction:column;gap:22px;">
          <div style="display:flex;align-items:center;gap:14px;padding:13px 16px;border-radius:14px;background:linear-gradient(120deg,rgba(79,124,255,0.1),rgba(0,229,255,0.05));border:1px solid rgba(79,124,255,0.16);">
            <div style="width:38px;height:38px;border-radius:11px;background:linear-gradient(135deg,#4F7CFF,#00E5FF);display:flex;align-items:center;justify-content:center;flex:none;box-shadow:0 0 26px -6px rgba(0,229,255,0.6);">
              <span style="display:flex;width:19px;height:19px;color:#0B1020;">${icons.spark}</span>
            </div>
            <div style="flex:1;">
              <div style="font-size:13.5px;font-weight:600;">Reasoning across <span style="color:#00E5FF;">8 connected sources</span> · context window primed with this workspace</div>
              <div style="font-family:'Geist Mono',monospace;font-size:10px;color:#7e8aa6;margin-top:2px;">Drive · Notion · SharePoint · Confluence · Slack · Teams · CRM · Internal DB</div>
            </div>
            <div style="font-family:'Geist Mono',monospace;font-size:10px;color:#00FFB2;border:1px solid rgba(0,255,178,0.3);border-radius:7px;padding:4px 9px;">RAG · ON</div>
          </div>
          ${messagesHtml}
          ${thinking}
        </div>
      </div>

      <div class="nx-composer" style="flex:none;padding:14px 30px 20px;border-top:1px solid rgba(79,124,255,0.1);background:rgba(11,16,32,0.6);">
        <div style="max-width:840px;margin:0 auto;">
          <div style="display:flex;gap:8px;margin-bottom:10px;flex-wrap:wrap;">
            ${modesHtml}
            <div style="flex:1;"></div>
            <div style="font-family:'Geist Mono',monospace;font-size:10px;color:#5d76a8;display:flex;align-items:center;gap:6px;"><span style="width:6px;height:6px;border-radius:50%;background:#00FFB2;box-shadow:0 0 7px #00FFB2;"></span>Context memory: 3 active threads</div>
          </div>
          <div style="display:flex;align-items:flex-end;gap:11px;background:#141D31;border:1px solid ${inputBorder};border-radius:15px;padding:11px 12px 11px 16px;box-shadow:0 0 0 4px rgba(79,124,255,0.04),0 18px 44px -26px rgba(0,0,0,0.9);transition:border .2s;">
            <span style="display:flex;width:18px;height:18px;color:#5d76a8;margin-bottom:6px;cursor:pointer;">${icons.attach}</span>
            <textarea id="nx-input" placeholder="Ask anything about your organization's knowledge…" rows="1" style="flex:1;resize:none;border:none;outline:none;background:transparent;color:#F8FAFC;font-family:'Geist',sans-serif;font-size:14.5px;line-height:1.5;max-height:130px;padding:5px 0;">${esc(state.input)}</textarea>
            <div id="nx-send" style="width:38px;height:38px;border-radius:11px;flex:none;background:${sendBg};display:flex;align-items:center;justify-content:center;cursor:pointer;box-shadow:${sendGlow};transition:all .2s;">
              <span style="display:flex;width:17px;height:17px;color:#0B1020;">${icons.send}</span>
            </div>
          </div>
          <div style="display:flex;gap:8px;margin-top:11px;flex-wrap:wrap;">
            ${suggestedHtml}
          </div>
        </div>
      </div>
    </div>
    ${showRail ? rightRail() : ''}
  </section>`;
}

function userMessage(m){
  return `<div style="display:flex;justify-content:flex-end;animation:nx-rise .35s ease both;">
    <div style="max-width:75%;background:linear-gradient(135deg,#4F7CFF,#5b6bff);color:#fff;padding:12px 16px;border-radius:16px 16px 4px 16px;font-size:14px;line-height:1.5;box-shadow:0 12px 30px -14px rgba(79,124,255,0.7);">${esc(m.text)}</div>
  </div>`;
}

function aiMessage(m){
  const steps = m.steps.map(s =>
    `<div style="display:flex;gap:11px;align-items:flex-start;">
      <span style="font-family:'Geist Mono',monospace;font-size:11px;font-weight:700;color:#00E5FF;background:rgba(0,229,255,0.1);border:1px solid rgba(0,229,255,0.25);width:22px;height:22px;border-radius:7px;display:flex;align-items:center;justify-content:center;flex:none;margin-top:1px;">${s.n}</span>
      <div style="font-size:13.5px;line-height:1.55;color:#C8D0DE;"><span style="color:#F8FAFC;font-weight:600;">${s.label}</span> — ${s.detail}</div>
    </div>`
  ).join('');

  const sources = m.sources.map(src =>
    `<div class="nx-src nx-hover" style="display:flex;align-items:center;gap:9px;background:#10182C;border:1px solid rgba(79,124,255,0.18);border-radius:10px;padding:7px 11px;cursor:pointer;">
      <span style="font-family:'Geist Mono',monospace;font-size:8.5px;font-weight:600;color:${src.tagColor};background:${src.tagBg};padding:2px 6px;border-radius:5px;flex:none;">${src.type}</span>
      <span style="font-size:12px;font-weight:500;color:#D6DDEA;max-width:230px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${src.title}</span>
      <span style="font-family:'Geist Mono',monospace;font-size:9.5px;color:#00FFB2;">${src.conf}%</span>
    </div>`
  ).join('');

  const conf = state.props.confidenceScores !== false ? `
    <div style="display:flex;align-items:center;gap:10px;">
      <span style="font-family:'Geist Mono',monospace;font-size:10px;color:#7e8aa6;text-transform:uppercase;letter-spacing:0.08em;">Confidence</span>
      <div style="width:120px;height:6px;border-radius:6px;background:#1b2438;overflow:hidden;"><div style="width:${m.confidence}%;height:100%;background:linear-gradient(90deg,#00FFB2,#00E5FF);box-shadow:0 0 12px rgba(0,255,178,0.6);"></div></div>
      <span style="font-family:'Geist Mono',monospace;font-size:12px;font-weight:700;color:#00FFB2;">${m.confidence}%</span>
    </div>` : '';

  return `<div style="display:flex;gap:13px;animation:nx-rise .4s ease both;">
    <div style="width:34px;height:34px;border-radius:10px;flex:none;background:linear-gradient(135deg,#7B61FF,#4F7CFF);display:flex;align-items:center;justify-content:center;box-shadow:0 0 22px -6px rgba(123,97,255,0.7);">
      <div style="width:11px;height:11px;border:2.5px solid #fff;border-radius:3px;transform:rotate(45deg);"></div>
    </div>
    <div style="flex:1;min-width:0;background:#141D31;border:1px solid rgba(79,124,255,0.16);border-radius:4px 16px 16px 16px;padding:17px 19px;box-shadow:0 20px 50px -30px rgba(0,0,0,0.9),0 0 60px -38px rgba(79,124,255,0.6);">
      <div style="font-size:14.5px;line-height:1.62;color:#E9EDF5;">${m.lead}</div>
      <div style="margin-top:14px;display:flex;flex-direction:column;gap:8px;">${steps}</div>
      <div style="margin-top:16px;padding-top:14px;border-top:1px solid rgba(79,124,255,0.12);">
        <div style="font-family:'Geist Mono',monospace;font-size:9.5px;letter-spacing:0.12em;color:#5d76a8;text-transform:uppercase;margin-bottom:9px;">Source Citations</div>
        <div style="display:flex;flex-wrap:wrap;gap:8px;">${sources}</div>
      </div>
      <div style="margin-top:15px;display:flex;align-items:center;gap:16px;flex-wrap:wrap;">
        ${conf}
        <div style="flex:1;"></div>
        <div style="display:flex;gap:7px;">
          <div class="nx-up" style="width:30px;height:30px;border-radius:8px;background:#10182C;border:1px solid rgba(255,255,255,0.08);display:flex;align-items:center;justify-content:center;cursor:pointer;color:#7e8aa6;font-size:13px;transition:all .15s;">↑</div>
          <div class="nx-down" style="width:30px;height:30px;border-radius:8px;background:#10182C;border:1px solid rgba(255,255,255,0.08);display:flex;align-items:center;justify-content:center;cursor:pointer;color:#7e8aa6;font-size:13px;transition:all .15s;">↓</div>
          <div class="nx-share" style="height:30px;border-radius:8px;background:#10182C;border:1px solid rgba(255,255,255,0.08);display:flex;align-items:center;gap:6px;padding:0 11px;cursor:pointer;color:#A1A8B3;font-size:12px;font-weight:500;transition:all .15s;">⤴ Share</div>
        </div>
      </div>
    </div>
  </div>`;
}

function thinkingBlock(){
  return `<div style="display:flex;gap:13px;animation:nx-rise .3s ease both;">
    <div style="width:34px;height:34px;border-radius:10px;flex:none;background:linear-gradient(135deg,#7B61FF,#4F7CFF);display:flex;align-items:center;justify-content:center;">
      <div style="width:13px;height:13px;border:2px solid rgba(255,255,255,0.25);border-top-color:#00E5FF;border-radius:50%;animation:nx-spin .8s linear infinite;"></div>
    </div>
    <div style="background:#141D31;border:1px solid rgba(79,124,255,0.16);border-radius:4px 16px 16px 16px;padding:15px 19px;display:flex;flex-direction:column;gap:9px;">
      <div style="display:flex;align-items:center;gap:9px;font-family:'Geist Mono',monospace;font-size:11px;color:#00E5FF;">
        <span style="display:flex;gap:3px;"><span style="width:5px;height:5px;border-radius:50%;background:#00E5FF;animation:nx-dot 1.1s infinite"></span><span style="width:5px;height:5px;border-radius:50%;background:#00E5FF;animation:nx-dot 1.1s .15s infinite"></span><span style="width:5px;height:5px;border-radius:50%;background:#00E5FF;animation:nx-dot 1.1s .3s infinite"></span></span>
        <span>Retrieving · embedding query · ranking 1,284,902 vectors</span>
      </div>
      <div style="font-family:'Geist Mono',monospace;font-size:10px;color:#5d76a8;">→ hybrid search · 38 candidate chunks · re-ranking with Nexus-R1</div>
    </div>
  </div>`;
}

function rightRail(){
  const relatedHtml = related.map(r =>
    `<div class="nx-related" style="display:flex;align-items:center;gap:10px;padding:9px 11px;border-radius:11px;background:#141D31;border:1px solid rgba(79,124,255,0.1);cursor:pointer;transition:border-color .15s;">
      <span style="width:7px;height:7px;border-radius:50%;background:${r.dot};box-shadow:0 0 8px ${r.dot};flex:none;"></span>
      <div style="flex:1;min-width:0;">
        <div style="font-size:12px;font-weight:500;color:#D6DDEA;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${r.title}</div>
        <div style="font-family:'Geist Mono',monospace;font-size:9px;color:#5d76a8;">${r.meta}</div>
      </div>
      <span style="color:#445074;font-size:13px;">›</span>
    </div>`
  ).join('');

  const threads = [
    {title:'Project Atlas migration', meta:'14 docs · last touched 2h ago'},
    {title:'Q3 Procurement policy', meta:'6 docs · Finance · Legal'},
    {title:'SOC 2 evidence review', meta:'22 docs · Security'}
  ].map(th =>
    `<div style="padding:10px 12px;border-radius:11px;background:#141D31;border:1px solid rgba(79,124,255,0.13);">
      <div style="font-size:12.5px;font-weight:600;color:#E9EDF5;">${th.title}</div>
      <div style="font-family:'Geist Mono',monospace;font-size:9.5px;color:#5d76a8;margin-top:3px;">${th.meta}</div>
    </div>`
  ).join('');

  const workflows = ['Escalate to #incident-bridge','Create runbook task in Jira','Schedule policy review'].map(w =>
    `<div class="nx-flow-item" style="display:flex;align-items:center;gap:9px;padding:9px 11px;border-radius:10px;background:#141D31;border:1px solid rgba(79,124,255,0.1);cursor:pointer;font-size:11.5px;color:#C8D0DE;transition:border-color .15s;"><span style="color:#4F7CFF;">→</span>${w}</div>`
  ).join('');

  return `<aside class="nx-rightrail" style="border-left:1px solid rgba(79,124,255,0.1);background:#0C1222;overflow-y:auto;padding:20px 18px;display:flex;flex-direction:column;gap:16px;">
    <div>
      <div style="display:flex;align-items:center;gap:8px;margin-bottom:11px;">
        <span style="width:5px;height:14px;border-radius:3px;background:linear-gradient(180deg,#7B61FF,#4F7CFF);"></span>
        <span style="font-size:12px;font-weight:700;letter-spacing:0.02em;">Context Memory</span>
        <span style="font-family:'Geist Mono',monospace;font-size:9px;color:#5d76a8;margin-left:auto;">3 threads</span>
      </div>
      <div style="display:flex;flex-direction:column;gap:7px;">${threads}</div>
    </div>
    <div>
      <div style="display:flex;align-items:center;gap:8px;margin-bottom:11px;">
        <span style="width:5px;height:14px;border-radius:3px;background:linear-gradient(180deg,#00E5FF,#00FFB2);"></span>
        <span style="font-size:12px;font-weight:700;">Related Knowledge</span>
      </div>
      <div style="display:flex;flex-direction:column;gap:7px;">${relatedHtml}</div>
    </div>
    <div>
      <div style="display:flex;align-items:center;gap:8px;margin-bottom:11px;">
        <span style="width:5px;height:14px;border-radius:3px;background:linear-gradient(180deg,#00FFB2,#4F7CFF);"></span>
        <span style="font-size:12px;font-weight:700;">Agent Recommendations</span>
      </div>
      <div style="display:flex;flex-direction:column;gap:8px;">
        <div style="padding:12px;border-radius:12px;background:linear-gradient(135deg,rgba(0,255,178,0.08),rgba(0,229,255,0.04));border:1px solid rgba(0,255,178,0.22);">
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;">
            <span style="width:24px;height:24px;border-radius:7px;background:linear-gradient(135deg,#00FFB2,#00E5FF);display:flex;align-items:center;justify-content:center;color:#0B1020;font-size:11px;font-weight:800;flex:none;">⚡</span>
            <span style="font-size:12.5px;font-weight:700;color:#7CFFD8;">Incident Drafting Agent</span>
          </div>
          <div style="font-size:11.5px;line-height:1.5;color:#9fb0c9;">Auto-draft a Sev-1 retro from the linked runbook + Slack thread.</div>
          <div style="font-family:'Geist Mono',monospace;font-size:10px;font-weight:600;color:#00FFB2;margin-top:8px;cursor:pointer;">Run agent →</div>
        </div>
        <div style="padding:12px;border-radius:12px;background:#141D31;border:1px solid rgba(123,97,255,0.22);">
          <div style="display:flex;align-items:center;gap:8px;margin-bottom:6px;">
            <span style="width:24px;height:24px;border-radius:7px;background:linear-gradient(135deg,#7B61FF,#4F7CFF);display:flex;align-items:center;justify-content:center;color:#fff;font-size:11px;font-weight:800;flex:none;">◷</span>
            <span style="font-size:12.5px;font-weight:700;color:#b9aaff;">Policy Watch Agent</span>
          </div>
          <div style="font-size:11.5px;line-height:1.5;color:#9fb0c9;">Notify Legal when the procurement SOP changes upstream.</div>
          <div style="font-family:'Geist Mono',monospace;font-size:10px;font-weight:600;color:#b9aaff;margin-top:8px;cursor:pointer;">Configure →</div>
        </div>
      </div>
    </div>
    <div>
      <div style="display:flex;align-items:center;gap:8px;margin-bottom:11px;">
        <span style="width:5px;height:14px;border-radius:3px;background:linear-gradient(180deg,#4F7CFF,#7B61FF);"></span>
        <span style="font-size:12px;font-weight:700;">Workflow Suggestions</span>
      </div>
      <div style="display:flex;flex-direction:column;gap:7px;">${workflows}</div>
    </div>
  </aside>`;
}

/* ---- gap detection ---- */
function gapDetection(){
  const kpis = [
    {label:'Critical Gaps', value:'4', sub:'▲ 2 since last week', color:'#FF6B6B', subColor:'#FF8A8A', border:'rgba(255,107,107,0.22)', glow:'rgba(255,107,107,0.7)'},
    {label:'Unanswered Queries', value:'6,402', sub:'clustered into 38 themes', color:'#FFB020', subColor:'#FFC766', border:'rgba(255,176,32,0.22)', glow:'rgba(255,176,32,0.6)'},
    {label:'Low-Confidence Answers', value:'11.4%', sub:'▼ 1.3pts after fixes', color:'#7CB0FF', subColor:'#7CB0FF', border:'rgba(79,124,255,0.22)', glow:'rgba(79,124,255,0.6)'},
    {label:'Coverage Score', value:'82<span style="font-size:18px;">/100</span>', sub:'▲ 4 this month', color:'#00FFB2', subColor:'#7CFFD8', border:'rgba(0,255,178,0.22)', glow:'rgba(0,255,178,0.5)'}
  ].map(k =>
    `<div style="padding:16px 18px;border-radius:15px;background:#141D31;border:1px solid ${k.border};box-shadow:0 0 50px -34px ${k.glow};">
      <div style="font-family:'Geist Mono',monospace;font-size:10px;letter-spacing:0.1em;color:#7e8aa6;text-transform:uppercase;">${k.label}</div>
      <div style="font-size:32px;font-weight:800;color:${k.color};margin-top:4px;letter-spacing:-0.02em;">${k.value}</div>
      <div style="font-family:'Geist Mono',monospace;font-size:10px;color:${k.subColor};margin-top:2px;">${k.sub}</div>
    </div>`
  ).join('');

  const gapsData = [
    {sev:'CRITICAL', sevBg:'#FF6B6B', dept:'Security', deptColor:'#7CD3FF', deptBg:'rgba(79,124,255,0.14)', queries:'312 failed queries',
     title:'No documented runbook for data-breach customer notification',
     body:'Employees repeatedly ask how to notify customers after a breach. Nexus found GDPR/CCPA references but <span style="color:#FF8A8A;">no approved 72-hour notification procedure</span> — a regulatory exposure.',
     risk:94, riskW:'94%', riskGrad:'linear-gradient(90deg,#FF6B6B,#FFB020)', riskColor:'#FF6B6B',
     primary:'✎ Draft runbook with AI', primaryGrad:'linear-gradient(135deg,#FF6B6B,#7B61FF)', primaryColor:'#fff', primaryGlow:'0 0 20px -6px rgba(255,107,107,0.7)', secondary:'Assign owner',
     border:'rgba(255,107,107,0.28)', shadow:'0 20px 50px -34px rgba(255,107,107,0.6),0 0 0 1px rgba(255,107,107,0.04)'},
    {sev:'CRITICAL', sevBg:'#FF6B6B', dept:'Finance', deptColor:'#7CFFD8', deptBg:'rgba(0,255,178,0.12)', queries:'198 failed queries',
     title:'Procurement policy contradicts itself on approval thresholds',
     body:'Two live versions disagree on the $100k bid requirement. Nexus flags <span style="color:#FF8A8A;">conflicting source-of-truth</span> producing low-confidence answers across Finance and Legal.',
     risk:88, riskW:'88%', riskGrad:'linear-gradient(90deg,#FF6B6B,#FFB020)', riskColor:'#FF6B6B',
     primary:'⤬ Reconcile sources', primaryGrad:'linear-gradient(135deg,#FF6B6B,#7B61FF)', primaryColor:'#fff', primaryGlow:'0 0 20px -6px rgba(255,107,107,0.7)', secondary:'View conflict',
     border:'rgba(255,107,107,0.22)', shadow:'0 18px 46px -34px rgba(255,107,107,0.5)'},
    {sev:'HIGH', sevBg:'#FFB020', dept:'Engineering', deptColor:'#C8C0FF', deptBg:'rgba(123,97,255,0.14)', queries:'147 failed queries',
     title:'Project Atlas onboarding docs are stale (last updated 9 months ago)',
     body:'New engineers ask about the lakehouse setup; retrieved docs predate the Phase 3 cutover. <span style="color:#FFC766;">Content drift detected</span> vs. recent Slack guidance.',
     risk:71, riskW:'71%', riskGrad:'linear-gradient(90deg,#FFB020,#FFD166)', riskColor:'#FFB020',
     primary:'↻ Refresh from Slack', primaryGrad:'linear-gradient(135deg,#FFB020,#FF6B6B)', primaryColor:'#0B1020', primaryGlow:'none', secondary:'Notify M. Ortiz',
     border:'rgba(255,176,32,0.22)', shadow:'0 18px 46px -34px rgba(255,176,32,0.45)'},
    {sev:'MEDIUM', sevBg:'#4F7CFF', dept:'HR', deptColor:'#7CFFD8', deptBg:'rgba(0,255,178,0.12)', queries:'92 failed queries',
     title:'No coverage for remote-work equipment reimbursement',
     body:'A recurring employee question with <span style="color:#7CB0FF;">no authoritative source</span>. Answers are being inferred from Slack threads only.',
     risk:48, riskW:'48%', riskGrad:'linear-gradient(90deg,#4F7CFF,#00E5FF)', riskColor:'#7CB0FF',
     primary:'✎ Draft policy stub', primaryGrad:'linear-gradient(135deg,#4F7CFF,#00E5FF)', primaryColor:'#0B1020', primaryGlow:'none', secondary:null,
     border:'rgba(79,124,255,0.2)', shadow:'none'}
  ].map(g => {
    const secondary = g.secondary ? `<div style="font-size:12px;font-weight:500;color:#A1A8B3;background:#10182C;border:1px solid rgba(255,255,255,0.08);padding:7px 12px;border-radius:9px;cursor:pointer;">${g.secondary}</div>` : '';
    const primaryWeight = g.primaryColor === '#fff' ? '600' : '700';
    return `<div style="padding:17px 19px;border-radius:15px;background:#141D31;border:1px solid ${g.border};box-shadow:${g.shadow};">
      <div style="display:flex;align-items:center;gap:9px;margin-bottom:9px;flex-wrap:wrap;">
        <span style="font-family:'Geist Mono',monospace;font-size:9.5px;font-weight:700;color:#0B1020;background:${g.sevBg};padding:2px 8px;border-radius:6px;">${g.sev}</span>
        <span style="font-family:'Geist Mono',monospace;font-size:9.5px;color:${g.deptColor};background:${g.deptBg};padding:2px 8px;border-radius:6px;">${g.dept}</span>
        <span style="font-family:'Geist Mono',monospace;font-size:10px;color:#5d76a8;margin-left:auto;">${g.queries}</span>
      </div>
      <div style="font-size:15px;font-weight:700;margin-bottom:5px;">${g.title}</div>
      <div style="font-size:13px;line-height:1.55;color:#A1A8B3;">${g.body}</div>
      <div style="display:flex;align-items:center;gap:14px;margin-top:13px;flex-wrap:wrap;">
        <div style="display:flex;align-items:center;gap:8px;"><span style="font-family:'Geist Mono',monospace;font-size:9.5px;color:#7e8aa6;text-transform:uppercase;">Risk</span><div style="width:96px;height:6px;border-radius:6px;background:#1b2438;overflow:hidden;"><div style="width:${g.riskW};height:100%;background:${g.riskGrad};"></div></div><span style="font-family:'Geist Mono',monospace;font-size:11px;font-weight:700;color:${g.riskColor};">${g.risk}</span></div>
        <div style="flex:1;"></div>
        <div style="display:flex;align-items:center;gap:7px;background:${g.primaryGrad};color:${g.primaryColor};font-size:12px;font-weight:${primaryWeight};padding:7px 13px;border-radius:9px;cursor:pointer;box-shadow:${g.primaryGlow};">${g.primary}</div>
        ${secondary}
      </div>
    </div>`;
  }).join('');

  const deptRisk = [
    {name:'Security', w:'91%', val:91, grad:'linear-gradient(90deg,#FF6B6B,#FFB020)', color:'#FF6B6B'},
    {name:'Finance', w:'78%', val:78, grad:'linear-gradient(90deg,#FFB020,#FFD166)', color:'#FFB020'},
    {name:'Engineering', w:'67%', val:67, grad:'linear-gradient(90deg,#FFB020,#FFD166)', color:'#FFB020'},
    {name:'HR', w:'52%', val:52, grad:'linear-gradient(90deg,#4F7CFF,#00E5FF)', color:'#7CB0FF'},
    {name:'Legal', w:'44%', val:44, grad:'linear-gradient(90deg,#4F7CFF,#00E5FF)', color:'#7CB0FF'},
    {name:'Sales', w:'31%', val:31, grad:'linear-gradient(90deg,#00E5FF,#00FFB2)', color:'#00FFB2'}
  ].map(d =>
    `<div style="display:flex;align-items:center;gap:11px;"><span style="font-size:12px;font-weight:500;color:#C8D0DE;width:88px;flex:none;">${d.name}</span><div style="flex:1;height:8px;border-radius:6px;background:#1b2438;overflow:hidden;"><div style="width:${d.w};height:100%;background:${d.grad};"></div></div><span style="font-family:'Geist Mono',monospace;font-size:11px;font-weight:700;color:${d.color};width:24px;text-align:right;">${d.val}</span></div>`
  ).join('');

  const unanswered = [
    {count:'412×', q:'How do I notify customers after a breach?', color:'#FF8A8A'},
    {count:'287×', q:'What\'s the latest spend approval limit?', color:'#FFC766'},
    {count:'203×', q:'How do I set up the Atlas lakehouse?', color:'#FFC766'},
    {count:'156×', q:'Can I expense home office equipment?', color:'#7CB0FF'}
  ].map((u,i) =>
    `${i>0 ? '<div style="height:1px;background:rgba(255,255,255,0.05);"></div>' : ''}<div style="display:flex;align-items:center;gap:11px;"><span style="font-family:'Geist Mono',monospace;font-size:10px;font-weight:700;color:${u.color};width:34px;flex:none;">${u.count}</span><span style="font-size:12px;color:#D6DDEA;flex:1;">"${u.q}"</span></div>`
  ).join('');

  return `<section class="nx-gaps" style="flex:1;min-height:0;overflow-y:auto;padding:24px 28px 40px;">
    <div class="nx-gaps-hero" style="display:flex;align-items:center;gap:16px;padding:16px 20px;border-radius:16px;background:linear-gradient(120deg,rgba(255,107,107,0.1),rgba(123,97,255,0.06));border:1px solid rgba(255,107,107,0.2);margin-bottom:20px;">
      <div style="width:44px;height:44px;border-radius:13px;background:linear-gradient(135deg,#FF6B6B,#7B61FF);display:flex;align-items:center;justify-content:center;flex:none;box-shadow:0 0 30px -6px rgba(255,107,107,0.6);">
        <svg viewBox="0 0 24 24" fill="none" stroke="#0B1020" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" style="width:22px;height:22px;"><path d="M12 3l9 16H3z"/><path d="M12 10v4M12 17v.5"/></svg>
      </div>
      <div style="flex:1;">
        <div style="font-size:15px;font-weight:700;">AI surfaced <span style="color:#FF8A8A;">14 knowledge gaps</span> across 7 departments</div>
        <div style="font-family:'Geist Mono',monospace;font-size:10.5px;color:#7e8aa6;margin-top:3px;">Last full scan 38 min ago · 1.28M docs analyzed · 6,402 unanswered queries clustered</div>
      </div>
      <div style="display:flex;align-items:center;gap:9px;background:#10182C;border:1px solid rgba(0,229,255,0.25);border-radius:11px;padding:9px 14px;cursor:pointer;font-size:12.5px;font-weight:600;color:#00E5FF;">
        <span style="width:13px;height:13px;border:2px solid rgba(0,229,255,0.4);border-top-color:#00E5FF;border-radius:50%;animation:nx-spin 1.4s linear infinite;display:inline-block;"></span>Re-run scan
      </div>
    </div>

    <div class="nx-kpis" style="display:grid;grid-template-columns:repeat(4,1fr);gap:14px;margin-bottom:22px;">${kpis}</div>

    <div class="nx-gaps-grid" style="display:grid;grid-template-columns:1.65fr 1fr;gap:20px;align-items:start;">
      <div>
        <div style="display:flex;align-items:center;gap:9px;margin-bottom:13px;">
          <span style="width:5px;height:16px;border-radius:3px;background:linear-gradient(180deg,#FF6B6B,#7B61FF);"></span>
          <span style="font-size:14px;font-weight:700;">Detected Knowledge Gaps</span>
          <span style="font-family:'Geist Mono',monospace;font-size:10px;color:#5d76a8;margin-left:auto;">sorted by risk impact</span>
        </div>
        <div style="display:flex;flex-direction:column;gap:13px;">${gapsData}</div>
      </div>

      <div style="display:flex;flex-direction:column;gap:18px;">
        <div style="padding:17px 18px;border-radius:15px;background:#141D31;border:1px solid rgba(79,124,255,0.16);">
          <div style="display:flex;align-items:center;gap:9px;margin-bottom:14px;">
            <span style="width:5px;height:15px;border-radius:3px;background:linear-gradient(180deg,#FF6B6B,#FFB020);"></span>
            <span style="font-size:13px;font-weight:700;">Risk by Department</span>
          </div>
          <div style="display:flex;flex-direction:column;gap:11px;">${deptRisk}</div>
        </div>

        <div style="padding:17px 18px;border-radius:15px;background:#141D31;border:1px solid rgba(79,124,255,0.16);">
          <div style="display:flex;align-items:center;gap:9px;margin-bottom:13px;">
            <span style="width:5px;height:15px;border-radius:3px;background:linear-gradient(180deg,#FFB020,#FF6B6B);"></span>
            <span style="font-size:13px;font-weight:700;">Top Unanswered Questions</span>
          </div>
          <div style="display:flex;flex-direction:column;gap:9px;">${unanswered}</div>
        </div>

        <div style="padding:18px;border-radius:15px;background:linear-gradient(135deg,rgba(0,255,178,0.08),rgba(79,124,255,0.05));border:1px solid rgba(0,255,178,0.22);">
          <div style="display:flex;align-items:center;gap:9px;margin-bottom:8px;">
            <span style="width:26px;height:26px;border-radius:8px;background:linear-gradient(135deg,#00FFB2,#00E5FF);display:flex;align-items:center;justify-content:center;color:#0B1020;font-weight:800;font-size:13px;flex:none;">✦</span>
            <span style="font-size:13px;font-weight:700;color:#7CFFD8;">AI Remediation Plan</span>
          </div>
          <div style="font-size:12.5px;line-height:1.55;color:#9fb0c9;">Nexus can auto-generate drafts for the 4 critical gaps and route them through your approval workflow. Estimated coverage lift: <span style="color:#00FFB2;font-weight:700;">+11 points</span>.</div>
          <div style="margin-top:13px;display:flex;align-items:center;justify-content:center;gap:8px;background:linear-gradient(135deg,#00FFB2,#00E5FF);color:#0B1020;font-size:13px;font-weight:700;padding:10px;border-radius:11px;cursor:pointer;box-shadow:0 0 26px -6px rgba(0,255,178,0.7);">⚡ Generate remediation plan</div>
        </div>
      </div>
    </div>
  </section>`;
}

/* ---- placeholder for not-yet-built modules ---- */
function otherModule(label){
  return `<section style="flex:1;min-height:0;display:flex;align-items:center;justify-content:center;padding:40px;">
    <div style="text-align:center;max-width:420px;">
      <div style="width:64px;height:64px;margin:0 auto 20px;border-radius:18px;background:linear-gradient(135deg,#4F7CFF,#7B61FF);display:flex;align-items:center;justify-content:center;box-shadow:0 0 50px -10px rgba(79,124,255,0.6);animation:nx-float 4s ease-in-out infinite;">
        <div style="width:22px;height:22px;border:3px solid #fff;border-radius:6px;transform:rotate(45deg);"></div>
      </div>
      <div style="font-size:20px;font-weight:700;margin-bottom:8px;">${label}</div>
      <div style="font-size:13.5px;color:#A1A8B3;line-height:1.6;margin-bottom:18px;">This module is provisioning against your live index. The flagship <span style="color:#00E5FF;">Command Center</span> and <span style="color:#00FFB2;">Gap Detection</span> are fully online.</div>
      <div style="display:inline-flex;align-items:center;gap:9px;font-family:'Geist Mono',monospace;font-size:11px;color:#7e8aa6;background:#10182C;border:1px solid rgba(79,124,255,0.16);border-radius:10px;padding:9px 14px;">
        <span style="width:7px;height:7px;border-radius:50%;background:#00E5FF;box-shadow:0 0 8px #00E5FF;animation:nx-pulse 1.6s infinite;"></span>Streaming index · provisioning module
      </div>
    </div>
  </section>`;
}

/* =========================================================================
   EVENT WIRING (re-attached after every render)
   ========================================================================= */
function wire(){
  document.querySelectorAll('[data-nav]').forEach(el =>
    el.addEventListener('click', () => go(el.getAttribute('data-nav')))
  );
  document.querySelectorAll('[data-mode]').forEach(el =>
    el.addEventListener('click', () => setMode(el.getAttribute('data-mode')))
  );
  document.querySelectorAll('[data-ask]').forEach(el =>
    el.addEventListener('click', () => ask(el.getAttribute('data-ask')))
  );
  const settingsBtn = document.querySelector('[data-action="settings"]');
  if(settingsBtn) settingsBtn.addEventListener('click', toggleSettings);
  document.querySelectorAll('[data-toggle]').forEach(el =>
    el.addEventListener('click', () => {
      const k = el.getAttribute('data-toggle');
      setProp(k, !(state.props[k] !== false));
    })
  );

  const input = document.getElementById('nx-input');
  const send = document.getElementById('nx-send');
  if(input){
    // keep caret + focus across keystrokes: update state without re-render,
    // adjust the send button + border live, auto-grow the textarea.
    input.addEventListener('input', () => {
      state.input = input.value;
      const hasInput = input.value.trim().length > 0;
      if(send){
        send.style.background = hasInput ? 'linear-gradient(135deg,#00FFB2,#00E5FF)' : 'linear-gradient(135deg,#4F7CFF,#7B61FF)';
        send.style.boxShadow = hasInput ? '0 0 22px -4px rgba(0,255,178,0.7)' : '0 0 18px -6px rgba(79,124,255,0.6)';
      }
      input.parentElement.style.borderColor = hasInput ? 'rgba(0,229,255,0.4)' : 'rgba(79,124,255,0.18)';
      input.style.height = 'auto';
      input.style.height = Math.min(input.scrollHeight, 130) + 'px';
    });
    input.addEventListener('keydown', (e) => {
      if(e.key === 'Enter' && !e.shiftKey){ e.preventDefault(); ask(); }
    });
  }
  if(send) send.addEventListener('click', () => ask());
}

/* boot */
render();
