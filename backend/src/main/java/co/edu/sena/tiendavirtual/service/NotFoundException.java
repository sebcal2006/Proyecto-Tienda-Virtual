package co.edu.sena.tiendavirtual.service;

/** Registro inexistente: la API responde 404. */
public class NotFoundException extends BusinessException {

    private static final long serialVersionUID = 1L;

    public NotFoundException(String message) {
        super(message);
    }
}
