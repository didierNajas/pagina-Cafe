INSERT INTO categories (toasting_type, region_origin, presentation) VALUES
    ('Tostado Medio', 'Huila', 'Grano'),
    ('Tostado Claro', 'Nariño', 'Molido'),
    ('Tostado Oscuro', 'Cauca', 'Grano');

INSERT INTO products (name, description, price, stock, categorie_id, origin, roast, active) VALUES
    (
        'Café de origen único - Huila',
        'Notas de panela y frutas rojas, con acidez brillante.',
        45000.00, 25, 1, 'Huila, Colombia', 'MEDIUM', TRUE
    ),
    (
        'Café lavado de Nariño',
        'Perfil floral, notas cítricas y cuerpo sedoso.',
        38000.00, 30, 2, 'Nariño, Colombia', 'LIGHT', TRUE
    ),
    (
        'Café natural de Cauca',
        'Notas de cacao, panela y frutos maduros.',
        32000.00, 40, 3, 'Cauca, Colombia', 'DARK', TRUE
    );
