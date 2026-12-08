package co.edu.sena.tiendavirtual.api;

/** Limpieza de los textos de búsqueda que llegan por la URL. */
final class Text {

    private Text() {
    }

    /** Vacío pasa a null; además recorta espacios y limita la longitud. */
    static String clean(String value, int max) {
        if (value == null || value.isBlank()) return null;
        String v = value.trim();
        return v.length() > max ? v.substring(0, max) : v;
    }
}
