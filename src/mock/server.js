import express from 'express';
import cors from 'cors';

const app = express();
const PORT = Number(process.env.MOCK_API_PORT) || 3001;
const apiPrefixes = ['', '/api'];

app.use(cors({
  origin: true,
  credentials: true
}));
app.use(['/upload-file', '/api/upload-file'], express.text({ type: '*/*', limit: '1mb' }));
app.use(express.json());

const clone = (value) => JSON.parse(JSON.stringify(value));
const done = (res, value = true) => res.json({ done: value });
const requestData = (req) => ({ ...req.query, ...(req.body && typeof req.body === 'object' ? req.body : {}) });
const servicePaths = (service) => apiPrefixes.map((prefix) => `${prefix}/${service}`);

let currentUser = null;
let browserStatus = '';
let downloadLineIndex = 0;
let uploadedConfiguration = '';

const accounts = [
  { login: 'admin', password: 'admin', 'admin-privilege': true, status: true },
  { login: 'user', password: 'user', 'admin-privilege': false, status: true }
];

const defaultPortSettings = (port, index) => ({
  port,
  'phys-num-switch': 0,
  'phys-num-port': 8 - index,
  type: port.startsWith('sfp') ? 'SFP' : port === 'cpu' ? 'CPU' : 'CAT5(10/100/1000)',
  state: true,
  speed: port.startsWith('sfp') ? '1000-FD' : '1000 max any',
  link: port !== 'ge4',
  connection: port === 'ge4' ? 'DOWN' : '1000-FD',
  'is-inner': port === 'cpu',
  'speed-duplex': port.startsWith('sfp') ? '1000-FD' : '1000 max any',
  '802.1q': 'off',
  porttable: 0,
  outmode: 'unmodified',
  pvid: 1,
  'pvid-forced': false,
  priorsel: 'port',
  'tag-type': 'ieee',
  'tag-remap': '0,1,2,3,4,5,6,7',
  prior: 0,
  outports: 'ge1,ge2,ge3,ge4,ge5,sfp6,sfp7,cpu',
  'atu-off': false,
  'vtu-ovr': false,
  'sa-ovr': false,
  'da-ovr': false,
  'out-rate': 'max',
  learning: true,
  'sa-check': false,
  'flood-ucast': true,
  'flood-mcast': true,
  'flow-ctrl': true,
  'mdi-mdix': true,
  'block-stat': false,
  'is-ctrl': port === 'cpu'
});

const portNames = ['ge1', 'ge2', 'ge3', 'ge4', 'ge5', 'sfp6', 'sfp7', 'cpu'];
let portSettings = portNames.map(defaultPortSettings);
const portMaximumRate = (port) => port.toLowerCase().startsWith('fe') ? 100_000_000 : 1_000_000_000;
const dynamicPortRate = (timestamp, portIndex, direction) => {
  const isIncoming = direction === 'incoming';
  const slowWave = (Math.sin(timestamp / (isIncoming ? 1300 : 2400) + portIndex * (isIncoming ? 0.9 : 1.37)) + 1) / 2;
  const fastWave = (Math.sin(timestamp / (isIncoming ? 470 : 780) + portIndex * (isIncoming ? 1.6 : 0.55)) + 1) / 2;
  return Math.round((slowWave * 0.68 + fastWave * 0.32) * 10_000_000);
};
let network = {
  mac: '00-08-22-23-55-44', ip: '10.0.0.10', 'ip-mask': '255.255.255.0',
  'ip-gateway': '10.0.0.1', mtu: 1500, snmp: true, community: 'public', trap: false,
  'trap-addr': '', 'trap-auth': false, igmp: false, name: 'EFN52 mock switch'
};
let switches = [
  {
    switch: 0, model: '88E6131', qmgr: 'fair', 'core-tag': '0x8100', 'use-dtag': false,
    ip_pri0: '0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15',
    ip_pri1: '16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31',
    ip_pri2: '32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47',
    ip_pri3: '48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63',
    tag_pri0: '1,2', tag_pri1: '0,3', tag_pri2: '4,5', tag_pri3: '6,7'
  },
  {
    switch: 1, model: '88E6134', qmgr: 'fixed', 'core-tag': '0x8101', 'use-dtag': true,
    ip_pri0: '0,1,2,3,4,5,6,7,8',
    ip_pri1: '16,17,18,19,20,21,22,23,24,25,26,27,28,29,30,31',
    ip_pri2: '32,33,34,35,36,37,38,39,40,41,42,43,44,45,46,47',
    ip_pri3: '48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63',
    tag_pri0: '0,1', tag_pri1: '0,3', tag_pri2: '4,5', tag_pri3: '6,7'
  }
];
let signals = [
  { signal: 1, name: 'signal1', WIRE: 'DI1', status: true, 'OPEN-TIME': 12245, 'CLOSE-TIME': 0, 'OPEN-CNT': 0, 'CLOSE-CNT': 0, 'CLEAR-CNT': 12245 },
  { signal: 2, name: 'signal2', WIRE: 'DI2', status: false, 'OPEN-TIME': 47, 'CLOSE-TIME': 500, 'OPEN-CNT': 1, 'CLOSE-CNT': 1, 'CLEAR-CNT': 547 }
];
let monitors = { 0: { in: null, out: null }, 1: { in: null, out: null } };
let atuEntries = [
  { switch: 1, dbnum: 0, mac: 'ff-ff-ff-ff-ff-ff', dpv: 'ge1,ge2', trunk: '', prior: 0, 'entry-state': 'static' },
  { switch: 1, dbnum: 7, mac: '20-26-01-13-15-10', dpv: 'ge5', trunk: '', prior: 1, 'entry-state': 'static' }
];
let vtuEntries = [{
  switch: 1, vid: 1, dbnum: 0, pri: 0, 'pri-ovr': false,
  ports: portNames.map((port) => ({ port, 'member-tag': port === 'cpu' ? 'tagged' : 'unmodified', 'port-state': 'forwarding' }))
}];
let warningSources = {};
let stp = { status: true, 'bridge-priority': 32768, 'hello-time': 2, 'forward-delay': 15, 'max-age': 20 };
let cycles = [{ ring: 1, prefmaster: true, set: true, assign: 'ge1,ge2', interval: 500 }];
let rsv = [{ point: 1, set: true, 'master-port': 'ge3', 'rsv-port': 'ge4', interval: 500 }];
let pair = { status: false, vlan: 4044, mode2: false, assign: 'none' };

