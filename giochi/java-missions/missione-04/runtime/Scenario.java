import java.io.*;
public class Scenario {
    public static void main(String[] args) throws Exception {
        OrionIO.prepara();
        Main.main(args);
        boolean saved = false, transmitted = false;
        try {
            String register = OrionIO.leggi("registro_missione.txt");
            OrionIO.evento("FILE", "registro_missione.txt", register);
            archivioCheck(register);
            saved = true;
        } catch (IOException | IllegalArgumentException ignored) {}
        try {
            String text = OrionIO.leggi("trasmissione.txt");
            OrionIO.evento("FILE", "trasmissione.txt", text);
            transmitted = text.trim().equals("ORION ONLINE");
        } catch (IOException ignored) {}
        OrionIO.evento("CONTROLLO_FINALE", saved, transmitted);
    }
    static void archivioCheck(String text) {
        java.util.HashSet<Integer> ids = new java.util.HashSet<>();
        for (String line : text.split("\n")) {
            String[] fields = line.split(";", -1);
            if (fields.length != 3 || !fields[2].equals("ONLINE")) throw new IllegalArgumentException();
            int id = Integer.parseInt(fields[0]);
            if (id < 10 || id > 70 || id % 10 != 0 || !ids.add(id)) throw new IllegalArgumentException();
        }
        if (ids.size() != 7) throw new IllegalArgumentException();
    }
}
