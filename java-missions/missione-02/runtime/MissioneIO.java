import java.time.LocalTime;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;

// Ponte grafico fornito dal gioco. Non è necessario modificarlo.
public final class MissioneIO {
    private static String safe(Object x) { return String.valueOf(x).replace('\t',' ').replace('\n',' ').replace('\r',' '); }
    private static void emit(String event, Object... args) {
        StringBuilder s = new StringBuilder("@JM\t" + event);
        for (Object x : args) s.append('\t').append(safe(x));
        System.out.println(s);
    }
    private static String time(LocalTime orario) { return orario.format(DateTimeFormatter.ofPattern("HH:mm")); }
    private static void renne(Slitta s) {
        try {
            Object list = s.getClass().getMethod("getRenne").invoke(s);
            for (Object r : (Iterable<?>) list) {
                Object nome = r.getClass().getMethod("getNome").invoke(r);
                Object energia = r.getClass().getMethod("getEnergia").invoke(r);
                emit("RENNA", nome, energia);
            }
        } catch (ReflectiveOperationException ignored) { }
    }
    private static void statoEvento(String event, Slitta s, LocalTime o, int m, int c, int restano) {
        emit(event, time(o), m, s.getEnergia(), c, restano); renne(s);
    }
    public static void inizio(ArrayList<Regalo> regali, Slitta s, LocalTime o) {
        statoEvento("INIZIO",s,o,0,0,regali.size()); elenco(regali);
    }
    public static void elenco(ArrayList<Regalo> regali) {
        emit("ELENCO",regali.size());
        for (Regalo r : regali) emit("REGALO",r.getDestinatario(),r.getClass().getSimpleName(),r.calcolaTempoConsegna(),r.calcolaConsumoEnergia());
    }
    public static void consegna(Regalo r, Slitta s, LocalTime o, int m, int c, int restano) {
        emit("PACCO",r.getDestinatario(),r.getClass().getSimpleName(),r.calcolaTempoConsegna(),r.calcolaConsumoEnergia());
        statoEvento("CONSEGNA",s,o,m,c,restano);
    }
    public static void riposo(Slitta s, LocalTime o, int m, int c, int restano) { statoEvento("RIPOSO",s,o,m,c,restano); }
    public static void stato(Slitta s, LocalTime o, int m, int c, int restano) { statoEvento("STATO",s,o,m,c,restano); }
    public static void avviso(String messaggio) { emit("AVVISO",messaggio); }
    public static void fine(String esito, Slitta s, LocalTime o, int m, int c, int restano) {
        statoEvento("FINE",s,o,m,c,restano); emit("ESITO",esito);
    }
}
