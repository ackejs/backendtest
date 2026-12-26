CREATE VIEW IF NOT EXISTS bi.price_segments AS
SELECT
    category,
    segment_index + 1 AS segment,
    min_price + segment_index * step AS lower_price,
    min_price + (segment_index + 1) * step AS upper_price
FROM
(
    SELECT
        n.category AS category,
        toFloat64(min(t.price)) AS min_price,
        (toFloat64(max(t.price)) - toFloat64(min(t.price))) / 5 AS step
    FROM bi.`РеализацияТоваровУслугТовары` AS t
    INNER JOIN bi.`Номенклатура` AS n
        ON t.product_id = n.id
    WHERE t.price > 0
    GROUP BY n.category
)
CROSS JOIN
(
    SELECT arrayJoin(range(5)) AS segment_index
);