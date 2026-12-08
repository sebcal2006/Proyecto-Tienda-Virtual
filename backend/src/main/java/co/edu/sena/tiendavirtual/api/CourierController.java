package co.edu.sena.tiendavirtual.api;

import co.edu.sena.tiendavirtual.api.dto.Requests;
import co.edu.sena.tiendavirtual.api.dto.Views;
import co.edu.sena.tiendavirtual.service.CurrentUserService;
import co.edu.sena.tiendavirtual.service.DeliveryService;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/** Domiciliario: sus entregas (RF-036), en camino (RF-037), entrega o incidencia (RF-038). */
@RestController
@RequestMapping("/api/deliveries")
public class CourierController {

    private final DeliveryService deliveries;
    private final CurrentUserService current;

    public CourierController(DeliveryService deliveries, CurrentUserService current) {
        this.deliveries = deliveries;
        this.current = current;
    }

    @GetMapping("/mine")
    public List<Views.CourierDelivery> mine(Authentication auth) {
        return deliveries.mine(current.user(auth)).stream().map(Views.CourierDelivery::of).toList();
    }

    @PostMapping("/{id}/on-the-way")
    public Views.CourierDelivery onTheWay(@PathVariable Integer id, Authentication auth) {
        return Views.CourierDelivery.of(deliveries.markOnTheWay(id, current.user(auth)));
    }

    @PostMapping("/{id}/delivered")
    public Views.CourierDelivery delivered(@PathVariable Integer id, Authentication auth) {
        return Views.CourierDelivery.of(deliveries.confirm(id, current.user(auth)));
    }

    @PostMapping("/{id}/incident")
    public Views.CourierDelivery incident(@PathVariable Integer id, @Valid @RequestBody Requests.Incident body,
                                          Authentication auth) {
        return Views.CourierDelivery.of(deliveries.reportIncident(id, current.user(auth), body.incident()));
    }
}
