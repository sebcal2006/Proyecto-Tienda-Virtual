package co.edu.sena.tiendavirtual.api;

import co.edu.sena.tiendavirtual.api.dto.Requests;
import co.edu.sena.tiendavirtual.api.dto.Views;
import co.edu.sena.tiendavirtual.entity.Order;
import co.edu.sena.tiendavirtual.entity.OrderStatus;
import co.edu.sena.tiendavirtual.entity.Product;
import co.edu.sena.tiendavirtual.repository.*;
import co.edu.sena.tiendavirtual.service.AdminService;
import co.edu.sena.tiendavirtual.service.BusinessException;
import co.edu.sena.tiendavirtual.service.CurrentUserService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.math.BigDecimal;
import java.util.List;
import java.util.Map;

/** Administrador: panel, usuarios y roles (RF-002, RF-003) y productos (RF-005 a RF-007). */
@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final AdminService admin;
    private final CurrentUserService current;
    private final UserRepository users;
    private final RoleRepository roles;
    private final ProductRepository products;
    private final OrderRepository orders;
    private final InvoiceRepository invoices;

    public AdminController(AdminService admin, CurrentUserService current, UserRepository users,
                           RoleRepository roles, ProductRepository products, OrderRepository orders,
                           InvoiceRepository invoices) {
        this.admin = admin;
        this.current = current;
        this.users = users;
        this.roles = roles;
        this.products = products;
        this.orders = orders;
        this.invoices = invoices;
    }

    @GetMapping("/dashboard")
    public Views.Dashboard dashboard() {
        List<Order> all = orders.findAll();
        List<Order> valid = all.stream().filter(o -> o.getStatus() != OrderStatus.CANCELLED).toList();
        BigDecimal sales = valid.stream().map(Order::getTotal).reduce(BigDecimal.ZERO, BigDecimal::add);
        List<Views.ProductView> low = products.searchAll(null).stream()
                .filter(p -> p.isActive() && p.getStock() <= 10).map(Views.ProductView::of).toList();
        return new Views.Dashboard(sales, valid.size(), orders.countByStatus(OrderStatus.PENDING),
                orders.countByStatus(OrderStatus.IN_PREPARATION), orders.countByStatus(OrderStatus.ON_THE_WAY),
                users.count(), invoices.count(), low,
                orders.search(null, null).stream().limit(5).map(Views.OrderSummary::of).toList());
    }

    // ------------------------------------------------------------------ usuarios y roles

    @GetMapping("/roles")
    public List<Views.RoleView> roles() {
        return roles.findAllByOrderByIdAsc().stream().map(Views.RoleView::of).toList();
    }

    @GetMapping("/users")
    public List<Views.UserView> users() {
        return users.findAllByOrderByNameAsc().stream().map(Views.UserView::of).toList();
    }

    @GetMapping("/users/{id}")
    public Views.UserView user(@PathVariable Integer id) {
        return Views.UserView.of(admin.user(id));
    }

    @PostMapping("/users")
    @ResponseStatus(HttpStatus.CREATED)
    public Views.UserView create(@Valid @RequestBody Requests.UserForm body) {
        if (body.email() == null || body.email().isBlank()) {
            throw new BusinessException("Falta el campo obligatorio: correo electrónico");
        }
        return Views.UserView.of(admin.createUser(new AdminService.UserData(body.name(), body.email(),
                body.password(), body.phone(), body.active(), body.roleIds())));
    }

    /** El correo no se cambia; la contraseña solo si se envía una nueva. */
    @PutMapping("/users/{id}")
    public Views.UserView update(@PathVariable Integer id, @Valid @RequestBody Requests.UserForm body,
                                 Authentication auth) {
        return Views.UserView.of(admin.updateUser(id, new AdminService.UserData(body.name(), null,
                body.password(), body.phone(), body.active(), body.roleIds()), current.user(auth)));
    }

    // ------------------------------------------------------------------ productos

    @GetMapping("/products")
    public List<Views.ProductView> products(@RequestParam(required = false) String q) {
        return products.searchAll(Text.clean(q, 120)).stream().map(Views.ProductView::of).toList();
    }

    @GetMapping("/products/{id}")
    public Views.ProductView product(@PathVariable Integer id) {
        return Views.ProductView.of(admin.product(id));
    }

    /** RF-005: entra con existencia 0; las unidades llegan por entradas de inventario. */
    @PostMapping("/products")
    @ResponseStatus(HttpStatus.CREATED)
    public Views.ProductView createProduct(@Valid @RequestBody Requests.ProductForm body) {
        return Views.ProductView.of(admin.createProduct(new AdminService.ProductData(body.code(), body.name(),
                body.description(), body.price(), body.categoryId())));
    }

    /** RF-006: el código no cambia. */
    @PutMapping("/products/{id}")
    public Views.ProductView updateProduct(@PathVariable Integer id, @Valid @RequestBody Requests.ProductForm body) {
        Product p = admin.product(id);
        return Views.ProductView.of(admin.updateProduct(id, new AdminService.ProductData(p.getCode(), body.name(),
                body.description(), body.price(), body.categoryId())));
    }

    /**
     * RF-007: activar o desactivar. Si el producto está en carritos o pedidos sin despachar y no
     * viene confirmed=true, responde 409 con la cantidad para que el frontend pida confirmación.
     */
    @PatchMapping("/products/{id}/active")
    public Object setActive(@PathVariable Integer id, @RequestBody Requests.ActiveFlag body,
                            jakarta.servlet.http.HttpServletResponse response) {
        if (!body.active() && !body.confirmed()) {
            long uses = admin.inProgressUses(id);
            if (uses > 0) {
                response.setStatus(HttpStatus.CONFLICT.value());
                return Map.of("message", "El producto está en " + uses
                        + " carrito(s) o pedido(s) que aún no salen. ¿Desea desactivarlo de todas formas?",
                        "inProgressUses", uses, "requiresConfirmation", true);
            }
        }
        return Views.ProductView.of(admin.setActive(id, body.active()));
    }
}
