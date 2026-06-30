package tarea4.model;

import java.time.LocalDateTime;
import java.util.List;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;

// Una entidad de JPA es una clase de java que se
// conecta directamente con la tabla de la base de datos
// llamada "miembro", cada vez que se crea un objeto
// de esta clase, este representa una fila de la tabla
@Entity
@Table(name = "miembro")
public class Miembro {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Integer id;

    // los atributos básicos de un miembro son su nombre,
    // el email, el teléfono y la fecha de registro
    @Column(nullable = false, length = 255)
    private String nombre;
    @Column(nullable = false, length = 80)
    private String email;
    @Column(nullable = false, length = 15)
    private String telefono;
    @Column(name = "fecha_registro", nullable = false)
    private LocalDateTime fechaRegistro;

    // una comuna puede tener muchos miembros
    // fetch lazy significa que java no traera la info del miembro
    // de la db a menos que explicitamente se haga miembro.getComuna()
    // JoinColumn para indicar llave foranea
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "comuna_id")
    private Comuna comuna;

    // un miembro puede tener muchas actividades. La relacion 
    // ya esta definida en la otra clase
    @OneToMany(mappedBy = "miembro")
    @JsonIgnore
    private List<Actividad> actividades;

    // como las propiedades son privadas
    // definimos métodos púbicos (setters y getters)
    // para usarlos en otras partes de la aplicación
    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }
    public String getNombre() { return nombre; }
    public void setNombre(String nombre) { this.nombre = nombre; }
    public String getEmail() { return email; }
    public void setEmail(String email) { this.email = email; }
    public String getTelefono() { return telefono; }
    public void setTelefono(String telefono) { this.telefono = telefono; }
    public LocalDateTime getFechaRegistro() { return fechaRegistro; }
    public void setFechaRegistro(LocalDateTime fechaRegistro) { this.fechaRegistro = fechaRegistro; }
    public Comuna getComuna() { return comuna; }
    public void setComuna(Comuna comuna) { this.comuna = comuna; }
    public List<Actividad> getActividades() { return actividades; }
    public void setActividades(List<Actividad> actividades) { this.actividades = actividades; }
}
