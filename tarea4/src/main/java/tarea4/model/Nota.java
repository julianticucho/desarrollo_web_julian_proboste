package tarea4.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

// Una entidad de JPA es una clase de java que se
// conecta directamente con la tabla de la base de datos
// llamada "nota", cada vez que se crea un objeto
// de esta clase, este representa una fila de la tabla
@Entity
@Table(name = "nota")
public class Nota {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    // una actividad puede tener muchas notas
    // fetch lazy significa que java no traera la info del miembro
    // de la db a menos que explicitamente se haga nota.getActividad()
    // JoinColumn para indicar llave foranea
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "actividad_id")
    @JsonIgnore
    private Actividad actividad;

    // el único atributo básico de una nota es su valor entero
    @Column(nullable = false)
    private Integer nota;

    // como las propiedades son privadas
    // definimos métodos púbicos (setters y getters)
    // para usarlos en otras partes de la aplicación
    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }
    public Actividad getActividad() { return actividad; }
    public void setActividad(Actividad actividad) { this.actividad = actividad; }
    public Integer getNota() { return nota; }
    public void setNota(Integer nota) { this.nota = nota; }
}
