package com.proyecto.Biblioteca.exception;

public class RegistroAlreadyExistsException extends RuntimeException {

    public RegistroAlreadyExistsException(String message) {
        super(message);
    }
}