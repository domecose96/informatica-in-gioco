import java.lang.reflect.*;
import java.util.*;

public class CheckHarness {
    interface Check { void run() throws Throwable; }
    // INSERT_BRIDGE
    static void ok(boolean value) {
        ok(value, "Verifica non superata");
    }
    static void ok(boolean value, String message) {
        if (!value) throw new AssertionError(message);
    }
    static void eq(Object actual, Object expected) {
        ok(Objects.equals(actual, expected), "Atteso: " + expected + "; ottenuto: " + actual);
    }
    static void fields(String className, String[] names, Class<?>[] types) throws Exception {
        for (int i = 0; i < names.length; i++) {
            Field field = clazz(className).getDeclaredField(names[i]);
            eq(field.getType(), types[i]);
            int modifiers = field.getModifiers();
            ok(Modifier.isPrivate(modifiers) || Modifier.isProtected(modifiers), "Visibilità di " + names[i] + ": usa private o protected.");
        }
    }
    static void test(int index, Check check) {
        try {
            check.run();
            System.out.println("@TEST\t" + index + "\tOK\tVerifica superata");
        } catch (Throwable error) {
            if (error instanceof InvocationTargetException && error.getCause() != null) error = error.getCause();
            String message = error.getMessage();
            System.out.println("@TEST\t" + index + "\tFAIL\t" + (message == null ? error.getClass().getSimpleName() : message).replace('\n', ' ').replace('\t', ' '));
        }
    }
    public static void main(String[] args) {
        // INSERT_TESTS
    }
}
