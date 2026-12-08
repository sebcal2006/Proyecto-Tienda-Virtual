package co.edu.sena.tiendavirtual.api;

import co.edu.sena.tiendavirtual.api.dto.Requests;
import co.edu.sena.tiendavirtual.api.dto.Views;
import co.edu.sena.tiendavirtual.entity.Product;
import co.edu.sena.tiendavirtual.repository.ProductRepository;
import co.edu.sena.tiendavirtual.service.CurrentUserService;
import co.edu.sena.tiendavirtual.service.InventoryService;
import co.edu.sena.tiendavirtual.service.NotFoundException;
import jakarta.validation.Valid;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/** Encargado de inventario: consulta (RF-013), entradas (RF-011), salidas (RF-012) e historial (RF-014). */
@RestController
@RequestMapping("/api/inventory")
public class InventoryController {

    private final InventoryService inventory;
    private final ProductRepository products;
    private final CurrentUserService current;

    public InventoryController(InventoryService inventory, ProductRepository products, CurrentUserService current) {
        this.inventory = inventory;
        this.products = products;
        this.current = current;
    }

    @GetMapping("/products")
    public List<Views.ProductView> list(@RequestParam(required = false) String q,
                                        @RequestParam(defaultValue = "false") boolean lowStock) {
        return products.searchAll(Text.clean(q, 120)).stream()
                .filter(p -> !lowStock || p.getStock() <= 10)
                .map(Views.ProductView::of).toList();
    }

    @GetMapping("/products/{id}")
    public Views.ProductStockView product(@PathVariable Integer id) {
        Product p = products.findById(id).orElseThrow(() -> new NotFoundException("Producto no encontrado"));
        return new Views.ProductStockView(Views.ProductView.of(p),
                inventory.history(p).stream().map(Views.MovementView::of).toList());
    }

    @GetMapping("/movements")
    public List<Views.MovementView> latest() {
        return inventory.latest().stream().map(Views.MovementView::of).toList();
    }

    @PostMapping("/products/{id}/entries")
    public Views.ProductStockView entry(@PathVariable Integer id, @Valid @RequestBody Requests.StockChange body,
                                        Authentication auth) {
        inventory.registerEntry(id, body.quantity(), body.notes(), current.user(auth));
        return product(id);
    }

    @PostMapping("/products/{id}/exits")
    public Views.ProductStockView exit(@PathVariable Integer id, @Valid @RequestBody Requests.StockChange body,
                                       Authentication auth) {
        inventory.registerExit(id, body.quantity(), body.notes(), current.user(auth));
        return product(id);
    }
}
