package com.proyecto.Biblioteca.exception;

public class NoSuchRegistroExistsException extends RuntimeException {

    public NoSuchRegistroExistsException(String message) {
        super(message);
    }
}