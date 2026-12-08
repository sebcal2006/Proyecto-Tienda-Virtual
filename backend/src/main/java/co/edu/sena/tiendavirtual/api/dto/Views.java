package co.edu.sena.tiendavirtual.api.dto;

import co.edu.sena.tiendavirtual.entity.*;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.Comparator;
import java.util.List;

/**
 * Respuestas JSON de la API. Las entidades nunca se envían directamente: así no se
 * exponen datos internos (por ejemplo el hash de la contraseña) ni se crean ciclos
 * entre relaciones.
 */
public final class Views {

    private Views() {
    }

    // ------------------------------------------------------------------ catálogos simples

    public record Option(String value, String label) {
    }

    public record CategoryView(Integer id, String name) {
        public static CategoryView of(Category c) {
            return new CategoryView(c.getId(), c.getName());
        }
    }

    public record RoleView(Integer id, String name, String label, String description) {
        public static RoleView of(Role r) {
            return new RoleView(r.getId(), r.getName(), r.getLabel(), r.getDescription());
        }
    }

    public record PaymentMethodView(Integer id, String name) {
        public static PaymentMethodView of(PaymentMethod m) {
            return new PaymentMethodView(m.getId(), m.getName());
        }
    }

    public record PersonRef(Integer id, String name) {
        public static PersonRef of(User u) {
            return u == null ? null : new PersonRef(u.getId(), u.getName());
        }
    }

    // ------------------------------------------------------------------ usuarios

    public record UserView(Integer id, String name, String email, String phone, boolean active,
                           List<RoleView> roles) {
        public static UserView of(User u) {
            return new UserView(u.getId(), u.getName(), u.getEmail(), u.getPhone(), u.isActive(),
                    u.getRoles().stream().sorted(Comparator.comparing(Role::getId)).map(RoleView::of).toList());
        }
    }

    public record SessionView(String token, long expiresInMinutes, UserView user) {
    }

    public record CustomerView(Integer id, String document, String name, String phone, String email) {
        public static CustomerView of(Customer c) {
            return new CustomerView(c.getId(), c.getDocument(), c.getName(), c.getPhone(), c.getEmail());
        }
    }

    // ------------------------------------------------------------------ productos

    public record ProductView(Integer id, String code, String name, String description, BigDecimal price,
                              int stock, boolean active, boolean available, boolean lowStock,
                              CategoryView category) {
        public static ProductView of(Product p) {
            return new ProductView(p.getId(), p.getCode(), p.getName(), p.getDescription(), p.getPrice(),
                    p.getStock(), p.isActive(), p.isAvailable(), p.isLowStock(), CategoryView.of(p.getCategory()));
        }
    }

    public record MovementView(Integer id, String type, int quantity, String notes, LocalDateTime createdAt,
                               PersonRef user, Integer productId, String productName, String orderCode) {
        public static MovementView of(InventoryMovement m) {
            return new MovementView(m.getId(), m.getType().name(), m.getQuantity(), m.getNotes(), m.getCreatedAt(),
                    PersonRef.of(m.getUser()), m.getProduct().getId(), m.getProduct().getName(),
                    m.getOrder() == null ? null : m.getOrder().getCode());
        }
    }

    public record ProductStockView(ProductView product, List<MovementView> movements) {
    }

    // ------------------------------------------------------------------ carrito

    public record CartItemView(ProductView product, int quantity, BigDecimal subtotal) {
        public static CartItemView of(CartItem i) {
            return new CartItemView(ProductView.of(i.getProduct()), i.getQuantity(), i.getSubtotal());
        }
    }

    public record CartView(List<CartItemView> items, int units, BigDecimal total) {
        public static CartView of(Cart c) {
            return new CartView(c.getItems().stream().map(CartItemView::of).toList(), c.getUnits(), c.getTotal());
        }
    }

    // ------------------------------------------------------------------ pedidos

    public record StatusView(String value, String label) {
        public static StatusView of(OrderStatus s) {
            return s == null ? null : new StatusView(s.name(), s.getLabel());
        }
    }

    public record OrderItemView(Integer productId, String code, String name, int quantity, BigDecimal unitPrice,
                                BigDecimal subtotal) {
        public static OrderItemView of(OrderItem i) {
            return new OrderItemView(i.getProduct().getId(), i.getProduct().getCode(), i.getProduct().getName(),
                    i.getQuantity(), i.getUnitPrice(), i.getSubtotal());
        }
    }

    public record HistoryView(StatusView status, LocalDateTime changedAt, PersonRef changedBy) {
        public static HistoryView of(OrderStatusHistory h) {
            return new HistoryView(StatusView.of(h.getStatus()), h.getChangedAt(), PersonRef.of(h.getChangedBy()));
        }
    }

    public record PaymentView(Integer id, String status, String statusLabel, String method, LocalDateTime createdAt) {
        public static PaymentView of(Payment p) {
            return new PaymentView(p.getId(), p.getStatus().name(), p.getStatus().getLabel(), p.getMethod().getName(),
                    p.getCreatedAt());
        }
    }

