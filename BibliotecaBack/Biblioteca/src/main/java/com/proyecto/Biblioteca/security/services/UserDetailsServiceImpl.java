
package com.proyecto.Biblioteca.security.services;

import java.util.Collections;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import com.proyecto.Biblioteca.model.UsuariosModel;
import com.proyecto.Biblioteca.repository.UsuariosRepo;

@Service
public class UserDetailsServiceImpl implements UserDetailsService {

    @Autowired
    private UsuariosRepo usuarioRepo;

    @Override
    public UserDetails loadUserByUsername(String username)
            throws UsernameNotFoundException {

        System.out.println("================================");
        System.out.println("BUSCANDO USUARIO: " + username);

        UsuariosModel usuario = usuarioRepo.findByLogin(username)
                .orElseThrow(() ->
                        new UsernameNotFoundException(
                                "Usuario no encontrado con el username: " + username
                        )
                );

        System.out.println("USUARIO ENCONTRADO: " + usuario.getLogin());

        return new User(
                usuario.getLogin(),
                usuario.getPasswd(),
                Collections.emptyList()
        );
    }
}
