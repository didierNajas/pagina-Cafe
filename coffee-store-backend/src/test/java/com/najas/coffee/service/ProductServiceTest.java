package com.najas.coffee.service;

import com.najas.coffee.DTO.ProductRequestDTO;
import com.najas.coffee.DTO.ProductResponseDTO;
import com.najas.coffee.model.Categories;
import com.najas.coffee.model.Product;
import com.najas.coffee.model.Roast;
import com.najas.coffee.repository.CategoriesRepository;
import com.najas.coffee.repository.ProductRepository;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;
import java.util.Optional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ProductServiceTest {

    @Mock
    private ProductRepository productRepository;

    @Mock
    private CategoriesRepository categoriesRepository;

    @InjectMocks
    private ProductService productService;

    @Test
    void createSavesProductWithCategory() {
        Categories category = category();
        ProductRequestDTO request = productRequest();

        when(categoriesRepository.findById(1)).thenReturn(Optional.of(category));
        when(productRepository.save(any(Product.class))).thenAnswer(invocation -> {
            Product product = invocation.getArgument(0);
            product.setId(10L);
            return product;
        });

        ProductResponseDTO response = productService.create(request);

        assertEquals(10L, response.getIdProduct());
        assertEquals("Café de origen único", response.getName());
        assertEquals(35000.0, response.getPrice());
        assertEquals(1L, response.getCategoryId());
        assertEquals("Molido", response.getCategoryName());
        assertEquals("image.jpg", response.getImage());
        assertEquals("Colombia", response.getOrigin());
        assertEquals(Roast.MEDIUM, response.getRoast());
    }

    @Test
    void createThrowsWhenCategoryDoesNotExist() {
        ProductRequestDTO request = productRequest();
        when(categoriesRepository.findById(1)).thenReturn(Optional.empty());

        assertThrows(RuntimeException.class, () -> productService.create(request));
        verify(productRepository, never()).save(any(Product.class));
    }

    @Test
    void getAllReturnsOnlyActiveProducts() {
        when(productRepository.findByActiveTrue()).thenReturn(List.of(product()));

        List<ProductResponseDTO> response = productService.getAll();

        assertEquals(1, response.size());
        assertEquals("Café de origen único", response.get(0).getName());
    }

    @Test
    void updateChangesProductFieldsAndCategory() {
        Product existing = product();
        Categories category = new Categories(2, "Tostado Oscuro", "Nariño", "Grano");
        ProductRequestDTO request = productRequest();
        request.setName("Café de Nariño");
        request.setCategoryId(2L);

        when(productRepository.findById(1L)).thenReturn(Optional.of(existing));
        when(categoriesRepository.findById(2)).thenReturn(Optional.of(category));
        when(productRepository.save(existing)).thenReturn(existing);

        ProductResponseDTO response = productService.update(1L, request);

        assertEquals("Café de Nariño", response.getName());
        assertEquals(2L, response.getCategoryId());
        assertEquals("Grano", response.getCategoryName());
    }

    @Test
    void deleteSoftDeletesProduct() {
        Product product = product();
        when(productRepository.findById(1L)).thenReturn(Optional.of(product));

        productService.delete(1L);

        assertFalse(product.isActive());
        verify(productRepository).save(product);
    }

    @Test
    void getByIdThrowsWhenProductDoesNotExist() {
        when(productRepository.findById(99L)).thenReturn(Optional.empty());

        assertThrows(RuntimeException.class, () -> productService.getById(99L));
    }

    private ProductRequestDTO productRequest() {
        ProductRequestDTO request = new ProductRequestDTO();
        request.setName("Café de origen único");
        request.setDescription("Café de especialidad con notas frutales");
        request.setPrice(35000.0);
        request.setStock(12);
        request.setCategoryId(1L);
        request.setImage("image.jpg");
        request.setOrigin("Colombia");
        request.setRoast(Roast.MEDIUM);
        return request;
    }

    private Product product() {
        Product product = new Product();
        product.setId(1L);
        product.setName("Café de origen único");
        product.setDescription("Café de especialidad con notas frutales");
        product.setPrice(35000.0);
        product.setStock(12);
        product.setCategories(category());
        product.setImage("image.jpg");
        product.setOrigin("Colombia");
        product.setRoast(Roast.MEDIUM);
        return product;
    }

    private Categories category() {
        return new Categories(1, "Tostado Medio", "Huila", "Molido");
    }
}
