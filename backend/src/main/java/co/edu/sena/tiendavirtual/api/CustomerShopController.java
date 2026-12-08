package co.edu.sena.tiendavirtual.api;

import co.edu.sena.tiendavirtual.api.dto.Requests;
import co.edu.sena.tiendavirtual.api.dto.Views;
import co.edu.sena.tiendavirtual.entity.Customer;
import co.edu.sena.tiendavirtual.entity.Order;
import co.edu.sena.tiendavirtual.repository.PaymentMethodRepository;
import co.edu.sena.tiendavirtual.service.CartService;
import co.edu.sena.tiendavirtual.service.CurrentUserService;
import co.edu.sena.tiendavirtual.service.OrderService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/**
 * Compra en línea del cliente: carrito (RF-023 a RF-025), confirmación con dirección y pago
 * (RF-026, RF-027, RF-032, RF-033) y sus pedidos (RF-034, RF-039, RF-040).
 * La pasarela de pagos es simulada: simulateRejection permite probar el pago rechazado.
 */
@RestController
@RequestMapping("/api")
public class CustomerShopController {

    private final CartService carts;
    private final OrderService orders;
    private final CurrentUserService current;
    private final PaymentMethodRepository methods;

    public CustomerShopController(CartService carts, OrderService orders, CurrentUserService current,
                                  PaymentMethodRepository methods) {
        this.carts = carts;
        this.orders = orders;
        this.current = current;
        this.methods = methods;
    }

    // ------------------------------------------------------------------ carrito

    @GetMapping("/cart")
    public Views.CartView cart(Authentication auth) {
        return Views.CartView.of(carts.cartOf(current.customer(auth)));
    }

    @PostMapping("/cart/items")
    public Views.CartView add(@Valid @RequestBody Requests.CartLine body, Authentication auth) {
        Customer customer = current.customer(auth);
        carts.add(customer, body.productId(), body.quantity());
        return Views.CartView.of(carts.cartOf(customer));
    }

    /** Con cantidad 0 se quita el producto. */
    @PutMapping("/cart/items/{productId}")
    public Views.CartView update(@PathVariable Integer productId, @Valid @RequestBody Requests.Quantity body,
                                 Authentication auth) {
        Customer customer = current.customer(auth);
        carts.update(customer, productId, body.quantity());
        return Views.CartView.of(carts.cartOf(customer));
    }

    @DeleteMapping("/cart/items/{productId}")
    public Views.CartView remove(@PathVariable Integer productId, Authentication auth) {
        Customer customer = current.customer(auth);
        carts.remove(customer, productId);
        return Views.CartView.of(carts.cartOf(customer));
    }

    // ------------------------------------------------------------------ compra

    @GetMapping("/my/payment-methods")
    public List<Views.PaymentMethodView> paymentMethods() {
        return methods.findByActiveTrueOrderByNameAsc().stream().map(Views.PaymentMethodView::of).toList();
    }

    @PostMapping("/checkout")
    @ResponseStatus(HttpStatus.CREATED)
    public Views.OrderDetail checkout(@Valid @RequestBody Requests.Checkout body, Authentication auth) {
        Order order = orders.checkout(current.customer(auth), current.user(auth), new OrderService.CheckoutData(
                body.address(), body.city(), body.reference(), body.paymentMethodId(), body.simulateRejection()));
        return Views.OrderDetail.of(order);
    }

    // ------------------------------------------------------------------ mis pedidos

    @GetMapping("/my/orders")
    public List<Views.OrderSummary> myOrders(Authentication auth) {
        return orders.history(current.customer(auth)).stream().map(Views.OrderSummary::of).toList();
    }

    @GetMapping("/my/orders/{id}")
    public Views.OrderDetail myOrder(@PathVariable Integer id, Authentication auth) {
        return Views.OrderDetail.of(orders.ownOrder(id, current.customer(auth)));
    }

    /** RF-033: reintentar un pago rechazado. */
    @PostMapping("/my/orders/{id}/payments")
    public Views.OrderDetail pay(@PathVariable Integer id, @Valid @RequestBody Requests.Pay body, Authentication auth) {
        return Views.OrderDetail.of(orders.retryPayment(id, current.customer(auth), body.paymentMethodId(),
                body.simulateRejection()));
    }
}
