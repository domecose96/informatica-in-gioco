/** Programma di prova del capitolo 1, avviato dal pulsante Esegui. */
public class ProvaSegnale {
    public static void main(String[] args) {
        String[] trasmissioni = {"20;80", " 30 ; 0 ", "X;75", "40;100", "30;120", "20;60;90", "", "70;55"};
        int validi = 0, scartati = 0;
        System.out.println("Trasmissioni in arrivo: " + trasmissioni.length);
        for (String riga : trasmissioni) {
            try {
                Segnale s = Segnale.daTesto(riga);
                if (s == null) {
                    System.out.println("?  \"" + riga + "\": daTesto ha restituito null");
                    continue;
                }
                validi++;
                System.out.println("OK \"" + riga + "\": modulo " + s.getIdModulo() + ", potenza " + s.getPotenza());
            } catch (IllegalArgumentException errore) {
                scartati++;
                System.out.println("NO \"" + riga + "\": " + errore.getMessage());
            }
        }
        System.out.println("Segnali validi: " + validi + " (attesi 4)");
        System.out.println("Segnali scartati: " + scartati + " (attesi 4)");
    }
}
