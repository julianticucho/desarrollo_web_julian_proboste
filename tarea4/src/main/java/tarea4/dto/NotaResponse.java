package tarea4.dto;

public class NotaResponse {
    private boolean success;
    private String error;
    private String nuevaNota;

    public static NotaResponse ok(String nuevaNota) {
        NotaResponse r = new NotaResponse();
        r.success = true;
        r.nuevaNota = nuevaNota;
        return r;
    }

    public static NotaResponse error(String msg) {
        NotaResponse r = new NotaResponse();
        r.success = false;
        r.error = msg;
        return r;
    }

    public boolean isSuccess() { return success; }
    public void setSuccess(boolean success) { this.success = success; }
    public String getError() { return error; }
    public void setError(String error) { this.error = error; }
    public String getNuevaNota() { return nuevaNota; }
    public void setNuevaNota(String nuevaNota) { this.nuevaNota = nuevaNota; }
}
