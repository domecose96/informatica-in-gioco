import java.io.*;
public class OrionIO {
    public static void prepara() throws IOException {
        try (BufferedWriter w = new BufferedWriter(new FileWriter("registri.txt"))) {
            w.write("40;Nucleo centrale;ONLINE\n20;Comunicazioni;OFFLINE\n60;Energia;OFFLINE\n10;Attracco;OFFLINE\n30;Archivio;OFFLINE\n50;Laboratorio;OFFLINE\n70;Trasmissione;OFFLINE\nX;Modulo sconosciuto;OFFLINE\n30;Duplicato;ONLINE\n80;Sensori;GUASTO\n");
        }
    }
    public static void evento(String tipo, Object... campi) {
        StringBuilder r = new StringBuilder("@JM\t").append(tipo);
        for (Object campo : campi) r.append("\t").append(String.valueOf(campo).replace("\t"," ").replace("\n","\\n").replace("\r",""));
        System.out.println(r);
    }
    public static String leggi(String percorso) throws IOException {
        StringBuilder result = new StringBuilder();
        try (BufferedReader r = new BufferedReader(new FileReader(percorso))) {
            String line; while ((line = r.readLine()) != null) result.append(line).append("\n");
        }
        return result.toString();
    }
    // INSERT_TREE
}
