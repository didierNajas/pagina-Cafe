package com.najas.coffee.DTO;

import java.util.List;

public record OrderRequestDto(
        Long userId,
        String stateOrder,
        List<OrderItemRequestDto> items
) {}