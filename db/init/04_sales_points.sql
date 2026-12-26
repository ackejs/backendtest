CREATE OR REPLACE VIEW bi.sales_points AS
SELECT
    s.id AS sale_id,
    s.sale_date AS sale_date,
    n.id AS product_id,
    n.name AS product_name,
    n.category AS category,
    t.price AS price,
    t.quantity AS quantity,
    p.segment AS segment,
    p.lower_price AS lower_price,
    p.upper_price AS upper_price
FROM bi.`РеализацияТоваровУслугТовары` AS t
INNER JOIN bi.`РеализацияТоваровУслуг` AS s
    ON t.sale_id = s.id
INNER JOIN bi.`Номенклатура` AS n
    ON t.product_id = n.id
INNER JOIN bi.price_segments AS p
    ON n.category = p.category
WHERE t.price > 0
    AND toFloat64(t.price) >= p.lower_price
    AND (
        toFloat64(t.price) < p.upper_price
        OR (
            p.segment = 5
            AND toFloat64(t.price) <= p.upper_price
        )
    );