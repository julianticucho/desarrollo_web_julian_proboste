package tarea4.dto;

// clase diseñada para estandarizar lo que servidor responde
// al cliente frente a una NotaRequest, contiene los atributos
// sucess para avisar si la operacion fue exitosa, error que 
// contiene un texto que explica si falló, y nuevaNota que
// guarda el nuevo promedio de notas de la actividad
public class NotaResponse {
    private boolean success;
    private String error;
    private String nuevaNota;

    // método para crear una respuesta exitosa
    public static NotaResponse ok(String nuevaNota) {
        NotaResponse r = new NotaResponse();
        r.success = true;
        r.nuevaNota = nuevaNota;
        return r;
    }

    // método para crear una respuesta de error
    public static NotaResponse error(String msg) {
        NotaResponse r = new NotaResponse();
        r.success = false;
        r.error = msg;
        return r;
    }

    // getters y setters
    public boolean isSuccess() { return success; }
    public void setSuccess(boolean success) { this.success = success; }
    public String getError() { return error; }
    public void setError(String error) { this.error = error; }
    public String getNuevaNota() { return nuevaNota; }
    public void setNuevaNota(String nuevaNota) { this.nuevaNota = nuevaNota; }
}
