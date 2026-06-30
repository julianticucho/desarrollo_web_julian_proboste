package tarea4.dto;

// cuando el usuario envia la nota, el frontend manda un JSON
// muy pequeño en el cuerpo de la peticion, el controlador 
// puede hacer request.getNota() 
public class NotaRequest {
    private Integer nota;

    public Integer getNota() { return nota; }
    public void setNota(Integer nota) { this.nota = nota; }
}
