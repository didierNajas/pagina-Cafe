package com.najas.coffee.service;

import com.najas.coffee.DTO.OrderItemRequestDto;
import com.najas.coffee.DTO.OrderItemResponseDto;
import com.najas.coffee.DTO.OrderRequestDto;
import com.najas.coffee.DTO.OrderResponseDto;
import com.najas.coffee.model.Order;
import com.najas.coffee.model.OrderItem;
import com.najas.coffee.model.Product;
import com.najas.coffee.model.User;
import com.najas.coffee.repository.OrderRepository;
import com.najas.coffee.repository.ProductRepository;
import com.najas.coffee.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.Set;

@Service
@Transactional
public class OrderService {

    private static final String DEFAULT_STATE = "En proceso";
    private static final Set<String> ALLOWED_STATES = Set.of("En proceso", "Pendiente Entrega", "Entregado", "Cancelado");

    private final OrderRepository orderRepository;
    private final UserRepository userRepository;
    private final ProductRepository productRepository;

    public OrderService(OrderRepository orderRepository,
                        UserRepository userRepository,
                        ProductRepository productRepository) {
        this.orderRepository = orderRepository;
        this.userRepository = userRepository;
        this.productRepository = productRepository;
    }

    public OrderResponseDto create(OrderRequestDto dto) {
        if (dto.items() == null || dto.items().isEmpty()) {
            throw new RuntimeException("Order must have at least one item");
        }

        User user = userRepository.findById(dto.userId())
                .orElseThrow(() -> new RuntimeException("User not found with id: " + dto.userId()));

        Order order = new Order();
        order.setUser(user);
        order.setStateOrder(normalizeState(dto.stateOrder()));
        order.setOrderDate(LocalDateTime.now());

        List<OrderItem> items = new ArrayList<>();
        BigDecimal subtotal = BigDecimal.ZERO;

        for (OrderItemRequestDto item : dto.items()) {
            Product product = productRepository.findById(item.productId())
                    .orElseThrow(() -> new RuntimeException("Product not found with id: " + item.productId()));

            if (item.quantity() == null || item.quantity() <= 0) {
                throw new RuntimeException("Quantity must be greater than 0");
            }

            if (product.getStock() < item.quantity()) {
                throw new RuntimeException("Not enough stock for product id: " + item.productId());
            }

            BigDecimal lineTotal = BigDecimal.valueOf(product.getPrice()).multiply(BigDecimal.valueOf(item.quantity()));
            subtotal = subtotal.add(lineTotal);
            product.setStock(product.getStock() - item.quantity());

            OrderItem orderItem = new OrderItem();
            orderItem.setProduct(product);
            orderItem.setQuantity(item.quantity());

            items.add(orderItem);
        }

        order.setItems(items);
        order.setSubtotal(subtotal);
        order.setTotal(subtotal);

        Order saved = orderRepository.save(order);

        return toResponseDto(saved);
    }

    @Transactional(readOnly = true)
    public OrderResponseDto getById(Long id) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Order not found with id: " + id));
        return toResponseDto(order);
    }

    @Transactional(readOnly = true)
    public List<OrderResponseDto> getAll() {
        return orderRepository.findAll()
                .stream()
                .map(this::toResponseDto)
                .toList();
    }

    public OrderResponseDto updateState(Long id, String state) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Order not found with id: " + id));

        order.setStateOrder(normalizeState(state));
        return toResponseDto(orderRepository.save(order));
    }

    public void delete(Long id) {
        Order order = orderRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Order not found with id: " + id));
        orderRepository.delete(order);
    }

    private OrderResponseDto toResponseDto(Order order) {
        List<OrderItemResponseDto> itemDtos = order.getItems().stream()
                .map(item -> new OrderItemResponseDto(
                        item.getId(),
                        item.getProduct().getId(),
                        item.getProduct().getName(),
                        item.getQuantity()
                ))
                .toList();

        return new OrderResponseDto(
                order.getId(),
                order.getUser().getId(),
                order.getStateOrder(),
                order.getSubtotal(),
                order.getTotal(),
                order.getOrderDate(),
                itemDtos
        );
    }

    private String normalizeState(String state) {
        if (state == null || state.isBlank()) {
            return DEFAULT_STATE;
        }

        if ("PENDING".equalsIgnoreCase(state)) {
            return DEFAULT_STATE;
        }

        if (!ALLOWED_STATES.contains(state)) {
            throw new RuntimeException("Invalid order state. Allowed values: " + ALLOWED_STATES);
        }

        return state;
    }
}
