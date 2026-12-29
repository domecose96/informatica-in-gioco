/* Il progetto d’esempio del PDF: quantità, reti e stime. Il resto (collegamenti, protocolli, passaggi) viene da tracce/sistemi-2026.js.
   tools/soluzione.cjs lo carica nel percorso e lo passa a Verifica: se una scelta non regge, il PDF non viene creato. */
module.exports = {
  apparati: { Tablet: 4, Fotocamere: 4, Sensori: 20, Router: 1, Switch: 1, 'Access point': 2, Gateway: 1, Server: 1, Sirena: 2 },
  sede: { 'Linea in fibra': 1, Router: 1, Firewall: 1, 'Switch uffici': 1, Computer: 1, 'Switch server': 1, 'Server BIM': 1, 'Archivio foto': 1, 'Server misure': 1 },
  linea: { 'Linea 5G': 1, Router: 1, Firewall: 1, VPN: 1, Riserva: 1 },
  reti: [
    { id: 'r1', nome: 'Allarmi', chi: ['Server', 'Sirena', 'Gateway'], vlan: '10', rete: '10.1.10.0/24', gw: '10.1.10.1', modo: 'Fissi' },
    { id: 'r2', nome: 'Tablet', chi: ['Tablet'], vlan: '20', rete: '10.1.20.0/24', gw: '10.1.20.1', modo: 'DHCP' },
    { id: 'r3', nome: 'Fotocamere', chi: ['Fotocamere'], vlan: '30', rete: '10.1.30.0/24', gw: '10.1.30.1', modo: 'Prenotati' },
    { id: 'r4', nome: 'Gestione', chi: ['Switch', 'Access point'], vlan: '99', rete: '10.1.99.0/24', gw: '10.1.99.1', modo: 'Fissi' }
  ],
  banda: { nuvole: { n: '4', gb: '2', ris: '32' }, foto: { n: '100', mb: '10', ris: '4' }, misure: { n: '1440', b: '100', ris: '2,9' }, cantiere: { h: '10', ris: '8' }, centrale: { n: '5', ris: '40' } }
};
