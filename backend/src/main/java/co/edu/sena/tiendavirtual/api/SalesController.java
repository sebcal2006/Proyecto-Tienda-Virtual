package co.edu.sena.tiendavirtual.api;

import co.edu.sena.tiendavirtual.api.dto.Requests;
import co.edu.sena.tiendavirtual.api.dto.Views;
import co.edu.sena.tiendavirtual.entity.OrderStatus;
import co.edu.sena.tiendavirtual.entity.SalesChannel;
import co.edu.sena.tiendavirtual.service.*;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Vendedor y administrador: clientes (RF-015, RF-016), venta presencial (RF-018 a RF-022),
 * pedidos (RF-028, RF-030, RF-031) y asignación de domiciliario (RF-035).
 * El administrador solo consulta los pedidos (las reglas están en SecurityConfig).
 */
@RestController
@RequestMapping("/api")
public class SalesController {

    private final OrderService orders;
    private final CustomerService customers;
    private final DeliveryService deliveries;
    private final CurrentUserService current;

    public SalesController(OrderService orders, CustomerService customers, DeliveryService deliveries,
                           CurrentUserService current) {
        this.orders = orders;
        this.customers = customers;
        this.deliveries = deliveries;
        this.current = current;
    }

    // ------------------------------------------------------------------ clientes

    /** RF-016: consultar cliente por documento. */
    @GetMapping("/customers")
    public Views.CustomerView findCustomer(@RequestParam String document) {
        return customers.findByDocument(Text.clean(document, 20)).map(Views.CustomerView::of)
                .orElseThrow(() -> new NotFoundException("No existe un cliente con ese documento"));
    }

    @PostMapping("/customers")
    @ResponseStatus(HttpStatus.CREATED)
    public Views.CustomerView newCustomer(@Valid @RequestBody Requests.NewCustomer body) {
        return Views.CustomerView.of(customers.registerInStore(body.document(), body.name(), body.phone()));
    }

    // ------------------------------------------------------------------ venta presencial

    @PostMapping("/sales")
    @ResponseStatus(HttpStatus.CREATED)
    public Views.OrderDetail sale(@Valid @RequestBody Requests.Sale body, Authentication auth) {
        SaleDraft draft = new SaleDraft();
        draft.setCustomerId(body.customerId());
        for (Requests.CartLine line : body.lines()) {
            draft.getLines().merge(line.productId(), line.quantity(), Integer::sum);
        }
        return Views.OrderDetail.of(orders.confirmInStoreSale(draft, current.user(auth)));
    }

    // ------------------------------------------------------------------ pedidos

    @GetMapping("/orders")
    public List<Views.OrderSummary> list(@RequestParam(required = false) OrderStatus status,
                                         @RequestParam(required = false) SalesChannel channel) {
        return orders.search(status, channel).stream().map(Views.OrderSummary::of).toList();
    }

    @GetMapping("/orders/{id}")
    public Views.OrderDetail detail(@PathVariable Integer id) {
        return Views.OrderDetail.of(orders.get(id));
    }

    @PostMapping("/orders/{id}/advance")
    public Views.OrderDetail advance(@PathVariable Integer id, Authentication auth) {
        return Views.OrderDetail.of(orders.advance(id, current.user(auth)));
    }

    @PostMapping("/orders/{id}/cancel")
    public Views.OrderDetail cancel(@PathVariable Integer id, Authentication auth) {
        return Views.OrderDetail.of(orders.cancel(id, current.user(auth)));
    }

    @GetMapping("/couriers")
    public List<Views.PersonRef> couriers() {
        return deliveries.availableCouriers().stream().map(Views.PersonRef::of).toList();
    }

    @PostMapping("/orders/{id}/delivery")
    public Views.OrderDetail assign(@PathVariable Integer id, @Valid @RequestBody Requests.AssignCourier body) {
        deliveries.assign(id, body.courierId());
        return Views.OrderDetail.of(orders.get(id));
    }
}
