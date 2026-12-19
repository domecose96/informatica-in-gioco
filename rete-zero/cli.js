/* Abbreviazioni dei comandi Cisco IOS, comuni a tutti i terminali di Rete Zero.
   Come su un router vero, ogni parola chiave si può accorciare finché resta
   univoca nella modalità corrente: "sh ip int br", "conf t", "no shut". */
(function (root) {
  'use strict';
  const ANY = {any: true};
  const END = {};
  const words = (...names) => Object.fromEntries(names.map(name => [name, END]));

  const SHOW = {
    'running-config': END,
    'startup-config': END,
    version: END,
    ip: {
      interface: {brief: END, iface: true},
      route: END,
      dhcp: words('binding', 'pool'),
      'access-lists': ANY,
      protocols: END,
      rip: words('database')
    },
    'access-lists': ANY,
    vlan: words('brief'),
    interfaces: {trunk: END, status: END, iface: true},
    'spanning-tree': ANY,
    'mac-address-table': END,
    arp: END
  };
  const EXEC = {
    enable: END,
    disable: END,
    exit: END,
    configure: words('terminal'),
    show: SHOW,
    ping: ANY,
    traceroute: ANY,
    write: words('memory'),
    copy: {'running-config': words('startup-config')}
  };
  const CONFIG_BODY = {
    hostname: ANY,
    interface: {range: {range: true}, iface: true},
    ip: {
      address: ANY,
      route: ANY,
      'helper-address': ANY,
      'access-group': ANY,
      dhcp: {pool: ANY, 'excluded-address': ANY},
      'default-gateway': ANY
    },
    'access-list': ANY,
    router: words('rip'),
    network: ANY,
    version: ANY,
    'default-router': ANY,
    'dns-server': ANY,
    vlan: ANY,
    name: ANY,
    shutdown: END,
    switchport: {
      mode: words('access', 'trunk'),
      access: {vlan: ANY},
      trunk: {allowed: {vlan: ANY}, native: {vlan: ANY}}
    },
    'spanning-tree': ANY,
    encapsulation: {dot1q: ANY},
    description: ANY,
    'auto-summary': END
  };
  const CONFIG = {...CONFIG_BODY, no: CONFIG_BODY, exit: END, end: END, do: EXEC};

  // Interfacce: fa0/1, f0/1, FastEthernet 0/1 -> fa0/1 · g0/0.10, Gig0/0.10 -> gi0/0.10
  const IFACE_TYPES = [['fastethernet', 'fa'], ['gigabitethernet', 'gi'], ['serial', 'se'], ['vlan', 'vlan']];
  function ifaceType(word) {
    if (!word) return null;
    const hit = IFACE_TYPES.filter(([full, short]) => full.startsWith(word) || (word === short));
    return hit.length === 1 ? hit[0][1] : null;
  }
  // Legge un'interfaccia dai token a partire da index; restituisce [nome, token usati].
  function readIface(tokens, index) {
    const first = tokens[index]?.toLowerCase();
    if (!first) return null;
    let match = /^([a-z]+)([\d/.]+)$/.exec(first);
    if (match) {
      const type = ifaceType(match[1]);
      return type ? [type + match[2], 1] : null;
    }
    const next = tokens[index + 1];
    if (/^[a-z]+$/.test(first) && next && /^[\d/.]+$/.test(next)) {
      const type = ifaceType(first);
      return type ? [type + next, 2] : null;
    }
    return null;
  }
  // interface range fa0/1 - 5, f0/1-fa0/5 ... -> fa0/1 - 5 (forma accettata da tutti i laboratori)
  function readRange(tokens) {
    const text = tokens.join(' ').toLowerCase();
    const match = /^([a-z]+)\s*(\d+\/)(\d+)\s*-\s*(?:([a-z]+)\s*(\d+\/))?(\d+)$/.exec(text);
    if (!match) return tokens.join(' ');
    const type = ifaceType(match[1]);
    if (!type || (match[4] && ifaceType(match[4]) !== type) || (match[5] && match[5] !== match[2])) return tokens.join(' ');
    return `${type}${match[2]}${match[3]} - ${match[6]}`;
  }

  function lookup(node, word) {
    const keys = Object.keys(node).filter(key => !['any', 'iface', 'range'].includes(key) || node[key] !== true);
    if (keys.includes(word)) return word;
    const hits = keys.filter(key => key.startsWith(word));
    return hits.length === 1 ? hits[0] : null;
  }

  function expand(tokens, node) {
    const out = [];
    for (let index = 0; index < tokens.length; index++) {
      const token = tokens[index];
      if (node.range === true) {
        out.push(readRange(tokens.slice(index)));
        return out;
      }
      const key = /^[a-z][a-z0-9-]*$/i.test(token) ? lookup(node, token.toLowerCase()) : null;
      if (key) {
        out.push(key);
        node = node[key];
        continue;
      }
      if (node.iface === true) {
        const iface = readIface(tokens, index);
        if (iface) {
          out.push(iface[0]);
          index += iface[1] - 1;
          node = END;
          continue;
        }
      }
      // Argomenti liberi (nomi, indirizzi, numeri) o parola sconosciuta: restano come scritti.
      out.push(...tokens.slice(index));
      return out;
    }
    return out;
  }

  /* Restituisce il comando con le parole chiave scritte per intero (minuscole);
     gli argomenti liberi mantengono maiuscole e minuscole originali.
     configMode: true nelle modalità di configurazione (config, config-if, sottomodi). */
  function normalize(raw, configMode) {
    const tokens = String(raw ?? '').trim().split(/\s+/).filter(Boolean);
    if (!tokens.length) return '';
    const out = expand(tokens, configMode ? CONFIG : EXEC);
    // access-list <n> per|deny|rem ... : anche l'azione si può abbreviare
    const at = out[0] === 'no' ? 1 : 0;
    if (out[at] === 'access-list' && out[at + 2]) {
      const action = lookup(words('permit', 'deny', 'remark'), out[at + 2].toLowerCase());
      if (action) out[at + 2] = action;
    }
    return out.join(' ');
  }

  const api = {normalize};
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.ReteZeroCli = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
