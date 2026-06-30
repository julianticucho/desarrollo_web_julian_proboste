package tarea4.controller;

import org.springframework.stereotype.Controller;
import org.springframework.web.bind.annotation.GetMapping;

// el HomeController define un controlador MVC tradicional
// este controlador se encarga de renderizar y mostrar las 
// páginas HTML de la aplicacion
@Controller
public class HomeController {

    // endpoint GET para mostrar la página principal
    @GetMapping("/")
    public String index() {
        return "index";
    }
}
