package tarea4.model;

import java.util.List;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

// Una entidad de JPA es una clase de java que se
// conecta directamente con la tabla de la base de datos
// llamada "actividad", cada vez que se crea un objeto
// de esta clase, este representa una fila de la tabla
@Entity
@Table(name = "actividad")
public class Actividad {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    // muchas actividades pueden pertenecer a un solo miembro
    // fetch lazy significa que java no traera la info del miembro
    // de la db a menos que explicitamente se haga actividad.getMiembro()
    // JoinColumn para indicar llave foranea
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "miembro_id")
    private Miembro miembro;

    // los atributos básicos de una actividad son el dia, hora de inicio, 
    // duración, tipo, nombre y descripción
    @Column(nullable = false)
    private String dia;
    @Column(name = "hora_inicio", nullable = false, length = 5)
    private String horaInicio;
    @Column(nullable = false, length = 5)
    private String duracion;
    @Column(nullable = false)
    private String tipo;
    @Column(nullable = false, length = 45)
    private String nombre;
    @Column(columnDefinition = "TEXT(500)")
    private String descripcion;

    // una actividad puede tener muchas fotos, muchos
    // comentarios y muchas notas. La relacion ya esta
    // definida en la otra clase
    @OneToMany(mappedBy = "actividad")
    @JsonIgnore
    private List<Foto> fotos;
    @OneToMany(mappedBy = "actividad")
    @JsonIgnore
    private List<Comentario> comentarios;
    @OneToMany(mappedBy = "actividad")
    @JsonIgnore
    private List<Nota> notas;

    // como las propiedades son privadas
    // definimos métodos púbicos (setters y getters)
    // para usarlos en otras partes de la aplicación
    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }
    public Miembro getMiembro() { return miembro; }
    public void setMiembro(Miembro miembro) { this.miembro = miembro; }
    public String getDia() { return dia; }
    public void setDia(String dia) { this.dia = dia; }
    public String getHoraInicio() { return horaInicio; }
    public void setHoraInicio(String horaInicio) { this.horaInicio = horaInicio; }
    public String getDuracion() { return duracion; }
    public void setDuracion(String duracion) { this.duracion = duracion; }
    public String getTipo() { return tipo; }
    public void setTipo(String tipo) { this.tipo = tipo; }
    public String getNombre() { return nombre; }
    public void setNombre(String nombre) { this.nombre = nombre; }
    public String getDescripcion() { return descripcion; }
    public void setDescripcion(String descripcion) { this.descripcion = descripcion; }
    public List<Foto> getFotos() { return fotos; }
    public void setFotos(List<Foto> fotos) { this.fotos = fotos; }
    public List<Comentario> getComentarios() { return comentarios; }
    public void setComentarios(List<Comentario> comentarios) { this.comentarios = comentarios; }
    public List<Nota> getNotas() { return notas; }
    public void setNotas(List<Nota> notas) { this.notas = notas; }
}
