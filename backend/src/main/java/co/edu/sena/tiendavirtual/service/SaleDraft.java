package co.edu.sena.tiendavirtual.service;

import java.io.Serializable;
import java.util.LinkedHashMap;
import java.util.Map;

/**
 * Venta presencial o telefónica (RF-019 a RF-022): cliente y productos con su cantidad.
 * El frontend la arma mientras el vendedor atiende (RN-007) y la envía completa al confirmar.
 */
public class SaleDraft implements Serializable {

    private static final long serialVersionUID = 1L;

    private Integer customerId;
    private final Map<Integer, Integer> lines = new LinkedHashMap<>();

    public Integer getCustomerId() { return customerId; }
    public void setCustomerId(Integer customerId) { this.customerId = customerId; }
    public Map<Integer, Integer> getLines() { return lines; }

    public boolean isEmpty() {
        return lines.isEmpty();
    }
}
