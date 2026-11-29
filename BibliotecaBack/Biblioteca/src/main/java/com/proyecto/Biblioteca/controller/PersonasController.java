
package com.proyecto.Biblioteca.controller;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import com.proyecto.Biblioteca.dto.request.PersonaNuevaRequest;
import com.proyecto.Biblioteca.dto.response.PersonaDetalleResponse;
import com.proyecto.Biblioteca.model.PersonasModel;
import com.proyecto.Biblioteca.service.PersonasService;

@RestController
@CrossOrigin(origins = "http://localhost:4200")
public class PersonasController {

    @Autowired
    private PersonasService personasService;

    @GetMapping("/personas")
    public List<PersonasModel> listarPersonas() {
        return personasService.listarPersonas();
    }

    @GetMapping("/personas/{codper}/detalle")
    public PersonaDetalleResponse detalle(@PathVariable int codper) {
        return personasService.detalle(codper);
    }

    @PostMapping("/personas/nueva")
    public PersonasModel guardarPersona(@RequestBody PersonaNuevaRequest req) {
        return personasService.guardarPersona(req);
    }

    @PutMapping("/personas/{codper}")
    public PersonasModel modificar(
            @PathVariable int codper,
            @RequestBody PersonaNuevaRequest req) {
        return personasService.modificarPersona(codper, req);
    }

    @PutMapping("/personas/{codper}/estado/{estado}")
    public PersonasModel cambiarEstado(
            @PathVariable int codper,
            @PathVariable int estado) {
        return personasService.cambiarEstado(codper, estado);
    }
}
