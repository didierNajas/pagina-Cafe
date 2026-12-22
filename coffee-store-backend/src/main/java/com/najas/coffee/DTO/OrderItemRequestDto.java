package com.najas.coffee.DTO;

public record OrderItemRequestDto(
        Long productId,
        Integer quantity
) {}
