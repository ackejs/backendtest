CREATE TABLE IF NOT EXISTS bi.`Контрагенты`
(
    id UInt32,
    name String
)
ENGINE = MergeTree
ORDER BY id;

CREATE TABLE IF NOT EXISTS bi.`Номенклатура`
(
    id UInt32,
    name String,
    category String
)
ENGINE = MergeTree
ORDER BY id;

CREATE TABLE IF NOT EXISTS bi.`Подразделения`
(
    id UInt32,
    name String
)
ENGINE = MergeTree
ORDER BY id;

CREATE TABLE IF NOT EXISTS bi.`РеализацияТоваровУслуг`
(
    id UInt32,
    sale_date Date,
    counterparty_id UInt32,
    department_id UInt32
)
ENGINE = MergeTree
ORDER BY id;

CREATE TABLE IF NOT EXISTS bi.`РеализацияТоваровУслугТовары`
(
    id UInt32,
    sale_id UInt32,
    product_id UInt32,
    quantity UInt32,
    price Decimal(12, 2)
)
ENGINE = MergeTree
ORDER BY id;