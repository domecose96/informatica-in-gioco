public final class HollowIO {
    private static void emit(String event, Object... values) {
        StringBuilder s = new StringBuilder("@JM\t" + event);
        for (Object x : values) s.append('\t').append(String.valueOf(x).replace('\t',' ').replace('\n',' ').replace('\r',' '));
        System.out.println(s);
    }
    public static void inizio(Villa v, Investigatore i, int stanza, int errori) {
        emit("INIZIO"); stato(v,i,stanza,errori);
    }
    public static void esplora(int stanza, Fantasma f, Oggetto o) {
        emit("STANZA",stanza,f.getNome(),f.getIndizio(),o == null ? "" : o.getNome());
    }
    public static void raccolta(int stanza, Oggetto o) { emit("RACCOLTA",stanza,o.getCodice(),o.getNome()); }
    public static void consegna(int stanza, String codice) { emit("CONSEGNA",stanza,codice); }
    public static void rifiuto(int stanza, String codice) { emit("RIFIUTO",stanza,codice); }
    public static void avviso(String messaggio) { emit("AVVISO",messaggio); }
    public static void orologio() { emit("OROLOGIO"); }
    public static void stato(Villa v, Investigatore i, int stanza, int errori) {
        StringBuilder liberi = new StringBuilder(), raccolti = new StringBuilder();
        for (int k=0;k<v.getNumeroStanze();k++) {
            liberi.append(v.getFantasma(k).isLiberato() ? '1' : '0');
            raccolti.append(v.getOggetto(k)==null ? '1' : '0');
        }
        StringBuilder b = new StringBuilder();
        for (Oggetto o:i.getInventario()) if(o!=null) { if(b.length()>0)b.append('|'); b.append(o.getCodice()).append(':').append(o.getNome()); }
        emit("STATO",stanza,errori,v.contaLiberati(),liberi,raccolti,b.toString());
    }
    public static void fine(String esito, Villa v, Investigatore i, int stanza, int errori) {
        stato(v,i,stanza,errori); emit("ESITO",esito);
    }
}