DO $$
BEGIN
    IF to_regclass('public.details') IS NOT NULL THEN
        IF to_regclass('public.order_items') IS NOT NULL THEN
            RAISE EXCEPTION 'Both details and order_items exist; reconcile them before migrating.';
        END IF;

        ALTER TABLE details RENAME TO order_items;

        IF EXISTS (
            SELECT 1
            FROM information_schema.columns
            WHERE table_schema = 'public'
              AND table_name = 'order_items'
              AND column_name = 'id_detail'
        ) THEN
            ALTER TABLE order_items RENAME COLUMN id_detail TO id_order_item;
        END IF;

        IF EXISTS (
            SELECT 1
            FROM information_schema.columns
            WHERE table_schema = 'public'
              AND table_name = 'order_items'
              AND column_name = 'quantity_products'
        ) THEN
            ALTER TABLE order_items RENAME COLUMN quantity_products TO quantity;
        ELSIF EXISTS (
            SELECT 1
            FROM information_schema.columns
            WHERE table_schema = 'public'
              AND table_name = 'order_items'
              AND column_name = 'queantity_products'
        ) THEN
            ALTER TABLE order_items RENAME COLUMN queantity_products TO quantity;
        END IF;
    END IF;
END
$$;
