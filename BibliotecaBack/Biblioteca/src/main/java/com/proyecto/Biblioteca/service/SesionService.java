package com.proyecto.Biblioteca.service;

import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import com.proyecto.Biblioteca.exception.DatosInvalidosException;

@Service
public class SesionService {

    private final JdbcTemplate jdbc;

    public SesionService(JdbcTemplate jdbc) {
        this.jdbc = jdbc;
    }

    
    public String resolverLogin(String enviado) {
        String login = enviado;

        if (login == null || login.isBlank()) {
            Authentication auth = SecurityContextHolder.getContext().getAuthentication();
            if (auth != null && auth.isAuthenticated() && !"anonymousUser".equals(auth.getName())) {
                login = auth.getName();
            }
        }

        if (login == null || login.isBlank()) {
            throw new DatosInvalidosException("No se pudo identificar al usuario conectado.");
        }

        Integer existe = jdbc.queryForObject(
                "SELECT COUNT(*) FROM usuarios WHERE login = ?", Integer.class, login);

        if (existe == null || existe == 0) {
            throw new DatosInvalidosException("No se pudo identificar al usuario conectado.");
        }
        return login;
    }
}