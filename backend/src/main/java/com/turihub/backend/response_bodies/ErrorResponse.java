package com.turihub.backend.response_bodies;

import org.springframework.http.HttpStatusCode;
import org.springframework.http.ResponseEntity;
import org.springframework.util.MultiValueMap;

public class ErrorResponse extends ResponseEntity<Object> {

    public ErrorResponse(HttpStatusCode status) {
        super(status);
    }

    public ErrorResponse(Object body, HttpStatusCode status) {
        super(body, status);
    }

    public ErrorResponse(MultiValueMap<String, String> headers, HttpStatusCode status) {
        super(headers, status);
    }

    public ErrorResponse(Object body, MultiValueMap<String, String> headers, int rawStatus) {
        super(body, headers, rawStatus);
    }

    public ErrorResponse(Object body, MultiValueMap<String, String> headers, HttpStatusCode statusCode) {
        super(body, headers, statusCode);
    }
}
