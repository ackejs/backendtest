INSERT INTO bi.`Контрагенты` (id, name)
SELECT
    number + 1,
    concat('Контрагент ', toString(number + 1))
FROM numbers(1000);

INSERT INTO bi.`Номенклатура` (id, name, category)
SELECT
    number + 1,
    concat('Товар ', toString(number + 1)),
    ['Электроника', 'Одежда', 'Продукты', 'Мебель', 'Инструменты'][number % 5 + 1]
FROM numbers(1000);

INSERT INTO bi.`Подразделения` (id, name)
SELECT
    number + 1,
    concat('Подразделение ', toString(number + 1))
FROM numbers(1000);

INSERT INTO bi.`РеализацияТоваровУслуг`
    (id, sale_date, counterparty_id, department_id)
SELECT
    number + 1,
    toDate('2025-01-01') + toIntervalDay(number % 365),
    number + 1,
    number + 1
FROM numbers(1000);

INSERT INTO bi.`РеализацияТоваровУслугТовары`
    (id, sale_id, product_id, quantity, price)
SELECT
    number + 1,
    number + 1,
    number + 1,
    number % 5 + 1,
    toDecimal64(100 + (number * 37) % 900, 2)
FROM numbers(1000);