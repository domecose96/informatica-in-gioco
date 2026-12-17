import java.lang.reflect.*;
import java.util.*;
public class CheckHarness {
    interface Check { void run() throws Throwable; }
    // INSERT_BRIDGE
    static void ok(boolean v,String m){if(!v)throw new AssertionError(m);}
    static void eq(Object actual,Object expected){ok(Objects.equals(actual,expected),"Atteso: "+expected+"; ottenuto: "+actual);}
    static Object make(String n)throws Exception{return clazz(n).getConstructor().newInstance();}
    static Object gift(String n,String name,int t,int e)throws Exception{return clazz(n).getConstructor(String.class,int.class,int.class).newInstance(name,t,e);}
    static Object call(Object o,String n,Object... args)throws Exception{
        Class<?>[] ts=new Class<?>[args.length]; for(int i=0;i<args.length;i++)ts[i]=args[i] instanceof Integer?int.class:args[i].getClass();
        return o.getClass().getMethod(n,ts).invoke(o,args);
    }
    static Object staticCall(String c,String n)throws Exception{return clazz(c).getMethod(n).invoke(null);}
    static void fields(String c,String[] ns,Class<?>[] ts)throws Exception{for(int i=0;i<ns.length;i++){Field f=clazz(c).getDeclaredField(ns[i]);eq(f.getType(),ts[i]);ok(Modifier.isPrivate(f.getModifiers())||Modifier.isProtected(f.getModifiers()),"Visibilità di "+ns[i]+": usa private o protected.");}}
    static void test(int i,Check c){try{c.run();System.out.println("@TEST\t"+i+"\tOK\tVerifica superata");}catch(Throwable e){if(e instanceof InvocationTargetException&&e.getCause()!=null)e=e.getCause();String m=e.getMessage();System.out.println("@TEST\t"+i+"\tFAIL\t"+(m==null?e.getClass().getSimpleName():m).replace('\n',' ').replace('\t',' '));}}
    public static void main(String[] args) {
        // INSERT_TESTS
    }
}
