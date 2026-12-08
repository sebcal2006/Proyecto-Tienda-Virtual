package co.edu.sena.tiendavirtual.security;

import co.edu.sena.tiendavirtual.repository.UserRepository;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpHeaders;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;

/**
 * Lee el encabezado "Authorization: Bearer <token>". Si el token es válido y el
 * usuario sigue activo en la base de datos, lo autentica con sus roles.
 * Un usuario desactivado pierde el acceso aunque su token no haya vencido.
 */
@Component
public class JwtAuthenticationFilter extends OncePerRequestFilter {

    private final JwtService jwt;
    private final UserRepository users;

    public JwtAuthenticationFilter(JwtService jwt, UserRepository users) {
        this.jwt = jwt;
        this.users = users;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        String header = request.getHeader(HttpHeaders.AUTHORIZATION);
        if (header != null && header.startsWith("Bearer ")) {
            jwt.parse(header.substring(7)).ifPresent(claims ->
                    users.findByEmailIgnoreCase(claims.getSubject())
                            .filter(u -> u.isActive())
                            .ifPresent(user -> {
                                var authorities = user.getRoles().stream()
                                        .map(r -> new SimpleGrantedAuthority("ROLE_" + r.getName()))
                                        .toList();
                                var auth = new UsernamePasswordAuthenticationToken(user.getEmail(), null, authorities);
                                SecurityContextHolder.getContext().setAuthentication(auth);
                            }));
        }
        chain.doFilter(request, response);
    }
}
