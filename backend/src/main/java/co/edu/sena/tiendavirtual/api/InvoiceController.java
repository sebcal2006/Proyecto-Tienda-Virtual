package co.edu.sena.tiendavirtual.api;

import co.edu.sena.tiendavirtual.api.dto.Requests;
import co.edu.sena.tiendavirtual.api.dto.Views;
import co.edu.sena.tiendavirtual.service.CurrentUserService;
import co.edu.sena.tiendavirtual.service.InvoiceService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/** Encargado de facturación: generar (RF-041) y consultar (RF-042). El administrador solo consulta. */
@RestController
@RequestMapping("/api/invoices")
public class InvoiceController {

    private final InvoiceService invoices;
    private final CurrentUserService current;

    public InvoiceController(InvoiceService invoices, CurrentUserService current) {
        this.invoices = invoices;
        this.current = current;
    }

    @GetMapping
    public List<Views.InvoiceView> list() {
        return invoices.all().stream().map(Views.InvoiceView::of).toList();
    }

    /** Pedidos listos para facturar. */
    @GetMapping("/pending")
    public List<Views.OrderSummary> pending() {
        return invoices.pending().stream().map(Views.OrderSummary::of).toList();
    }

    @GetMapping("/{id}")
    public Views.InvoiceView get(@PathVariable Integer id) {
        return Views.InvoiceView.of(invoices.get(id));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Views.InvoiceView generate(@Valid @RequestBody Requests.GenerateInvoice body, Authentication auth) {
        return Views.InvoiceView.of(invoices.generate(body.orderId(), current.user(auth)));
    }
}