    public record AddressView(String address, String city, String reference) {
        public static AddressView of(DeliveryAddress a) {
            return a == null ? null : new AddressView(a.getAddress(), a.getCity(), a.getReference());
        }
    }

    public record DeliveryView(Integer id, String status, String statusLabel, PersonRef courier, String incident,
                               LocalDateTime assignedAt, LocalDateTime deliveredAt) {
        public static DeliveryView of(Delivery d) {
            return d == null ? null : new DeliveryView(d.getId(), d.getStatus().name(), d.getStatus().getLabel(),
                    PersonRef.of(d.getCourier()), d.getIncident(), d.getAssignedAt(), d.getDeliveredAt());
        }
    }

    public record InvoiceRef(Integer id, String number, BigDecimal total) {
        public static InvoiceRef of(Invoice i) {
            return i == null ? null : new InvoiceRef(i.getId(), i.getNumber(), i.getTotal());
        }
    }

    /** Fila del listado de pedidos. */
    public record OrderSummary(Integer id, String code, LocalDateTime createdAt, String customerName, String channel,
                               String channelLabel, StatusView status, boolean paid, boolean awaitingPayment,
                               int units, BigDecimal total) {
        public static OrderSummary of(Order o) {
            return new OrderSummary(o.getId(), o.getCode(), o.getCreatedAt(), o.getCustomer().getName(),
                    o.getChannel().name(), o.getChannel().getLabel(), StatusView.of(o.getStatus()), o.isPaid(),
                    o.isAwaitingPayment(), o.getUnits(), o.getTotal());
        }
    }

    /** Detalle completo del pedido. nextStatus y cancellable indican qué acciones permite (RN-003, RN-004). */
    public record OrderDetail(Integer id, String code, LocalDateTime createdAt, CustomerView customer,
                              PersonRef seller, String channel, String channelLabel, StatusView status,
                              StatusView nextStatus, boolean cancellable, boolean paid, boolean awaitingPayment,
                              BigDecimal total, List<OrderItemView> items, List<HistoryView> history,
                              List<PaymentView> payments, AddressView deliveryAddress, DeliveryView delivery,
                              InvoiceRef invoice) {
        public static OrderDetail of(Order o) {
            return new OrderDetail(o.getId(), o.getCode(), o.getCreatedAt(), CustomerView.of(o.getCustomer()),
                    PersonRef.of(o.getSeller()), o.getChannel().name(), o.getChannel().getLabel(),
                    StatusView.of(o.getStatus()), StatusView.of(o.getStatus().next()), o.getStatus().canBeCancelled(),
                    o.isPaid(), o.isAwaitingPayment(), o.getTotal(),
                    o.getItems().stream().map(OrderItemView::of).toList(),
                    o.getHistory().stream().map(HistoryView::of).toList(),
                    o.getPayments().stream().map(PaymentView::of).toList(),
                    AddressView.of(o.getDeliveryAddress()), DeliveryView.of(o.getDelivery()),
                    InvoiceRef.of(o.getInvoice()));
        }
    }

    /** Entrega asignada a un domiciliario (RF-036). */
    public record CourierDelivery(Integer id, String status, String statusLabel, String incident,
                                  LocalDateTime assignedAt, LocalDateTime deliveredAt, String orderCode,
                                  String customerName, String customerPhone, AddressView address, int units,
                                  BigDecimal total) {
        public static CourierDelivery of(Delivery d) {
            Order o = d.getOrder();
            return new CourierDelivery(d.getId(), d.getStatus().name(), d.getStatus().getLabel(), d.getIncident(),
                    d.getAssignedAt(), d.getDeliveredAt(), o.getCode(), o.getCustomer().getName(),
                    o.getCustomer().getPhone(), AddressView.of(o.getDeliveryAddress()), o.getUnits(), o.getTotal());
        }
    }

    // ------------------------------------------------------------------ facturas

    public record InvoiceView(Integer id, String number, LocalDateTime issuedAt, PersonRef issuedBy,
                              String orderCode, String channelLabel, CustomerView customer,
                              List<OrderItemView> items, BigDecimal subtotal, BigDecimal tax, BigDecimal total) {
        public static InvoiceView of(Invoice i) {
            Order o = i.getOrder();
            return new InvoiceView(i.getId(), i.getNumber(), i.getIssuedAt(), PersonRef.of(i.getIssuedBy()),
                    o.getCode(), o.getChannel().getLabel(), CustomerView.of(o.getCustomer()),
                    o.getItems().stream().map(OrderItemView::of).toList(), i.getSubtotal(), i.getTax(), i.getTotal());
        }
    }

    // ------------------------------------------------------------------ panel del administrador

    public record Dashboard(BigDecimal sales, long orderCount, long pending, long preparing, long onTheWay,
                            long userCount, long invoiceCount, List<ProductView> lowStock,
                            List<OrderSummary> latestOrders) {
    }
}
