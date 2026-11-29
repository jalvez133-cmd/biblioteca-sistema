package com.proyecto.Biblioteca.exception;

public class PersonaAlreadyExistsException extends RuntimeException {

    public PersonaAlreadyExistsException(String message) {
        super(message);
    }
}