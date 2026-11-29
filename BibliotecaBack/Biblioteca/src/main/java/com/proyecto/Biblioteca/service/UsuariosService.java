package com.proyecto.Biblioteca.service;

import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.proyecto.Biblioteca.dto.request.AsignarUsuarioRequest;
import com.proyecto.Biblioteca.dto.request.CambiarPasswordRequest;
import com.proyecto.Biblioteca.dto.response.UsuarioPersonaResponse;
import com.proyecto.Biblioteca.exception.PersonaNotFoundException;
import com.proyecto.Biblioteca.exception.UsuarioAlreadyExistsException;
import com.proyecto.Biblioteca.exception.UsuarioNotFoundException;
import com.proyecto.Biblioteca.model.PersonasModel;
import com.proyecto.Biblioteca.model.UsuariosModel;
import com.proyecto.Biblioteca.repository.UsuariosRepo;
import com.proyecto.Biblioteca.repository.personasRepo;

@Service
public class UsuariosService {

    @Autowired
    private UsuariosRepo usuariosRepo;

    @Autowired
    private personasRepo personasRepo;

    @Autowired
    private PasswordEncoder passwordEncoder;

    public List<UsuariosModel> listarUsuarios() {
        return usuariosRepo.findAll();
    }

    public List<Integer> personasConUsuario() {
        return usuariosRepo.findAll().stream()
                .map(UsuariosModel::getCodper)
                .toList();
    }

    public UsuarioPersonaResponse usuarioDePersona(int codper) {
        Optional<UsuariosModel> u = usuariosRepo.findFirstByCodper(codper);

        UsuarioPersonaResponse r = new UsuarioPersonaResponse();
        r.setTiene(u.isPresent());
        r.setLogin(u.map(UsuariosModel::getLogin).orElse(""));

        return r;
    }

    @Transactional
    public Map<String, String> asignar(AsignarUsuarioRequest req) {
        if (req == null) {
            throw new IllegalArgumentException("No se recibieron datos para asignar el usuario.");
        }

        String login = req.getLogin() == null ? "" : req.getLogin().trim();
        String passwd = req.getPasswd() == null ? "" : req.getPasswd();

        if (login.isEmpty() || passwd.isEmpty()) {
            throw new IllegalArgumentException("Complete el nombre de usuario y el password.");
        }

        if (login.length() > 15) {
            throw new IllegalArgumentException("El nombre de usuario admite hasta 15 caracteres.");
        }

        PersonasModel persona = personasRepo.findById(req.getCodper())
                .orElseThrow(() -> new PersonaNotFoundException("La persona no existe."));

        if (persona.getEstado() != 1) {
            throw new IllegalArgumentException("La persona está anulada y no puede tener usuario.");
        }

        if (usuariosRepo.existsById(login)) {
            throw new UsuarioAlreadyExistsException("Ese nombre de usuario ya está en uso.");
        }

        if (usuariosRepo.findFirstByCodper(req.getCodper()).isPresent()) {
            throw new UsuarioAlreadyExistsException("La persona ya tiene un usuario asignado.");
        }

        String hash = passwordEncoder.encode(passwd);
        if (hash == null || hash.length() > 200) {
            throw new IllegalArgumentException("El password encriptado supera los 200 caracteres.");
        }

        UsuariosModel u = new UsuariosModel();
        u.setLogin(login);
        u.setPasswd(hash);
        u.setEstado(1);
        u.setCodper(req.getCodper());

        usuariosRepo.save(u);

        return Map.of("message", "Usuario asignado correctamente.");
    }

    @Transactional
    public Map<String, String> cambiarPassword(int codper, CambiarPasswordRequest req) {
        if (req == null || req.getPasswd() == null || req.getPasswd().isEmpty()) {
            throw new IllegalArgumentException("Ingrese el nuevo password.");
        }

        UsuariosModel u = usuariosRepo.findFirstByCodper(codper)
                .orElseThrow(() -> new UsuarioNotFoundException(
                        "La persona no tiene usuario asignado."));

        String hash = passwordEncoder.encode(req.getPasswd());
        if (hash == null || hash.length() > 200) {
            throw new IllegalArgumentException("El password encriptado supera los 200 caracteres.");
        }

        u.setPasswd(hash);
        usuariosRepo.save(u);

        return Map.of("message", "Password modificado correctamente.");
    }
}