
package com.proyecto.Biblioteca;

import org.springframework.boot.CommandLineRunner;
import org.springframework.stereotype.Component;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.crypto.password.PasswordEncoder;

import com.proyecto.Biblioteca.model.UsuariosModel;
import com.proyecto.Biblioteca.repository.UsuariosRepo;

@Component
public class ActualizarPasswordJuan implements CommandLineRunner {

    @Autowired
    private UsuariosRepo usuariosRepo;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {

        UsuariosModel usuario = usuariosRepo.findById("juan").orElse(null);

        if (usuario != null) {
            usuario.setPasswd(passwordEncoder.encode("12345"));
            usuariosRepo.save(usuario);

            System.out.println("Contraseña de juan actualizada con BCrypt.");
        } else {
            System.out.println("No se encontró el usuario juan.");
        }
    }
}
