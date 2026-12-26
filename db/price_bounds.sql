SELECT
    n.category,
    min(t.price) AS min_price,
    max(t.price) AS max_price,
    (toFloat64(max(t.price)) - toFloat64(min(t.price))) / 5 AS step
FROM bi.`РеализацияТоваровУслугТовары` AS t
INNER JOIN bi.`Номенклатура` AS n
    ON t.product_id = n.id
WHERE t.price > 0
GROUP BY n.category
ORDER BY n.category;