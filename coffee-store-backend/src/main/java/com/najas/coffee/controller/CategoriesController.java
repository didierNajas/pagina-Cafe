package com.najas.coffee.controller;

import com.najas.coffee.DTO.CategoriesRequestDTO;
import com.najas.coffee.DTO.CategoriesResponseDTO;
import com.najas.coffee.service.CategoriesService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/categories")
public class CategoriesController {

    private final CategoriesService categoriesService;

    public CategoriesController(CategoriesService categoriesService) {
        this.categoriesService = categoriesService;
    }

    @GetMapping
    public ResponseEntity<List<CategoriesResponseDTO>> findAll() {
        return ResponseEntity.ok(categoriesService.findAll());
    }

    @GetMapping("/{id}")
    public ResponseEntity<CategoriesResponseDTO> findById(@PathVariable Integer id) {
        return ResponseEntity.ok(categoriesService.findById(id));
    }

    @PostMapping
    public ResponseEntity<CategoriesResponseDTO> create(@Valid @RequestBody CategoriesRequestDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(categoriesService.save(dto));
    }

    @PutMapping("/{id}")
    public ResponseEntity<CategoriesResponseDTO> update(@PathVariable Integer id,
                                                        @Valid @RequestBody CategoriesRequestDTO dto) {
        return ResponseEntity.ok(categoriesService.update(id, dto));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> delete(@PathVariable Integer id) {
        categoriesService.delete(id);
        return ResponseEntity.noContent().build();
    }
}
