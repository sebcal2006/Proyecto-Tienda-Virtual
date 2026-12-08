package co.edu.sena.tiendavirtual.config;

import co.edu.sena.tiendavirtual.repository.UserRepository;
import co.edu.sena.tiendavirtual.security.JwtAuthenticationFilter;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.web.servlet.FilterRegistrationBean;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.ProviderManager;
import org.springframework.security.authentication.dao.DaoAuthenticationProvider;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.config.http.SessionCreationPolicy;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.authentication.UsernamePasswordAuthenticationFilter;
import org.springframework.web.cors.CorsConfiguration;
import org.springframework.web.cors.CorsConfigurationSource;
import org.springframework.web.cors.UrlBasedCorsConfigurationSource;

import java.util.Arrays;
import java.util.List;
import java.util.Map;

/**
 * API REST sin sesión: cada petición trae su token JWT. RNF-002: cada ruta exige el rol
 * que le corresponde; el administrador consulta inventario y facturas pero no los modifica.
 */
@Configuration
public class SecurityConfig {

    @Bean
    public PasswordEncoder passwordEncoder() {
        return new BCryptPasswordEncoder();
    }

    @Bean
    public UserDetailsService userDetailsService(UserRepository users) {
        return email -> users.findByEmailIgnoreCase(email)
                .map(u -> org.springframework.security.core.userdetails.User
                        .withUsername(u.getEmail())
                        .password(u.getPasswordHash())
                        .disabled(!u.isActive())
                        .authorities(u.getRoles().stream()
                                .map(r -> new SimpleGrantedAuthority("ROLE_" + r.getName())).toList())
                        .build())
                .orElseThrow(() -> new UsernameNotFoundException("Usuario no encontrado"));
    }

    /** El filtro JWT solo debe correr dentro de la cadena de seguridad, no como filtro suelto del servidor. */
    @Bean
    public FilterRegistrationBean<JwtAuthenticationFilter> jwtFilterRegistration(JwtAuthenticationFilter filter) {
        FilterRegistrationBean<JwtAuthenticationFilter> registration = new FilterRegistrationBean<>(filter);
        registration.setEnabled(false);
        return registration;
    }

    /** Verifica correo y contraseña en el inicio de sesión (RF-001). */
    @Bean
    public AuthenticationManager authenticationManager(UserDetailsService uds, PasswordEncoder encoder) {
        DaoAuthenticationProvider provider = new DaoAuthenticationProvider(uds);
        provider.setPasswordEncoder(encoder);
        return new ProviderManager(provider);
    }

    /** Solo el frontend configurado en CORS_ALLOWED_ORIGINS puede llamar a la API. */
    @Bean
    public CorsConfigurationSource corsConfigurationSource(@Value("${app.cors.allowed-origins}") String origins) {
        List<String> allowed = Arrays.stream(origins.split(",")).map(String::trim).filter(s -> !s.isEmpty()).toList();
        if (allowed.isEmpty() || allowed.contains("*")) {
            throw new IllegalStateException("CORS_ALLOWED_ORIGINS debe indicar la URL exacta del frontend");
        }
        CorsConfiguration cors = new CorsConfiguration();
        cors.setAllowedOrigins(allowed);
        cors.setAllowedMethods(List.of("GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"));
        cors.setAllowedHeaders(List.of("Authorization", "Content-Type"));
        cors.setMaxAge(3600L);
        UrlBasedCorsConfigurationSource source = new UrlBasedCorsConfigurationSource();
        source.registerCorsConfiguration("/api/**", cors);
        return source;
    }

    @Bean
    public SecurityFilterChain filterChain(HttpSecurity http, JwtAuthenticationFilter jwtFilter,
                                           ObjectMapper json) throws Exception {
        http
            // Sin cookies de sesión: el token viaja en el encabezado Authorization, así que no aplica CSRF.
            .csrf(csrf -> csrf.disable())
            .cors(cors -> {})
            .sessionManagement(s -> s.sessionCreationPolicy(SessionCreationPolicy.STATELESS))
            .authorizeHttpRequests(auth -> auth
                .requestMatchers(HttpMethod.OPTIONS, "/**").permitAll()
                .requestMatchers(HttpMethod.POST, "/api/auth/login", "/api/auth/register").permitAll()
                .requestMatchers(HttpMethod.GET, "/api/catalog/**").permitAll()
                .requestMatchers("/error").permitAll()
                // Cliente
                .requestMatchers("/api/cart/**", "/api/checkout", "/api/my/**").hasRole("CUSTOMER")
                // Vendedor y administrador
                .requestMatchers(HttpMethod.GET, "/api/orders/**").hasAnyRole("ADMIN", "SELLER")
                .requestMatchers("/api/orders/**", "/api/sales/**", "/api/customers/**", "/api/couriers").hasRole("SELLER")
                // Administrador
                .requestMatchers("/api/admin/**").hasRole("ADMIN")
                // Inventario: el administrador solo consulta
                .requestMatchers(HttpMethod.GET, "/api/inventory/**").hasAnyRole("INVENTORY_MANAGER", "ADMIN")
                .requestMatchers("/api/inventory/**").hasRole("INVENTORY_MANAGER")
                // Facturación: el administrador solo consulta (RF-042)
                .requestMatchers(HttpMethod.GET, "/api/invoices/**").hasAnyRole("BILLING_MANAGER", "ADMIN")
                .requestMatchers("/api/invoices/**").hasRole("BILLING_MANAGER")
                // Domiciliario
                .requestMatchers("/api/deliveries/**").hasRole("COURIER")
                .anyRequest().authenticated())
            .exceptionHandling(ex -> ex
                .authenticationEntryPoint((req, res, e) -> {
                    res.setStatus(401);
                    res.setContentType(MediaType.APPLICATION_JSON_VALUE);
                    res.setCharacterEncoding("UTF-8");
                    json.writeValue(res.getWriter(), Map.of("message", "Inicie sesión para continuar"));
                })
                .accessDeniedHandler((req, res, e) -> {
                    res.setStatus(403);
                    res.setContentType(MediaType.APPLICATION_JSON_VALUE);
                    res.setCharacterEncoding("UTF-8");
                    json.writeValue(res.getWriter(), Map.of("message", "Su rol no tiene permiso para esta opción"));
                }))
            .addFilterBefore(jwtFilter, UsernamePasswordAuthenticationFilter.class);
        return http.build();
    }
}
