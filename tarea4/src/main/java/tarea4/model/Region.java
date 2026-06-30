package tarea4.model;

import java.util.List;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

// Una entidad de JPA es una clase de java que se
// conecta directamente con la tabla de la base de datos
// llamada "region", cada vez que se crea un objeto
// de esta clase, este representa una fila de la tabla
@Entity
@Table(name = "region")
public class Region {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    // el único atributo básico de una region es su nombre
    @Column(nullable = false, length = 200)
    private String nombre;

    // una región puede tener muchas comunas. La relacion 
    // ya esta definida en la otra clase
    @OneToMany(mappedBy = "region")
    @JsonIgnore
    private List<Comuna> comunas;

    // como las propiedades son privadas
    // definimos métodos púbicos (setters y getters)
    // para usarlos en otras partes de la aplicación
    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }
    public String getNombre() { return nombre; }
    public void setNombre(String nombre) { this.nombre = nombre; }
    public List<Comuna> getComunas() { return comunas; }
    public void setComunas(List<Comuna> comunas) { this.comunas = comunas; }
}
