package com.proyecto.Biblioteca.controller;

import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.nio.file.StandardCopyOption;
import java.util.List;
import java.util.Map;
import java.util.Optional;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.proyecto.Biblioteca.model.PersonasModel;
import com.proyecto.Biblioteca.model.UsuariosModel;
import com.proyecto.Biblioteca.repository.UsuariosRepo;
import com.proyecto.Biblioteca.repository.personasRepo;

@RestController
@CrossOrigin(origins = "http://localhost:4200")
public class FotosController {

    @Autowired
    private personasRepo personasRepo;

    @Autowired
    private UsuariosRepo usuariosRepo;

    @Value("${app.fotos.dir:uploads/fotos}")
    private String carpetaFotos;

    @GetMapping("/perfil")
    public ResponseEntity<Map<String, String>> miPerfil(Authentication auth) {

        Optional<UsuariosModel> usuario = usuariosRepo.findByLogin(auth.getName());
        if (usuario.isEmpty()) {
            return error(HttpStatus.NOT_FOUND, "Usuario no encontrado.");
        }

        Optional<PersonasModel> persona = personasRepo.findById(usuario.get().getCodper());
        if (persona.isEmpty()) {
            return error(HttpStatus.NOT_FOUND, "La persona del usuario no existe.");
        }

        String foto = persona.get().getFoto();
        return ResponseEntity.ok(Map.of("foto", foto == null ? "" : foto));
    }

    @PutMapping("/perfil/foto")
    public ResponseEntity<Map<String, String>> cambiarFoto(
            @RequestParam("foto") MultipartFile archivo,
            Authentication auth) throws IOException {

        Optional<UsuariosModel> usuario = usuariosRepo.findByLogin(auth.getName());
        if (usuario.isEmpty()) {
            return error(HttpStatus.NOT_FOUND, "Usuario no encontrado.");
        }

        Optional<PersonasModel> persona = personasRepo.findById(usuario.get().getCodper());
        if (persona.isEmpty()) {
            return error(HttpStatus.NOT_FOUND, "La persona del usuario no existe.");
        }

        return guardarFoto(persona.get(), archivo);
    }

    @PutMapping("/personas/{codper}/foto")
    public ResponseEntity<Map<String, String>> cambiarFotoPersona(
            @PathVariable int codper,
            @RequestParam("foto") MultipartFile archivo) throws IOException {

        Optional<PersonasModel> persona = personasRepo.findById(codper);
        if (persona.isEmpty()) {
            return error(HttpStatus.NOT_FOUND, "La persona no existe.");
        }

        return guardarFoto(persona.get(), archivo);
    }

    @GetMapping("/fotos/{nombre}")
    public ResponseEntity<Resource> verFoto(@PathVariable String nombre) throws IOException {

        Path carpeta = Paths.get(carpetaFotos).toAbsolutePath().normalize();
        Path ruta = carpeta.resolve(nombre).normalize();

        if (!ruta.startsWith(carpeta) || !Files.exists(ruta)) {
            return ResponseEntity.notFound().build();
        }

        String tipo = Files.probeContentType(ruta);
        MediaType media = tipo != null
                ? MediaType.parseMediaType(tipo) : MediaType.APPLICATION_OCTET_STREAM;

        return ResponseEntity.ok().contentType(media).body(new UrlResource(ruta.toUri()));
    }


    private ResponseEntity<Map<String, String>> guardarFoto(PersonasModel persona, MultipartFile archivo)
            throws IOException {

        if (archivo.isEmpty()) {
            return error(HttpStatus.BAD_REQUEST, "Seleccione una imagen.");
        }

        String tipo = archivo.getContentType();
        if (tipo == null || !tipo.startsWith("image/")) {
            return error(HttpStatus.BAD_REQUEST, "El archivo debe ser una imagen.");
        }

        String original = archivo.getOriginalFilename() == null
                ? "" : archivo.getOriginalFilename().toLowerCase();
        String ext = original.contains(".")
                ? original.substring(original.lastIndexOf('.') + 1) : "";

        if (!List.of("jpg", "jpeg", "png", "gif", "webp").contains(ext)) {
            return error(HttpStatus.BAD_REQUEST, "Formato no permitido (jpg, png, gif o webp).");
        }

        Path carpeta = Paths.get(carpetaFotos).toAbsolutePath().normalize();
        Files.createDirectories(carpeta);

        String nuevo = persona.getCodper() + "_" + System.currentTimeMillis() + "." + ext;
        Files.copy(archivo.getInputStream(), carpeta.resolve(nuevo), StandardCopyOption.REPLACE_EXISTING);

        String anterior = persona.getFoto();
        persona.setFoto(nuevo);
        personasRepo.save(persona);

        if (anterior != null && !anterior.isBlank()) {
            Path vieja = carpeta.resolve(anterior).normalize();
            if (vieja.startsWith(carpeta)) {
                Files.deleteIfExists(vieja);
            }
        }

        return ResponseEntity.ok(Map.of("foto", nuevo));
    }

    private ResponseEntity<Map<String, String>> error(HttpStatus estado, String mensaje) {
        return ResponseEntity.status(estado).body(Map.of("message", mensaje));
    }
}