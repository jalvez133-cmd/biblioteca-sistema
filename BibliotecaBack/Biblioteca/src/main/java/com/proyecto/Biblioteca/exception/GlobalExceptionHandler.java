
package com.proyecto.Biblioteca.exception;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;

import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.security.access.AccessDeniedException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import org.springframework.web.multipart.support.MissingServletRequestPartException;

@RestControllerAdvice
public class GlobalExceptionHandler {

    private static final Logger log =
            LoggerFactory.getLogger(GlobalExceptionHandler.class);

    private ResponseEntity<ErrorResponse> responder(
            HttpStatus estado, String mensaje) {

        return ResponseEntity.status(estado)
                .body(new ErrorResponse(estado.value(), mensaje));
    }


    @ExceptionHandler(UsuarioAlreadyExistsException.class)
    public ResponseEntity<ErrorResponse> usuarioRepetido(
            UsuarioAlreadyExistsException ex) {

        return responder(HttpStatus.CONFLICT, ex.getMessage());
    }

    @ExceptionHandler(UsuarioNotFoundException.class)
    public ResponseEntity<ErrorResponse> usuarioNoExiste(
            UsuarioNotFoundException ex) {

        return responder(HttpStatus.NOT_FOUND, ex.getMessage());
    }


    @ExceptionHandler(PersonaAlreadyExistsException.class)
    public ResponseEntity<ErrorResponse> personaRepetida(
            PersonaAlreadyExistsException ex) {

        return responder(HttpStatus.CONFLICT, ex.getMessage());
    }

    @ExceptionHandler(PersonaNotFoundException.class)
    public ResponseEntity<ErrorResponse> personaNoExiste(
            PersonaNotFoundException ex) {

        return responder(HttpStatus.NOT_FOUND, ex.getMessage());
    }


    @ExceptionHandler(IllegalArgumentException.class)
    public ResponseEntity<ErrorResponse> datosInvalidos(
            IllegalArgumentException ex) {

        return responder(HttpStatus.BAD_REQUEST, ex.getMessage());
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ResponseEntity<ErrorResponse> validacion(
            MethodArgumentNotValidException ex) {

        String mensaje = ex.getBindingResult().getFieldErrors().stream()
                .findFirst()
                .map(e -> e.getDefaultMessage())
                .orElse("Los datos enviados no son válidos.");

        return responder(HttpStatus.BAD_REQUEST, mensaje);
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ResponseEntity<ErrorResponse> cuerpoIlegible(
            HttpMessageNotReadableException ex) {

        return responder(HttpStatus.BAD_REQUEST,
                "El formato de los datos enviados no es válido.");
    }

    @ExceptionHandler(MissingServletRequestParameterException.class)
    public ResponseEntity<ErrorResponse> faltaParametro(
            MissingServletRequestParameterException ex) {

        return responder(HttpStatus.BAD_REQUEST,
                "Falta el parámetro '" + ex.getParameterName() + "'.");
    }

    @ExceptionHandler(MissingServletRequestPartException.class)
    public ResponseEntity<ErrorResponse> faltaParte(
            MissingServletRequestPartException ex) {

        return responder(HttpStatus.BAD_REQUEST,
                "Falta el dato '" + ex.getRequestPartName()
                        + "' en la petición.");
    }

    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    public ResponseEntity<ErrorResponse> tipoIncorrecto(
            MethodArgumentTypeMismatchException ex) {

        return responder(HttpStatus.BAD_REQUEST,
                "El valor del parámetro '" + ex.getName()
                        + "' no es válido.");
    }


    @ExceptionHandler(MaxUploadSizeExceededException.class)
    public ResponseEntity<ErrorResponse> archivoGrande(
            MaxUploadSizeExceededException ex) {

        return responder(HttpStatus.PAYLOAD_TOO_LARGE,
                "El archivo supera el tamaño máximo permitido.");
    }


    @ExceptionHandler(DataIntegrityViolationException.class)
    public ResponseEntity<ErrorResponse> integridad(
            DataIntegrityViolationException ex) {

        log.warn("Violación de integridad: {}",
                ex.getMostSpecificCause().getMessage());

        return responder(HttpStatus.CONFLICT,
                "No se puede completar la operación: el dato está "
                        + "repetido o relacionado con otros registros.");
    }

 
    @ExceptionHandler(BadCredentialsException.class)
    public ResponseEntity<ErrorResponse> credenciales(
            BadCredentialsException ex) {

        return responder(HttpStatus.UNAUTHORIZED,
                "Usuario o contraseña incorrectos.");
    }

    @ExceptionHandler(AccessDeniedException.class)
    public ResponseEntity<ErrorResponse> accesoDenegado(
            AccessDeniedException ex) {

        return responder(HttpStatus.FORBIDDEN,
                "No tiene permiso para realizar esta operación.");
    }


    @ExceptionHandler(Exception.class)
    public ResponseEntity<ErrorResponse> inesperado(Exception ex) {

        if (ex instanceof org.springframework.web.ErrorResponse spring) {

            int codigo = spring.getStatusCode().value();

            String mensaje = switch (codigo) {
                case 404 -> "El recurso solicitado no existe.";
                case 405 -> "Operación no permitida para esta ruta.";
                case 415 -> "El tipo de contenido enviado no es compatible.";
                default -> "La solicitud no es válida.";
            };

            HttpStatus estado = HttpStatus.resolve(codigo);

            if (estado != null) {
                return responder(estado, mensaje);
            }
        }

        log.error("Error inesperado", ex);

        return responder(HttpStatus.INTERNAL_SERVER_ERROR,
                "Ocurrió un error inesperado en el servidor. "
                        + "Intente nuevamente.");
    }
}
