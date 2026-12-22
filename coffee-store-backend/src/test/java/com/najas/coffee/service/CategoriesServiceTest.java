package com.najas.coffee.service;

import com.najas.coffee.DTO.CategoriesRequestDTO;
import com.najas.coffee.DTO.CategoriesResponseDTO;
import com.najas.coffee.model.Categories;
import com.najas.coffee.repository.CategoriesRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CategoriesServiceTest {

    @Mock
    private CategoriesRepository categoriesRepository;

    @InjectMocks
    private CategoriesService categoriesService;

    @Test
    void findAllReturnsCategoryDtos() {
        Categories category = new Categories(1, "Tostado Medio", "Huila", "Molido");
        when(categoriesRepository.findAll()).thenReturn(List.of(category));

        List<CategoriesResponseDTO> response = categoriesService.findAll();

        assertEquals(1, response.size());
        assertEquals(1, response.get(0).id());
        assertEquals("Tostado Medio", response.get(0).toastingType());
        assertEquals("Huila", response.get(0).regionOrigin());
        assertEquals("Molido", response.get(0).presentation());
    }

    @Test
    void saveCreatesCategory() {
        CategoriesRequestDTO request = new CategoriesRequestDTO("Tostado Claro", "Risaralda", "Grano");

        when(categoriesRepository.save(any(Categories.class))).thenAnswer(invocation -> {
            Categories category = invocation.getArgument(0);
            category.setId(10);
            return category;
        });

        CategoriesResponseDTO response = categoriesService.save(request);

        assertEquals(10, response.id());
        assertEquals("Tostado Claro", response.toastingType());
        assertEquals("Risaralda", response.regionOrigin());
        assertEquals("Grano", response.presentation());
    }

    @Test
    void updateChangesExistingCategory() {
        Categories existing = new Categories(2, "Tostado Medio", "Antioquia", "Molido");
        CategoriesRequestDTO request = new CategoriesRequestDTO("Tostado Oscuro", "Nariño", "Grano");

        when(categoriesRepository.findById(2)).thenReturn(Optional.of(existing));
        when(categoriesRepository.save(existing)).thenReturn(existing);

        CategoriesResponseDTO response = categoriesService.update(2, request);

        assertEquals(2, response.id());
        assertEquals("Tostado Oscuro", response.toastingType());
        assertEquals("Nariño", response.regionOrigin());
        assertEquals("Grano", response.presentation());
    }

    @Test
    void findByIdThrowsWhenCategoryDoesNotExist() {
        when(categoriesRepository.findById(99)).thenReturn(Optional.empty());

        assertThrows(RuntimeException.class, () -> categoriesService.findById(99));
    }

    @Test
    void deleteThrowsWhenCategoryDoesNotExist() {
        when(categoriesRepository.existsById(99)).thenReturn(false);

        assertThrows(RuntimeException.class, () -> categoriesService.delete(99));
        verify(categoriesRepository, never()).deleteById(99);
    }
}
