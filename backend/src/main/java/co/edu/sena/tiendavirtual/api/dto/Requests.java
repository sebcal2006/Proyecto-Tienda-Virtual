package co.edu.sena.tiendavirtual.api.dto;

import jakarta.validation.Valid;
import jakarta.validation.constraints.*;

import java.math.BigDecimal;
import java.util.List;

/**
 * Datos que recibe la API. Las longitudes máximas coinciden con las columnas de la
 * base de datos (docker/init/01_tienda_virtual.sql); el frontend usa los mismos límites.
 */
public final class Requests {

    private Requests() {
    }

    public record Login(
            @NotBlank(message = "Ingrese el correo") @Email(message = "El correo no es válido")
            @Size(max = 120) String email,
            @NotBlank(message = "Ingrese la contraseña") @Size(max = 72) String password) {
    }

    /** RF-004. */
    public record Register(
            @NotBlank(message = "Ingrese el nombre") @Size(min = 3, max = 100, message = "El nombre debe tener entre 3 y 100 caracteres") String name,
            @NotBlank(message = "Ingrese el correo") @Email(message = "El correo no es válido")
            @Size(max = 120, message = "El correo admite máximo 120 caracteres") String email,
            @NotBlank(message = "Ingrese la contraseña")
            @Size(min = 8, max = 72, message = "La contraseña debe tener entre 8 y 72 caracteres") String password,
            @Pattern(regexp = "^$|^[0-9+ ]{7,20}$", message = "El teléfono debe tener entre 7 y 20 dígitos") String phone) {
    }

    public record CartLine(
            @NotNull(message = "Seleccione el producto") Integer productId,
            @NotNull @Min(value = 1, message = "La cantidad debe ser mayor que cero")
            @Max(value = 999, message = "La cantidad máxima por producto es 999") Integer quantity) {
    }

    public record Quantity(
            @NotNull @Min(value = 0, message = "La cantidad no puede ser negativa")
            @Max(value = 999, message = "La cantidad máxima por producto es 999") Integer quantity) {
    }

    /** RF-026, RF-027, RF-032. */
    public record Checkout(
            @NotBlank(message = "Ingrese la dirección") @Size(max = 200, message = "La dirección admite máximo 200 caracteres") String address,
            @NotBlank(message = "Ingrese la ciudad") @Size(max = 80, message = "La ciudad admite máximo 80 caracteres") String city,
            @Size(max = 200, message = "La referencia admite máximo 200 caracteres") String reference,
            @NotNull(message = "Seleccione un método de pago") Integer paymentMethodId,
            boolean simulateRejection) {
    }

    public record Pay(@NotNull(message = "Seleccione un método de pago") Integer paymentMethodId,
                      boolean simulateRejection) {
    }

    /** RF-015. */
    public record NewCustomer(
            @NotBlank(message = "Ingrese el documento")
            @Pattern(regexp = "^[0-9]{5,20}$", message = "El documento debe tener entre 5 y 20 dígitos") String document,
            @NotBlank(message = "Ingrese el nombre") @Size(min = 3, max = 100, message = "El nombre debe tener entre 3 y 100 caracteres") String name,
            @Pattern(regexp = "^$|^[0-9+ ]{7,20}$", message = "El teléfono debe tener entre 7 y 20 dígitos") String phone) {
    }

    /** RF-019 a RF-022: la venta llega completa al confirmarla. */
    public record Sale(
            @NotNull(message = "Seleccione o registre el cliente de la venta") Integer customerId,
            @NotEmpty(message = "Agregue al menos un producto a la venta") List<@Valid CartLine> lines) {
    }

    public record AssignCourier(@NotNull(message = "Seleccione un domiciliario") Integer courierId) {
    }

    public record Incident(
            @NotBlank(message = "Describa la incidencia") @Size(max = 300, message = "La incidencia admite máximo 300 caracteres") String incident) {
    }

    /** RF-011 / RF-012. */
    public record StockChange(
            @NotNull @Min(value = 1, message = "La cantidad debe ser mayor que cero")
            @Max(value = 100000, message = "La cantidad es demasiado grande") Integer quantity,
            @Size(max = 200, message = "La nota admite máximo 200 caracteres") String notes) {
    }

    public record GenerateInvoice(@NotNull(message = "Seleccione el pedido") Integer orderId) {
    }

    /** RF-002 / RF-003. La contraseña es obligatoria al crear y opcional al editar. */
    public record UserForm(
            @NotBlank(message = "Ingrese el nombre") @Size(min = 3, max = 100, message = "El nombre debe tener entre 3 y 100 caracteres") String name,
            @Email(message = "El correo no es válido") @Size(max = 120) String email,
            @Size(max = 72, message = "La contraseña admite máximo 72 caracteres") String password,
            @Pattern(regexp = "^$|^[0-9+ ]{7,20}$", message = "El teléfono debe tener entre 7 y 20 dígitos") String phone,
            boolean active,
            @NotEmpty(message = "Seleccione al menos un rol") List<Integer> roleIds) {
    }

    /** RF-005 / RF-006. */
    public record ProductForm(
            @Size(max = 30, message = "El código admite máximo 30 caracteres")
            @Pattern(regexp = "^$|^[A-Za-z0-9-]+$", message = "El código solo admite letras, números y guiones") String code,
            @NotBlank(message = "Ingrese el nombre") @Size(min = 3, max = 120, message = "El nombre debe tener entre 3 y 120 caracteres") String name,
            @Size(max = 500, message = "La descripción admite máximo 500 caracteres") String description,
            @NotNull(message = "Ingrese el precio") @DecimalMin(value = "0.01", message = "El precio debe ser mayor que cero")
            @Digits(integer = 10, fraction = 2, message = "El precio admite máximo 10 enteros y 2 decimales") BigDecimal price,
            @NotNull(message = "Seleccione una categoría") Integer categoryId) {
    }

    public record ActiveFlag(boolean active, boolean confirmed) {
    }
}
