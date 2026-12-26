from fastapi import FastAPI
import clickhouse_connect
import os

app = FastAPI()


def get_client():
    return clickhouse_connect.get_client(
        host=os.getenv("CLICKHOUSE_HOST", "localhost"),
        port=int(os.getenv("CLICKHOUSE_PORT", "8123")),
        username=os.getenv("CLICKHOUSE_USER", "bi"),
        password=os.getenv("CLICKHOUSE_PASSWORD", "bi"),
        database=os.getenv("CLICKHOUSE_DB", "bi"),
        connect_timeout=int(os.getenv("CONNECT_TIMEOUT", "60")),
        send_receive_timeout=int(os.getenv("NET_TIMEOUT", "3600")),
        query_retries=int(os.getenv("MAX_RETRIES", "3")),
    )


@app.get("/health")
def health():
    return {"status": "ok"}


@app.get("/categories")
def get_categories():
    client = get_client()

    try:
        result = client.query(
            "SELECT DISTINCT category FROM bi.`Номенклатура` ORDER BY category"
        )

        return {"categories": [row[0] for row in result.result_rows]}
    finally:
        client.close()

def query_rows(sql, category):
    client = get_client()

    try:
        result = client.query(sql, parameters={"category": category})
        return [
            dict(zip(result.column_names, row))
            for row in result.result_rows
        ]
    finally:
        client.close()


@app.get("/segments")
def get_segments(category: str = ""):
    return query_rows(
        """
        SELECT category, segment, lower_price, upper_price
        FROM bi.price_segments
        WHERE (%(category)s = '' OR category = %(category)s)
        ORDER BY category, segment
        """,
        category,
    )


@app.get("/sales")
def get_sales(category: str = ""):
    return query_rows(
        """
        SELECT sale_id, sale_date, product_id, product_name,
               category, price, quantity, segment
        FROM bi.sales_points
        WHERE (%(category)s = '' OR category = %(category)s)
        ORDER BY sale_date, sale_id
        """,
        category,
    )