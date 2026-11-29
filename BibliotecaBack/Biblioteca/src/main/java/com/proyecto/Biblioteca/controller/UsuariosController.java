package com.proyecto.Biblioteca.controller;

import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import com.proyecto.Biblioteca.dto.request.AsignarUsuarioRequest;
import com.proyecto.Biblioteca.dto.request.CambiarPasswordRequest;
import com.proyecto.Biblioteca.dto.response.UsuarioPersonaResponse;
import com.proyecto.Biblioteca.model.UsuariosModel;
import com.proyecto.Biblioteca.service.UsuariosService;

@RestController
@CrossOrigin(origins = "http://localhost:4200")
public class UsuariosController {

    @Autowired
    private UsuariosService usuariosService;

    @GetMapping("/usuarios")
    public List<UsuariosModel> listarUsuarios() {
        return usuariosService.listarUsuarios();
    }

    @GetMapping("/usuarios/personas-con-usuario")
    public List<Integer> personasConUsuario() {
        return usuariosService.personasConUsuario();
    }

    @GetMapping("/usuarios/persona/{codper}")
    public UsuarioPersonaResponse usuarioDePersona(@PathVariable int codper) {
        return usuariosService.usuarioDePersona(codper);
    }

    @PostMapping("/usuarios/asignar")
    public ResponseEntity<?> asignar(
            @RequestBody AsignarUsuarioRequest req) {
        return ResponseEntity.ok(usuariosService.asignar(req));
    }

    @PutMapping("/usuarios/persona/{codper}/password")
    public ResponseEntity<?> cambiarPassword(
            @PathVariable int codper,
            @RequestBody CambiarPasswordRequest req) {
        return ResponseEntity.ok(usuariosService.cambiarPassword(codper, req));
    }
}