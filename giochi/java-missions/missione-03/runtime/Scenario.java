import java.util.Scanner;

public class Scenario {
    private static Frammento[] stanze() {
        return new Frammento[] {
            new Frammento("Portale", "Ingresso del labirinto", "Ingresso"),
            new Frammento("Ingresso", "Crocevia dei sentieri", "Galleria Ovest"),
            new Frammento("Galleria Ovest", "Ricordo del sentiero ovest", "Altare"),
            new Frammento("Galleria Est", "Ricordo del ponte", "Ponte Spezzato"),
            new Frammento("Vicolo Cieco", "Ricordo del vicolo", "Ingresso"),
            new Frammento("Altare", "Altare dei cristalli", "Tempio"),
            new Frammento("Ponte Spezzato", "Sentiero spezzato", "Tempio"),
            new Frammento("Tempio", "Cuore della Memoria", "Portale")
        };
    }
    private static void movimento(StringBuilder input, int scelta) {
        input.append("1\n").append(scelta).append('\n');
    }
    private static String vittoria() {
        StringBuilder input = new StringBuilder();
        movimento(input, 1);
        movimento(input, 1);
        movimento(input, 1);
        input.append("4\n5\n");
        movimento(input, 1);
        movimento(input, 2);
        movimento(input, 2);
        movimento(input, 1);
        input.append("6\n");
        movimento(input, 1);
        movimento(input, 2);
        movimento(input, 3);
        movimento(input, 1);
        movimento(input, 1);
        movimento(input, 1);
        input.append("4\n5\n5\n5\n");
        movimento(input, 2);
        input.append("7\n");
        for (int i = 0; i < 14; i++) input.append("2\n");
        return input.toString();
    }
    public static void main(String[] args) {
        String mode=args.length==0?"demo":args[0];
        String input;
        if (mode.equals("missing")) {
            StringBuilder b = new StringBuilder();
            movimento(b, 1);
            movimento(b, 1);
            movimento(b, 1);
            movimento(b, 2);
            b.append("7\n0\n");
            input = b.toString();
        } else if (mode.equals("invalid")) {
            input = "xyz\n";
        } else if (mode.equals("eof")) {
            input = "";
        } else {
            input = vittoria();
        }
        Main.gioca(stanze(), new Scanner(input));
    }
}