const requirePrivilege = (level) => (req, res, next) => {
  if (!currentUser) return res.status(403).json({ done: false, error: 'Authentication required' });
  if (level === 'admin' && currentUser.privilege !== 'admin') {
    return res.status(403).json({ done: false, error: 'Administrator privilege required' });
  }
  return next();
};

const register = (method, service, privilege, handler) => {
  servicePaths(service).forEach((path) => app[method](path, requirePrivilege(privilege), handler));
};

const portByName = (name) => portSettings.find((port) => port.port === name);
const resetPort = (name) => {
  const index = portNames.indexOf(name);
  if (index >= 0) portSettings[index] = defaultPortSettings(name, index);
};
const applyPortSettings = (items = []) => {
  items.forEach((item) => {
    const current = portByName(item.port);
    if (!current) return;
    const next = { ...item };
    if (typeof next.pvid === 'string') {
      const [value, forced] = next.pvid.split(/\s+/);
      next.pvid = Number(value);
      next['pvid-forced'] = forced === 'forced';
    }
    if (typeof next.outports === 'string' && next.outports.endsWith(' ATU_off')) {
      next.outports = next.outports.replace(/\s+ATU_off$/, '');
      next['atu-off'] = true;
    }
    Object.assign(current, next);
  });
};

// 1-2. Authentication. Login accepts the documented `login` field and the legacy `username` field.
apiPrefixes.forEach((prefix) => {
  app.post(`${prefix}/login`, (req, res) => {
    const { login, username, password } = requestData(req);
    const account = accounts.find((item) => item.login === (login || username) && item.password === password && item.status);
    if (!account) return res.json({ done: false });
    currentUser = { login: account.login, privilege: account['admin-privilege'] ? 'admin' : 'user' };
    return res.json({ privilege: currentUser.privilege, done: true, username: currentUser.login, role: currentUser.privilege });
  });
  app.post(`${prefix}/logout`, requirePrivilege('user'), (req, res) => {
    currentUser = null;
    done(res);
  });
});

// 3-7. Accounts.
register('get', 'account-list', 'admin', (req, res) => res.json({ list: clone(accounts) }));
register('post', 'account-add', 'admin', (req, res) => {
  const { login, password, 'admin-privilege': adminPrivilege } = requestData(req);
  if (!login || !password || ((login === 'admin' || login === 'user') && Boolean(adminPrivilege) !== (login === 'admin'))) return done(res, false);
  const account = accounts.find((item) => item.login === login);
  if (account) Object.assign(account, { password, 'admin-privilege': Boolean(adminPrivilege) });
  else accounts.push({ login, password, 'admin-privilege': Boolean(adminPrivilege), status: true });
  return done(res);
});
register('post', 'account-delete', 'admin', (req, res) => {
  const { login } = requestData(req);
  const index = accounts.findIndex((item) => item.login === login);
  if (index < 0 || ['admin', 'user', currentUser.login].includes(login)) return done(res, false);
  accounts.splice(index, 1);
  return done(res);
});
register('post', 'account-disable', 'admin', (req, res) => {
  const account = accounts.find((item) => item.login === requestData(req).login);
  if (!account || account.login === currentUser.login) return done(res, false);
  account.status = false;
  return done(res);
});
register('post', 'account-enable', 'admin', (req, res) => {
  const account = accounts.find((item) => item.login === requestData(req).login);
  if (!account) return done(res, false);
  account.status = true;
  return done(res);
});

// 8-14. Device and service state.
register('post', 'set-browser-status', 'user', (req, res) => {
  const value = requestData(req)['browser-status'];
  if (typeof value !== 'string' || value.length > 1024) return done(res, false);
  browserStatus = value;
  return done(res);
});
register('get', 'get-browser-status', 'user', (req, res) => res.json({ 'browser-status': browserStatus }));
register('get', 'get-version', 'user', (req, res) => res.json({ version: 'EFN52' }));
register('get', 'get-firmware-date', 'user', (req, res) => res.json({
  'firmware-date': 'Firmware build EFN52 Dec 25 2025 17:13:32', 'serial-number': 'MOCK S/N:000001'
}));
register('post', 'restart', 'admin', (req, res) => done(res));
register('get', 'get-power', 'user', (req, res) => res.json({
  'power-on-counter': 15, lifetime: 470, 'current-parameters': ['V19 = 1902mV', 'V12 = 1196mV', "T = 36.1'C"],
  'tab-col': [{ index: 0, name: 'T', measure: "'C" }, { index: 1, name: 'V19', measure: 'mV' }, { index: 2, name: 'V12', measure: 'mV' }],
  'lifetime-power-t-min': [{ index: 0, value: '20.3' }, { index: 1, value: '1886' }, { index: 2, value: '1196' }],
  'lifetime-power-t-max': [{ index: 0, value: '38.4' }, { index: 1, value: '1904' }, { index: 2, value: '1198' }],
  'session-power-t-min': [{ index: 0, value: '23.5' }, { index: 1, value: '1885' }, { index: 2, value: '1196' }],
  'session-power-t-max': [{ index: 0, value: '36.5' }, { index: 1, value: '1903' }, { index: 2, value: '1197' }]
}));

