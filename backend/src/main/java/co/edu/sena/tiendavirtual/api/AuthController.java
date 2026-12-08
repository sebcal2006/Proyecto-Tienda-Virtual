package co.edu.sena.tiendavirtual.api;

import co.edu.sena.tiendavirtual.api.dto.Requests;
import co.edu.sena.tiendavirtual.api.dto.Views;
import co.edu.sena.tiendavirtual.entity.User;
import co.edu.sena.tiendavirtual.security.JwtService;
import co.edu.sena.tiendavirtual.service.CurrentUserService;
import co.edu.sena.tiendavirtual.service.CustomerService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

/** RF-001 (inicio de sesión), RF-004 (registro) y datos de la sesión actual. */
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthenticationManager authManager;
    private final JwtService jwt;
    private final CustomerService customers;
    private final CurrentUserService current;

    public AuthController(AuthenticationManager authManager, JwtService jwt, CustomerService customers,
                          CurrentUserService current) {
        this.authManager = authManager;
        this.jwt = jwt;
        this.customers = customers;
        this.current = current;
    }

    /** Verifica la contraseña contra la base de datos; los roles salen de la tabla user_roles. */
    @PostMapping("/login")
    public Views.SessionView login(@Valid @RequestBody Requests.Login body) {
        Authentication auth = authManager.authenticate(
                new UsernamePasswordAuthenticationToken(body.email().trim(), body.password()));
        User user = current.user(auth);
        return new Views.SessionView(jwt.issue(user), jwt.getExpirationMinutes(), Views.UserView.of(user));
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public Views.UserView register(@Valid @RequestBody Requests.Register body) {
        return Views.UserView.of(customers.register(body.name(), body.email(), body.password(), body.phone()));
    }

    @GetMapping("/me")
    public Views.UserView me(Authentication auth) {
        return Views.UserView.of(current.user(auth));
    }
}
