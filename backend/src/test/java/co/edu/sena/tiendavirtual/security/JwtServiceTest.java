package co.edu.sena.tiendavirtual.security;

import co.edu.sena.tiendavirtual.entity.Role;
import co.edu.sena.tiendavirtual.entity.User;
import io.jsonwebtoken.Claims;
import org.junit.jupiter.api.Test;

import java.util.Optional;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

/** Emisión y validación de tokens JWT (sin base de datos). */
class JwtServiceTest {

    private static final String SECRET = "clave-de-prueba-de-al-menos-32-caracteres-123";

    private User user() {
        User user = new User();
        user.setName("Sofía Vendedora");
        user.setEmail("vendedor@tienda.com");
        Role role = mock(Role.class);
        when(role.getName()).thenReturn("SELLER");
        user.getRoles().add(role);
        return user;
    }

    @Test
    void elTokenLlevaCorreoYRoles() {
        JwtService jwt = new JwtService(SECRET, 60);
        Optional<Claims> claims = jwt.parse(jwt.issue(user()));
        assertTrue(claims.isPresent());
        assertEquals("vendedor@tienda.com", claims.get().getSubject());
        assertEquals(java.util.List.of("SELLER"), JwtService.roles(claims.get()));
    }

    @Test
    void unTokenModificadoSeRechaza() {
        JwtService jwt = new JwtService(SECRET, 60);
        String token = jwt.issue(user());
        String alterado = token.substring(0, token.length() - 2) + (token.endsWith("A") ? "BB" : "AA");
        assertTrue(jwt.parse(alterado).isEmpty());
    }

    @Test
    void unTokenFirmadoConOtraClaveSeRechaza() {
        String token = new JwtService("otra-clave-distinta-de-al-menos-32-caracteres", 60).issue(user());
        assertTrue(new JwtService(SECRET, 60).parse(token).isEmpty());
    }

    @Test
    void unTokenVencidoSeRechaza() {
        JwtService jwt = new JwtService(SECRET, -1);
        assertTrue(jwt.parse(jwt.issue(user())).isEmpty());
    }

    @Test
    void claveCortaNoSePermite() {
        assertThrows(IllegalStateException.class, () -> new JwtService("corta", 60));
    }
}
