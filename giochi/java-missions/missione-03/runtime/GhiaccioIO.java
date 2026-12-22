public final class GhiaccioIO {
    private static String safe(Object value) {
        return String.valueOf(value).replace('\t', ' ').replace('\n', ' ').replace('\r', ' ');
    }
    private static void emit(String event, Object... values) {
        StringBuilder builder = new StringBuilder("@JM\t" + event);
        for (Object value : values) builder.append('\t').append(safe(value));
        System.out.println(builder);
    }
    public static void stato(int corrente, Inventario inventario, Pila percorso, Coda altare,
                             ListaConcatenata sentieri, boolean cuore, boolean portale) {
        emit("STATO", corrente, percorso.contenuto(), altare.contenuto(), sentieri.percorso(), cuore, portale);
        emit("INVENTARIO", inventario.size());
        for (Frammento f : inventario.getFrammenti()) {
            emit("FRAMMENTO", f.getId(), f.isPurificato());
        }
    }
    public static void inizio(Frammento[] stanze, int corrente, Inventario inventario, Pila percorso,
                              Coda altare, ListaConcatenata sentieri, boolean cuore, boolean portale) {
        emit("INIZIO", corrente);
        for (Frammento f : stanze) emit("STANZA", f.getId(), f.getRicordo(), f.getCollegamento());
        stato(corrente, inventario, percorso, altare, sentieri, cuore, portale);
    }
    public static void mossa(int da, int a, Frammento raccolto) {
        emit("MOSSA", da, a);
        if (raccolto != null) emit("RACCOLTA", raccolto.getId(), raccolto.getRicordo(), raccolto.getCollegamento());
    }
    public static void indietro(int da, int a) { emit("INDIETRO", da, a); }
    public static void lanterna(int passi) { emit("LANTERNA", passi); }
    public static void deposito(Coda altare) { emit("DEPOSITO", altare.contenuto()); }
    public static void purificazione(Frammento f) {
        emit("PURIFICATO", f.getId(), f.getRicordo(), f.getCollegamento());
    }
    public static void sentiero(ListaConcatenata sentieri) {
        emit("PERCORSO", sentieri.percorso(), sentieri.size());
    }
    public static void cuore(boolean attivo, boolean portale) { emit("CUORE", attivo, portale); }
    public static void avviso(String messaggio) { emit("AVVISO", messaggio); }
    public static void fine(String esito, int corrente, Inventario inventario, Pila percorso,
                            Coda altare, ListaConcatenata sentieri, boolean cuore, boolean portale) {
        stato(corrente, inventario, percorso, altare, sentieri, cuore, portale);
        emit("ESITO", esito);
    }
}
