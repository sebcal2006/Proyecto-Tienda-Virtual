package co.edu.sena.tiendavirtual.api;

import co.edu.sena.tiendavirtual.api.dto.Views;
import co.edu.sena.tiendavirtual.entity.Product;
import co.edu.sena.tiendavirtual.repository.CategoryRepository;
import co.edu.sena.tiendavirtual.repository.ProductRepository;
import co.edu.sena.tiendavirtual.service.NotFoundException;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/** RF-008 (catálogo), RF-009 (búsqueda y filtro) y RF-010 (detalle). Público. */
@RestController
@RequestMapping("/api/catalog")
public class CatalogController {

    private final ProductRepository products;
    private final CategoryRepository categories;

    public CatalogController(ProductRepository products, CategoryRepository categories) {
        this.products = products;
        this.categories = categories;
    }

    @GetMapping("/products")
    public List<Views.ProductView> search(@RequestParam(required = false) String q,
                                         @RequestParam(required = false) Integer categoryId) {
        return products.search(Text.clean(q, 120), categoryId).stream().map(Views.ProductView::of).toList();
    }

    @GetMapping("/products/{id}")
    public Views.ProductView detail(@PathVariable Integer id) {
        return products.findById(id).filter(Product::isActive).map(Views.ProductView::of)
                .orElseThrow(() -> new NotFoundException("Producto no encontrado"));
    }

    @GetMapping("/categories")
    public List<Views.CategoryView> categories() {
        return categories.findAllByOrderByNameAsc().stream().map(Views.CategoryView::of).toList();
    }
}