// 14. Multi-section configuration endpoint.
register('post', 'accept', 'admin', (req, res) => {
  const section = String(req.query.section || '').toUpperCase();
  const data = requestData(req);
  if (section === 'PORT') applyPortSettings(data.ports);
  if (section === 'NET') network = { ...network, ...data };
  if (section === 'SWITCH') switches = data.switches ? clone(data.switches) : switches;
  if (section === 'STP') stp = { ...stp, ...data };
  if (section === 'CYCLES') {
    cycles = (data.cycles || []).map(({ cycle, ...item }) => ({ ring: cycle ?? item.ring, set: item.status ?? item.set, ...item }));
    rsv = (data.rsv || []).map(({ ring, status, assign, ...item }) => {
      const [master = 'none', reserve = 'none'] = String(assign || 'none').split(',').map((value) => value.trim());
      return { point: ring, set: status, 'master-port': master, 'rsv-port': reserve, ...item };
    });
  }
  if (section === 'PAIR') pair = { ...pair, ...data };
  if (section === 'DISABLE_ALL') { stp.status = false; cycles = cycles.map((item) => ({ ...item, set: false })); rsv = rsv.map((item) => ({ ...item, set: false })); pair.status = false; }
  return done(res);
});

// 15-21. Switches, network and ports.
register('get', 'get-switch-ports', 'user', (req, res) => res.json({
  ports: portSettings.map(({ port, 'phys-num-switch': switchNumber, 'phys-num-port': portNumber, type, state, speed, 'is-inner': isInner }) => ({
    port, 'phys-num-switch': switchNumber, 'phys-num-port': portNumber, type, state, speed, 'is-inner': isInner
  }))
}));
register('get', 'get-switches', 'user', (req, res) => res.json({ switches: clone(switches) }));
register('post', 'set-switch', 'admin', (req, res) => {
  const data = requestData(req);
  const switchIndex = switches.findIndex(s => s.switch === Number(data.switch));
  if (switchIndex !== -1) {
    switches[switchIndex] = { ...switches[switchIndex], ...data };
  }
  return done(res);
});
register('post', 'get-non-empty-atu', 'user', (req, res) => {
  const data = requestData(req);
  const switchNumber = Number(data.switch);
  // Имитация: switch 0 имеет записи в формате строки, switch 1 пустой
  if (switchNumber === 0) {
    return res.json({ entries: '0,7' });
  } else {
    return res.json({ entries: '' });
  }
});
register('get', 'get-net', 'user', (req, res) => res.json(clone(network)));
register('post', 'set-net', 'admin', (req, res) => {
  const data = requestData(req);
  network = { ...network, ...data };
  return done(res);
});
register('post', 'set-default', 'admin', (req, res) => {
  const { section = '', port, switch: switchNumber, signal } = requestData(req);
  switch (String(section).toUpperCase()) {
    case 'PORT': resetPort(port); break;
    case 'NET': network = { mac: network.mac, ip: '10.0.0.10', 'ip-mask': '255.255.255.0', 'ip-gateway': '10.0.0.1', mtu: 1500, snmp: true, community: 'public', trap: false, 'trap-addr': '', 'trap-auth': false, igmp: false, name: 'EFN52 mock switch' }; break;
    case 'MONITOR': monitors[switchNumber] = { in: null, out: null }; break;
    case 'SWITCH': switches = clone([{ ...switches[0], switch: Number(switchNumber) || 1 }]); break;
    case 'SIGNAL': { const item = signals.find((entry) => entry.signal === Number(signal)); if (item) item.name = `signal${signal}`; break; }
    case 'CYCLES': cycles = []; rsv = []; break;
    case 'PAIR': pair = { status: false, vlan: 4044, mode2: false, assign: 'none' }; break;
    case 'STP': stp = { status: false, 'bridge-priority': 32768, 'hello-time': 2, 'forward-delay': 15, 'max-age': 20 }; break;
    case 'SHDSL': break;
    default: break;
  }
  return done(res);
});
register('get', 'get-port-settings', 'user', (req, res) => {
  const item = portByName(requestData(req).port);
  return res.json(item ? clone(item) : {});
});
register('get', 'get-ports-status', 'user', (req, res) => res.json({ ports: clone(portSettings) }));
register('post', 'store', 'admin', (req, res) => done(res));

