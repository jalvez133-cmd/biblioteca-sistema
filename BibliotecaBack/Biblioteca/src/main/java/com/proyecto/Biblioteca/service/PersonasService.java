
package com.proyecto.Biblioteca.service;

import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import com.proyecto.Biblioteca.dto.request.PersonaNuevaRequest;
import com.proyecto.Biblioteca.dto.response.PersonaDetalleResponse;
import com.proyecto.Biblioteca.exception.PersonaAlreadyExistsException;
import com.proyecto.Biblioteca.exception.PersonaNotFoundException;
import com.proyecto.Biblioteca.model.DatosModel;
import com.proyecto.Biblioteca.model.PersonasModel;
import com.proyecto.Biblioteca.model.TelefonosModel;
import com.proyecto.Biblioteca.repository.DatosRepo;
import com.proyecto.Biblioteca.repository.TelefonosRepo;
import com.proyecto.Biblioteca.repository.personasRepo;

@Service
public class PersonasService {

    @Autowired
    private personasRepo personasRepo;

    @Autowired
    private DatosRepo datosRepo;

    @Autowired
    private TelefonosRepo telefonosRepo;

    public List<PersonasModel> listarPersonas() {
        return personasRepo.findAll();
    }

    public PersonaDetalleResponse detalle(int codper) {

        PersonasModel p = personasRepo.findById(codper)
                .orElseThrow(() -> new PersonaNotFoundException(
                        "No existe la persona con código: " + codper));

        PersonaDetalleResponse r = new PersonaDetalleResponse();

        r.setCodper(p.getCodper());
        r.setNombre(p.getNombre());
        r.setAp(p.getAp());
        r.setAm(p.getAm());
        r.setGenero(p.getGenero());
        r.setTipoper(p.getTipoper());
        r.setFoto(p.getFoto());

        r.setCedula(datosRepo.findById(codper)
                .map(DatosModel::getCi)
                .orElse(""));

        List<String> nums = new ArrayList<>();

        for (TelefonosModel t : telefonosRepo.findByCodper(codper)) {
            nums.add(t.getNumero());
        }

        r.setTelefonos(nums);

        return r;
    }

    @Transactional
    public PersonasModel guardarPersona(PersonaNuevaRequest req) {

        validarDatos(req);

        String ci = req.getCedula().trim();

        if (datosRepo.existsByCi(ci)) {
            throw new PersonaAlreadyExistsException(
                    "La cédula ya se encuentra registrada.");
        }

        PersonasModel p = new PersonasModel();

        p.setNombre(req.getNombre().trim());
        p.setAp(limpiar(req.getAp()));
        p.setAm(limpiar(req.getAm()));
        p.setGenero(req.getGenero().trim());
        p.setTipoper(req.getTipoper().trim());
        p.setFoto(limpiar(req.getFoto()));
        p.setEstado(1);

        p = personasRepo.save(p);

        DatosModel d = new DatosModel();
        d.setCodper(p.getCodper());
        d.setCi(ci);

        datosRepo.save(d);

        guardarTelefonos(p.getCodper(), req.getTelefonos());

        return p;
    }

    @Transactional
    public PersonasModel modificarPersona(int codper, PersonaNuevaRequest req) {

        validarDatos(req);

        PersonasModel p = personasRepo.findById(codper)
                .orElseThrow(() -> new PersonaNotFoundException(
                        "No existe la persona con código: " + codper));

        String ci = req.getCedula().trim();

        if (datosRepo.existsByCiAndCodperNot(ci, codper)) {
            throw new PersonaAlreadyExistsException(
                    "La cédula ya está registrada por otra persona.");
        }

        p.setNombre(req.getNombre().trim());
        p.setAp(limpiar(req.getAp()));
        p.setAm(limpiar(req.getAm()));
        p.setGenero(req.getGenero().trim());
        p.setTipoper(req.getTipoper().trim());
        p.setFoto(limpiar(req.getFoto()));

        p = personasRepo.save(p);

        DatosModel d = datosRepo.findById(codper).orElse(new DatosModel());
        d.setCodper(codper);
        d.setCi(ci);

        datosRepo.save(d);

        telefonosRepo.deleteByCodper(codper);
        guardarTelefonos(codper, req.getTelefonos());

        return p;
    }

