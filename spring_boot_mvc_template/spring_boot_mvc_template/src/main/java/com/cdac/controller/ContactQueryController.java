package com.cdac.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.ArrayList;

@RestController
@RequestMapping("/api/ContactQuery")
public class ContactQueryController {

    @GetMapping
    public ResponseEntity<?> getAllQueries() {
        return ResponseEntity.ok(new ArrayList<>());
    }
}