
package com.proyecto.Biblioteca.controller;

import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.proyecto.Biblioteca.dto.request.LoginRequestDTO;
import com.proyecto.Biblioteca.dto.response.AuthResponseDTO;
import com.proyecto.Biblioteca.model.PersonasModel;
import com.proyecto.Biblioteca.model.UsuariosModel;
import com.proyecto.Biblioteca.repository.RolesRepo;
import com.proyecto.Biblioteca.repository.UsuariosRepo;
import com.proyecto.Biblioteca.repository.personasRepo;
import com.proyecto.Biblioteca.security.jwt.JwtUtils;

import jakarta.validation.Valid;

@RestController
@RequestMapping("/auth")
public class AuthController {

    @Autowired
    private RolesRepo rolesRepo;

    @Autowired
    private AuthenticationManager authenticationManager;

    @Autowired
    private UsuariosRepo usuariosRepo;

    @Autowired
    private JwtUtils jwtUtils;

    @Autowired
    private personasRepo personasRepo;

    @PostMapping("/login")
    public ResponseEntity<AuthResponseDTO> login(
            @Valid @RequestBody LoginRequestDTO loginDTO) {

        try {

            Authentication authentication =
                    authenticationManager.authenticate(
                            new UsernamePasswordAuthenticationToken(
                                    loginDTO.getUsername(),
                                    loginDTO.getPassword()
                            )
                    );

            String token =
                    jwtUtils.generateToken(authentication.getName());

            UsuariosModel usuario =
                    usuariosRepo.findByLogin(authentication.getName())
                            .orElseThrow(() ->
                                    new BadCredentialsException(
                                            "Usuario no encontrado."
                                    )
                            );

            List<String> roles =
                    rolesRepo.findNombresByLogin(usuario.getLogin());

            String nombreCompleto =
                    usuario.getLogin().toUpperCase();

            if (usuario.getCodper() != null) {

                PersonasModel persona =
                        personasRepo.findById(usuario.getCodper())
                                .orElse(null);

                if (persona != null) {
                    nombreCompleto = (
                            persona.getNombre() + " "
                            + persona.getAp() + " "
                            + (persona.getAm() == null
                                    ? ""
                                    : persona.getAm())
                    ).trim();
                }
            }

            String fecha =
                    LocalDate.now().format(
                            DateTimeFormatter.ofPattern("dd/MM/yyyy")
                    );

            AuthResponseDTO response =
                    AuthResponseDTO.builder()
                            .username(usuario.getLogin())
                            .message("Inicio de sesión exitoso.")
                            .token(token)
                            .status(true)
                            .usuario(usuario.getLogin().toUpperCase())
                            .fecha(fecha)
                            .roles(roles)
                            .nombreCompleto(nombreCompleto)
                            .build();

            return ResponseEntity.ok(response);

        } catch (BadCredentialsException e) {

            AuthResponseDTO response =
                    AuthResponseDTO.builder()
                            .message("Usuario o contraseña incorrectos.")
                            .status(false)
                            .build();

            return ResponseEntity
                    .status(HttpStatus.UNAUTHORIZED)
                    .body(response);
        }
    }
}
