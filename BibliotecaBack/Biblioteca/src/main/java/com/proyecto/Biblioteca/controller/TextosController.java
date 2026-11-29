
package com.proyecto.Biblioteca.controller;

import java.util.List;
import java.util.Map;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RequestPart;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

import com.proyecto.Biblioteca.dto.request.TextoRequest;
import com.proyecto.Biblioteca.service.TextosService;

@RestController
@RequestMapping("/textos")
public class TextosController {

    @Autowired
    private TextosService textosService;

    
    @PostMapping(
            value = "/registrar",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public Integer registrarTexto(
            @RequestPart("texto") TextoRequest texto,
            @RequestPart(value = "archivo", required = false) MultipartFile archivo) {

        return textosService.registrarTexto(texto, archivo);
    }

    
    @GetMapping("/listar")
    public List<Map<String, Object>> listarTextos(
            @RequestParam(defaultValue = "") String filtro,
            @RequestParam(defaultValue = "activos") String modo,
            @RequestParam(required = false) Integer editorial,
            @RequestParam(required = false) Integer area,
            @RequestParam(required = false) Integer tipo) {

        return textosService.listarTextos(
                filtro,
                modo,
                editorial,
                area,
                tipo
        );
    }

    
    @GetMapping("/tipos")
    public List<Map<String, Object>> listarTipos() {

        return textosService.listarTipos();
    }

    
    @GetMapping("/{codt}")
    public Map<String, Object> buscarTexto(
            @PathVariable Integer codt) {

        return textosService.buscarTexto(codt);
    }

    
    @PutMapping(
            value = "/editar/{codt}",
            consumes = MediaType.MULTIPART_FORM_DATA_VALUE
    )
    public void editarTexto(
            @PathVariable Integer codt,
            @RequestPart("texto") TextoRequest texto,
            @RequestPart(value = "archivo", required = false) MultipartFile archivo) {

        textosService.editarTexto(codt, texto, archivo);
    }

    
    @PutMapping("/estado/{codt}/{estado}")
    public void cambiarEstado(
            @PathVariable Integer codt,
            @PathVariable Integer estado) {

        textosService.cambiarEstado(codt, estado);
    }
}
