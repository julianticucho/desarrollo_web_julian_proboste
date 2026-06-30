package tarea4.model;

import java.time.LocalDateTime;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

// Una entidad de JPA es una clase de java que se
// conecta directamente con la tabla de la base de datos
// llamada "comentario", cada vez que se crea un objeto
// de esta clase, este representa una fila de la tabla
@Entity
@Table(name = "comentario")
public class Comentario {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    // los atributos básicos para un comentario son su
    // nombre, su texto, y su fecha
    @Column(nullable = false, length = 80)
    private String nombre;
    @Column(nullable = false, length = 300)
    private String texto;
    @Column(nullable = false)
    private LocalDateTime fecha;

    // muchos comentarios pueden pertenecer a una sola actividad
    // fetch lazy significa que java no traera la info del miembro
    // de la db a menos que explicitamente se haga comentario.getActividad()
    // JoinColumn para indicar llave foranea
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "actividad_id")
    @JsonIgnore
    private Actividad actividad;

    // como las propiedades son privadas
    // definimos métodos púbicos (setters y getters)
    // para usarlos en otras partes de la aplicación
    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }
    public String getNombre() { return nombre; }
    public void setNombre(String nombre) { this.nombre = nombre; }
    public String getTexto() { return texto; }
    public void setTexto(String texto) { this.texto = texto; }
    public LocalDateTime getFecha() { return fecha; }
    public void setFecha(LocalDateTime fecha) { this.fecha = fecha; }
    public Actividad getActividad() { return actividad; }
    public void setActividad(Actividad actividad) { this.actividad = actividad; }
}