// 22-29. Signals, monitoring and cable diagnostics.
register('get', 'get-signals', 'user', (req, res) => res.json({ signals: clone(signals) }));
register('post', 'clear-signal', 'admin', (req, res) => {
  const item = signals.find((entry) => entry.signal === Number(requestData(req).signal));
  if (!item) return done(res, false);
  ['OPEN-TIME', 'CLOSE-TIME', 'OPEN-CNT', 'CLOSE-CNT', 'CLEAR-CNT'].forEach((key) => { item[key] = 0; });
  return done(res);
});
register('post', 'set-signal-name', 'admin', (req, res) => {
  const data = requestData(req); const item = signals.find((entry) => entry.signal === Number(data.signal));
  if (!item || typeof data.name !== 'string') return done(res, false);
  item.name = data.name;
  return done(res);
});
register('get', 'get-monitor-ports', 'user', (req, res) => res.json({
  monitor: [0, 1].map((switchNumber) => ({
    switch: switchNumber,
    ports: portNames.map((name) => {
      const { in: ingress, out: egress } = monitors[switchNumber];
      const state = (value) => !value ? '-' : value.monitor === name ? 'M' : value.sources.includes(name) ? 'S' : '-';
      return { name, ingress: state(ingress), egress: state(egress) };
    }),
  })),
}));
const setMonitor = (direction) => (req, res) => {
  const data = requestData(req);
  const requestedSwitch = Number(data.switch);
  const switchNumber = Number.isInteger(requestedSwitch) ? requestedSwitch : 1;
  if (!monitors[switchNumber]) monitors[switchNumber] = { in: null, out: null };
  if (!data.state) monitors[switchNumber][direction] = null;
  else {
    const [monitor = '', sources = ''] = String(data['ports-list'] || '').trim().split(/\s+/, 2);
    if (!monitor) return done(res, false);
    monitors[switchNumber][direction] = { monitor, sources: sources ? sources.split(',') : [] };
  }
  return done(res);
};
register('post', 'set-mon-in', 'admin', setMonitor('in'));
register('post', 'set-mon-out', 'admin', setMonitor('out'));
register('get', 'get-package-counts', 'user', (req, res) => {
  const timestamp = Date.now();
  
  // Генерируем порты для обоих свичей (switch: 0 и switch: 1)
  const portsSwitch0 = portSettings.map((item, index) => {
    const maximumRate = portMaximumRate(item.port);
    const incomingRate = dynamicPortRate(timestamp, index, 'incoming');
    const outgoingRate = dynamicPortRate(timestamp, index, 'outgoing');

    return {
      switch: 0,
      port: item.port,
      'loading-in': (incomingRate / maximumRate) * 100,
      'loading-out': (outgoingRate / maximumRate) * 100,
      'in-rate': incomingRate,
      'out-rate': outgoingRate,
      'in-max': maximumRate,
      'out-max': maximumRate,
    };
  });

  const portsSwitch1 = portSettings.map((item, index) => {
    const maximumRate = portMaximumRate(item.port);
    // Смещение для второго свича, чтобы данные отличались
    const incomingRate = dynamicPortRate(timestamp, index + 100, 'incoming');
    const outgoingRate = dynamicPortRate(timestamp, index + 100, 'outgoing');

    return {
      switch: 1,
      port: item.port,
      'loading-in': (incomingRate / maximumRate) * 100,
      'loading-out': (outgoingRate / maximumRate) * 100,
      'in-rate': incomingRate,
      'out-rate': outgoingRate,
      'in-max': maximumRate,
      'out-max': maximumRate,
    };
  });

  return res.json({ ports: [...portsSwitch0, ...portsSwitch1] });
});
register('post', 'get-vct-status', 'admin', (req, res) => {
  const port = requestData(req).port;
  return res.json({ cable: portByName(port)?.state ? ['[ A: pins 1-2 ] OK : length = 12m', '[ B: pins 3-6 ] OK : length = 12m'] : ['port is off'] });
});

