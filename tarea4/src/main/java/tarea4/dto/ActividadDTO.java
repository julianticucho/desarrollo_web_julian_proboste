package tarea4.dto;

public class ActividadDTO {
    private Integer id;
    private String nombreActividad;
    private String descripcion;
    private String dia;
    private String tipo;
    private String nombreMiembro;
    private String comuna;
    private String nota;

    public Integer getId() { return id; }
    public void setId(Integer id) { this.id = id; }
    public String getNombreActividad() { return nombreActividad; }
    public void setNombreActividad(String nombreActividad) { this.nombreActividad = nombreActividad; }
    public String getDescripcion() { return descripcion; }
    public void setDescripcion(String descripcion) { this.descripcion = descripcion; }
    public String getDia() { return dia; }
    public void setDia(String dia) { this.dia = dia; }
    public String getTipo() { return tipo; }
    public void setTipo(String tipo) { this.tipo = tipo; }
    public String getNombreMiembro() { return nombreMiembro; }
    public void setNombreMiembro(String nombreMiembro) { this.nombreMiembro = nombreMiembro; }
    public String getComuna() { return comuna; }
    public void setComuna(String comuna) { this.comuna = comuna; }
    public String getNota() { return nota; }
    public void setNota(String nota) { this.nota = nota; }
}
