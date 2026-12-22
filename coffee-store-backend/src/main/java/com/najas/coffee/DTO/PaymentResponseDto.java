package com.najas.coffee.DTO;

import java.time.LocalDateTime;

public record PaymentResponseDto(
        Long id,
        Long orderId,
        String transactionNumber,
        LocalDateTime transactionDate,
        String transactionStatus,
        String paymentUrl
) {}