// 30-38. ATU, VTU and SFP warning sources.
register('get', 'get-non-empty-atu', 'user', (req, res) => {
  const switchNumber = Number(requestData(req).switch || 1);
  return res.json({ entries: [...new Set(atuEntries.filter((item) => item.switch === switchNumber).map((item) => item.dbnum))].join(',') });
});
register('get', 'get-atu', 'user', (req, res) => {
  const data = requestData(req); const matched = atuEntries.filter((item) => item.switch === Number(data.switch || 1) && item.dbnum === Number(data.dbnum) && (!data.mac || item.mac === data.mac));
  return res.json({ atu: clone(matched.map(({ switch: ignoredSwitch, dbnum: ignoredDb, ...item }) => item)), more: false });
});
register('post', 'remove-atu', 'admin', (req, res) => {
  const data = requestData(req); const switchNumber = Number(data.switch || 1); const dbnum = Number(data.dbnum);
  atuEntries = atuEntries.filter((item) => item.switch !== switchNumber || item.dbnum !== dbnum || (data.mac !== 'all' && item.mac !== data.mac));
  return done(res);
});
register('post', 'set-new-atu', 'admin', (req, res) => {
  const data = requestData(req);
  if (!data.mac || data.dbnum === undefined) return done(res, false);
  atuEntries = atuEntries.filter((item) => !(item.switch === Number(data.switch || 1) && item.dbnum === Number(data.dbnum) && item.mac === data.mac));
  atuEntries.push({ switch: Number(data.switch || 1), dbnum: Number(data.dbnum), mac: data.mac, dpv: data.dpv || '', trunk: data.trunk || '', prior: Number(data.prior || 0), 'entry-state': data['entry-state'] || 'static' });
  return done(res);
});
register('get', 'get-vtu', 'user', (req, res) => {
  const data = requestData(req); const entry = vtuEntries.find((item) => item.switch === Number(data.switch || 1) && item.vid === Number(data.vid));
  if (!entry) return res.json({});
  const { switch: ignoredSwitch, ...response } = entry;
  return res.json(clone(response));
});
register('get', 'get-all-vtu', 'user', (req, res) => {
  const data = requestData(req); const startVid = Number(data['start-vid'] || 0); const switchNumber = Number(data.switch || 1);
  return res.json({ vtu: clone(vtuEntries.filter((item) => item.switch === switchNumber && item.vid >= startVid).map(({ switch: ignoredSwitch, ...item }) => item)), more: false });
});
register('post', 'remove-vtu', 'admin', (req, res) => {
  const data = requestData(req); const switchNumber = Number(data.switch || 1);
  vtuEntries = vtuEntries.filter((item) => item.switch !== switchNumber || (data.vid !== 'all' && item.vid !== Number(data.vid)));
  return done(res);
});
register('post', 'save-vtu', 'admin', (req, res) => {
  const data = requestData(req);
  if (data.vid === undefined) return done(res, false);
  const entry = { switch: Number(data.switch || 1), vid: Number(data.vid), dbnum: Number(data.dbnum || 0), pri: Number(data.prior || 0), 'pri-ovr': Boolean(data.pri_ovr), ports: clone(data.ports || []) };
  vtuEntries = vtuEntries.filter((item) => !(item.switch === entry.switch && item.vid === entry.vid));
  vtuEntries.push(entry);
  return done(res);
});
register('post', 'set-warn-src', 'admin', (req, res) => { 
  const data = requestData(req); 
  if (!data.port) return done(res, false); 
  
  const portIndex = sfpPorts.findIndex(p => p.port === data.port);
  if (portIndex === -1) {
    return done(res, false);
  }

  const sfpPort = sfpPorts[portIndex];
  
  // Parse and apply temperature settings
  if (data.temp !== undefined && sfpPort['SFP_TEMP (C)']) {
    if (data.temp === 'off' || data.temp === 'sfp') {
      sfpPort['SFP_TEMP (C)'].mode = data.temp;
    } else {
      const [low, high] = data.temp.split(' ');
      if (low && high) {
        sfpPort['SFP_TEMP (C)'].mode = 'manual';
        sfpPort['SFP_TEMP (C)']['warn-low'] = low;
        sfpPort['SFP_TEMP (C)']['warn-high'] = high;
      }
    }
  }
  
  // Parse and apply pin (RX power) settings
  if (data.pin !== undefined && sfpPort['SFP_POW_RX (dBm)']) {
    if (data.pin === 'off' || data.pin === 'sfp') {
      sfpPort['SFP_POW_RX (dBm)'].mode = data.pin;
    } else {
      const [low, high] = data.pin.split(' ');
      if (low && high) {
        sfpPort['SFP_POW_RX (dBm)'].mode = 'manual';
        sfpPort['SFP_POW_RX (dBm)']['warn-low'] = low;
        sfpPort['SFP_POW_RX (dBm)']['warn-high'] = high;
      }
    }
  }
  
  // Parse and apply pout (TX power) settings
  if (data.pout !== undefined && sfpPort['SFP_POW_TX (dBm)']) {
    if (data.pout === 'off' || data.pout === 'sfp') {
      sfpPort['SFP_POW_TX (dBm)'].mode = data.pout;
    } else {
      const [low, high] = data.pout.split(' ');
      if (low && high) {
        sfpPort['SFP_POW_TX (dBm)'].mode = 'manual';
        sfpPort['SFP_POW_TX (dBm)']['warn-low'] = low;
        sfpPort['SFP_POW_TX (dBm)']['warn-high'] = high;
      }
    }
  }
  
  // Parse and apply bias (current) settings
  if (data.bias !== undefined && sfpPort['SFP_BIAS (mA)']) {
    if (data.bias === 'off' || data.bias === 'sfp') {
      sfpPort['SFP_BIAS (mA)'].mode = data.bias;
    } else {
      const [low, high] = data.bias.split(' ');
      if (low && high) {
        sfpPort['SFP_BIAS (mA)'].mode = 'manual';
        sfpPort['SFP_BIAS (mA)']['warn-low'] = low;
        sfpPort['SFP_BIAS (mA)']['warn-high'] = high;
      }
    }
  }
  
  // Parse and apply vin (voltage) settings
  if (data.vin !== undefined && sfpPort['SFP_VCC (mV)']) {
    if (data.vin === 'off' || data.vin === 'sfp') {
      sfpPort['SFP_VCC (mV)'].mode = data.vin;
    } else {
      const [low, high] = data.vin.split(' ');
      if (low && high) {
        sfpPort['SFP_VCC (mV)'].mode = 'manual';
        sfpPort['SFP_VCC (mV)']['warn-low'] = low;
        sfpPort['SFP_VCC (mV)']['warn-high'] = high;
      }
    }
  }
  
  return done(res);
});

// 39-45. SFP, PoE and SHDSL telemetry.
const sfpMeasurement = (mode = 'sfp') => {
  // Generate random value between -30 and 90
  const randomActual = (Math.random() * 120 - 30).toFixed(1);
  return { status: 'OK', actual: randomActual, 'warn-low': '-20', 'warn-high': '80', mode };
};

// Store SFP ports state
let sfpPorts = [
  { switch: 0, port: 'sfp6', type: 'SFP_DDM [CISCO S/N:FNS12345678]', state: 'UP', 'SFP_TEMP (C)': sfpMeasurement(), 'SFP_POW_RX (dBm)': sfpMeasurement(), 'SFP_POW_TX (dBm)': sfpMeasurement(), 'SFP_BIAS (mA)': sfpMeasurement('off'), 'SFP_VCC (mV)': { status: 'WARN', actual: (Math.random() * 120 - 30).toFixed(1), 'warn-low': '3135', 'warn-high': '3465', mode: 'off' } },
  { switch: 0, port: 'sfp7', type: 'SFP', state: 'DOWN' },
  { switch: 1, port: 'sfp6', type: 'SFP', state: 'NO_SFP' },
  { switch: 1, port: 'sfp7', type: 'SFP_DDM [GIGALINK S/N:MOCK0001]', state: 'UP', 'SFP_TEMP (C)': sfpMeasurement(), 'SFP_POW_RX (dBm)': sfpMeasurement(), 'SFP_POW_TX (dBm)': sfpMeasurement(), 'SFP_BIAS (mA)': sfpMeasurement('off'), 'SFP_VCC (mV)': sfpMeasurement('off') }
];

