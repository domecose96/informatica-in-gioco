import java.util.*;
public class Scenario {
    public static void main(String[] args) {
        ArrayList<Regalo> list = new ArrayList<>();
        String mode=args.length==0?"demo":args[0];
        if(mode.equals("magic")) for(int i=0;i<8;i++) list.add(new RegaloMagico("Bambino "+(i+1),10,10));
        else if(mode.equals("normal")) { list.add(new RegaloNormale("Luca",10,10)); list.add(new RegaloGigante("Mia",12,11)); list.add(new RegaloMagico("Nora",15,15)); list.add(new RegaloDifettoso("Leo",9,8)); }
        else if(mode.equals("energy")) for(int i=0;i<8;i++)list.add(new RegaloGigante("Bambino "+i,15,15));
        else if(mode.equals("deadline")) for(int i=0;i<8;i++) list.add(new RegaloMagico("Bambino "+i,10,10));
        else if(mode.equals("midnight")) {for(int i=0;i<7;i++)list.add(new RegaloMagico("Bambino "+i,8,8));list.add(new RegaloGigante("Ultimo",10,8));}
        else if(mode.equals("late")) list.add(new RegaloGigante("Luca",15,10));
        else {
            // Percorso calibrato: la rotta perfetta arriva a mezzanotte esatta
            // con due riposi ben piazzati. Un riposo in più fa scadere il tempo.
            list.add(new RegaloGigante("Luca",15,15));
            list.add(new RegaloDifettoso("Mia",9,9));
            list.add(new RegaloGigante("Nora",15,15));
            list.add(new RegaloDifettoso("Leo",9,9));
            list.add(new RegaloDifettoso("Emma",9,9));
            list.add(new RegaloDifettoso("Anna",9,9));
            list.add(new RegaloDifettoso("Noah",5,5));
            list.add(new RegaloDifettoso("Sofia",9,9));
        }
        Main.gioca(list,new Scanner(System.in));
    }
}
