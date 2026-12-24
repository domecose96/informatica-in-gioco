/* Abbreviazioni dei comandi Cisco IOS, comuni a tutti i terminali di Rete Zero.
   Come su un router vero, ogni parola chiave si può accorciare finché resta
   univoca nella modalità corrente: "sh ip int br", "conf t", "no shut". */
(function (root) {
  'use strict';
  const ANY = {any: true};
  const END = {};
  const words = (...names) => Object.fromEntries(names.map(name => [name, END]));
  // Comandi dal capitolo 9 in poi: non rendono ambigua un’abbreviazione che già funzionava.
  const late = node => ({...node, late: true});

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
      rip: words('database'),
      nat: words('translations', 'statistics'),
      inspect: late(words('sessions', 'config', 'interfaces', 'all')),
      ssh: late(END)
    },
    'access-lists': ANY,
    vlan: words('brief'),
    interfaces: {trunk: END, status: END, iface: true},
    controllers: late({iface: true}),
    dot11: late({associations: END, carrier: words('busy')}),
    ipv6: late({interface: {brief: END, iface: true}, route: words('static', 'connected'), neighbors: END, protocols: END, 'access-list': ANY}),
    crypto: late({isakmp: words('sa', 'policy'), ipsec: words('sa', 'transform-set'), session: END}),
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
    copy: {'running-config': words('startup-config')},
    clear: {ip: {nat: {translation: ANY}}},
    dot11: late({iface: true, next: {carrier: words('busy')}}),
    reload: late(END)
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
      'default-gateway': ANY,
      nat: {inside: {source: {static: ANY, list: ANY}}, outside: END},
      'domain-name': late(ANY),
      domain: late({name: ANY}),
      ssh: late({version: ANY}),
      local: late({pool: ANY}),
      inspect: late({name: ANY})
    },
    enable: late({secret: ANY, password: ANY}),
    username: late(ANY),
    crypto: late({key: {generate: {rsa: {'general-keys': {modulus: ANY}, modulus: ANY}}, zeroize: {rsa: END}},
      isakmp: {policy: ANY, key: ANY, client: {configuration: {group: ANY}}}, ipsec: {'transform-set': ANY, profile: ANY}}),
    line: late({console: ANY, vty: ANY}),
    login: late(words('local')),
    transport: late({input: words('ssh', 'telnet', 'all', 'none')}),
    'access-class': late(ANY),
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
    dot11: late({ssid: ANY}),
    ssid: late(ANY),
    authentication: late({open: END, 'pre-share': END, 'key-management': {wpa: {version: ANY}}}),
    'wpa-psk': late({ascii: ANY}),
    encryption: late({mode: {ciphers: words('aes-ccm', 'tkip')}, vlan: ANY, aes: ANY}),
    hash: late(words('md5', 'sha', 'sha256')),
    group: late(ANY),
    key: late(ANY),
    pool: late(ANY),
    set: late({'transform-set': ANY}),
    mode: late(words('transport', 'tunnel')),
    tunnel: late({source: {iface: true}, destination: ANY, mode: {gre: words('ip'), ipsec: words('ipv4')}, protection: {ipsec: {profile: ANY}}}),
    channel: late(ANY),
    'guest-mode': late(END),
    mbssid: late(words('guest-mode')),
    'station-role': late(words('root')),
    ipv6: late({'unicast-routing': END, address: ANY, route: ANY, enable: END, 'access-list': ANY, 'traffic-filter': ANY}),
    permit: late(ANY),
    deny: late(ANY),
    'auto-summary': END
  };
  const CONFIG = {...CONFIG_BODY, no: CONFIG_BODY, exit: END, end: END, do: EXEC};

  // Interfacce: fa0/1, f0/1, FastEthernet 0/1 -> fa0/1 · g0/0.10, Gig0/0.10 -> gi0/0.10
  const IFACE_TYPES = [['fastethernet', 'fa'], ['gigabitethernet', 'gi'], ['serial', 'se'], ['vlan', 'vlan'], ['dot11radio', 'do'], ['tunnel', 'tu']];
  function ifaceType(word) {
    if (!word) return null;
    const hit = IFACE_TYPES.filter(([full, short]) => full.startsWith(word) || (word === short));
    return hit.length === 1 ? hit[0][1] : null;
  }
  // Legge un'interfaccia dai token a partire da index; restituisce [nome, token usati].
  function readIface(tokens, index) {
    const first = tokens[index]?.toLowerCase();
    if (!first) return null;
    let match = /^(dot11[a-z]*|[a-z]+)([\d/.]+)$/.exec(first);
    if (match) {
      const type = ifaceType(match[1]);
      return type ? [type + match[2], 1] : null;
    }
    const next = tokens[index + 1];
    if (/^(?:dot11[a-z]*|[a-z]+)$/.test(first) && next && /^[\d/.]+$/.test(next)) {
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
    const keys = Object.keys(node).filter(key => key !== 'next' && (!['any', 'iface', 'range', 'late'].includes(key) || node[key] !== true));
    if (keys.includes(word)) return word;
    const hits = keys.filter(key => key.startsWith(word));
    if (hits.length === 1) return hits[0];
    const known = hits.filter(key => !node[key].late);
    return known.length === 1 ? known[0] : null;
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
          node = node.next ?? END;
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
    // encryption vlan <n> mode ciphers ...: le parole dopo il numero si abbreviano come le altre
    if (out[at] === 'encryption' && out[at + 1] === 'vlan') out.push(...expand(out.splice(at + 3), {mode: {ciphers: words('aes-ccm', 'tkip')}}));
    // ip nat inside source ...: protocollo, interfaccia e overload seguono argomenti liberi
    if (out.slice(at, at + 4).join(' ') === 'ip nat inside source') {
      const rest = out.splice(at + 5);
      while (rest.length) {
        const key = lookup(words('tcp', 'udp', 'interface', 'overload'), rest[0].toLowerCase());
        out.push(key || rest[0]);
        rest.shift();
        const iface = key === 'interface' && readIface(rest, 0);
        if (iface) {
          out.push(iface[0]);
          rest.splice(0, iface[1]);
        }
      }
    }
    return out.join(' ');
  }

  /* Porte scelte con interface range, dal comando già normalizzato e in minuscolo.
     available: numeri delle porte presenti. null se il comando è un altro, [] se l'intervallo non è valido. */
  function portRange(command, available, type = 'gi') {
    if (!/^interface range(?: |$)/.test(command)) return null;
    const match = /^interface range ([a-z]+)0\/(\d+) - (\d+)$/.exec(command);
    if (!match || match[1] !== type) return [];
    const [first, last] = [Number(match[2]), Number(match[3])];
    const ports = available.filter(port => port >= first && port <= last);
    return last > first && ports.length === last - first + 1 ? ports : [];
  }
  const invalidRange = '% Intervallo di porte non valido per questo dispositivo.';

  const api = {normalize, portRange, invalidRange};
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.ReteZeroCli = api;
})(typeof globalThis !== 'undefined' ? globalThis : this);