const getSfpPorts = () => {
  // Regenerate actual values for each request (simulate live telemetry)
  return sfpPorts.map(port => {
    if (!port['SFP_TEMP (C)']) return port;
    
    return {
      ...port,
      'SFP_TEMP (C)': { ...port['SFP_TEMP (C)'], actual: (Math.random() * 120 - 30).toFixed(1) },
      'SFP_POW_RX (dBm)': port['SFP_POW_RX (dBm)'] ? { ...port['SFP_POW_RX (dBm)'], actual: (Math.random() * 120 - 30).toFixed(1) } : undefined,
      'SFP_POW_TX (dBm)': port['SFP_POW_TX (dBm)'] ? { ...port['SFP_POW_TX (dBm)'], actual: (Math.random() * 120 - 30).toFixed(1) } : undefined,
      'SFP_BIAS (mA)': port['SFP_BIAS (mA)'] ? { ...port['SFP_BIAS (mA)'], actual: (Math.random() * 120 - 30).toFixed(1) } : undefined,
      'SFP_VCC (mV)': port['SFP_VCC (mV)'] ? { ...port['SFP_VCC (mV)'], actual: (Math.random() * 120 - 30).toFixed(1) } : undefined
    };
  });
};

register('get', 'get-sfp-stat', 'user', (req, res) => res.json({ sfp: getSfpPorts() }));

register('get', 'get-poe-status', 'user', (req, res) => res.json({ Vin: 47.259, Isum: 0.134, Psum: 6.332, Psw: 2.788, Vext: 48.0, Vport: 47.1 }));
register('get', 'get-poe-port-stat', 'user', (req, res) => res.json({ ports: portSettings.filter((item) => item.port.startsWith('ge')).map((item) => ({
  switch: 1, port: item.port, 'status-a': true, 'mode-a': 'auto', 'DETECT-a': 'VALID', 'CLASS-a': 'CLASS 0', 'Vout-a': '47.207', 'I-a': '0.051', 'P-a': '2.407', 'STATE-a': 'OK',
  'status-b': true, 'mode-b': 'auto', 'DETECT-b': 'VALID', 'CLASS-b': 'CLASS 0', 'Vout-b': '47.031', 'I-b': '0.061', 'P-b': '2.868', 'STATE-b': 'OK', link: item.link, 'speed-duplex': item['speed-duplex']
})) }));
register('get', 'get-poe-mon-stat', 'user', (req, res) => res.json({ poemon: [{ switch: 1, port: 'ge1', status: true, restart: true, method: 'cnt+arp', UASCNT: 457, OKCNT: 13, OKTIME: 16, STATE: 'OK', ip: '10.0.0.77', 'T-turn-off': 6, 'T-wait': 20, 'T-inactive': 7 }] }));
register('get', 'get-shdsl', 'user', (req, res) => res.json({ shdsl: [{ modem: 1, CCR: '0 0 0', 'modem-port': 'mod1', 'dsl-port-list': 'dsl1,dsl2' }] }));
register('get', 'get-dsl-ports', 'user', (req, res) => res.json({ 'dsl-ports': [
  { modem: 1, 'dsl-port': 'dsl1', lmode: 'cot', rate: '2048', pam: 'auto', test: 'off', pbo: 0, pbomode: 'epl' },
  { modem: 1, 'dsl-port': 'dsl2', lmode: 'rta', rate: 'from 2048 to 8000', pam: 'auto', test: 'off', pbo: 0, pbomode: 'epl' }
] }));
register('get', 'get-dsl-ports-show', 'user', (req, res) => res.json({ 'dsl-ports-show': [
  { modem: 1, 'dsl-port': 'dsl1', link: 'UP', txrx: 'DATA', snr: 32, loss: 0, ppbo: 0, rate: 2048, pam: 16, lmode: 'COT', four_w: '+', swport: 'mod1' },
  { modem: 1, 'dsl-port': 'dsl2', link: 'DN', txrx: '----', snr: -50, loss: 0, ppbo: 0, rate: 0, pam: 0, lmode: 'RTA', four_w: '-', swport: '-----' }
] }));

// 46-49. Configuration transfer.
register('get', 'download-config-start', 'user', (req, res) => { downloadLineIndex = 0; return done(res); });
register('get', 'download-config-process', 'user', (req, res) => {
  const lines = [`set ip ${network.ip}`, `set gateway ${network['ip-gateway']}`, `set name ${network.name}`, ...portSettings.map((item) => `set port ${item.port} ${item.state ? 'on' : 'off'}`)];
  return res.json({ 'cfg-line': lines[downloadLineIndex++] || ' ' });
});
register('get', 'download-config-end', 'user', (req, res) => done(res));
register('post', 'upload-file', 'admin', (req, res) => { uploadedConfiguration = typeof req.body === 'string' ? req.body : JSON.stringify(req.body || ''); return done(res); });

