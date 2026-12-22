package com.najas.coffee.DTO;

public record OrderItemResponseDto(
        Long id,
        Long productId,
        String productName,
        Integer quantity
) {}