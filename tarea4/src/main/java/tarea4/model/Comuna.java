package tarea4.model;

import java.util.List;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

// Una entidad de JPA es una clase de java que se
// conecta directamente con la tabla de la base de datos
// llamada "comuna", cada vez que se crea un objeto
// de esta clase, este representa una fila de la tabla
@Entity
@Table(name = "comuna")
public class Comuna {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    // el único atributo básico de una comuna es su nombre
    @Column(nullable = false, length = 200)
    private String nombre;

    // una region puede tener varias comunas
    // fetch lazy significa que java no traera la info del miembro
    // de la db a menos que explicitamente se haga comentario.getRegion()
    // JoinColumn para indicar llave foranea
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "region_id")
    private Region region;

    // una comuna puede tener varios miembros, la relacion
    // ya esta definida en la otra clase
    @OneToMany(mappedBy = "comuna")
    @JsonIgnore
    private List<Miembro> miembros;

    // como las propiedades son privadas
    // definimos métodos púbicos (setters y getters)
    // para usarlos en otras partes de la aplicación
    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }
    public String getNombre() { return nombre; }
    public void setNombre(String nombre) { this.nombre = nombre; }
    public Region getRegion() { return region; }
    public void setRegion(Region region) { this.region = region; }
    public List<Miembro> getMiembros() { return miembros; }
    public void setMiembros(List<Miembro> miembros) { this.miembros = miembros; }
}