// 50-59. STP, redundancy protocols and port statistics.
register('get', 'get-stp-bridge', 'user', (req, res) => res.json({
  'root-prior': stp['bridge-priority'], 'root-addr': network.mac, 'root-cost': 0, 'root-port': '-', 'bridge-prior': stp['bridge-priority'], 'bridge-addr': network.mac,
  'hello-time': stp['hello-time'], 'forward-delay': stp['forward-delay'], 'max-age': stp['max-age']
}));
register('get', 'get-stp-ports', 'user', (req, res) => res.json({ 'stp-ports': portSettings.map((item, index) => ({
  port: item.port, cost: item.port === 'cpu' ? 0 : 4, priority: 128, role: index === 0 ? 'root' : 'designated', state: item.link ? 'forwarding' : '', fast: false, 'block-stat': item['block-stat'], link: item.link
})) }));
register('get', 'get-protocols', 'user', (req, res) => res.json({ protocol: stp.status ? 'stp' : cycles.some((item) => item.set) ? 'cycles' : pair.status ? 'pair' : '-' }));
register('get', 'get-cycles', 'user', (req, res) => res.json({ cycles: clone(cycles), vlan: 4044 }));
register('get', 'get-rsv', 'user', (req, res) => res.json({ rsv: clone(rsv) }));
register('get', 'get-cycles-status', 'user', (req, res) => res.json({ 'cycles-status': cycles.map((item) => ({ ring: item.ring, status: item.set ? (item.prefmaster ? 'Master' : 'Slave') : 'Disabled', mac: item.set ? network.mac : '', topology: item.set ? 'RING' : '' })) }));
register('get', 'get-pair', 'user', (req, res) => {
  const [rsvPort = 'none', intPort = 'none'] = String(pair.assign || 'none').split(',').map((value) => value.trim());
  return res.json({ status: Boolean(pair.status), vlan: Number(pair.vlan), mode2: Boolean(pair.mode2), 'rsv-port': rsvPort, 'int-port': intPort, done: true });
});
register('get', 'get-pair-status', 'user', (req, res) => res.json({ status: pair.status ? 'Master' : 'Disabled', 'pair-status': pair.status ? 'OK' : '', done: true }));
const portStatistic = (port, index, switchNum = 1) => {
  const timestamp = Date.now();
  const baseValue = Math.floor(timestamp / 100) + index * 1000 + switchNum * 10000;
  return {
    switch: switchNum,
    port,
    'in-unicast': baseValue + Math.floor(Math.random() * 500),
    'out-unicast': baseValue + 100 + Math.floor(Math.random() * 500),
    'in-broadcast': Math.floor(baseValue / 10) + Math.floor(Math.random() * 100),
    'out-broadcast': Math.floor(baseValue / 10) + 50 + Math.floor(Math.random() * 100),
    'in-multicast': Math.floor(baseValue / 20) + Math.floor(Math.random() * 50),
    'out-multicast': Math.floor(baseValue / 20) + 25 + Math.floor(Math.random() * 50),
    'in-undersize': Math.floor(Math.random() * 3),
    'in-oversize': Math.floor(Math.random() * 2),
    'in-jabber': Math.floor(Math.random() * 2),
    'in-fragments': Math.floor(Math.random() * 5),
    'in-fcs-err': Math.floor(Math.random() * 3),
    'in-rx-err': Math.floor(Math.random() * 2),
    collisions: Math.floor(Math.random() * 4),
    uascnt: 12 + Math.floor(Math.random() * 10),
    concnt: 15 + Math.floor(Math.random() * 10),
    ctime: 20 + Math.floor(Math.random() * 100),
    time: Math.floor(timestamp / 1000),
    vct: port.startsWith('ge')
  };
};
// Создаём статистику для двух коммутаторов
let portStatistics = [
  ...portNames.map((port, index) => portStatistic(port, index, 0)),
  ...portNames.map((port, index) => portStatistic(port, index, 1))
];
register('get', 'get-ports-stat', 'user', (req, res) => {
  // Обновляем статистику при каждом запросе для динамики
  portStatistics = [
    ...portNames.map((port, index) => portStatistic(port, index, 0)),
    ...portNames.map((port, index) => portStatistic(port, index, 1))
  ];
  return res.json({ ports: clone(portStatistics) });
});
register('post', 'clear-ports-stat', 'admin', (req, res) => {
  const selection = String(requestData(req).ports || '');
  const chosenPorts = selection === 'all' ? portNames : selection === 'dsl' ? [] : selection.split(',').map((item) => item.trim());
  portStatistics = portStatistics.map((entry) => {
    if (chosenPorts.includes(entry.port)) {
      // Сброс на начальные значения
      return {
        switch: entry.switch,
        port: entry.port,
        'in-unicast': 0,
        'out-unicast': 0,
        'in-broadcast': 0,
        'out-broadcast': 0,
        'in-multicast': 0,
        'out-multicast': 0,
        'in-undersize': 0,
        'in-oversize': 0,
        'in-jabber': 0,
        'in-fragments': 0,
        'in-fcs-err': 0,
        'in-rx-err': 0,
        collisions: 0,
        uascnt: 0,
        concnt: 0,
        ctime: 0,
        time: Math.floor(Date.now() / 1000),
        vct: entry.port.startsWith('ge')
      };
    }
    return entry;
  });
  return done(res);
});

// 60. DSL ports information
const dslPortData = (port, index) => {
  const operStatuses = ['up', 'down', 'train', 'idle'];
  const lineProfiles = ['ADSL2plus', 'VDSL2-17a', 'VDSL2-30a', 'SHDSL'];
  const isUp = index < 6; // первые 6 портов "up"
  
  return {
    port,
    'oper-stat': operStatuses[isUp ? 0 : Math.floor(Math.random() * operStatuses.length)],
    'admin-stat': 'enabled',
    'line-profile': lineProfiles[Math.floor(Math.random() * lineProfiles.length)],
    'us-rate': isUp ? 10240 + Math.floor(Math.random() * 5000) : 0,
    'ds-rate': isUp ? 51200 + Math.floor(Math.random() * 20000) : 0,
    'us-max': 20480,
    'ds-max': 102400,
    snr: isUp ? 15 + Math.floor(Math.random() * 15) : 0,
    attn: isUp ? 10 + Math.floor(Math.random() * 20) : 0,
    'output-power': isUp ? 10 + Math.floor(Math.random() * 5) : 0,
    es: Math.floor(Math.random() * 100),
    ses: Math.floor(Math.random() * 10),
    uas: Math.floor(Math.random() * 5),
    crc: Math.floor(Math.random() * 50),
    fec: Math.floor(Math.random() * 200),
  };
};