    @Transactional
    public PersonasModel cambiarEstado(int codper, int estado) {

        if (estado != 0 && estado != 1) {
            throw new IllegalArgumentException(
                    "El estado solamente puede ser 0 (Baja) o 1 (Activo).");
        }

        PersonasModel p = personasRepo.findById(codper)
                .orElseThrow(() -> new PersonaNotFoundException(
                        "No existe la persona con código: " + codper));

        p.setEstado(estado);

        return personasRepo.save(p);
    }

    private void validarDatos(PersonaNuevaRequest req) {

        if (req == null) {
            throw new IllegalArgumentException("No se recibieron datos de la persona.");
        }

        if (req.getNombre() == null || req.getNombre().isBlank()) {
            throw new IllegalArgumentException("El nombre es obligatorio.");
        }

        if (req.getNombre().trim().length() > 60) {
            throw new IllegalArgumentException("El nombre no puede superar 60 caracteres.");
        }

        if (req.getAp() != null && req.getAp().trim().length() > 40) {
            throw new IllegalArgumentException("El apellido paterno no puede superar 40 caracteres.");
        }

        if (req.getAm() != null && req.getAm().trim().length() > 40) {
            throw new IllegalArgumentException("El apellido materno no puede superar 40 caracteres.");
        }

        if (req.getCedula() == null || req.getCedula().isBlank()) {
            throw new IllegalArgumentException("La cédula es obligatoria.");
        }

        String ci = req.getCedula().trim();

        if (!ci.matches("[0-9]+")) {
            throw new IllegalArgumentException("La cédula debe contener solamente números enteros.");
        }

        try {
            Integer.parseInt(ci);
        } catch (NumberFormatException ex) {
            throw new IllegalArgumentException("La cédula supera el valor permitido para un número entero.");
        }

        if (req.getGenero() == null ||
                !(req.getGenero().trim().equals("F") || req.getGenero().trim().equals("M"))) {
            throw new IllegalArgumentException("El género debe ser F (Femenino) o M (Masculino).");
        }

        if (req.getTipoper() == null ||
                !(req.getTipoper().trim().equals("A") || req.getTipoper().trim().equals("P"))) {
            throw new IllegalArgumentException("El tipo debe ser A (Administrativo) o P (Público).");
        }

        if (req.getFoto() != null && req.getFoto().trim().length() > 40) {
            throw new IllegalArgumentException("El nombre de la fotografía no puede superar 40 caracteres.");
        }

        validarTelefonos(req.getTelefonos());
    }

    private void validarTelefonos(List<String> telefonos) {

        if (telefonos == null) {
            return;
        }

        Set<String> numeros = new HashSet<>();

        for (String numero : telefonos) {

            if (numero == null || numero.isBlank()) {
                throw new IllegalArgumentException(
                        "No se permiten líneas vacías en la lista de teléfonos.");
            }

            String num = numero.trim();

            if (num.length() > 20) {
                throw new IllegalArgumentException(
                        "Cada teléfono puede tener como máximo 20 caracteres.");
            }

            if (!numeros.add(num)) {
                throw new IllegalArgumentException(
                        "No se permiten teléfonos duplicados: " + num);
            }
        }
    }

    private void guardarTelefonos(int codper, List<String> telefonos) {

        if (telefonos == null) {
            return;
        }

        for (String numero : telefonos) {

            TelefonosModel t = new TelefonosModel();
            t.setCodper(codper);
            t.setNumero(numero.trim());

            telefonosRepo.save(t);
        }
    }

    private String limpiar(String valor) {
        if (valor == null || valor.isBlank()) {
            return null;
        }
        return valor.trim();
    }
}