const dslPortNames = ['dsl1', 'dsl2', 'dsl3', 'dsl4', 'dsl5', 'dsl6', 'dsl7', 'dsl8'];
register('get', 'get-dslports', 'user', (req, res) => {
  const dslPorts = dslPortNames.map((port, index) => dslPortData(port, index));
  return res.json({ ports: dslPorts });
});

// 61. DSL ports statistics
const dslPortStatistic = (index) => {
  const timestamp = Date.now();
  const baseValue = 100 + index * 10;
  
  return {
    concnt: String(baseValue + Math.floor(Math.random() * 50)),
    ctime: String(baseValue + 20 + Math.floor(Math.random() * 100)),
    uascnt: String(baseValue + 5 + Math.floor(Math.random() * 15)),
    time: String(Math.floor(timestamp / 1000)),
    cvcnt: String(baseValue + 15 + Math.floor(Math.random() * 30)),
    escnt: String(baseValue + Math.floor(Math.random() * 25)),
    sescnt: String(baseValue + 2 + Math.floor(Math.random() * 10)),
    loswscnt: String(baseValue + 3 + Math.floor(Math.random() * 12)),
  };
};

let dslPortStatistics = Array.from({ length: 10 }, (_, index) => dslPortStatistic(index));

register('get', 'get-dslports-stat', 'user', (req, res) => res.json({ ports: clone(dslPortStatistics) }));

register('post', 'clear-dslports-stat', 'admin', (req, res) => {
  const selection = String(requestData(req).ports || '');
  const indexesToClear = selection === 'all-dsl' 
    ? Array.from({ length: 10 }, (_, i) => i)
    : selection.split(',').map((item) => parseInt(item.trim(), 10)).filter((n) => !isNaN(n) && n >= 0 && n < 10);
  
  dslPortStatistics = dslPortStatistics.map((entry, index) => {
    if (indexesToClear.includes(index)) {
      // Сброс на начальные значения (нулевые строки)
      return {
        concnt: '0',
        ctime: '0',
        uascnt: '0',
        time: String(Math.floor(Date.now() / 1000)),
        cvcnt: '0',
        escnt: '0',
        sescnt: '0',
        loswscnt: '0',
      };
    }
    return entry;
  });
  return done(res);
});

// Compatibility endpoints used by the current SPA prototype.
const compatibilityPaths = (path) => [path, `/api${path}`];
app.get(compatibilityPaths('/device/info'), (req, res) => res.json({ name: network.name, model: 'EFN52', serialNumber: 'MOCK S/N:000001', firmwareVersion: '2.0.0', type: 'DeviceTypeA' }));
// DEPRECATED: /ports endpoint removed, use /get-switch-ports instead
app.get(compatibilityPaths('/network'), (req, res) => res.json({ ipAddress: network.ip, subnetMask: network['ip-mask'], gateway: network['ip-gateway'], dns: '8.8.8.8' }));
app.put(compatibilityPaths('/network'), (req, res) => { network = { ...network, ip: req.body.ipAddress || network.ip, 'ip-mask': req.body.subnetMask || network['ip-mask'], 'ip-gateway': req.body.gateway || network['ip-gateway'] }; res.json(network); });
app.get(compatibilityPaths('/settings'), (req, res) => res.json({ name: network.name }));
app.put(compatibilityPaths('/settings'), (req, res) => { network = { ...network, ...req.body }; res.json(network); });
app.get(compatibilityPaths('/system'), (req, res) => res.json({ cpu: 'ARM Cortex-A9', memory: '512 MB DDR3', storage: '128 MB flash', osVersion: 'Embedded Linux', kernel: '5.10.0', uptime: '15 days, 7 hours, 23 minutes' }));
app.get(compatibilityPaths('/logs'), (req, res) => {
  const logs = [
    { timestamp: '2026-12-04 10:30:15', level: 'info', message: 'System started successfully' },
    { timestamp: '2026-12-04 10:25:30', level: 'warning', message: 'Port ge4 connection lost' },
    { timestamp: '2026-12-04 10:20:45', level: 'error', message: 'Failed to connect to external service' }
  ];
  res.json(req.query.filter && req.query.filter !== 'all' ? logs.filter((log) => log.level === req.query.filter) : logs);
});
app.post(compatibilityPaths('/diagnostics/run'), (req, res) => res.json([
  { name: 'Network Connectivity', status: 'pass', details: 'All interfaces operational' },
  { name: 'Disk Health', status: 'pass', details: 'No errors detected' },
  { name: 'Memory Test', status: 'pass', details: '512 MB available' },
  { name: 'CPU Performance', status: 'pass', details: 'Temperature within limits' }
]));
app.get(compatibilityPaths('/users'), (req, res) => res.json(accounts.map((account, index) => ({
  id: index + 1, username: account.login, role: account['admin-privilege'] ? 'Administrator' : 'User', status: account.status ? 'active' : 'inactive', lastLogin: account.login === currentUser?.login ? 'Current session' : 'Never'
}))));
app.post(compatibilityPaths('/backup/create'), (req, res) => res.json({ success: true, id: Date.now() }));
app.get(compatibilityPaths('/backup/list'), (req, res) => res.json([{ id: 1, date: '2026-12-01 10:00', size: '45 MB' }]));
app.get(compatibilityPaths('/update/check'), (req, res) => res.json({ available: false, currentVersion: '2.0.0', newVersion: '', releaseDate: '', size: '', notes: '' }));
app.post(compatibilityPaths('/update/install'), (req, res) => res.json({ success: true }));

app.use((req, res) => res.status(404).json({ done: false, error: `Unknown mock API endpoint: ${req.method} ${req.path}` }));

app.listen(PORT, () => {
  console.log(`Mock API server running on http://localhost:${PORT}`);
});
